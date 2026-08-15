from datetime import datetime, timezone
import pandas as pd
import numpy as np
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models import Customer, Order, Segment

SEGMENT_COLORS = {
    "Champions": "#10b981", # Emerald
    "Loyal Customers": "#3b82f6", # Blue
    "Potential Loyalists": "#06b6d4", # Cyan
    "New Customers": "#8b5cf6", # Purple
    "Promising": "#ec4899", # Pink
    "At Risk": "#f59e0b", # Amber
    "Can't Lose Them": "#ef4444", # Red
    "Hibernating": "#6b7280", # Slate/Gray
    "Lost Customers": "#374151", # Dark Gray
}

SEGMENT_DESCRIPTIONS = {
    "Champions": "Bought recently, buy often and spend the most. Reward them, promote new products.",
    "Loyal Customers": "Spend good money, responsive to promotions. Upsell higher value products.",
    "Potential Loyalists": "Recent customers with average frequency and good spend. Offer loyalty program.",
    "New Customers": "Bought recently, but not frequent yet. Start onboarding and support.",
    "Promising": "Recent shoppers who haven't spent much. Create brand awareness & special offers.",
    "At Risk": "Spent big money and purchased often, but long time ago. Need to bring them back!",
    "Can't Lose Them": "Made big purchases and often, but haven't returned in a long time. High-touch win-back.",
    "Hibernating": "Last purchase was long ago, low spenders and low order count. Offer deep discounts.",
    "Lost Customers": "Lowest recency, frequency and monetary scores. Revive with aggressive campaigns or let go.",
}

def map_rfm_to_segment(r_score: int, f_score: int, m_score: int) -> str:
    rfm = f"{r_score}{f_score}{m_score}"
    
    # Standard RFM segmentation rules
    if r_score in [4, 5] and f_score in [4, 5] and m_score in [4, 5]:
        return "Champions"
    elif r_score in [3, 4, 5] and f_score in [3, 4, 5] and m_score in [3, 4, 5]:
        return "Loyal Customers"
    elif r_score in [4, 5] and f_score in [1, 2, 3] and m_score in [2, 3, 4, 5]:
        return "Potential Loyalists"
    elif r_score in [4, 5] and f_score == 1:
        return "New Customers"
    elif r_score in [3, 4, 5] and f_score in [1, 2] and m_score in [1, 2, 3]:
        return "Promising"
    elif r_score in [2, 3] and f_score in [2, 3, 4, 5] and m_score in [2, 3, 4, 5]:
        return "At Risk"
    elif r_score in [1, 2] and f_score in [4, 5] and m_score in [4, 5]:
        return "Can't Lose Them"
    elif r_score in [1, 2] and f_score in [1, 2, 3]:
        return "Hibernating"
    else:
        return "Lost Customers"

