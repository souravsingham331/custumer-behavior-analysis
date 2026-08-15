import random
from datetime import datetime, timedelta, timezone
import uuid
from sqlalchemy.orm import Session

from app.core.security import get_password_hash
from app.models import (
    User, Customer, Category, Product, Order, OrderItem,
    CustomerEvent, SupportTicket, DataImport, AuditLog
)
from app.services.rfm_service import calculate_rfm_and_segments
from app.services.churn_service import train_and_predict_churn
from app.services.clv_service import calculate_clv
from app.services.cohort_service import calculate_cohort_analysis
from app.services.basket_service import calculate_product_and_basket_analytics
from app.services.insight_service import generate_business_insights
from app.services.recommendation_service import generate_recommendations

COUNTRIES = [
    "United States", "United Kingdom", "Germany", "France",
    "Canada", "Australia", "Japan", "Netherlands"
]

CITIES_BY_COUNTRY = {
    "United States": ["New York", "San Francisco", "Austin", "Chicago", "Seattle"],
    "United Kingdom": ["London", "Manchester", "Edinburgh", "Bristol"],
    "Germany": ["Berlin", "Munich", "Hamburg", "Frankfurt"],
    "France": ["Paris", "Lyon", "Marseille", "Bordeaux"],
    "Canada": ["Toronto", "Vancouver", "Montreal", "Calgary"],
    "Australia": ["Sydney", "Melbourne", "Brisbane", "Perth"],
    "Japan": ["Tokyo", "Osaka", "Kyoto", "Fukuoka"],
    "Netherlands": ["Amsterdam", "Rotterdam", "Utrecht", "The Hague"]
}

CHANNELS = ["Organic", "Paid Search", "Social", "Referral", "Email", "Direct"]
PAYMENT_METHODS = ["Credit Card", "PayPal", "Apple Pay", "Bank Transfer"]

CATEGORIES = [
    ("Electronics", "Smart gadgets, headphones, wearables and tech accessories"),
    ("Apparel & Fashion", "Premium clothing, footwear and accessories"),
    ("Home & Kitchen", "Modern home appliances, cookware and decor"),
    ("Health & Wellness", "Nutritional supplements, fitness gear and wellness tech"),
    ("Beauty & Skincare", "Organic skincare, fragrances and self-care essentials"),
    ("Sports & Outdoors", "Athletic equipment, camping gear and activewear")
]

