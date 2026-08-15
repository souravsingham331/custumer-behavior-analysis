from datetime import datetime, timezone
import io
import pandas as pd
from sqlalchemy.orm import Session
from dateutil import parser as date_parser

from app.models import (
    Customer, Category, Product, Order, OrderItem,
    CustomerEvent, DataImport, AuditLog
)
from app.services.rfm_service import calculate_rfm_and_segments
from app.services.churn_service import train_and_predict_churn
from app.services.clv_service import calculate_clv
from app.services.cohort_service import calculate_cohort_analysis
from app.services.insight_service import generate_business_insights
from app.services.recommendation_service import generate_recommendations

REQUIRED_COLUMNS = [
    "customer_id", "customer_name", "email", "country",
    "order_id", "order_date", "product_name", "category", "unit_price"
]

def validate_csv(file_content: bytes) -> dict:
    try:
        df = pd.read_csv(io.BytesIO(file_content))
    except Exception as e:
        return {
            "is_valid": False,
            "total_rows": 0,
            "valid_rows": 0,
            "duplicate_rows": 0,
            "missing_fields_count": 0,
            "detected_columns": [],
            "sample_preview": [],
            "errors": [f"CSV Parse Error: {str(e)}"]
        }

    detected_cols = [str(c).strip().lower() for c in df.columns]
    df.columns = detected_cols

    errors = []
    missing_required = [rc for rc in REQUIRED_COLUMNS if rc not in detected_cols]
    if missing_required:
        errors.append(f"Missing required columns: {', '.join(missing_required)}")

    total_rows = len(df)
    duplicate_rows = int(df.duplicated().sum())
    missing_fields_count = int(df[list(set(detected_cols).intersection(REQUIRED_COLUMNS))].isna().sum().sum())

    sample_preview = df.head(5).fillna("").to_dict(orient="records")

    return {
        "is_valid": len(errors) == 0,
        "total_rows": total_rows,
        "valid_rows": max(0, total_rows - duplicate_rows - missing_fields_count),
        "duplicate_rows": duplicate_rows,
        "missing_fields_count": missing_fields_count,
        "detected_columns": detected_cols,
        "sample_preview": sample_preview,
        "errors": errors
    }

