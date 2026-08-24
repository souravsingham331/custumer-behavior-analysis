import numpy as np
import pandas as pd
from typing import Dict, List, Any, Optional
from .collaborative import CollaborativeFilteringRecommender
from .content_based import ContentBasedRecommender
from .association_rules import AssociationRuleMiner
from .popularity import PopularityRecommender

class HybridRecommendationEngine:
    """
    4-Way Hybrid Recommendation Engine combining:
    1. Collaborative Filtering Score (w_collab)
    2. Content-Based Similarity Score (w_content)
    3. Association Rule Mining Score (w_assoc)
    4. Popularity / Velocity Score (w_pop)

    Includes dynamic cold-start adaptation and transparent natural language explanation generation.
    """

    DEFAULT_WEIGHTS = {
        "collaborative": 0.40,
        "content": 0.30,
        "association": 0.20,
        "popularity": 0.10
    }

    def __init__(self, weights: Optional[Dict[str, float]] = None):
        self.weights = weights if weights else self.DEFAULT_WEIGHTS.copy()
        self.cf_model = CollaborativeFilteringRecommender()
        self.cb_model = ContentBasedRecommender()
        self.assoc_model = AssociationRuleMiner()
        self.pop_model = PopularityRecommender()
        self.products_df: Optional[pd.DataFrame] = None
        self.is_trained = False

    def fit(self, products_df: pd.DataFrame, transactions_df: pd.DataFrame, user_item_matrix: pd.DataFrame, baskets: List[List[str]]) -> "HybridRecommendationEngine":
        """
        Trains all underlying sub-models on current dataset.
        """
        self.products_df = products_df.copy()
        self.products_df["id_str"] = self.products_df["id"].astype(str)

        self.cf_model.fit(user_item_matrix)
        self.cb_model.fit(products_df)
        self.assoc_model.fit(baskets)
        self.pop_model.fit(products_df, transactions_df)

        self.is_trained = True
        return self

    def set_weights(self, weights: Dict[str, float]) -> None:
        """
        Dynamically adjusts model contribution weights.
        """
        total = sum(weights.values())
        if total > 0:
            self.weights = {k: v / total for k, v in weights.items()}

    def recommend_for_customer(
        self,
        customer_id: str,
        user_purchases: List[Dict[str, Any]],
        top_k: int = 10,
        custom_weights: Optional[Dict[str, float]] = None
    ) -> List[Dict[str, Any]]:
        """
        Generates personalized hybrid recommendations for a customer.
        Smoothly switches to Cold-Start mode if the user has no prior purchases.
        """
        if not self.is_trained or self.products_df is None:
            return []

        weights = custom_weights if custom_weights else self.weights
        purchased_pids = [str(p.get("product_id")) for p in user_purchases if p.get("product_id")]

        # Check for Cold-Start (0 purchases)
        is_cold_start = len(purchased_pids) == 0

        if is_cold_start:
            # Popularity / Trending dominant recommendations with top rated items
            pop_scores = self.pop_model.predict_popularity_scores()
            sorted_pids = sorted(pop_scores.items(), key=lambda x: x[1], reverse=True)[:top_k]

            results = []
            for rank, (pid, score) in enumerate(sorted_pids, start=1):
                prod_info = self._get_product_dict(pid)
                results.append({
                    "product_id": pid,
                    "product_name": prod_info.get("name", "Product"),
                    "category": prod_info.get("category", "General"),
                    "price": prod_info.get("price", 0.0),
                    "rating": prod_info.get("rating", 4.0),
                    "image_url": prod_info.get("image_url", ""),
                    "score": round(score, 3),
                    "algorithm_breakdown": {
                        "collaborative": 0.0,
                        "content": 0.0,
                        "association": 0.0,
                        "popularity": round(score, 3)
                    },
                    "recommendation_type": "popularity_cold_start",
                    "explanation": f"Trending top seller in {prod_info.get('category', 'our store')} with high customer ratings ({prod_info.get('rating', 4.5)}★)."
                })
            return results

        # User has purchase history: execute all 4 recommendation algorithms
        cf_scores = self.cf_model.predict_user_scores(customer_id)
        cb_scores = self.cb_model.predict_user_scores(user_purchases)
        assoc_scores = self.assoc_model.predict_user_scores(purchased_pids)
        pop_scores = self.pop_model.predict_popularity_scores()

        # Combine all known product IDs
        all_product_ids = [str(pid) for pid in self.products_df["id_str"].tolist()]
        scored_candidates = []

        w_cf = weights.get("collaborative", 0.40)
        w_cb = weights.get("content", 0.30)
        w_assoc = weights.get("association", 0.20)
        w_pop = weights.get("popularity", 0.10)

        for pid in all_product_ids:
            s_cf = cf_scores.get(pid, 0.0)
            s_cb = cb_scores.get(pid, 0.0)
            s_assoc = assoc_scores.get(pid, 0.0)
            s_pop = pop_scores.get(pid, 0.0)

            # Calculate hybrid combined score
            hybrid_score = (w_cf * s_cf) + (w_cb * s_cb) + (w_assoc * s_assoc) + (w_pop * s_pop)

            if hybrid_score > 0:
                scored_candidates.append({
                    "product_id": pid,
                    "hybrid_score": hybrid_score,
                    "s_cf": s_cf,
                    "s_cb": s_cb,
                    "s_assoc": s_assoc,
                    "s_pop": s_pop
                })

        # Sort by hybrid score descending
        scored_candidates.sort(key=lambda x: x["hybrid_score"], reverse=True)
        top_candidates = scored_candidates[:top_k]

        results = []
        for item in top_candidates:
            pid = item["product_id"]
            prod_info = self._get_product_dict(pid)
            explanation = self._generate_explanation(item, user_purchases, prod_info)

            results.append({
                "product_id": pid,
                "product_name": prod_info.get("name", "Product"),
                "category": prod_info.get("category", "General"),
                "brand": prod_info.get("brand", ""),
                "price": prod_info.get("price", 0.0),
                "rating": prod_info.get("rating", 4.0),
                "image_url": prod_info.get("image_url", ""),
                "stock": prod_info.get("stock", 0),
                "score": round(item["hybrid_score"], 3),
                "algorithm_breakdown": {
                    "collaborative": round(item["s_cf"], 3),
                    "content": round(item["s_cb"], 3),
                    "association": round(item["s_assoc"], 3),
                    "popularity": round(item["s_pop"], 3)
                },
                "recommendation_type": "hybrid",
                "explanation": explanation
            })

        return results

    def _generate_explanation(self, score_item: Dict[str, Any], user_purchases: List[Dict[str, Any]], prod_info: Dict[str, Any]) -> str:
        """
        Synthesizes a natural-language reason explaining why the product was recommended.
        """
        s_cf = score_item["s_cf"]
        s_cb = score_item["s_cb"]
        s_assoc = score_item["s_assoc"]
        s_pop = score_item["s_pop"]

        cat = prod_info.get("category", "products")
        brand = prod_info.get("brand", "")
        name = prod_info.get("name", "this item")

        # Find recent purchased product names
        recent_names = [p.get("product_name") for p in user_purchases if p.get("product_name")][-2:]
        recent_str = " and ".join(recent_names) if recent_names else f"items in {cat}"

        if s_assoc >= 0.35 and recent_names:
            return f"Customers who purchased {recent_str} frequently bought this together with high confidence."
        elif s_cf >= 0.40:
            return f"Shoppers with browsing and purchase profiles similar to yours rated {name} highly."
        elif s_cb >= 0.35:
            return f"Matches your affinity for {brand or cat} products based on your past orders."
        elif s_pop >= 0.50:
            return f"Trending top choice in {cat} with {prod_info.get('rating', 4.5)}★ customer satisfaction."
        else:
            return f"Recommended based on your interest in {cat} and recent buying patterns."

    def _get_product_dict(self, product_id: str) -> Dict[str, Any]:
        """
        Helper to fetch product metadata row as dictionary.
        """
        if self.products_df is not None:
            match = self.products_df[self.products_df["id_str"] == str(product_id)]
            if not match.empty:
                return match.iloc[0].to_dict()
        return {"id": product_id, "name": f"Product {product_id}", "category": "General", "price": 0.0, "rating": 4.5}
