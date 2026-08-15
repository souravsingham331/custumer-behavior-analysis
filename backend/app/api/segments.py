from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import Segment, Customer, Order, ChurnPrediction, CustomerCLV
from app.schemas import SegmentSummaryOut, CustomerListItem

router = APIRouter(prefix="/segments", tags=["Segments"])

@router.get("", response_model=List[SegmentSummaryOut])
def get_segments(db: Session = Depends(get_db)):
    segments = db.query(Segment).all()
    if not segments:
        return []

    total_platform_revenue = sum(s.total_revenue for s in segments)

    result = []
    for s in segments:
        share = round((s.total_revenue / total_platform_revenue * 100.0) if total_platform_revenue > 0 else 0.0, 1)
        result.append(
            SegmentSummaryOut(
                id=s.id,
                name=s.name,
                description=s.description,
                customer_count=s.customer_count,
                total_revenue=round(s.total_revenue, 2),
                avg_order_value=round(s.avg_order_value, 2),
                purchase_frequency=round(s.purchase_frequency, 2),
                churn_rate=round(s.churn_rate, 1),
                avg_lifespan_days=round(s.avg_lifespan_days, 1),
                color=s.color or "#3b82f6",
                revenue_share_pct=share
            )
        )

    # Sort by customer count or revenue
    result.sort(key=lambda x: x.total_revenue, reverse=True)
    return result

@router.get("/{name}/customers", response_model=dict)
def get_segment_customers(
    name: str,
    page: int = 1,
    page_size: int = 20,
    db: Session = Depends(get_db)
):
    customers = db.query(Customer).filter(Customer.segment == name).all()
    if not customers:
        return {"items": [], "total": 0, "page": page, "page_size": page_size, "total_pages": 0}

    cust_ids = [c.id for c in customers]
    orders = db.query(Order).filter(Order.customer_id.in_(cust_ids), Order.status == "Completed").all()
    preds = {p.customer_id: p for p in db.query(ChurnPrediction).filter(ChurnPrediction.customer_id.in_(cust_ids)).all()}
    clvs = {c.customer_id: c for c in db.query(CustomerCLV).filter(CustomerCLV.customer_id.in_(cust_ids)).all()}

    cust_orders = {}
    for o in orders:
        cust_orders.setdefault(o.customer_id, []).append(o)

    items = []
    for c in customers:
        c_os = cust_orders.get(c.id, [])
        tot_spend = sum(o.total_amount for o in c_os)
        tot_orders = len(c_os)
        avg_aov = (tot_spend / tot_orders) if tot_orders > 0 else 0.0
        
        last_date = max([o.order_date for o in c_os], default=None)
        pred = preds.get(c.id)
        clv_obj = clvs.get(c.id)

        items.append({
            "id": c.id,
            "customer_key": c.customer_key,
            "name": c.name,
            "email": c.email,
            "country": c.country,
            "city": c.city,
            "signup_date": c.signup_date,
            "acquisition_channel": c.acquisition_channel,
            "segment": c.segment,
            "total_orders": tot_orders,
            "total_spend": round(tot_spend, 2),
            "avg_order_value": round(avg_aov, 2),
            "last_order_date": last_date,
            "days_since_last_order": 0,
            "churn_risk_level": pred.risk_level if pred else "Low",
            "churn_probability": pred.churn_probability if pred else 0.1,
            "predicted_clv": round(clv_obj.predicted_clv if clv_obj else tot_spend, 2)
        })

    items.sort(key=lambda x: x["total_spend"], reverse=True)
    total = len(items)
    start_idx = (page - 1) * page_size
    paginated = items[start_idx : start_idx + page_size]

    return {
        "items": paginated,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (total + page_size - 1) // page_size if page_size > 0 else 1
    }
