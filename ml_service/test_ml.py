import pandas as pd
from data.preprocessor import DataPreprocessor
from recommendation.hybrid_engine import HybridRecommendationEngine
from recommendation.evaluator import RecommendationEvaluator
from analytics.rfm_analysis import RFMAnalyticsEngine
from analytics.customer_profiler import CustomerProfiler

def test_ml_pipeline():
    print("Testing ML Pipeline...")

    # Sample Products
    products = [
        {"id": "1", "name": "Wireless Bluetooth Headphones", "category": "Electronics", "brand": "Sony", "price": 99.99, "rating": 4.8, "description": "Noise cancelling over-ear headphones with deep bass", "tags": "audio bluetooth wireless"},
        {"id": "2", "name": "Ergonomic Laptop Stand", "category": "Electronics", "brand": "Logitech", "price": 45.00, "rating": 4.6, "description": "Aluminum adjustable laptop riser for desk setup", "tags": "desk office laptop"},
        {"id": "3", "name": "USB-C Multiport Hub", "category": "Electronics", "brand": "Anker", "price": 35.00, "rating": 4.5, "description": "7 in 1 USB-C adapter with 4K HDMI and power delivery", "tags": "adapter usb-c accessory"},
        {"id": "4", "name": "Mechanical Gaming Keyboard", "category": "Electronics", "brand": "Keychron", "price": 89.99, "rating": 4.9, "description": "RGB backlit wireless mechanical keyboard", "tags": "keyboard gaming typing"},
        {"id": "5", "name": "Cotton Crewneck T-Shirt", "category": "Fashion", "brand": "Nike", "price": 25.00, "rating": 4.4, "description": "Breathable 100% organic cotton everyday tee", "tags": "apparel shirt clothing"},
        {"id": "6", "name": "Running Athletic Shoes", "category": "Fashion", "brand": "Nike", "price": 110.00, "rating": 4.7, "description": "Lightweight cushioned road running sneakers", "tags": "shoes sneakers running"}
    ]
    products_df = pd.DataFrame(products)

    # Sample Transactions
    transactions = [
        {"customer_id": "u1", "product_id": "1", "quantity": 1, "price": 99.99, "order_id": "o1", "order_date": "2026-08-01"},
        {"customer_id": "u1", "product_id": "3", "quantity": 1, "price": 35.00, "order_id": "o1", "order_date": "2026-08-01"},
        {"customer_id": "u2", "product_id": "1", "quantity": 1, "price": 99.99, "order_id": "o2", "order_date": "2026-08-05"},
        {"customer_id": "u2", "product_id": "3", "quantity": 1, "price": 35.00, "order_id": "o2", "order_date": "2026-08-05"},
        {"customer_id": "u2", "product_id": "2", "quantity": 1, "price": 45.00, "order_id": "o2", "order_date": "2026-08-05"},
        {"customer_id": "u3", "product_id": "5", "quantity": 2, "price": 25.00, "order_id": "o3", "order_date": "2026-08-10"},
        {"customer_id": "u3", "product_id": "6", "quantity": 1, "price": 110.00, "order_id": "o3", "order_date": "2026-08-10"},
        {"customer_id": "u1", "product_id": "2", "quantity": 1, "price": 45.00, "order_id": "o4", "order_date": "2026-08-15"}
    ]
    trans_df = pd.DataFrame(transactions)

    # Clean & Preprocess
    cleaned_trans, clean_report = DataPreprocessor.validate_and_clean_transactions(trans_df)
    assert clean_report["valid_rows"] > 0
    print("Preprocessing OK:", clean_report)

    user_item_matrix = DataPreprocessor.build_user_item_matrix(cleaned_trans)
    baskets = DataPreprocessor.build_transaction_baskets(cleaned_trans)
    print(f"User-Item Matrix shape: {user_item_matrix.shape}, Baskets count: {len(baskets)}")

    # Hybrid Engine Fit
    engine = HybridRecommendationEngine()
    engine.fit(products_df, cleaned_trans, user_item_matrix, baskets)
    assert engine.is_trained
    print("Hybrid Model Training OK!")

    # Test Personal Recommendation for u1
    u1_purchases = [{"product_id": "1", "product_name": "Wireless Bluetooth Headphones", "quantity": 1}]
    recs = engine.recommend_for_customer("u1", u1_purchases, top_k=3)
    print(f"Recommendations for u1 (count: {len(recs)}):")
    for r in recs:
        print(f" - {r['product_name']} (Score: {r['score']}) => Reason: {r['explanation']}")

    assert len(recs) > 0

    # Test Cold Start (new user with 0 purchases)
    cold_recs = engine.recommend_for_customer("u_new", [], top_k=3)
    print(f"Cold Start Recommendations (count: {len(cold_recs)}):")
    for r in cold_recs:
        print(f" - {r['product_name']} (Score: {r['score']}) => Type: {r['recommendation_type']}")
    assert len(cold_recs) > 0

    # Test RFM Analytics
    orders = [
        {"id": "o1", "customer_id": "u1", "total_amount": 134.99, "order_date": "2026-08-01"},
        {"id": "o4", "customer_id": "u1", "total_amount": 45.00, "order_date": "2026-08-15"},
        {"id": "o2", "customer_id": "u2", "total_amount": 179.99, "order_date": "2026-08-05"},
        {"id": "o3", "customer_id": "u3", "total_amount": 160.00, "order_date": "2026-08-10"}
    ]
    orders_df = pd.DataFrame(orders)
    rfm_df = RFMAnalyticsEngine.calculate_rfm_and_segments(orders_df)
    summary = RFMAnalyticsEngine.get_segment_summary(rfm_df)
    print("RFM Segments:", summary)
    assert len(summary["distribution"]) > 0

    print("ALL ML PIPELINE UNIT TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    test_ml_pipeline()
