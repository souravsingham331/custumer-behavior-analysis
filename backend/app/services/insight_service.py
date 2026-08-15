from datetime import datetime, timezone
import pandas as pd
from sqlalchemy.orm import Session

from app.models import Customer, Order, OrderItem, SupportTicket, ChurnPrediction, Segment, Insight

def generate_business_insights(db: Session) -> list[dict]:
    customers = db.query(Customer).all()
    orders = db.query(Order).filter(Order.status == "Completed").all()
    predictions = db.query(ChurnPrediction).all()
    segments = db.query(Segment).all()
    tickets = db.query(SupportTicket).all()
    order_items = db.query(OrderItem).all()

    if not customers or not orders:
        return []

    # Clear old insights
    db.query(Insight).delete()

    insights = []

    # 1. Channel Performance Insight
    cust_orders = {c.id: [o for o in orders if o.customer_id == c.id] for c in customers}
    channel_stats = {}
    for c in customers:
        ch = c.acquisition_channel
        c_os = cust_orders.get(c.id, [])
        is_repeat = len(c_os) > 1
        total_spend = sum(o.total_amount for o in c_os)
        
        if ch not in channel_stats:
            channel_stats[ch] = {"count": 0, "repeats": 0, "spend": 0.0}
        channel_stats[ch]["count"] += 1
        if is_repeat:
            channel_stats[ch]["repeats"] += 1
        channel_stats[ch]["spend"] += total_spend

    if channel_stats:
        best_channel = max(channel_stats.items(), key=lambda x: (x[1]["repeats"] / x[1]["count"]) if x[1]["count"] > 0 else 0)
        best_retention = round((best_channel[1]["repeats"] / best_channel[1]["count"] * 100), 1) if best_channel[1]["count"] > 0 else 0
        overall_repeat_rate = round(sum(cs["repeats"] for cs in channel_stats.values()) / len(customers) * 100, 1)
        diff_pct = round(best_retention - overall_repeat_rate, 1)

        insights.append({
            "title": f"'{best_channel[0]}' is your highest retention acquisition channel",
            "explanation": f"Customers acquired through {best_channel[0]} achieve a {best_retention}% repeat purchase rate, outperforming the baseline average by +{diff_pct}%.",
            "supporting_metric": f"{best_retention}% Repeat Rate (+{diff_pct}% vs avg)",
            "business_impact": "Lower customer acquisition cost and higher lifetime value per acquired customer.",
            "suggested_action": f"Reallocate 15-20% of low-performing ad spend into {best_channel[0]} acquisition campaigns and referral bonuses.",
            "category": "Acquisition",
            "severity": "high"
        })

    # 2. At-Risk & Churn Exposure Insight
    high_risk_preds = [p for p in predictions if p.risk_level == "High"]
    high_risk_cust_ids = {p.customer_id for p in high_risk_preds}
    at_risk_revenue = sum(sum(o.total_amount for o in cust_orders.get(cid, [])) for cid in high_risk_cust_ids)

    if high_risk_preds:
        insights.append({
            "title": f"${int(at_risk_revenue):,} in potential revenue at immediate risk of churn",
            "explanation": f"There are {len(high_risk_preds)} customers classified in the High Churn Risk tier who generated substantial historical revenue but haven't purchased recently.",
            "supporting_metric": f"{len(high_risk_preds)} High Risk Customers (${int(at_risk_revenue):,} total spend)",
            "business_impact": f"Risk of losing up to ${int(at_risk_revenue):,} in annualized recurring sales if accounts lapse permanently.",
            "suggested_action": "Deploy automated re-engagement workflows offering personalized discounts or high-touch concierge support to the top 20 at-risk accounts.",
            "category": "Churn",
            "severity": "high"
        })

    # 3. First-time vs Returning Customer AOV Expansion
    first_order_amounts = []
    repeat_order_amounts = []
    for c_id, c_os in cust_orders.items():
        if c_os:
            sorted_os = sorted(c_os, key=lambda x: x.order_date)
            first_order_amounts.append(sorted_os[0].total_amount)
            if len(sorted_os) > 1:
                repeat_order_amounts.extend([o.total_amount for o in sorted_os[1:]])

    if first_order_amounts and repeat_order_amounts:
        avg_first_aov = sum(first_order_amounts) / len(first_order_amounts)
        avg_repeat_aov = sum(repeat_order_amounts) / len(repeat_order_amounts)
        aov_growth = round(((avg_repeat_aov - avg_first_aov) / avg_first_aov) * 100, 1)

        insights.append({
            "title": f"Returning customers spend {abs(aov_growth)}% {'more' if aov_growth >= 0 else 'less'} per order",
            "explanation": f"Average order value grows from ${round(avg_first_aov, 2)} on first purchases to ${round(avg_repeat_aov, 2)} on subsequent repeat orders.",
            "supporting_metric": f"+{aov_growth}% AOV expansion on 2nd+ orders",
            "business_impact": "Accelerates profitability per customer after crossing the second order milestone.",
            "suggested_action": "Implement a 'Second Purchase Fast-Track' incentive with post-purchase cross-sell emails sent 7-14 days after delivery.",
            "category": "Revenue",
            "severity": "medium"
        })

    # 4. Top Category CLV Contribution
    if order_items:
        cat_order_map = {}
        for item in order_items:
            cat_order_map.setdefault(item.category, set()).add(item.order_id)
        
        cat_revenues = {}
        for item in order_items:
            cat_revenues[item.category] = cat_revenues.get(item.category, 0.0) + item.total_price
        
        top_cat = max(cat_revenues.items(), key=lambda x: x[1])
        insights.append({
            "title": f"'{top_cat[0]}' generates the highest category revenue and repeat volume",
            "explanation": f"Products in the {top_cat[0]} category account for ${int(top_cat[1]):,} in sales across {len(cat_order_map.get(top_cat[0], []))} customer orders.",
            "supporting_metric": f"${int(top_cat[1]):,} Total Revenue",
            "business_impact": "Primary revenue driver and key anchor for customer retention.",
            "suggested_action": f"Expand product bundles in {top_cat[0]} and feature them prominently on landing pages for new signups.",
            "category": "Product",
            "severity": "medium"
        })

    # 5. Support Friction & Churn Impact
    if tickets:
        ticket_cust_ids = {t.customer_id for t in tickets}
        ticket_churn_rate = len(ticket_cust_ids.intersection(high_risk_cust_ids)) / len(ticket_cust_ids) if ticket_cust_ids else 0.0
        no_ticket_cust_ids = set(cust_orders.keys()) - ticket_cust_ids
        no_ticket_churn_rate = len(no_ticket_cust_ids.intersection(high_risk_cust_ids)) / len(no_ticket_cust_ids) if no_ticket_cust_ids else 0.0

        if ticket_churn_rate > no_ticket_churn_rate:
            churn_multiplier = round(ticket_churn_rate / (no_ticket_churn_rate + 1e-4), 1)
            insights.append({
                "title": f"Support tickets correlate with {churn_multiplier}x higher churn risk",
                "explanation": f"Customers who had to file support or resolution tickets have a {round(ticket_churn_rate*100, 1)}% churn rate compared to {round(no_ticket_churn_rate*100, 1)}% for customers without support tickets.",
                "supporting_metric": f"{churn_multiplier}x Higher Churn Rate for ticketed users",
                "business_impact": "Poor post-purchase experience directly causes customer abandonment.",
                "suggested_action": "Establish an automated CSAT follow-up and instant apology credit for tickets taking over 24 hours to resolve.",
                "category": "Retention",
                "severity": "high"
            })

    # Save to database
    for ins in insights:
        db_insight = Insight(
            title=ins["title"],
            explanation=ins["explanation"],
            supporting_metric=ins["supporting_metric"],
            business_impact=ins["business_impact"],
            suggested_action=ins["suggested_action"],
            category=ins["category"],
            severity=ins["severity"]
        )
        db.add(db_insight)

    db.commit()

    return [
        {
            "id": f"ins-{i+1}",
            "title": ins["title"],
            "explanation": ins["explanation"],
            "supporting_metric": ins["supporting_metric"],
            "business_impact": ins["business_impact"],
            "suggested_action": ins["suggested_action"],
            "category": ins["category"],
            "severity": ins["severity"],
            "created_at": datetime.now(timezone.utc)
        }
        for i, ins in enumerate(insights)
    ]
