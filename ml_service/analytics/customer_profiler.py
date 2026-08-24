import pandas as pd
import numpy as np
from datetime import datetime
from typing import Dict, List, Any, Optional
from collections import Counter

class CustomerProfiler:
    """
    Comprehensive profiler synthesizing transactional history, product affinities,
    spending habits, category distributions, and behavioral metrics for any customer.
    """

    @staticmethod
    def profile_customer(
        customer_id: str,
        user_orders: List[Dict[str, Any]],
        user_order_items: List[Dict[str, Any]],
        products_map: Dict[str, Dict[str, Any]],
        rfm_data: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Builds a comprehensive behavioral profile for an individual customer.
        """
        cid_str = str(customer_id)

        if not user_orders:
            return {
                "customer_id": cid_str,
                "total_orders": 0,
                "total_spent": 0.0,
                "average_order_value": 0.0,
                "purchase_frequency_per_month": 0.0,
                "last_purchase_date": None,
                "recency_days": 999,
                "top_categories": [],
                "top_products": [],
                "preferred_price_range": "Unknown",
                "discount_usage_rate": 0.0,
                "monthly_spending_trends": [],
                "rfm_profile": {
                    "recency": 999,
                    "frequency": 0,
                    "monetary": 0.0,
                    "segment": "New Customer",
                    "rfm_score": "111",
                    "clv": 0.0
                },
                "buying_habits_summary": "New customer with no prior purchase history."
            }

        # Compute monetary, orders, dates
        total_orders = len(user_orders)
        total_spent = sum(float(o.get("total_amount", 0)) for o in user_orders)
        aov = round(total_spent / max(1, total_orders), 2)

        order_dates = []
        for o in user_orders:
            dt_str = o.get("order_date")
            if dt_str:
                try:
                    order_dates.append(pd.to_datetime(dt_str))
                except Exception:
                    pass

        now = pd.Timestamp.now()
        if order_dates:
            last_date = max(order_dates)
            recency_days = max(0, int((now - last_date).total_seconds() // 86400))
            first_date = min(order_dates)
            span_months = max(1.0, (last_date - first_date).days / 30.4)
            monthly_frequency = round(total_orders / span_months, 2)
            last_purchase_str = last_date.strftime("%Y-%m-%d")
        else:
            recency_days = 0
            monthly_frequency = 1.0
            last_purchase_str = now.strftime("%Y-%m-%d")

        # Category and Product preferences
        category_counts = Counter()
        category_spending = Counter()
        product_counts = Counter()
        product_spending = Counter()
        prices = []

        for item in user_order_items:
            pid = str(item.get("product_id"))
            qty = int(item.get("quantity", 1))
            unit_price = float(item.get("price", 0))
            item_spend = unit_price * qty
            prices.append(unit_price)

            product_info = products_map.get(pid, {})
            cat = product_info.get("category", item.get("category", "General"))
            name = product_info.get("name", item.get("product_name", f"Product #{pid}"))

            category_counts[cat] += qty
            category_spending[cat] += item_spend
            product_counts[name] += qty
            product_spending[name] += item_spend

        # Top Categories
        total_cat_qty = sum(category_counts.values()) or 1
        top_categories = [
            {
                "category": cat,
                "quantity": qty,
                "spend": round(category_spending[cat], 2),
                "percentage": round((qty / total_cat_qty) * 100, 1)
            }
            for cat, qty in category_counts.most_common(5)
        ]

        # Top Products
        top_products = [
            {
                "product_name": name,
                "quantity": qty,
                "total_spend": round(product_spending[name], 2)
            }
            for name, qty in product_counts.most_common(5)
        ]

        # Preferred price tier
        avg_item_price = np.mean(prices) if prices else 0.0
        if avg_item_price < 35:
            price_tier = "Budget-Conscious (< $35)"
        elif avg_item_price < 120:
            price_tier = "Mid-Range ($35 - $120)"
        else:
            price_tier = "Premium / High-End (> $120)"

        # Monthly Spending Trend
        monthly_trend = {}
        for o in user_orders:
            dt_str = o.get("order_date")
            amt = float(o.get("total_amount", 0))
            if dt_str:
                try:
                    month_key = pd.to_datetime(dt_str).strftime("%Y-%m")
                    monthly_trend[month_key] = monthly_trend.get(month_key, 0.0) + amt
                except Exception:
                    pass

        sorted_trends = [
            {"month": m, "spending": round(amt, 2)}
            for m, amt in sorted(monthly_trend.items())
        ]

        # Discounts
        discount_orders = sum(1 for o in user_orders if float(o.get("discount_amount", 0)) > 0)
        discount_rate = round((discount_orders / max(1, total_orders)) * 100, 1)

        # Segment & RFM profile
        segment = rfm_data.get("customer_segment", "Active Buyer") if rfm_data else "Active Buyer"
        rfm_score = rfm_data.get("rfm_composite", "333") if rfm_data else "333"
        clv = rfm_data.get("customer_lifetime_value", total_spent * 1.5) if rfm_data else round(total_spent * 1.5, 2)

        return {
            "customer_id": cid_str,
            "total_orders": total_orders,
            "total_spent": round(total_spent, 2),
            "average_order_value": aov,
            "purchase_frequency_per_month": monthly_frequency,
            "last_purchase_date": last_purchase_str,
            "recency_days": recency_days,
            "top_categories": top_categories,
            "top_products": top_products,
            "preferred_price_range": price_tier,
            "discount_usage_rate": discount_rate,
            "monthly_spending_trends": sorted_trends,
            "rfm_profile": {
                "recency": recency_days,
                "frequency": total_orders,
                "monetary": round(total_spent, 2),
                "segment": segment,
                "rfm_score": str(rfm_score),
                "clv": round(float(clv), 2)
            },
            "buying_habits_summary": f"Prefers {top_categories[0]['category'] if top_categories else 'General'} items in the {price_tier} range, averaging ${aov} per order."
        }
