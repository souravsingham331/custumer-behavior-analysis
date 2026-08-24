import pandas as pd
import numpy as np
from datetime import datetime
from typing import Dict, List, Tuple, Any, Optional

class DataPreprocessor:
    """
    Cleans, validates, and transforms e-commerce datasets for customer analytics
    and ML recommendation systems.
    """

    @staticmethod
    def validate_and_clean_transactions(df: pd.DataFrame) -> Tuple[pd.DataFrame, Dict[str, Any]]:
        """
        Validates required columns, cleans invalid records, removes duplicates,
        and standardizes data types.
        """
        report = {
            "initial_rows": len(df),
            "duplicates_removed": 0,
            "nulls_handled": 0,
            "valid_rows": 0,
            "errors": []
        }

        required_cols = {"customer_id", "product_id"}
        df_cols = set(df.columns)
        missing_required = required_cols - df_cols
        if missing_required:
            report["errors"].append(f"Missing mandatory columns: {list(missing_required)}")
            return df, report

        cleaned = df.copy()

        # Handle null IDs
        null_mask = cleaned["customer_id"].isna() | cleaned["product_id"].isna()
        null_count = int(null_mask.sum())
        report["nulls_handled"] = null_count
        cleaned = cleaned[~null_mask]

        # Convert IDs to string/integer representation
        cleaned["customer_id"] = cleaned["customer_id"].astype(str).str.strip()
        cleaned["product_id"] = cleaned["product_id"].astype(str).str.strip()

        # Clean numeric fields
        if "quantity" in cleaned.columns:
            cleaned["quantity"] = pd.to_numeric(cleaned["quantity"], errors="coerce").fillna(1)
            cleaned["quantity"] = cleaned["quantity"].apply(lambda x: max(1, int(x)))
        else:
            cleaned["quantity"] = 1

        if "price" in cleaned.columns:
            cleaned["price"] = pd.to_numeric(cleaned["price"], errors="coerce").fillna(0.0)
            cleaned["price"] = cleaned["price"].apply(lambda x: max(0.01, float(x)))
        else:
            cleaned["price"] = 10.0

        # Clean order_date
        if "order_date" in cleaned.columns:
            cleaned["order_date"] = pd.to_datetime(cleaned["order_date"], errors="coerce")
            cleaned["order_date"] = cleaned["order_date"].fillna(pd.Timestamp.now())
        else:
            cleaned["order_date"] = pd.Timestamp.now()

        # Fill text fields if present
        for col in ["product_name", "category", "brand"]:
            if col in cleaned.columns:
                cleaned[col] = cleaned[col].fillna("Unknown").astype(str).str.strip()

        # Remove duplicate transaction records
        subset_cols = ["customer_id", "product_id"]
        if "order_id" in cleaned.columns:
            subset_cols.append("order_id")
        elif "order_date" in cleaned.columns:
            subset_cols.append("order_date")

        dup_count = int(cleaned.duplicated(subset=subset_cols).sum())
        report["duplicates_removed"] = dup_count
        cleaned = cleaned.drop_duplicates(subset=subset_cols)

        report["valid_rows"] = len(cleaned)
        return cleaned, report

    @staticmethod
    def build_user_item_matrix(transactions_df: pd.DataFrame) -> pd.DataFrame:
        """
        Constructs user-item interaction matrix with implicit interaction weights.
        Implicit weight = log1p(purchase count * quantity) * normalized monetary contribution.
        """
        if transactions_df.empty:
            return pd.DataFrame()

        df = transactions_df.copy()
        if "quantity" not in df.columns:
            df["quantity"] = 1
        if "price" not in df.columns:
            df["price"] = 1.0

        df["interaction_value"] = np.log1p(df["quantity"].astype(float)) * (1.0 + np.log1p(df["price"].astype(float) * df["quantity"].astype(float)) * 0.1)

        matrix = df.pivot_table(
            index="customer_id",
            columns="product_id",
            values="interaction_value",
            aggfunc="sum",
            fill_value=0.0
        )
        return matrix

    @staticmethod
    def build_transaction_baskets(transactions_df: pd.DataFrame) -> List[List[str]]:
        """
        Groups transactions by order/basket for Association Rule Mining.
        """
        if transactions_df.empty:
            return []

        df = transactions_df.copy()
        group_col = "order_id" if "order_id" in df.columns else "order_date"
        baskets = df.groupby(["customer_id", group_col])["product_id"].apply(lambda x: list(set(x.astype(str)))).tolist()
        return [b for b in baskets if len(b) > 0]
