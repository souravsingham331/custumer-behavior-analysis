from itertools import combinations
from collections import defaultdict
from typing import Dict, List, Tuple, Any, Optional

class AssociationRuleMiner:
    """
    Market Basket Association Rule Miner implementing Apriori / Co-occurrence
    to discover products frequently purchased together with Support, Confidence, and Lift metrics.
    """

    def __init__(self, min_support: float = 0.01, min_confidence: float = 0.05):
        self.min_support = min_support
        self.min_confidence = min_confidence
        self.item_support: Dict[str, float] = {}
        self.pair_support: Dict[Tuple[str, str], float] = {}
        self.rules: List[Dict[str, Any]] = []
        self.product_rule_map: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
        self.total_baskets = 0
        self.is_trained = False

    def fit(self, baskets: List[List[str]]) -> "AssociationRuleMiner":
        """
        Mines frequent 1-itemsets and 2-itemsets from transaction baskets.
        """
        self.total_baskets = len(baskets)
        if self.total_baskets == 0:
            self.is_trained = False
            return self

        item_counts = defaultdict(int)
        pair_counts = defaultdict(int)

        for basket in baskets:
            unique_items = sorted(list(set(str(item) for item in basket)))
            for item in unique_items:
                item_counts[item] += 1

            for pair in combinations(unique_items, 2):
                pair_counts[pair] += 1

        # Calculate 1-item Support
        self.item_support = {
            item: count / self.total_baskets
            for item, count in item_counts.items()
            if (count / self.total_baskets) >= (self.min_support / 2.0)
        }

        # Calculate Pair Support & Association Rules
        self.rules = []
        self.product_rule_map = defaultdict(list)

        for (item_a, item_b), count in pair_counts.items():
            pair_supp = count / self.total_baskets
            if pair_supp >= self.min_support:
                supp_a = self.item_support.get(item_a, 0.0)
                supp_b = self.item_support.get(item_b, 0.0)

                # Rule A -> B
                if supp_a > 0:
                    conf_a_to_b = pair_supp / supp_a
                    lift_a_to_b = conf_a_to_b / (supp_b + 1e-6)
                    if conf_a_to_b >= self.min_confidence:
                        rule = {
                            "antecedent": item_a,
                            "consequent": item_b,
                            "support": round(pair_supp, 4),
                            "confidence": round(conf_a_to_b, 4),
                            "lift": round(lift_a_to_b, 4)
                        }
                        self.rules.append(rule)
                        self.product_rule_map[item_a].append(rule)

                # Rule B -> A
                if supp_b > 0:
                    conf_b_to_a = pair_supp / supp_b
                    lift_b_to_a = conf_b_to_a / (supp_a + 1e-6)
                    if conf_b_to_a >= self.min_confidence:
                        rule = {
                            "antecedent": item_b,
                            "consequent": item_a,
                            "support": round(pair_supp, 4),
                            "confidence": round(conf_b_to_a, 4),
                            "lift": round(lift_b_to_a, 4)
                        }
                        self.rules.append(rule)
                        self.product_rule_map[item_b].append(rule)

        # Sort rules by Lift and Confidence
        for item in self.product_rule_map:
            self.product_rule_map[item].sort(key=lambda r: (r["lift"], r["confidence"]), reverse=True)

        self.is_trained = True
        return self

    def predict_user_scores(self, purchased_product_ids: List[str]) -> Dict[str, float]:
        """
        Calculates association scores for candidate items given customer's purchase history.
        Score is derived from normalized max confidence and lift.
        """
        if not self.is_trained or not purchased_product_ids:
            return {}

        purchased_set = set(str(pid) for pid in purchased_product_ids)
        scores: Dict[str, float] = defaultdict(float)

        for pid in purchased_set:
            if pid in self.product_rule_map:
                for rule in self.product_rule_map[pid]:
                    consequent = rule["consequent"]
                    if consequent not in purchased_set:
                        # Score combines confidence and normalized lift (lift > 1 indicates positive association)
                        assoc_score = rule["confidence"] * min(2.0, (rule["lift"] / 2.0))
                        if assoc_score > scores[consequent]:
                            scores[consequent] = assoc_score

        # Normalize scores to [0, 1]
        max_score = max(scores.values()) if scores else 1.0
        normalized = {}
        for pid, score in scores.items():
            norm_val = score / (max_score if max_score > 0 else 1.0)
            if norm_val > 0.001:
                normalized[pid] = round(norm_val, 4)

        return normalized

    def get_frequently_bought_together(self, product_id: str, top_n: int = 4) -> List[Dict[str, Any]]:
        """
        Returns top frequently co-purchased products for a given product ID.
        """
        pid_str = str(product_id)
        if not self.is_trained or pid_str not in self.product_rule_map:
            return []

        rules = self.product_rule_map[pid_str]
        return [
            {
                "product_id": r["consequent"],
                "support": r["support"],
                "confidence": r["confidence"],
                "lift": r["lift"]
            }
            for r in rules[:top_n]
        ]