def calculate_rfm_and_segments(db: Session) -> dict:
    customers = db.query(Customer).all()
    if not customers:
        return {"status": "no_customers"}

    orders = db.query(Order).filter(Order.status == "Completed").all()
    
    # Build dataframe of orders
    order_data = []
    for o in orders:
        order_data.append({
            "customer_id": o.customer_id,
            "order_id": o.id,
            "order_date": o.order_date,
            "total_amount": o.total_amount
        })

    snapshot_date = datetime.now(timezone.utc)
    if order_data:
        max_order_date = max(o["order_date"] for o in order_data)
        if max_order_date.tzinfo is None:
            max_order_date = max_order_date.replace(tzinfo=timezone.utc)
        snapshot_date = max(snapshot_date, max_order_date)

    customer_records = []
    for c in customers:
        c_orders = [o for o in order_data if o["customer_id"] == c.id]
        if c_orders:
            last_date = max(o["order_date"] for o in c_orders)
            if last_date.tzinfo is None:
                last_date = last_date.replace(tzinfo=timezone.utc)
            recency = max(0, (snapshot_date - last_date).days)
            frequency = len(c_orders)
            monetary = sum(o["total_amount"] for o in c_orders)
            first_date = min(o["order_date"] for o in c_orders)
            if first_date.tzinfo is None:
                first_date = first_date.replace(tzinfo=timezone.utc)
            lifespan_days = max(1, (last_date - first_date).days)
        else:
            c_signup = c.signup_date
            if c_signup.tzinfo is None:
                c_signup = c_signup.replace(tzinfo=timezone.utc)
            recency = max(0, (snapshot_date - c_signup).days)
            frequency = 0
            monetary = 0.0
            lifespan_days = 0

        customer_records.append({
            "customer_id": c.id,
            "recency": recency,
            "frequency": frequency,
            "monetary": monetary,
            "lifespan_days": lifespan_days
        })

    df = pd.DataFrame(customer_records)

    # Calculate Quintiles (1-5)
    # Recency: lower days = higher score (5)
    df['r_score'] = pd.qcut(df['recency'].rank(method='first'), q=5, labels=[5, 4, 3, 2, 1]).astype(int)
    
    # Frequency & Monetary: higher value = higher score (5)
    # Use rank to prevent duplicate edge issues with duplicate zeros/ones
    df['f_score'] = pd.qcut(df['frequency'].rank(method='first'), q=5, labels=[1, 2, 3, 4, 5]).astype(int)
    df['m_score'] = pd.qcut(df['monetary'].rank(method='first'), q=5, labels=[1, 2, 3, 4, 5]).astype(int)

    df['segment'] = df.apply(lambda row: map_rfm_to_segment(row['r_score'], row['f_score'], row['m_score']), axis=1)

    # Update customer segment in database
    seg_map = dict(zip(df['customer_id'], df['segment']))
    for c in customers:
        if c.id in seg_map:
            c.segment = seg_map[c.id]

    # Calculate Segment table aggregates
    segment_stats = {}
    for seg_name in SEGMENT_COLORS.keys():
        seg_df = df[df['segment'] == seg_name]
        count = len(seg_df)
        total_rev = float(seg_df['monetary'].sum()) if count > 0 else 0.0
        avg_aov = float(total_rev / seg_df['frequency'].sum()) if count > 0 and seg_df['frequency'].sum() > 0 else 0.0
        avg_freq = float(seg_df['frequency'].mean()) if count > 0 else 0.0
        # Churn proxy: customers inactive for > 90 days
        churned_count = len(seg_df[seg_df['recency'] > 90])
        churn_rate = float((churned_count / count) * 100.0) if count > 0 else 0.0
        avg_lifespan = float(seg_df['lifespan_days'].mean()) if count > 0 else 0.0

        segment_stats[seg_name] = {
            "customer_count": count,
            "total_revenue": round(total_rev, 2),
            "avg_order_value": round(avg_aov, 2),
            "purchase_frequency": round(avg_freq, 2),
            "churn_rate": round(churn_rate, 1),
            "avg_lifespan_days": round(avg_lifespan, 1),
            "color": SEGMENT_COLORS[seg_name],
            "description": SEGMENT_DESCRIPTIONS[seg_name]
        }

        # Upsert Segment row
        seg_obj = db.query(Segment).filter(Segment.name == seg_name).first()
        if not seg_obj:
            seg_obj = Segment(name=seg_name)
            db.add(seg_obj)
        
        seg_obj.description = SEGMENT_DESCRIPTIONS[seg_name]
        seg_obj.customer_count = count
        seg_obj.total_revenue = round(total_rev, 2)
        seg_obj.avg_order_value = round(avg_aov, 2)
        seg_obj.purchase_frequency = round(avg_freq, 2)
        seg_obj.churn_rate = round(churn_rate, 1)
        seg_obj.avg_lifespan_days = round(avg_lifespan, 1)
        seg_obj.color = SEGMENT_COLORS[seg_name]
        seg_obj.updated_at = datetime.now(timezone.utc)

    db.commit()
    return segment_stats
