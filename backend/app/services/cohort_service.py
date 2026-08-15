from datetime import datetime, timezone
import pandas as pd
from sqlalchemy.orm import Session

from app.models import Customer, Order, CohortData

def calculate_cohort_analysis(db: Session) -> dict:
    customers = db.query(Customer).all()
    orders = db.query(Order).filter(Order.status == "Completed").all()
    
    if not customers or not orders:
        return {"cohorts": [], "avg_retention_by_month": []}

    # First purchase per customer
    cust_first_order = {}
    for o in sorted(orders, key=lambda x: x.order_date):
        if o.customer_id not in cust_first_order:
            cust_first_order[o.customer_id] = o.order_date

    order_records = []
    for o in orders:
        first_date = cust_first_order.get(o.customer_id)
        if not first_date:
            continue
        
        cohort_month = first_date.strftime("%b %Y")
        order_month = o.order_date.strftime("%b %Y")
        
        # Calculate month offset
        month_diff = (o.order_date.year - first_date.year) * 12 + (o.order_date.month - first_date.month)
        
        order_records.append({
            "customer_id": o.customer_id,
            "cohort_month": cohort_month,
            "cohort_sort_key": first_date.strftime("%Y-%m"),
            "order_date": o.order_date,
            "month_offset": month_diff
        })

    df = pd.DataFrame(order_records)
    if df.empty:
        return {"cohorts": [], "avg_retention_by_month": []}

    # Group by cohort and month offset
    cohort_sizes = df.groupby(["cohort_month", "cohort_sort_key"])["customer_id"].nunique().reset_index()
    cohort_sizes.rename(columns={"customer_id": "cohort_size"}, inplace=True)

    activity = df.groupby(["cohort_month", "cohort_sort_key", "month_offset"])["customer_id"].nunique().reset_index()
    activity.rename(columns={"customer_id": "active_users"}, inplace=True)

    merged = pd.merge(activity, cohort_sizes, on=["cohort_month", "cohort_sort_key"])
    merged["retention_rate"] = (merged["active_users"] / merged["cohort_size"]) * 100.0

    # Sort cohorts chronologically
    sorted_cohorts = merged.sort_values(by="cohort_sort_key")
    unique_cohorts = sorted_cohorts[["cohort_month", "cohort_sort_key", "cohort_size"]].drop_duplicates().values

    max_offset = min(6, int(merged["month_offset"].max()) + 1)
    cohort_rows = []
    
    # Clean previous cohort rows in db
    db.query(CohortData).delete()

    for item in unique_cohorts:
        c_month, c_key, c_size = item[0], item[1], int(item[2])
        month_rates = []
        
        for offset in range(max_offset):
            row = merged[(merged["cohort_month"] == c_month) & (merged["month_offset"] == offset)]
            if not row.empty:
                rate = round(float(row["retention_rate"].values[0]), 1)
                month_rates.append(rate)
                
                # Store in DB
                db_cohort = CohortData(
                    cohort_month=c_month,
                    month_offset=offset,
                    cohort_size=c_size,
                    active_customers=int(row["active_users"].values[0]),
                    retention_rate=rate
                )
                db.add(db_cohort)
            else:
                month_rates.append(None)

        cohort_rows.append({
            "cohort_month": c_month,
            "cohort_size": c_size,
            "months": month_rates
        })

    db.commit()

    # Calculate average retention across all cohorts by month offset
    avg_retention = []
    for offset in range(max_offset):
        rates = [r["months"][offset] for r in cohort_rows if r["months"][offset] is not None]
        if rates:
            avg_retention.append(round(sum(rates) / len(rates), 1))
        else:
            avg_retention.append(0.0)

    return {
        "cohorts": cohort_rows,
        "avg_retention_by_month": avg_retention
    }
