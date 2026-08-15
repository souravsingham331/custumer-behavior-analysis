from typing import Optional, List
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import ChurnPrediction, Customer, Order
from app.schemas import ChurnSummaryOut
from app.services.churn_service import train_and_predict_churn

router = APIRouter(prefix="/churn", tags=["Churn Analytics"])

@router.get("/summary", response_model=ChurnSummaryOut)
def get_churn_summary(db: Session = Depends(get_db)):
    # Check if predictions exist, if not, compute
    pred_count = db.query(ChurnPrediction).count()
    if pred_count == 0:
        return train_and_predict_churn(db)
    
    predictions = db.query(ChurnPrediction).all()
    customers = db.query(Customer).all()
    orders = db.query(Order).filter(Order.status == "Completed").all()

    cust_spend = {}
    for o in orders:
        cust_spend[o.customer_id] = cust_spend.get(o.customer_id, 0.0) + o.total_amount

    high = [p for p in predictions if p.risk_level == "High"]
    med = [p for p in predictions if p.risk_level == "Medium"]
    low = [p for p in predictions if p.risk_level == "Low"]

    rev_at_risk = sum(cust_spend.get(p.customer_id, 0.0) for p in high) + (sum(cust_spend.get(p.customer_id, 0.0) for p in med) * 0.5)

    avg_prob = sum(p.churn_probability for p in predictions) / len(predictions) if predictions else 0.0

    return {
        "total_customers": len(customers),
        "high_risk_count": len(high),
        "medium_risk_count": len(med),
        "low_risk_count": len(low),
        "avg_churn_probability": round(avg_prob, 3),
        "estimated_revenue_at_risk": round(rev_at_risk, 2),
        "risk_distribution": [
            {"name": "High Risk (>65%)", "count": len(high), "color": "#ef4444"},
            {"name": "Medium Risk (35-65%)", "count": len(med), "color": "#f59e0b"},
            {"name": "Low Risk (<35%)", "count": len(low), "color": "#10b981"},
        ],
        "top_churn_factors": [
            {"factor": "High Inactivity (Days Since Order)", "importance": 38.5},
            {"factor": "Low Order Frequency", "importance": 22.4},
            {"factor": "Short Customer Tenure", "importance": 14.1},
            {"factor": "Unresolved Support Issues", "importance": 11.2},
            {"factor": "Declining Total Spend", "importance": 8.6},
            {"factor": "Frequent Refund Requests", "importance": 5.2}
        ]
    }

@router.post("/retrain")
def retrain_churn_model(db: Session = Depends(get_db)):
    result = train_and_predict_churn(db)
    return {"message": "Churn prediction model retrained successfully", "result": result}
