import numpy as np
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity
from typing import Dict, List, Tuple, Any, Optional

class CollaborativeFilteringRecommender:
    """
    User-based and Item-based Collaborative Filtering Recommender using
    cosine similarity on user-product interaction matrices.
    """

    def __init__(self, k_neighbors: int = 5):
        self.k_neighbors = k_neighbors
        self.user_item_matrix: Optional[pd.DataFrame] = None
        self.user_similarity_df: Optional[pd.DataFrame] = None
        self.item_similarity_df: Optional[pd.DataFrame] = None
        self.is_trained = False

    def fit(self, user_item_matrix: pd.DataFrame) -> "CollaborativeFilteringRecommender":
        """
        Trains collaborative filtering models by computing user-user and item-item cosine similarities.
        """
        if user_item_matrix.empty:
            self.is_trained = False
            return self

        self.user_item_matrix = user_item_matrix

        # Compute User-User Cosine Similarity
        user_sim = cosine_similarity(user_item_matrix.values)
        self.user_similarity_df = pd.DataFrame(
            user_sim,
            index=user_item_matrix.index,
            columns=user_item_matrix.index
        )

        # Compute Item-Item Cosine Similarity
        item_sim = cosine_similarity(user_item_matrix.values.T)
        self.item_similarity_df = pd.DataFrame(
            item_sim,
            index=user_item_matrix.columns,
            columns=user_item_matrix.columns
        )

        self.is_trained = True
        return self

    def predict_user_scores(self, customer_id: str) -> Dict[str, float]:
        """
        Calculates predicted affinity scores for all products for a given customer
        using user-based collaborative filtering with k-nearest neighbors.
        """
        if not self.is_trained or self.user_item_matrix is None or customer_id not in self.user_similarity_df.index:
            return {}

        customer_id_str = str(customer_id)
        # Find top k similar users (excluding self)
        similar_users = self.user_similarity_df.loc[customer_id_str].drop(customer_id_str)
        top_similar_users = similar_users.nlargest(self.k_neighbors)

        # If similarity weights are zero
        sim_weights = top_similar_users.values
        if np.sum(np.abs(sim_weights)) == 0:
            return {}

        neighbor_interactions = self.user_item_matrix.loc[top_similar_users.index].values
        # Weighted sum: sum(sim_u_v * r_v_i) / (sum(|sim_u_v|) + eps)
        weighted_scores = np.dot(sim_weights, neighbor_interactions) / (np.sum(np.abs(sim_weights)) + 1e-6)

        # Mask products already purchased heavily by this customer
        user_history = self.user_item_matrix.loc[customer_id_str].values
        # Scale scores to [0, 1]
        max_score = np.max(weighted_scores) if np.max(weighted_scores) > 0 else 1.0
        normalized_scores = weighted_scores / max_score

        product_scores = {}
        for idx, prod_id in enumerate(self.user_item_matrix.columns):
            score = float(normalized_scores[idx])
            # If already purchased, slightly downweight for novelty or keep for repeat purchase
            if user_history[idx] > 0:
                score *= 0.5
            if score > 0.001:
                product_scores[str(prod_id)] = round(score, 4)

        return product_scores

    def get_similar_customers(self, customer_id: str, top_n: int = 5) -> List[Dict[str, Any]]:
        """
        Returns peer customers with highest purchase similarity.
        """
        if not self.is_trained or self.user_similarity_df is None or str(customer_id) not in self.user_similarity_df.index:
            return []

        cid = str(customer_id)
        sim_series = self.user_similarity_df.loc[cid].drop(cid).nlargest(top_n)
        return [{"customer_id": k, "similarity": round(float(v), 4)} for k, v in sim_series.items() if v > 0]

    def get_similar_products_item_cf(self, product_id: str, top_n: int = 5) -> List[Dict[str, Any]]:
        """
        Returns products similar to a target product using item-item collaborative filtering.
        """
        if not self.is_trained or self.item_similarity_df is None or str(product_id) not in self.item_similarity_df.index:
            return []

        pid = str(product_id)
        sim_series = self.item_similarity_df.loc[pid].drop(pid).nlargest(top_n)
        return [{"product_id": k, "similarity": round(float(v), 4)} for k, v in sim_series.items() if v > 0]
