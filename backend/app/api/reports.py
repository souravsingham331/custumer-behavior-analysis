import io
import csv
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import Customer, Order, Segment, ChurnPrediction, CustomerCLV, Insight, Recommendation
from app.services.basket_service import calculate_product_and_basket_analytics

router = APIRouter(prefix="/reports", tags=["Reports & Export"])

@router.get("")
def get_executive_report(db: Session = Depends(get_db)):
    customers = db.query(Customer).all()
    orders = db.query(Order).filter(Order.status == "Completed").all()
    segments = db.query(Segment).all()
    predictions = db.query(ChurnPrediction).all()
    clvs = db.query(CustomerCLV).all()
    insights = db.query(Insight).all()
    recommendations = db.query(Recommendation).all()
    product_analytics = calculate_product_and_basket_analytics(db)

    total_rev = sum(o.total_amount for o in orders)
    tot_orders = len(orders)
    tot_custs = len(customers)
    aov = (total_rev / tot_orders) if tot_orders > 0 else 0.0

    high_risk_count = sum(1 for p in predictions if p.risk_level == "High")
    avg_pred_clv = sum(c.predicted_clv for c in clvs) / len(clvs) if clvs else 0.0

    return {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "executive_summary": {
            "total_customers": tot_custs,
            "total_orders": tot_orders,
            "total_revenue": round(total_rev, 2),
            "average_order_value": round(aov, 2),
            "avg_customer_lifetime_value": round(avg_pred_clv, 2),
            "high_risk_churn_customers": high_risk_count
        },
        "segments": [
            {
                "name": s.name,
                "customer_count": s.customer_count,
                "total_revenue": s.total_revenue,
                "avg_order_value": s.avg_order_value,
                "churn_rate": s.churn_rate
            }
            for s in segments
        ],
        "top_products": product_analytics.get("top_products", [])[:6],
        "key_insights": [
            {"title": i.title, "explanation": i.explanation, "impact": i.business_impact, "action": i.suggested_action}
            for i in insights[:4]
        ],
        "priority_recommendations": [
            {"title": r.title, "description": r.description, "priority": r.priority, "impact": r.estimated_impact}
            for r in recommendations[:4]
        ]
    }

@router.get("/export/csv")
def export_analytics_csv(db: Session = Depends(get_db)):
    customers = db.query(Customer).all()
    orders = db.query(Order).filter(Order.status == "Completed").all()
    preds = {p.customer_id: p for p in db.query(ChurnPrediction).all()}
    clvs = {c.customer_id: c for c in db.query(CustomerCLV).all()}

    cust_orders = {}
    for o in orders:
        cust_orders.setdefault(o.customer_id, []).append(o)

    output = io.StringIO()
    writer = csv.writer(output)
    
    # Header
    writer.writerow([
        "Customer ID", "Customer Name", "Email", "Country", "City",
        "Signup Date", "Acquisition Channel", "Segment",
        "Total Orders", "Total Spend ($)", "Average Order Value ($)",
        "Churn Risk Level", "Churn Probability", "Historical CLV ($)", "Predicted CLV ($)"
    ])

    for c in customers:
        c_os = cust_orders.get(c.id, [])
        tot_spend = sum(o.total_amount for o in c_os)
        tot_orders = len(c_os)
        aov = (tot_spend / tot_orders) if tot_orders > 0 else 0.0
        
        pred = preds.get(c.id)
        clv_obj = clvs.get(c.id)

        writer.writerow([
            c.customer_key,
            c.name,
            c.email,
            c.country,
            c.city or "",
            c.signup_date.strftime("%Y-%m-%d"),
            c.acquisition_channel,
            c.segment,
            tot_orders,
            f"{tot_spend:.2f}",
            f"{aov:.2f}",
            pred.risk_level if pred else "Low",
            f"{pred.churn_probability:.4f}" if pred else "0.1000",
            f"{clv_obj.historical_clv:.2f}" if clv_obj else f"{tot_spend:.2f}",
            f"{clv_obj.predicted_clv:.2f}" if clv_obj else f"{tot_spend:.2f}"
        ])

    csv_data = output.getvalue()
    filename = f"customer_behavior_analytics_{datetime.now(timezone.utc).strftime('%Y%m%d_%H%M%S')}.csv"

    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )
