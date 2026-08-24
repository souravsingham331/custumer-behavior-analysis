import json
from typing import Dict, Any, List

CUSTOMER_ANALYSIS_SYSTEM_PROMPT = """You are an expert E-Commerce AI Analyst and Customer Intelligence Specialist.
Your task is to analyze customer purchase profiles and return structured strategic insights in JSON.
Strictly adhere to the provided schema and ground all insights in the actual data provided without hallucination."""

def build_customer_analysis_prompt(
    customer_data: Dict[str, Any],
    purchase_history: List[Dict[str, Any]],
    rfm_data: Dict[str, Any],
    categories: List[Dict[str, Any]],
    products: List[Dict[str, Any]],
    recommendations: List[Dict[str, Any]]
) -> str:
    """
    Constructs the prompt specified in Section 17 of project requirements.
    """
    return f"""Analyze the following customer purchase profile.

Customer:
{json.dumps(customer_data, indent=2)}

Purchase History:
{json.dumps(purchase_history, indent=2)}

RFM Score:
{json.dumps(rfm_data, indent=2)}

Frequently Purchased Categories:
{json.dumps(categories, indent=2)}

Frequently Purchased Products:
{json.dumps(products, indent=2)}

Recommended Products:
{json.dumps(recommendations, indent=2)}

Provide:
1. Customer buying behavior
2. Preferred product categories
3. Spending pattern
4. Purchase frequency
5. Potential next purchase
6. Recommended products
7. Reason for each recommendation
8. Customer retention strategy

Do not invent information that is not present in the supplied data.
Return the response in structured JSON with keys:
{{
  "customer_buying_behavior": "...",
  "preferred_product_categories": ["..."],
  "spending_pattern": "...",
  "purchase_frequency_analysis": "...",
  "potential_next_purchase": "...",
  "recommended_products": [
    {{
      "product_name": "...",
      "reason": "..."
    }}
  ],
  "customer_retention_strategy": "...",
  "executive_summary": "..."
}}
"""

ADMIN_BUSINESS_INSIGHT_PROMPT = """Analyze store sales performance, RFM segment distribution, and recommendation metrics.
Provide executive business intelligence, identifying top revenue drivers, at-risk churn risks, and cross-selling growth opportunities.
Return valid JSON with keys:
{
  "executive_summary": "...",
  "key_findings": ["..."],
  "revenue_growth_drivers": ["..."],
  "churn_risk_analysis": "...",
  "cross_sell_opportunities": ["..."],
  "actionable_recommendations": ["..."]
}"""
