import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.core.database import Base, get_db
from app.services.seeder_service import seed_database
from app.services.rfm_service import calculate_rfm_and_segments
from app.services.churn_service import train_and_predict_churn
from app.services.clv_service import calculate_clv
from app.services.cohort_service import calculate_cohort_analysis
from app.services.basket_service import calculate_product_and_basket_analytics
from app.services.insight_service import generate_business_insights
from app.services.recommendation_service import generate_recommendations

TEST_DATABASE_URL = "sqlite:///./test_analytics.db"
test_engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)

def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

@pytest.fixture(scope="module", autouse=True)
def setup_test_db():
    Base.metadata.drop_all(bind=test_engine)
    Base.metadata.create_all(bind=test_engine)
    db = TestingSessionLocal()
    seed_database(db, num_customers=30, force=True)
    db.close()
    yield
    Base.metadata.drop_all(bind=test_engine)

@pytest.fixture
def client():
    return TestClient(app)

def test_root_endpoint(client):
    res = client.get("/")
    assert res.status_code == 200
    assert res.json()["status"] == "healthy"

def test_auth_login(client):
    res = client.post("/api/v1/auth/login", json={"email": "admin@analytics.com", "password": "admin123"})
    assert res.status_code == 200
    data = res.json()
    assert "access_token" in data
    assert data["user"]["role"] == "admin"

def test_dashboard_summary(client):
    res = client.get("/api/v1/dashboard/summary")
    assert res.status_code == 200
    data = res.json()
    assert "kpis" in data
    assert "total_customers" in data["kpis"]
    assert "total_revenue" in data["kpis"]
    assert len(data["revenue_over_time"]) > 0

def test_customer_list_and_detail(client):
    res = client.get("/api/v1/customers")
    assert res.status_code == 200
    data = res.json()
    assert len(data["items"]) > 0
    first_cust_id = data["items"][0]["id"]

    detail_res = client.get(f"/api/v1/customers/{first_cust_id}")
    assert detail_res.status_code == 200
    detail = detail_res.json()
    assert detail["name"] is not None
    assert "orders" in detail

def test_segments_endpoint(client):
    res = client.get("/api/v1/segments")
    assert res.status_code == 200
    segments = res.json()
    assert len(segments) > 0
    assert any(s["name"] == "Champions" for s in segments)

def test_churn_summary(client):
    res = client.get("/api/v1/churn/summary")
    assert res.status_code == 200
    data = res.json()
    assert "total_customers" in data
    assert "high_risk_count" in data

def test_clv_summary(client):
    res = client.get("/api/v1/clv/summary")
    assert res.status_code == 200
    data = res.json()
    assert "avg_historical_clv" in data
    assert "avg_predicted_clv" in data

def test_journey_funnel(client):
    res = client.get("/api/v1/journey/funnel")
    assert res.status_code == 200
    data = res.json()
    assert "stages" in data
    assert len(data["stages"]) == 5

def test_cohorts(client):
    res = client.get("/api/v1/cohorts")
    assert res.status_code == 200
    data = res.json()
    assert "cohorts" in data

def test_product_basket_analytics(client):
    res = client.get("/api/v1/products")
    assert res.status_code == 200
    data = res.json()
    assert "top_products" in data
    assert "category_breakdown" in data

def test_insights_and_recommendations(client):
    ins_res = client.get("/api/v1/insights")
    assert ins_res.status_code == 200
    assert len(ins_res.json()) > 0

    rec_res = client.get("/api/v1/recommendations")
    assert rec_res.status_code == 200
    assert len(rec_res.json()) > 0
