from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import engine, Base, SessionLocal
from app.api import (
    auth, dashboard, customers, segments, churn,
    clv, journey, cohorts, products, insights,
    recommendations, data_import, admin, reports
)
from app.services.seeder_service import seed_database

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize DB tables
    Base.metadata.create_all(bind=engine)
    
    # Auto-seed database if empty
    db = SessionLocal()
    try:
        seed_database(db, num_customers=250, force=False)
    except Exception as e:
        print(f"Error during initial seed: {e}")
    finally:
        db.close()
    
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Production-quality Customer Behavior Analytics Platform API",
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers
api_v1_routers = [
    auth.router,
    dashboard.router,
    customers.router,
    segments.router,
    churn.router,
    clv.router,
    journey.router,
    cohorts.router,
    products.router,
    insights.router,
    recommendations.router,
    data_import.router,
    admin.router,
    reports.router
]

for r in api_v1_routers:
    app.include_router(r, prefix=settings.API_V1_STR)
    # Also include with direct prefix for flexibility
    app.include_router(r)

@app.get("/")
def root():
    return {
        "status": "healthy",
        "project": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "docs_url": "/docs"
    }

@app.get("/health")
def health():
    return {"status": "ok"}
