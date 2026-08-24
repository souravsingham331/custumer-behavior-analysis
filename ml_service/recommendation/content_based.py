import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from typing import Dict, List, Any, Optional

class ContentBasedRecommender:
    """
    Content-Based Recommendation Engine using TF-IDF feature representations
    and item metadata (category, brand, price tier, keywords).
    """

    def __init__(self):
        self.products_df: Optional[pd.DataFrame] = None
        self.tfidf_vectorizer: Optional[TfidfVectorizer] = None
        self.feature_matrix: Optional[np.ndarray] = None
        self.product_index_map: Dict[str, int] = {}
        self.is_trained = False

    def fit(self, products_df: pd.DataFrame) -> "ContentBasedRecommender":
        """
        Builds feature representations and TF-IDF matrices for all products.
        """
        if products_df.empty:
            self.is_trained = False
            return self

        self.products_df = products_df.copy()
        self.products_df["id_str"] = self.products_df["id"].astype(str)

        # Build rich text metadata combining Category, Brand, Name, Description, Tags
        def create_product_corpus(row):
            cat = str(row.get("category", "")).strip()
            brand = str(row.get("brand", "")).strip()
            name = str(row.get("name", "")).strip()
            desc = str(row.get("description", "")).strip()
            tags = str(row.get("tags", "")).strip()
            price = float(row.get("price", 0))

            price_tier = "budget_tier" if price < 30 else ("mid_tier" if price < 100 else "premium_tier")
            # Weight name, category, brand higher by repeating
            return f"{name} {name} {cat} {cat} {brand} {brand} {desc} {tags} {price_tier}"

        self.products_df["corpus"] = self.products_df.apply(create_product_corpus, axis=1)

        self.tfidf_vectorizer = TfidfVectorizer(
            stop_words="english",
            max_features=2500,
            ngram_range=(1, 2)
        )
        self.feature_matrix = self.tfidf_vectorizer.fit_transform(self.products_df["corpus"]).toarray()

        self.product_index_map = {row["id_str"]: idx for idx, row in self.products_df.iterrows()}
        self.is_trained = True
        return self

    def build_user_profile(self, user_purchased_products: List[Dict[str, Any]]) -> Optional[np.ndarray]:
        """
        Constructs user profile vector from the weighted average of purchased product feature vectors.
        Weight = quantity * recency_weight
        """
        if not self.is_trained or not user_purchased_products or self.feature_matrix is None:
            return None

        profile_vec = np.zeros(self.feature_matrix.shape[1])
        total_weight = 0.0

        for item in user_purchased_products:
            pid = str(item.get("product_id"))
            if pid in self.product_index_map:
                idx = self.product_index_map[pid]
                qty = float(item.get("quantity", 1))
                weight = max(1.0, qty)
                profile_vec += self.feature_matrix[idx] * weight
                total_weight += weight

        if total_weight > 0:
            profile_vec /= total_weight
            return profile_vec.reshape(1, -1)
        return None

    def predict_user_scores(self, user_purchased_products: List[Dict[str, Any]]) -> Dict[str, float]:
        """
        Predicts content similarity scores between user's profile and all candidate products.
        """
        if not self.is_trained or self.feature_matrix is None or not user_purchased_products:
            return {}

        user_profile = self.build_user_profile(user_purchased_products)
        if user_profile is None:
            return {}

        # Compute cosine similarity between user profile and all products
        sim_scores = cosine_similarity(user_profile, self.feature_matrix)[0]

        purchased_pids = {str(item.get("product_id")) for item in user_purchased_products}

        scores = {}
        for pid_str, idx in self.product_index_map.items():
            score = float(sim_scores[idx])
            # If already purchased, slightly reduce score to prioritize discovery
            if pid_str in purchased_pids:
                score *= 0.4
            if score > 0.001:
                scores[pid_str] = round(score, 4)

        return scores

    def get_similar_products_content(self, product_id: str, top_n: int = 5) -> List[Dict[str, Any]]:
        """
        Finds top N products most content-similar to a target product.
        """
        pid_str = str(product_id)
        if not self.is_trained or self.feature_matrix is None or pid_str not in self.product_index_map:
            return []

        target_idx = self.product_index_map[pid_str]
        target_vec = self.feature_matrix[target_idx].reshape(1, -1)

        sim_scores = cosine_similarity(target_vec, self.feature_matrix)[0]
        results = []

        for p_id, idx in self.product_index_map.items():
            if p_id != pid_str:
                results.append({
                    "product_id": p_id,
                    "similarity": round(float(sim_scores[idx]), 4)
                })

        results.sort(key=lambda x: x["similarity"], reverse=True)
        return results[:top_n]