PRODUCTS = [
    # Electronics
    ("Noise-Cancelling Headphones Pro", "Electronics", 249.99, 110.00),
    ("Wireless Charging Pad 3-in-1", "Electronics", 49.99, 18.00),
    ("Smart Fitness Watch Series 5", "Electronics", 199.99, 85.00),
    ("Ultra HD Webcam 4K", "Electronics", 129.99, 52.00),
    ("Portable Bluetooth Speaker IPX7", "Electronics", 79.99, 32.00),
    ("Mechanical Gaming Keyboard", "Electronics", 119.99, 48.00),
    ("Ergonomic Vertical Mouse", "Electronics", 59.99, 22.00),
    
    # Apparel
    ("Merino Wool Crewneck Sweater", "Apparel & Fashion", 110.00, 42.00),
    ("Water-Resistant Commuter Jacket", "Apparel & Fashion", 165.00, 68.00),
    ("Performance Stretch Denim", "Apparel & Fashion", 95.00, 36.00),
    ("Breathable Running Shoes", "Apparel & Fashion", 130.00, 50.00),
    ("Organic Cotton Heavyweight Tee", "Apparel & Fashion", 38.00, 12.00),
    ("All-Weather Leather Boots", "Apparel & Fashion", 185.00, 75.00),
    
    # Home & Kitchen
    ("Precision Pour-Over Coffee Kettle", "Home & Kitchen", 75.00, 28.00),
    ("Smart Air Purifier HEPA 13", "Home & Kitchen", 189.99, 78.00),
    ("Cast Iron Dutch Oven 6-Qt", "Home & Kitchen", 120.00, 45.00),
    ("Chef's Damascus Steel Knife Set", "Home & Kitchen", 149.99, 58.00),
    ("Ultrasonic Aromatherapy Diffuser", "Home & Kitchen", 42.00, 14.00),
    
    # Health & Wellness
    ("Organic Plant Protein Powder (1kg)", "Health & Wellness", 44.99, 16.00),
    ("Deep Tissue Massage Gun", "Health & Wellness", 139.99, 54.00),
    ("High-Density Yoga Mat with Strap", "Health & Wellness", 55.00, 19.00),
    ("Daily Multivitamin & Omega-3 Pack", "Health & Wellness", 32.00, 10.00),
    ("Adjustable Dumbbell Set 50lbs", "Health & Wellness", 220.00, 95.00),
    
    # Beauty & Skincare
    ("Hydrating Hyaluronic Acid Serum", "Beauty & Skincare", 48.00, 14.00),
    ("Gentle Exfoliating Cleanser", "Beauty & Skincare", 34.00, 10.00),
    ("Botanical Facial Oil Elixir", "Beauty & Skincare", 62.00, 20.00),
    ("Mineral Sunscreen SPF 50", "Beauty & Skincare", 28.00, 8.50),
    
    # Sports & Outdoors
    ("Ultralight 2-Person Backpacking Tent", "Sports & Outdoors", 229.99, 98.00),
    ("Insulated Stainless Steel Water Bottle 32oz", "Sports & Outdoors", 35.00, 11.00),
    ("Trekking Poles Carbon Fiber", "Sports & Outdoors", 68.00, 24.00),
    ("Compact Camping Stove System", "Sports & Outdoors", 89.99, 34.00),
]

FIRST_NAMES = [
    "Alexander", "Sophia", "Ethan", "Emma", "Liam", "Olivia", "Noah", "Ava",
    "Lucas", "Isabella", "Mason", "Mia", "Oliver", "Charlotte", "Elijah", "Amelia",
    "James", "Harper", "Benjamin", "Evelyn", "Daniel", "Abigail", "Matthew", "Emily",
    "Henry", "Ella", "Jackson", "Elizabeth", "Sebastian", "Camila", "Jack", "Luna",
    "Aiden", "Sofia", "Owen", "Avery", "Samuel", "Mila", "David", "Aria",
    "Joseph", "Scarlett", "Carter", "Penelope", "Wyatt", "Layla", "John", "Chloe",
    "Julian", "Victoria", "Luke", "Grace", "Levi", "Zoey", "Isaac", "Nora"
]

LAST_NAMES = [
    "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
    "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas",
    "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson", "White",
    "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson", "Walker", "Young",
    "Allen", "King", "Wright", "Scott", "Torres", "Nguyen", "Hill", "Flores",
    "Green", "Adams", "Nelson", "Baker", "Hall", "Rivera", "Campbell", "Mitchell",
    "Carter", "Roberts", "Gomez", "Phillips", "Evans", "Turner", "Diaz", "Parker"
]

