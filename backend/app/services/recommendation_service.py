from datetime import datetime, timezone
from sqlalchemy.orm import Session

from app.models import Customer, Order, ChurnPrediction, Recommendation

def generate_recommendations(db: Session) -> list[dict]:
    customers = db.query(Customer).all()
    predictions = {p.customer_id: p for p in db.query(ChurnPrediction).all()}
    orders = db.query(Order).filter(Order.status == "Completed").all()

    if not customers:
        return []

    # Clear old recommendations
    db.query(Recommendation).delete()

    recommendations = []
    
    # Track customer orders
    cust_orders = {}
    for o in orders:
        cust_orders.setdefault(o.customer_id, []).append(o)

    # 1. High Risk Champions / Loyal Customers (Top Urgent)
    for c in customers:
        pred = predictions.get(c.id)
        c_os = cust_orders.get(c.id, [])
        total_spend = sum(o.total_amount for o in c_os)
        
        if c.segment in ["Champions", "Can't Lose Them", "Loyal Customers"] and pred and pred.risk_level in ["High", "Medium"]:
            recommendations.append({
                "customer_id": c.id,
                "customer_name": c.name,
                "segment_name": c.segment,
                "title": f"Urgent Win-Back Campaign for {c.name}",
                "description": f"{c.name} has spent ${int(total_spend):,} across {len(c_os)} orders but exhibits a {int(pred.churn_probability*100)}% churn risk due to inactivity. Dispatch an executive personal outreach or special loyalty credit.",
                "action_type": "Retention",
                "priority": "High",
                "estimated_impact": f"Protect ${int(total_spend):,} in historical value"
            })
            if len(recommendations) >= 4:
                break

    # 2. Potential Loyalists (Upsell)
    potentials = [c for c in customers if c.segment == "Potential Loyalists"]
    for c in potentials[:3]:
        c_os = cust_orders.get(c.id, [])
        recommendations.append({
            "customer_id": c.id,
            "customer_name": c.name,
            "segment_name": c.segment,
            "title": f"VIP Loyalty Tier Invitation for {c.name}",
            "description": f"Customer is showing consistent order frequency. Enrolling them into a tiered rewards program or subscription tier will accelerate lifetime value.",
            "action_type": "VIP Reward",
            "priority": "Medium",
            "estimated_impact": "+20-30% higher repeat purchase rate"
        })

    # 3. New Customers (Onboarding Acceleration)
    new_custs = [c for c in customers if c.segment == "New Customers"]
    for c in new_custs[:3]:
        recommendations.append({
            "customer_id": c.id,
            "customer_name": c.name,
            "segment_name": c.segment,
            "title": f"Second-Purchase Acceleration for {c.name}",
            "description": f"Delivered 1st order. Send automated follow-up survey with a 15% limited-time coupon valid for next 14 days.",
            "action_type": "Cross-Sell",
            "priority": "Medium",
            "estimated_impact": "+18% conversion to repeat buyer"
        })

    # 4. Hibernating / Dormant
    hibernating = [c for c in customers if c.segment == "Hibernating"]
    for c in hibernating[:2]:
        recommendations.append({
            "customer_id": c.id,
            "customer_name": c.name,
            "segment_name": c.segment,
            "title": f"Reactivation Campaign for {c.name}",
            "description": f"Last activity >90 days ago. Trigger automated re-engagement email sequence featuring top trending products and deep discount.",
            "action_type": "Reactivation",
            "priority": "Low",
            "estimated_impact": "5-10% reactivation rate"
        })

    # Save to database
    for rec in recommendations:
        db_rec = Recommendation(
            customer_id=rec["customer_id"],
            customer_name=rec["customer_name"],
            segment_name=rec["segment_name"],
            title=rec["title"],
            description=rec["description"],
            action_type=rec["action_type"],
            priority=rec["priority"],
            estimated_impact=rec["estimated_impact"]
        )
        db.add(db_rec)

    db.commit()

    return [
        {
            "id": f"rec-{i+1}",
            "customer_id": r["customer_id"],
            "customer_name": r["customer_name"],
            "segment_name": r["segment_name"],
            "title": r["title"],
            "description": r["description"],
            "action_type": r["action_type"],
            "priority": r["priority"],
            "estimated_impact": r["estimated_impact"],
            "created_at": datetime.now(timezone.utc)
        }
        for i, r in enumerate(recommendations)
    ]
