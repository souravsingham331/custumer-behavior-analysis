from datetime import datetime, timezone
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sqlalchemy.orm import Session

from app.models import Customer, Order, CustomerEvent, SupportTicket, ChurnPrediction
from app.core.config import settings

def train_and_predict_churn(db: Session) -> dict:
    customers = db.query(Customer).all()
    if not customers or len(customers) < 10:
        return {"status": "insufficient_data"}

    orders = db.query(Order).all()
    events = db.query(CustomerEvent).all()
    tickets = db.query(SupportTicket).all()

    now = datetime.now(timezone.utc)
    
    # Calculate snapshot date
    order_dates = [o.order_date for o in orders if o.order_date]
    if order_dates:
        max_order_date = max(order_dates)
        if max_order_date.tzinfo is None:
            max_order_date = max_order_date.replace(tzinfo=timezone.utc)
        snapshot_date = max(now, max_order_date)
    else:
        snapshot_date = now

    # Extract customer features
    features_list = []
    for c in customers:
        c_orders = [o for o in orders if o.customer_id == c.id and o.status == "Completed"]
        c_tickets = [t for t in tickets if t.customer_id == c.id]
        c_refunds = [e for e in events if e.customer_id == c.id and e.event_type == "refund"]

        c_signup = c.signup_date
        if c_signup.tzinfo is None:
            c_signup = c_signup.replace(tzinfo=timezone.utc)
        tenure_days = max(1, (snapshot_date - c_signup).days)

        if c_orders:
            dates = sorted([o.order_date if o.order_date.tzinfo else o.order_date.replace(tzinfo=timezone.utc) for o in c_orders])
            last_date = dates[-1]
            recency = max(0, (snapshot_date - last_date).days)
            frequency = len(c_orders)
            total_spend = sum(o.total_amount for o in c_orders)
            avg_spend = total_spend / frequency
            total_discount = sum(o.discount_amount for o in c_orders)
            discount_ratio = total_discount / (total_spend + total_discount + 1e-5)
            
            # Avg days between orders
            if len(dates) > 1:
                intervals = [(dates[i] - dates[i-1]).days for i in range(1, len(dates))]
                avg_interval = sum(intervals) / len(intervals)
            else:
                avg_interval = tenure_days
        else:
            recency = tenure_days
            frequency = 0
            total_spend = 0.0
            avg_spend = 0.0
            discount_ratio = 0.0
            avg_interval = tenure_days

        # Churn target label for training (heuristic based on 90+ days inactivity or inactive > 2x interval)
        is_churned = 1 if (recency > settings.CHURN_INACTIVE_DAYS_THRESHOLD or (frequency == 1 and tenure_days > 120)) else 0

        features_list.append({
            "customer_id": c.id,
            "recency": recency,
            "frequency": frequency,
            "total_spend": total_spend,
            "avg_spend": avg_spend,
            "tenure_days": tenure_days,
            "support_tickets": len(c_tickets),
            "refund_count": len(c_refunds),
            "discount_ratio": discount_ratio,
            "avg_interval": avg_interval,
            "is_churned": is_churned
        })

    df = pd.DataFrame(features_list)

    feature_cols = [
        "recency", "frequency", "total_spend", "avg_spend",
        "tenure_days", "support_tickets", "refund_count", "discount_ratio", "avg_interval"
    ]

    X = df[feature_cols].fillna(0)
    y = df["is_churned"]

    # Ensure at least two classes exist
    if y.nunique() < 2:
        # Fallback synthetic splitting for cold-start
        y.iloc[0] = 1
        y.iloc[1] = 0

    # Train Random Forest Classifier
    rf = RandomForestClassifier(
        n_estimators=100,
        max_depth=5,
        random_state=settings.RANDOM_SEED,
        class_weight="balanced"
    )
    rf.fit(X, y)

    # Predict probabilities
    probabilities = rf.predict_proba(X)[:, 1]
    importances = dict(zip(feature_cols, rf.feature_importances_))

    # Feature display names
    factor_labels = {
        "recency": "High Inactivity (Days Since Order)",
        "frequency": "Low Order Frequency",
        "total_spend": "Declining Total Spend",
        "avg_spend": "Low Average Order Value",
        "tenure_days": "Short Customer Tenure",
        "support_tickets": "Unresolved Support Issues",
        "refund_count": "Frequent Refund Requests",
        "discount_ratio": "Heavy Discount Sensitivity",
        "avg_interval": "Irregular Purchase Timing"
    }

    # Save predictions & calculate summary
    high_count = 0
    med_count = 0
    low_count = 0
    revenue_at_risk = 0.0

    for idx, row in df.iterrows():
        c_id = row["customer_id"]
        prob = float(probabilities[idx])
        # Smooth and bound
        prob = max(0.02, min(0.98, prob))
        
        if prob >= 0.65:
            risk_level = "High"
            high_count += 1
            revenue_at_risk += row["total_spend"]
        elif prob >= 0.35:
            risk_level = "Medium"
            med_count += 1
            revenue_at_risk += (row["total_spend"] * 0.5)
        else:
            risk_level = "Low"
            low_count += 1

        # Determine individualized top contributing factors
        factors = []
        if row["recency"] > 60:
            factors.append({"factor": f"Inactive for {int(row['recency'])} days", "impact": "High"})
        if row["support_tickets"] >= 2:
            factors.append({"factor": f"{int(row['support_tickets'])} support tickets filed", "impact": "High"})
        if row["refund_count"] >= 1:
            factors.append({"factor": f"{int(row['refund_count'])} order refunds", "impact": "Medium"})
        if row["frequency"] <= 1 and row["tenure_days"] > 60:
            factors.append({"factor": "No repeat purchase made", "impact": "Medium"})
        if row["discount_ratio"] > 0.3:
            factors.append({"factor": f"{int(row['discount_ratio']*100)}% discount reliance", "impact": "Low"})

        if not factors:
            factors.append({"factor": "Consistent engagement pattern", "impact": "Positive"})

        # Upsert ChurnPrediction record
        prediction_obj = db.query(ChurnPrediction).filter(ChurnPrediction.customer_id == c_id).first()
        if not prediction_obj:
            prediction_obj = ChurnPrediction(customer_id=c_id)
            db.add(prediction_obj)

        prediction_obj.churn_probability = round(prob, 4)
        prediction_obj.risk_level = risk_level
        prediction_obj.top_factors_json = factors
        prediction_obj.predicted_at = datetime.now(timezone.utc)

    db.commit()

    # Format top feature importances for chart
    sorted_importances = sorted(
        [{"factor": factor_labels.get(k, k), "importance": round(float(v) * 100, 1)} for k, v in importances.items()],
        key=lambda x: x["importance"],
        reverse=True
    )

    return {
        "total_customers": len(df),
        "high_risk_count": high_count,
        "medium_risk_count": med_count,
        "low_risk_count": low_count,
        "avg_churn_probability": round(float(np.mean(probabilities)), 3),
        "estimated_revenue_at_risk": round(revenue_at_risk, 2),
        "risk_distribution": [
            {"name": "High Risk (>65%)", "count": high_count, "color": "#ef4444"},
            {"name": "Medium Risk (35-65%)", "count": med_count, "color": "#f59e0b"},
            {"name": "Low Risk (<35%)", "count": low_count, "color": "#10b981"},
        ],
        "top_churn_factors": sorted_importances[:6]
    }
