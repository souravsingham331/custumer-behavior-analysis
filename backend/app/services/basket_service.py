from collections import Counter, defaultdict
from itertools import combinations
from sqlalchemy.orm import Session

from app.models import Product, Order, OrderItem

def calculate_product_and_basket_analytics(db: Session) -> dict:
    products = db.query(Product).all()
    orders = db.query(Order).filter(Order.status == "Completed").all()
    order_items = db.query(OrderItem).all()

    if not products or not orders or not order_items:
        return {
            "top_products": [],
            "category_breakdown": [],
            "association_rules": [],
            "avg_basket_size": 0.0,
            "repeat_purchase_rate": 0.0
        }

    total_orders_count = len(orders)

    # 1. Product Performance Metrics
    product_map = {p.id: p for p in products}
    product_sales = defaultdict(lambda: {"units": 0, "revenue": 0.0, "profit": 0.0, "order_ids": set(), "name": "", "category": "", "key": "", "price": 0.0})

    for item in order_items:
        p_obj = product_map.get(item.product_id)
        name = item.product_name
        cat = item.category
        unit_cost = p_obj.unit_cost if p_obj else (item.unit_price * 0.5)
        
        entry = product_sales[name]
        entry["name"] = name
        entry["category"] = cat
        entry["key"] = p_obj.product_key if p_obj else f"PROD-{abs(hash(name)) % 1000}"
        entry["price"] = item.unit_price
        entry["units"] += item.quantity
        entry["revenue"] += item.total_price
        entry["profit"] += (item.total_price - (unit_cost * item.quantity))
        entry["order_ids"].add(item.order_id)

    top_products = []
    for name, data in product_sales.items():
        top_products.append({
            "product_key": data["key"],
            "name": name,
            "category": data["category"],
            "unit_price": round(data["price"], 2),
            "total_units_sold": data["units"],
            "total_revenue": round(data["revenue"], 2),
            "total_profit": round(data["profit"], 2),
            "order_count": len(data["order_ids"])
        })
    top_products = sorted(top_products, key=lambda x: x["total_revenue"], reverse=True)

    # 2. Category Breakdown
    cat_sales = defaultdict(lambda: {"revenue": 0.0, "units": 0})
    for p in top_products:
        cat_sales[p["category"]]["revenue"] += p["total_revenue"]
        cat_sales[p["category"]]["units"] += p["total_units_sold"]

    total_rev = sum(c["revenue"] for c in cat_sales.values())
    category_breakdown = []
    for cat_name, c_data in cat_sales.items():
        category_breakdown.append({
            "category": cat_name,
            "revenue": round(c_data["revenue"], 2),
            "units": c_data["units"],
            "share_pct": round((c_data["revenue"] / total_rev * 100.0) if total_rev > 0 else 0.0, 1)
        })
    category_breakdown = sorted(category_breakdown, key=lambda x: x["revenue"], reverse=True)

    # 3. Market Basket Analysis (Association Rules)
    # Group items by order
    order_baskets = defaultdict(set)
    for item in order_items:
        order_baskets[item.order_id].add(item.product_name)

    # Count single items
    item_counts = Counter()
    pair_counts = Counter()
    multi_item_baskets = 0

    for o_id, basket in order_baskets.items():
        if len(basket) > 1:
            multi_item_baskets += 1
        for item in basket:
            item_counts[item] += 1
        for item_a, item_b in combinations(sorted(basket), 2):
            pair_counts[(item_a, item_b)] += 1

    association_rules = []
    for (item_a, item_b), count_ab in pair_counts.items():
        support = count_ab / total_orders_count
        count_a = item_counts[item_a]
        count_b = item_counts[item_b]

        # Rule A -> B
        conf_a_b = count_ab / count_a if count_a > 0 else 0
        lift_a_b = conf_a_b / (count_b / total_orders_count) if total_orders_count > 0 and count_b > 0 else 1.0

        if lift_a_b >= 1.1 and support >= 0.01:
            association_rules.append({
                "item_a": item_a,
                "item_b": item_b,
                "support": round(support * 100, 2),
                "confidence": round(conf_a_b * 100, 1),
                "lift": round(lift_a_b, 2),
                "recommendation_text": f"Customers who purchase '{item_a}' are {round(lift_a_b, 1)}x more likely to also buy '{item_b}'."
            })

    association_rules = sorted(association_rules, key=lambda x: x["lift"], reverse=True)[:10]

    # 4. Overall Basket Metrics
    total_items_sold = sum(item.quantity for item in order_items)
    avg_basket_size = round(total_items_sold / total_orders_count, 1) if total_orders_count > 0 else 1.0

    cust_order_counts = Counter(o.customer_id for o in orders)
    repeat_customers = sum(1 for c, cnt in cust_order_counts.items() if cnt > 1)
    repeat_rate = round((repeat_customers / len(cust_order_counts) * 100.0), 1) if cust_order_counts else 0.0

    return {
        "top_products": top_products[:12],
        "category_breakdown": category_breakdown,
        "association_rules": association_rules,
        "avg_basket_size": avg_basket_size,
        "repeat_purchase_rate": repeat_rate
    }