def seed_database(db: Session, num_customers: int = 250, force: bool = False):
    # Check if database already populated
    if not force and db.query(Customer).count() >= 50:
        return {"status": "already_seeded", "customers": db.query(Customer).count()}

    # Clear existing analytics & customer data
    db.query(CustomerEvent).delete()
    db.query(SupportTicket).delete()
    db.query(OrderItem).delete()
    db.query(Order).delete()
    db.query(Product).delete()
    db.query(Category).delete()
    db.query(Customer).delete()
    db.query(DataImport).delete()

    # 1. Create Default Users (Admin, Analyst, Viewer)
    users_to_seed = [
        ("admin@analytics.com", "admin123", "Admin Director", "admin"),
        ("analyst@analytics.com", "analyst123", "Senior Data Analyst", "analyst"),
        ("viewer@analytics.com", "viewer123", "Marketing Stakeholder", "viewer"),
    ]
    for email, pwd, name, role in users_to_seed:
        existing_user = db.query(User).filter(User.email == email).first()
        if not existing_user:
            user = User(
                email=email,
                hashed_password=get_password_hash(pwd),
                full_name=name,
                role=role,
                is_active=True
            )
            db.add(user)

    # 2. Seed Categories & Products
    cat_objs = {}
    for cat_name, cat_desc in CATEGORIES:
        cat = Category(name=cat_name, description=cat_desc)
        db.add(cat)
        cat_objs[cat_name] = cat
    db.flush()

    prod_objs = []
    for idx, (p_name, c_name, price, cost) in enumerate(PRODUCTS):
        prod = Product(
            product_key=f"PROD-{idx+1001}",
            name=p_name,
            category_id=cat_objs[c_name].id,
            category_name=c_name,
            unit_price=price,
            unit_cost=cost
        )
        db.add(prod)
        prod_objs.append(prod)
    db.flush()

    # 3. Seed Customers & Customer Journeys
    now = datetime.now(timezone.utc)
    start_date = now - timedelta(days=540) # 18 months of history

    seeded_customers = []
    used_emails = set()

    for i in range(num_customers):
        fname = random.choice(FIRST_NAMES)
        lname = random.choice(LAST_NAMES)
        full_name = f"{fname} {lname}"
        
        email_prefix = f"{fname.lower()}.{lname.lower()}{random.randint(10, 999)}"
        email = f"{email_prefix}@example.com"
        while email in used_emails:
            email = f"{fname.lower()}.{lname.lower()}{random.randint(1000, 9999)}@example.com"
        used_emails.add(email)

        country = random.choices(COUNTRIES, weights=[40, 15, 12, 10, 8, 7, 5, 3])[0]
        city = random.choice(CITIES_BY_COUNTRY[country])
        channel = random.choices(CHANNELS, weights=[25, 25, 20, 15, 10, 5])[0]

        # Customer signup date staggered over past 18 months
        days_offset = random.randint(0, 500)
        signup_dt = start_date + timedelta(days=days_offset, hours=random.randint(8, 22))

        cust = Customer(
            customer_key=f"CUST-{i+1001}",
            name=full_name,
            email=email,
            country=country,
            city=city,
            signup_date=signup_dt,
            acquisition_channel=channel,
            segment="New Customers"
        )
        db.add(cust)
        seeded_customers.append(cust)

    db.flush()

    # 4. Generate Orders & Timeline Events
    order_counter = 10001
    ticket_counter = 5001

    for cust in seeded_customers:
        signup_dt = cust.signup_date
        
        # Signup event
        db.add(CustomerEvent(
            customer_id=cust.id,
            event_type="signup",
            title="Account Registered",
            description=f"User signed up via {cust.acquisition_channel} from {cust.city}, {cust.country}",
            event_date=signup_dt
        ))

        # Determine customer archetype:
        # High value frequent (15%), Regular loyal (35%), One-time / Dormant (35%), Inactive/Non-purchaser (15%)
        archetype = random.choices(["vip", "loyal", "onetime", "inactive"], weights=[15, 35, 35, 15])[0]

        if archetype == "inactive":
            # Just page views
            for _ in range(random.randint(1, 3)):
                view_dt = signup_dt + timedelta(days=random.randint(0, 10))
                db.add(CustomerEvent(
                    customer_id=cust.id,
                    event_type="page_view",
                    title="Browsed Product Catalog",
                    description="Viewed category landing pages",
                    event_date=view_dt
                ))
            continue

        num_orders = 1
        if archetype == "vip":
            num_orders = random.randint(5, 12)
        elif archetype == "loyal":
            num_orders = random.randint(2, 5)

        # Generate orders across time
        current_dt = signup_dt + timedelta(days=random.randint(0, 5))
        
        for o_idx in range(num_orders):
            if current_dt > now:
                break

            # Order details
            num_items = random.choices([1, 2, 3, 4], weights=[50, 30, 15, 5])[0]
            selected_prods = random.sample(prod_objs, num_items)
            
            # Cross-sell correlation rule simulation:
            # If Headphones picked, 60% chance to add Wireless Charger or Carrying items
            for p in selected_prods:
                if "Headphones" in p.name and random.random() < 0.6:
                    charger = next((x for x in prod_objs if "Charging Pad" in x.name), None)
                    if charger and charger not in selected_prods:
                        selected_prods.append(charger)
                if "Yoga Mat" in p.name and random.random() < 0.5:
                    protein = next((x for x in prod_objs if "Protein" in x.name), None)
                    if protein and protein not in selected_prods:
                        selected_prods.append(protein)

            # Calculate total
            subtotal = sum(p.unit_price for p in selected_prods)
            discount = round(subtotal * random.choice([0.0, 0.0, 0.0, 0.1, 0.15, 0.2]), 2)
            total = round(max(5.0, subtotal - discount), 2)
            payment_method = random.choice(PAYMENT_METHODS)

            order = Order(
                order_key=f"ORD-{order_counter}",
                customer_id=cust.id,
                order_date=current_dt,
                status="Completed",
                total_amount=total,
                discount_amount=discount,
                payment_method=payment_method,
                shipping_country=cust.country
            )
            db.add(order)
            db.flush()
            order_counter += 1

            for p in selected_prods:
                order_item = OrderItem(
                    order_id=order.id,
                    product_id=p.id,
                    product_name=p.name,
                    category=p.category_name,
                    quantity=1,
                    unit_price=p.unit_price,
                    discount=0.0,
                    total_price=p.unit_price
                )
                db.add(order_item)

            # Order event
            db.add(CustomerEvent(
                customer_id=cust.id,
                event_type="purchase",
                title=f"Order #{order.order_key} Placed",
                description=f"Purchased {len(selected_prods)} items worth ${total:.2f} via {payment_method}",
                event_date=current_dt
            ))

            # Optional support ticket or refund simulation
            if random.random() < 0.08:
                ticket_dt = current_dt + timedelta(days=random.randint(1, 4))
                ticket = SupportTicket(
                    ticket_key=f"TCK-{ticket_counter}",
                    customer_id=cust.id,
                    subject="Order delivery tracking inquiry",
                    priority=random.choice(["Medium", "High"]),
                    status="Resolved",
                    created_at=ticket_dt,
                    resolved_at=ticket_dt + timedelta(hours=random.randint(4, 48))
                )
                db.add(ticket)
                ticket_counter += 1
                db.add(CustomerEvent(
                    customer_id=cust.id,
                    event_type="support_ticket",
                    title=f"Support Ticket #{ticket.ticket_key}",
                    description="Opened ticket regarding shipment tracking",
                    event_date=ticket_dt
                ))

            # Stagger next order
            days_gap = random.randint(15, 75)
            current_dt = current_dt + timedelta(days=days_gap)

    # 5. Add demo DataImport log
    db.add(DataImport(
        filename="ecommerce_customer_behavior_demo.csv",
        row_count=order_counter - 10001,
        imported_rows=order_counter - 10001,
        status="Completed"
    ))
    db.add(AuditLog(
        user_email="admin@analytics.com",
        action="INITIAL_SEED",
        details=f"Generated {num_customers} customers and {order_counter - 10001} orders"
    ))

    db.commit()

    # 6. Execute full analytics recalculation
    calculate_rfm_and_segments(db)
    train_and_predict_churn(db)
    calculate_clv(db)
    calculate_cohort_analysis(db)
    generate_business_insights(db)
    generate_recommendations(db)

    return {
        "status": "success",
        "customers_seeded": num_customers,
        "orders_seeded": order_counter - 10001
    }
