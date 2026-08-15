from datetime import datetime, timezone
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc, asc

from app.core.database import get_db
from app.models import Customer, Order, OrderItem, CustomerEvent, ChurnPrediction, CustomerCLV, SupportTicket
from app.schemas import CustomerListItem, CustomerDetailOut, CustomerEventOut, OrderOut, OrderItemOut

router = APIRouter(prefix="/customers", tags=["Customers"])

@router.get("", response_model=dict)
def list_customers(
    search: Optional[str] = None,
    segment: Optional[str] = None,
    country: Optional[str] = None,
    channel: Optional[str] = None,
    risk_level: Optional[str] = None,
    sort_by: str = "total_spend", # total_spend, signup_date, last_order_date, churn_probability, predicted_clv
    sort_dir: str = "desc",
    page: int = 1,
    page_size: int = 20,
    db: Session = Depends(get_db)
):
    query = db.query(Customer)

    if search:
        s = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Customer.name.ilike(s),
                Customer.email.ilike(s),
                Customer.customer_key.ilike(s),
                Customer.city.ilike(s)
            )
        )
    if segment:
        query = query.filter(Customer.segment == segment)
    if country:
        query = query.filter(Customer.country == country)
    if channel:
        query = query.filter(Customer.acquisition_channel == channel)

    all_matching = query.all()
    total_count = len(all_matching)

    # Collect customer IDs
    matching_ids = [c.id for c in all_matching]

    # Pre-fetch orders, predictions, clvs
    orders = db.query(Order).filter(Order.customer_id.in_(matching_ids), Order.status == "Completed").all()
    predictions = {p.customer_id: p for p in db.query(ChurnPrediction).filter(ChurnPrediction.customer_id.in_(matching_ids)).all()}
    clvs = {c.customer_id: c for c in db.query(CustomerCLV).filter(CustomerCLV.customer_id.in_(matching_ids)).all()}

    # Group orders
    cust_orders = {}
    for o in orders:
        cust_orders.setdefault(o.customer_id, []).append(o)

    now = datetime.now(timezone.utc)

    # Build customer list items
    items = []
    for c in all_matching:
        c_os = cust_orders.get(c.id, [])
        pred = predictions.get(c.id)
        clv_obj = clvs.get(c.id)

        tot_spend = sum(o.total_amount for o in c_os)
        tot_orders = len(c_os)
        avg_aov = (tot_spend / tot_orders) if tot_orders > 0 else 0.0

        if c_os:
            dates = sorted([o.order_date.replace(tzinfo=timezone.utc) if o.order_date.tzinfo is None else o.order_date for o in c_os])
            last_date = dates[-1]
            days_since = max(0, (now - last_date).days)
        else:
            last_date = None
            days_since = None

        churn_risk = pred.risk_level if pred else "Low"
        churn_prob = pred.churn_probability if pred else 0.1
        pred_clv = clv_obj.predicted_clv if clv_obj else tot_spend

        if risk_level and churn_risk != risk_level:
            continue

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
            "days_since_last_order": days_since,
            "churn_risk_level": churn_risk,
            "churn_probability": churn_prob,
            "predicted_clv": round(pred_clv, 2)
        })

    # Sort
    reverse = (sort_dir.lower() == "desc")
    if sort_by == "total_spend":
        items.sort(key=lambda x: x["total_spend"], reverse=reverse)
    elif sort_by == "signup_date":
        items.sort(key=lambda x: x["signup_date"], reverse=reverse)
    elif sort_by == "churn_probability":
        items.sort(key=lambda x: x["churn_probability"], reverse=reverse)
    elif sort_by == "predicted_clv":
        items.sort(key=lambda x: x["predicted_clv"], reverse=reverse)
    elif sort_by == "total_orders":
        items.sort(key=lambda x: x["total_orders"], reverse=reverse)

    filtered_total = len(items)
    start_idx = (page - 1) * page_size
    paginated_items = items[start_idx : start_idx + page_size]

    return {
        "items": paginated_items,
        "total": filtered_total,
        "page": page,
        "page_size": page_size,
        "total_pages": (filtered_total + page_size - 1) // page_size if page_size > 0 else 1
    }

