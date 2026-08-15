from typing import List, Optional, Any, Dict
from datetime import datetime
from pydantic import BaseModel, EmailStr, Field, ConfigDict

# ----------------- User Schemas -----------------
class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    role: str = "analyst"

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None
    password: Optional[str] = None

class UserOut(UserBase):
    id: str
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

# ----------------- Customer Schemas -----------------
class OrderItemOut(BaseModel):
    id: str
    product_name: str
    category: str
    quantity: int
    unit_price: float
    discount: float
    total_price: float

    model_config = ConfigDict(from_attributes=True)

class OrderOut(BaseModel):
    id: str
    order_key: str
    order_date: datetime
    status: str
    total_amount: float
    discount_amount: float
    payment_method: str
    shipping_country: Optional[str] = None
    items: List[OrderItemOut] = []

    model_config = ConfigDict(from_attributes=True)

class CustomerEventOut(BaseModel):
    id: str
    event_type: str
    title: str
    description: Optional[str] = None
    event_date: datetime
    metadata_json: Optional[Dict[str, Any]] = None

    model_config = ConfigDict(from_attributes=True)

class ChurnInfoOut(BaseModel):
    churn_probability: float
    risk_level: str
    top_factors: Optional[List[Dict[str, Any]]] = None

class CLVInfoOut(BaseModel):
    historical_clv: float
    predicted_clv: float
    cac: float
    clv_cac_ratio: float

class CustomerListItem(BaseModel):
    id: str
    customer_key: str
    name: str
    email: str
    country: str
    city: Optional[str] = None
    signup_date: datetime
    acquisition_channel: str
    segment: str
    total_orders: int
    total_spend: float
    avg_order_value: float
    last_order_date: Optional[datetime] = None
    days_since_last_order: Optional[int] = None
    churn_risk_level: str
    churn_probability: float
    predicted_clv: float

    model_config = ConfigDict(from_attributes=True)

class CustomerDetailOut(BaseModel):
    id: str
    customer_key: str
    name: str
    email: str
    country: str
    city: Optional[str] = None
    signup_date: datetime
    acquisition_channel: str
    segment: str
    total_orders: int
    total_spend: float
    avg_order_value: float
    purchase_frequency: float
    last_order_date: Optional[datetime] = None
    days_since_last_order: Optional[int] = None
    historical_clv: float
    predicted_clv: float
    churn_probability: float
    churn_risk_level: str
    churn_factors: Optional[List[Dict[str, Any]]] = None
    timeline: List[CustomerEventOut] = []
    orders: List[OrderOut] = []

    model_config = ConfigDict(from_attributes=True)

# ----------------- Dashboard & KPI Schemas -----------------
class KPICardData(BaseModel):
    title: str
    value: float | int | str
    formatted_value: str
    change_pct: float
    trend: str # up, down, neutral
    sparkline: List[float] = []

class DashboardSummaryOut(BaseModel):
    kpis: Dict[str, KPICardData]
    revenue_over_time: List[Dict[str, Any]]
    customer_types: List[Dict[str, Any]]
    retention_trend: List[Dict[str, Any]]
    churn_trend: List[Dict[str, Any]]
    aov_trend: List[Dict[str, Any]]
    acquisition_trend: List[Dict[str, Any]]
    revenue_by_segment: List[Dict[str, Any]]
    revenue_by_category: List[Dict[str, Any]]
    geographic_distribution: List[Dict[str, Any]]
    purchase_frequency_dist: List[Dict[str, Any]]

# ----------------- Segmentation Schemas -----------------
class SegmentSummaryOut(BaseModel):
    id: str
    name: str
    description: Optional[str] = None
    customer_count: int
    total_revenue: float
    avg_order_value: float
    purchase_frequency: float
    churn_rate: float
    avg_lifespan_days: float
    color: str
    revenue_share_pct: float

# ----------------- Churn Analytics Schemas -----------------
class ChurnSummaryOut(BaseModel):
    total_customers: int
    high_risk_count: int
    medium_risk_count: int
    low_risk_count: int
    avg_churn_probability: float
    estimated_revenue_at_risk: float
    risk_distribution: List[Dict[str, Any]]
    top_churn_factors: List[Dict[str, Any]]

# ----------------- CLV Analytics Schemas -----------------
class CLVSummaryOut(BaseModel):
    avg_historical_clv: float
    avg_predicted_clv: float
    avg_cac: float
    overall_clv_cac_ratio: float
    clv_by_segment: List[Dict[str, Any]]
    clv_distribution: List[Dict[str, Any]]
    clv_vs_cac_by_channel: List[Dict[str, Any]]
    clv_trend: List[Dict[str, Any]]

# ----------------- Funnel & Journey Schemas -----------------
class FunnelStageOut(BaseModel):
    stage_name: str
    count: int
    conversion_rate: float
    step_conversion_rate: float
    drop_off_rate: float
    avg_days_to_next_stage: Optional[float] = None

class JourneyFunnelOut(BaseModel):
    stages: List[FunnelStageOut]
    total_visitors: int
    overall_conversion_rate: float

# ----------------- Cohort Schemas -----------------
class CohortRowOut(BaseModel):
    cohort_month: str
    cohort_size: int
    months: List[Optional[float]]

class CohortAnalysisOut(BaseModel):
    cohorts: List[CohortRowOut]
    avg_retention_by_month: List[float]

# ----------------- Product & Market Basket Schemas -----------------
class ProductPerformanceOut(BaseModel):
    product_key: str
    name: str
    category: str
    unit_price: float
    total_units_sold: int
    total_revenue: float
    total_profit: float
    order_count: int

class AssociationRuleOut(BaseModel):
    item_a: str
    item_b: str
    support: float
    confidence: float
    lift: float
    recommendation_text: str

class ProductAnalyticsOut(BaseModel):
    top_products: List[ProductPerformanceOut]
    category_breakdown: List[Dict[str, Any]]
    association_rules: List[AssociationRuleOut]
    avg_basket_size: float
    repeat_purchase_rate: float

# ----------------- Insights & Recommendations -----------------
class InsightOut(BaseModel):
    id: str
    title: str
    explanation: str
    supporting_metric: str
    business_impact: str
    suggested_action: str
    category: str
    severity: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class RecommendationOut(BaseModel):
    id: str
    customer_id: Optional[str] = None
    customer_name: Optional[str] = None
    segment_name: Optional[str] = None
    title: str
    description: str
    action_type: str
    priority: str
    estimated_impact: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

# ----------------- Data Import Schemas -----------------
class DataImportOut(BaseModel):
    id: str
    filename: str
    row_count: int
    imported_rows: int
    status: str
    error_details: Optional[Any] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class CSVValidationReport(BaseModel):
    is_valid: bool
    total_rows: int
    valid_rows: int
    duplicate_rows: int
    missing_fields_count: int
    detected_columns: List[str]
    sample_preview: List[Dict[str, Any]]
    errors: List[str]

# ----------------- Admin Schemas -----------------
class SystemStatsOut(BaseModel):
    total_users: int
    total_customers: int
    total_orders: int
    total_products: int
    total_revenue: float
    last_analytics_refresh: datetime
    ml_model_status: str
    db_type: str

class AuditLogOut(BaseModel):
    id: str
    user_email: Optional[str] = None
    action: str
    details: Optional[str] = None
    timestamp: datetime

    model_config = ConfigDict(from_attributes=True)
