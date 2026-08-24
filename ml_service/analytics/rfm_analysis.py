import pandas as pd
import numpy as np
from datetime import datetime
from typing import Dict, List, Any, Optional

class RFMAnalyticsEngine:
    """
    Computes Recency, Frequency, Monetary (RFM) metrics, customer segment classifications,
    Customer Lifetime Value (CLV), and behavioral profiling.
    """

    @staticmethod
    def calculate_rfm_and_segments(
        orders_df: pd.DataFrame,
        reference_date: Optional[datetime] = None
    ) -> pd.DataFrame:
        """
        Calculates RFM metrics and classifies each customer into distinct behavioral segments.
        """
        if orders_df.empty:
            return pd.DataFrame(columns=[
                "customer_id", "recency", "frequency", "monetary", "aov",
                "r_score", "f_score", "m_score", "rfm_composite",
                "customer_segment", "customer_lifetime_value"
            ])

        df = orders_df.copy()
        df["customer_id"] = df["customer_id"].astype(str)
        df["order_date"] = pd.to_datetime(df["order_date"], errors="coerce")
        df["total_amount"] = pd.to_numeric(df["total_amount"], errors="coerce").fillna(0.0)

        ref_date = reference_date if reference_date else (df["order_date"].max() if not df["order_date"].isna().all() else pd.Timestamp.now())

        # Aggregate metrics per customer
        agg_dict = {
            "order_date": lambda dates: (ref_date - dates.max()).days if len(dates) > 0 else 999,
            "id": "count",
            "total_amount": "sum"
        }

        # Check if id column exists for order count
        id_col = "id" if "id" in df.columns else ("order_id" if "order_id" in df.columns else df.columns[0])

        rfm = df.groupby("customer_id").agg({
            "order_date": lambda dates: max(0, int((ref_date - dates.max()).total_seconds() // 86400)),
            id_col: "count",
            "total_amount": "sum"
        }).reset_index()

        rfm.columns = ["customer_id", "recency", "frequency", "monetary"]
        rfm["recency"] = rfm["recency"].astype(int)
        rfm["frequency"] = rfm["frequency"].astype(int)
        rfm["monetary"] = rfm["monetary"].round(2)
        rfm["aov"] = (rfm["monetary"] / np.maximum(1, rfm["frequency"])).round(2)

        # Scoring 1-5 using quantiles / thresholds
        def score_recency(r):
            if r <= 15: return 5
            elif r <= 30: return 4
            elif r <= 60: return 3
            elif r <= 120: return 2
            else: return 1

        def score_frequency(f):
            if f >= 6: return 5
            elif f >= 4: return 4
            elif f >= 3: return 3
            elif f >= 2: return 2
            else: return 1

        def score_monetary(m):
            if m >= 800: return 5
            elif m >= 400: return 4
            elif m >= 200: return 3
            elif m >= 80: return 2
            else: return 1

        rfm["r_score"] = rfm["recency"].apply(score_recency)
        rfm["f_score"] = rfm["frequency"].apply(score_frequency)
        rfm["m_score"] = rfm["monetary"].apply(score_monetary)
        rfm["rfm_composite"] = rfm["r_score"].astype(str) + rfm["f_score"].astype(str) + rfm["m_score"].astype(str)

        # Customer Segmentation Logic
        def assign_segment(row):
            r, f, m = row["r_score"], row["f_score"], row["m_score"]
            freq = row["frequency"]
            rec = row["recency"]

            if r >= 4 and f >= 4 and m >= 4:
                return "High-Value Champion"
            elif f >= 3 and r >= 3:
                return "Frequent Buyer"
            elif freq == 1 and r >= 4:
                return "New Customer"
            elif r >= 3 and f >= 2:
                return "Potential Loyalist"
            elif r <= 2 and m >= 3:
                return "At-Risk Customer"
            elif r <= 2 and f <= 2:
                return "Inactive / Occasional"
            else:
                return "Occasional Buyer"

        rfm["customer_segment"] = rfm.apply(assign_segment, axis=1)

        # Calculate estimated Customer Lifetime Value (CLV)
        # CLV = AOV * (Frequency / active_months) * Lifespan_multiplier * Margin (assume 30%)
        def calculate_clv(row):
            aov = row["aov"]
            freq = row["frequency"]
            m_score = row["m_score"]
            r_score = row["r_score"]
            # Base multiplier by segment health
            multiplier = 1.0 + (r_score * 0.2) + (m_score * 0.3)
            clv = round(aov * freq * multiplier * 0.8, 2)
            return max(round(row["monetary"], 2), clv)

        rfm["customer_lifetime_value"] = rfm.apply(calculate_clv, axis=1)

        return rfm

    @staticmethod
    def get_segment_summary(rfm_df: pd.DataFrame) -> Dict[str, Any]:
        """
        Returns high-level distribution across customer segments.
        """
        if rfm_df.empty:
            return {"distribution": [], "total_customers": 0}

        segment_counts = rfm_df["customer_segment"].value_counts()
        total = len(rfm_df)

        distribution = []
        for segment, count in segment_counts.items():
            subset = rfm_df[rfm_df["customer_segment"] == segment]
            distribution.append({
                "segment": segment,
                "count": int(count),
                "percentage": round((count / total) * 100, 1),
                "avg_monetary": round(float(subset["monetary"].mean()), 2),
                "avg_recency_days": round(float(subset["recency"].mean()), 1),
                "avg_frequency": round(float(subset["frequency"].mean()), 1),
                "total_clv": round(float(subset["customer_lifetime_value"].sum()), 2)
            })

        return {
            "distribution": distribution,
            "total_customers": total
        }