def import_csv_data(db: Session, file_content: bytes, filename: str, user_email: str = "admin@analytics.com") -> dict:
    df = pd.read_csv(io.BytesIO(file_content))
    df.columns = [str(c).strip().lower() for c in df.columns]

    # Deduplicate
    df = df.drop_duplicates()

    import_log = DataImport(
        filename=filename,
        row_count=len(df),
        imported_rows=0,
        status="Processing"
    )
    db.add(import_log)
    db.commit()

    imported_count = 0
    categories_cache = {c.name: c for c in db.query(Category).all()}
    products_cache = {p.name: p for p in db.query(Product).all()}
    customers_cache = {c.customer_key: c for c in db.query(Customer).all()}
    orders_cache = {o.order_key: o for o in db.query(Order).all()}

    try:
        for _, row in df.iterrows():
            # 1. Category
            cat_name = str(row.get("category", "General")).strip() or "General"
            if cat_name not in categories_cache:
                cat = Category(name=cat_name, description=f"{cat_name} product category")
                db.add(cat)
                db.flush()
                categories_cache[cat_name] = cat
            cat_obj = categories_cache[cat_name]

            # 2. Product
            prod_name = str(row.get("product_name", "Unknown Product")).strip()
            unit_price = float(row.get("unit_price", 10.0))
            if prod_name not in products_cache:
                p_key = str(row.get("product_id", f"PROD-{len(products_cache)+1000}"))
                prod = Product(
                    product_key=p_key,
                    name=prod_name,
                    category_id=cat_obj.id,
                    category_name=cat_name,
                    unit_price=unit_price,
                    unit_cost=unit_price * 0.45
                )
                db.add(prod)
                db.flush()
                products_cache[prod_name] = prod
            prod_obj = products_cache[prod_name]

            # 3. Customer
            cust_key = str(row.get("customer_id", f"CUST-{len(customers_cache)+1000}")).strip()
            if cust_key not in customers_cache:
                cust_name = str(row.get("customer_name", f"Customer {cust_key}"))
                email = str(row.get("email", f"{cust_key.lower()}@example.com"))
                country = str(row.get("country", "United States"))
                city = str(row.get("city", "New York"))
                channel = str(row.get("acquisition_channel", "Organic"))
                
                signup_raw = row.get("signup_date")
                if pd.isna(signup_raw) or not signup_raw:
                    signup_dt = datetime.now(timezone.utc)
                else:
                    try:
                        signup_dt = date_parser.parse(str(signup_raw))
                    except Exception:
                        signup_dt = datetime.now(timezone.utc)

                cust = Customer(
                    customer_key=cust_key,
                    name=cust_name,
                    email=email,
                    country=country,
                    city=city,
                    signup_date=signup_dt,
                    acquisition_channel=channel,
                    segment="New Customers"
                )
                db.add(cust)
                db.flush()
                customers_cache[cust_key] = cust
                
                # Event
                db.add(CustomerEvent(
                    customer_id=cust.id,
                    event_type="signup",
                    title="Customer Created via CSV Import",
                    event_date=signup_dt
                ))
            cust_obj = customers_cache[cust_key]

            # 4. Order
            order_key = str(row.get("order_id", f"ORD-{len(orders_cache)+10000}")).strip()
            qty = int(row.get("quantity", 1))
            disc = float(row.get("discount", 0.0))
            item_total = max(0.0, (unit_price * qty) - disc)

            if order_key not in orders_cache:
                order_date_raw = row.get("order_date")
                if pd.isna(order_date_raw) or not order_date_raw:
                    order_dt = datetime.now(timezone.utc)
                else:
                    try:
                        order_dt = date_parser.parse(str(order_date_raw))
                    except Exception:
                        order_dt = datetime.now(timezone.utc)

                pay_method = str(row.get("payment_method", "Credit Card"))
                order = Order(
                    order_key=order_key,
                    customer_id=cust_obj.id,
                    order_date=order_dt,
                    status="Completed",
                    total_amount=item_total,
                    discount_amount=disc,
                    payment_method=pay_method,
                    shipping_country=cust_obj.country
                )
                db.add(order)
                db.flush()
                orders_cache[order_key] = order

                # Event
                db.add(CustomerEvent(
                    customer_id=cust_obj.id,
                    event_type="purchase",
                    title=f"Order #{order_key} Imported",
                    event_date=order_dt
                ))
            else:
                order = orders_cache[order_key]
                order.total_amount += item_total
                order.discount_amount += disc

            # 5. Order Item
            order_item = OrderItem(
                order_id=order.id,
                product_id=prod_obj.id,
                product_name=prod_obj.name,
                category=cat_name,
                quantity=qty,
                unit_price=unit_price,
                discount=disc,
                total_price=item_total
            )
            db.add(order_item)
            imported_count += 1

        import_log.status = "Completed"
        import_log.imported_rows = imported_count
        db.add(AuditLog(
            user_email=user_email,
            action="CSV_IMPORT",
            details=f"Imported {imported_count} rows from {filename}"
        ))
        db.commit()

        # Recalculate all analytics
        calculate_rfm_and_segments(db)
        train_and_predict_churn(db)
        calculate_clv(db)
        calculate_cohort_analysis(db)
        generate_business_insights(db)
        generate_recommendations(db)

        return {
            "status": "success",
            "imported_rows": imported_count,
            "filename": filename
        }

    except Exception as e:
        db.rollback()
        import_log.status = "Failed"
        import_log.error_details = {"error": str(e)}
        db.commit()
        raise e
