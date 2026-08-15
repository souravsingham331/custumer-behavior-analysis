from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db, engine
from app.core.security import get_password_hash
from app.models import User, Customer, Order, Product, AuditLog, ChurnPrediction
from app.schemas import UserOut, UserCreate, UserUpdate, SystemStatsOut, AuditLogOut
from app.services.rfm_service import calculate_rfm_and_segments
from app.services.churn_service import train_and_predict_churn
from app.services.clv_service import calculate_clv
from app.services.cohort_service import calculate_cohort_analysis
from app.services.insight_service import generate_business_insights
from app.services.recommendation_service import generate_recommendations

router = APIRouter(prefix="/admin", tags=["Admin Panel"])

@router.get("/users", response_model=List[UserOut])
def get_users(db: Session = Depends(get_db)):
    return db.query(User).order_by(User.created_at.desc()).all()

@router.post("/users", response_model=UserOut)
def create_user(data: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == data.email.lower().strip()).first()
    if existing:
        raise HTTPException(status_code=400, detail="User email already exists")
    
    user = User(
        email=data.email.lower().strip(),
        hashed_password=get_password_hash(data.password),
        full_name=data.full_name or data.email.split("@")[0].capitalize(),
        role=data.role,
        is_active=True
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    db.add(AuditLog(
        user_email="admin@analytics.com",
        action="USER_CREATED",
        details=f"Created user {user.email} with role {user.role}"
    ))
    db.commit()
    return user

@router.put("/users/{id}", response_model=UserOut)
def update_user(id: str, data: UserUpdate, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if data.full_name is not None:
        user.full_name = data.full_name
    if data.role is not None:
        user.role = data.role
    if data.is_active is not None:
        user.is_active = data.is_active
    if data.password:
        user.hashed_password = get_password_hash(data.password)

    db.add(AuditLog(
        user_email="admin@analytics.com",
        action="USER_UPDATED",
        details=f"Updated user {user.email}"
    ))
    db.commit()
    db.refresh(user)
    return user

@router.delete("/users/{id}")
def delete_user(id: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    email = user.email
    db.delete(user)
    db.add(AuditLog(
        user_email="admin@analytics.com",
        action="USER_DELETED",
        details=f"Deleted user {email}"
    ))
    db.commit()
    return {"message": "User deleted successfully"}

@router.get("/stats", response_model=SystemStatsOut)
def get_system_stats(db: Session = Depends(get_db)):
    total_users = db.query(User).count()
    total_customers = db.query(Customer).count()
    total_orders = db.query(Order).count()
    total_products = db.query(Product).count()
    
    orders = db.query(Order).filter(Order.status == "Completed").all()
    total_rev = sum(o.total_amount for o in orders)

    db_type = "PostgreSQL" if "postgresql" in str(engine.url) else "SQLite (Local Dev)"
    ml_status = "Trained & Active" if db.query(ChurnPrediction).count() > 0 else "Ready for Training"

    return SystemStatsOut(
        total_users=total_users,
        total_customers=total_customers,
        total_orders=total_orders,
        total_products=total_products,
        total_revenue=round(total_rev, 2),
        last_analytics_refresh=datetime.now(timezone.utc),
        ml_model_status=ml_status,
        db_type=db_type
    )

@router.post("/recalculate")
def recalculate_all(db: Session = Depends(get_db)):
    seg_res = calculate_rfm_and_segments(db)
    churn_res = train_and_predict_churn(db)
    clv_res = calculate_clv(db)
    cohort_res = calculate_cohort_analysis(db)
    ins_res = generate_business_insights(db)
    rec_res = generate_recommendations(db)

    db.add(AuditLog(
        user_email="admin@analytics.com",
        action="ANALYTICS_RECALCULATED",
        details="Triggered full analytics and ML recalculation across all modules"
    ))
    db.commit()

    return {
        "status": "success",
        "message": "All analytics models, segmentation, CLV, cohorts, insights, and recommendations recalculated.",
        "segment_count": len(seg_res),
        "churn_customers": churn_res.get("total_customers", 0),
        "insights_generated": len(ins_res),
        "recommendations_generated": len(rec_res)
    }

@router.get("/audit-logs", response_model=List[AuditLogOut])
def get_audit_logs(db: Session = Depends(get_db)):
    return db.query(AuditLog).order_by(AuditLog.timestamp.desc()).limit(50).all()