@router.get("/{id}", response_model=CustomerDetailOut)
def get_customer_detail(id: str, db: Session = Depends(get_db)):
    # Support lookup by UUID or customer_key (e.g. CUST-1001)
    customer = db.query(Customer).filter(or_(Customer.id == id, Customer.customer_key == id)).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    orders = db.query(Order).filter(Order.customer_id == customer.id).order_date_desc = db.query(Order).filter(Order.customer_id == customer.id).order_by(desc(Order.order_date)).all()
    events = db.query(CustomerEvent).filter(CustomerEvent.customer_id == customer.id).order_by(desc(CustomerEvent.event_date)).all()
    pred = db.query(ChurnPrediction).filter(ChurnPrediction.customer_id == customer.id).first()
    clv_obj = db.query(CustomerCLV).filter(CustomerCLV.customer_id == customer.id).first()

    completed_orders = [o for o in orders if o.status == "Completed"]
    tot_spend = sum(o.total_amount for o in completed_orders)
    tot_orders = len(completed_orders)
    avg_aov = (tot_spend / tot_orders) if tot_orders > 0 else 0.0

    now = datetime.now(timezone.utc)
    if completed_orders:
        dates = sorted([o.order_date.replace(tzinfo=timezone.utc) if o.order_date.tzinfo is None else o.order_date for o in completed_orders])
        last_date = dates[-1]
        days_since = max(0, (now - last_date).days)
        tenure_months = max(1, (now - (customer.signup_date.replace(tzinfo=timezone.utc) if customer.signup_date.tzinfo is None else customer.signup_date)).days / 30)
        purchase_freq = tot_orders / tenure_months
    else:
        last_date = None
        days_since = None
        purchase_freq = 0.0

    # Format orders with items
    orders_out = []
    for o in orders:
        items_out = [
            OrderItemOut(
                id=item.id,
                product_name=item.product_name,
                category=item.category,
                quantity=item.quantity,
                unit_price=item.unit_price,
                discount=item.discount,
                total_price=item.total_price
            )
            for item in o.items
        ]
        orders_out.append(OrderOut(
            id=o.id,
            order_key=o.order_key,
            order_date=o.order_date,
            status=o.status,
            total_amount=o.total_amount,
            discount_amount=o.discount_amount,
            payment_method=o.payment_method,
            shipping_country=o.shipping_country,
            items=items_out
        ))

    # Format timeline
    timeline_out = [
        CustomerEventOut(
            id=e.id,
            event_type=e.event_type,
            title=e.title,
            description=e.description,
            event_date=e.event_date,
            metadata_json=e.metadata_json
        )
        for e in events
    ]

    return CustomerDetailOut(
        id=customer.id,
        customer_key=customer.customer_key,
        name=customer.name,
        email=customer.email,
        country=customer.country,
        city=customer.city,
        signup_date=customer.signup_date,
        acquisition_channel=customer.acquisition_channel,
        segment=customer.segment,
        total_orders=tot_orders,
        total_spend=round(tot_spend, 2),
        avg_order_value=round(avg_aov, 2),
        purchase_frequency=round(purchase_freq, 2),
        last_order_date=last_date,
        days_since_last_order=days_since,
        historical_clv=round(clv_obj.historical_clv, 2) if clv_obj else round(tot_spend, 2),
        predicted_clv=round(clv_obj.predicted_clv, 2) if clv_obj else round(tot_spend * 1.5, 2),
        churn_probability=round(pred.churn_probability, 4) if pred else 0.1,
        churn_risk_level=pred.risk_level if pred else "Low",
        churn_factors=pred.top_factors_json if pred else [],
        timeline=timeline_out,
        orders=orders_out
    )
