import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional

class PopularityRecommender:
    """
    Popularity and Cold-Start Recommender that computes sales velocity,
    customer ratings, and recent trend momentum.
    """

    def __init__(self):
        self.product_stats: Dict[str, Dict[str, Any]] = {}
        self.category_popular_products: Dict[str, List[str]] = {}
        self.global_popular_scores: Dict[str, float] = {}
        self.is_trained = False

    def fit(self, products_df: pd.DataFrame, transactions_df: pd.DataFrame) -> "PopularityRecommender":
        """
        Computes weighted popularity metrics per product.
        Formula:
          Score = 0.45 * SalesVolumeScore + 0.35 * RatingScore + 0.20 * RecencyTrendScore
        """
        if products_df.empty:
            self.is_trained = False
            return self

        sales_counts = {}
        recent_sales_counts = {}
        now = pd.Timestamp.now()
        thirty_days_ago = now - pd.Timedelta(days=30)

        if not transactions_df.empty:
            df = transactions_df.copy()
            if "quantity" not in df.columns:
                df["quantity"] = 1

            for _, row in df.iterrows():
                pid = str(row["product_id"])
                qty = float(row.get("quantity", 1))
                sales_counts[pid] = sales_counts.get(pid, 0) + qty

                order_date = pd.to_datetime(row.get("order_date", now), errors="coerce")
                if pd.notna(order_date) and order_date >= thirty_days_ago:
                    recent_sales_counts[pid] = recent_sales_counts.get(pid, 0) + qty

        max_sales = max(sales_counts.values()) if sales_counts else 1.0
        max_recent = max(recent_sales_counts.values()) if recent_sales_counts else 1.0

        self.global_popular_scores = {}
        self.product_stats = {}
        category_map = {}

        for _, prod in products_df.iterrows():
            pid = str(prod["id"])
            cat = str(prod.get("category", "General"))
            rating = float(prod.get("rating", 4.0))

            vol_score = sales_counts.get(pid, 0) / (max_sales if max_sales > 0 else 1.0)
            rec_score = recent_sales_counts.get(pid, 0) / (max_recent if max_recent > 0 else 1.0)
            rat_score = min(5.0, max(1.0, rating)) / 5.0

            composite_score = (0.45 * vol_score) + (0.35 * rat_score) + (0.20 * rec_score)

            self.global_popular_scores[pid] = round(composite_score, 4)
            self.product_stats[pid] = {
                "sales_count": sales_counts.get(pid, 0),
                "rating": rating,
                "category": cat,
                "score": round(composite_score, 4)
            }

            if cat not in category_map:
                category_map[cat] = []
            category_map[cat].append((pid, composite_score))

        # Sort category products by popularity
        self.category_popular_products = {}
        for cat, items in category_map.items():
            items.sort(key=lambda x: x[1], reverse=True)
            self.category_popular_products[cat] = [pid for pid, _ in items]

        self.is_trained = True
        return self

    def predict_popularity_scores(self, preferred_category: Optional[str] = None) -> Dict[str, float]:
        """
        Returns popularity scores for all products, optionally boosted for a preferred category.
        """
        if not self.is_trained:
            return {}

        scores = self.global_popular_scores.copy()
        if preferred_category:
            pref_cat_str = str(preferred_category).lower()
            for pid, stat in self.product_stats.items():
                if stat.get("category", "").lower() == pref_cat_str:
                    scores[pid] = min(1.0, round(scores[pid] * 1.3, 4))

        return scores

    def get_top_popular_products(self, top_n: int = 8, category: Optional[str] = None) -> List[Dict[str, Any]]:
        """
        Returns top N trending / popular products.
        """
        if not self.is_trained:
            return []

        if category and category in self.category_popular_products:
            pids = self.category_popular_products[category][:top_n]
        else:
            sorted_items = sorted(self.global_popular_scores.items(), key=lambda x: x[1], reverse=True)
            pids = [pid for pid, _ in sorted_items[:top_n]]

        return [{"product_id": pid, "score": self.global_popular_scores.get(pid, 0.0)} for pid in pids]
