export type UserRole = "admin" | "analyst" | "viewer";

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface KPICardData {
  title: string;
  value: number | string;
  formatted_value: string;
  change_pct: number;
  trend: "up" | "down" | "neutral";
  sparkline: number[];
}

export interface DashboardSummary {
  kpis: {
    total_customers: KPICardData;
    active_customers: KPICardData;
    new_customers: KPICardData;
    returning_customers: KPICardData;
    total_revenue: KPICardData;
    average_order_value: KPICardData;
    customer_lifetime_value: KPICardData;
    retention_rate: KPICardData;
    churn_rate: KPICardData;
    purchase_frequency: KPICardData;
  };
  revenue_over_time: Array<{
    date: string;
    revenue: number;
    orders: number;
    aov: number;
  }>;
  customer_types: Array<{
    period: string;
    new: number;
    returning: number;
  }>;
  retention_trend: Array<{
    period: string;
    retention_rate: number;
    benchmark: number;
  }>;
  churn_trend: Array<{
    period: string;
    churn_rate: number;
  }>;
  aov_trend: Array<{
    period: string;
    aov: number;
  }>;
  acquisition_trend: Array<{
    channel: string;
    customers: number;
    share_pct: number;
  }>;
  revenue_by_segment: Array<{
    segment: string;
    revenue: number;
    share_pct: number;
  }>;
  revenue_by_category: Array<{
    category: string;
    revenue: number;
    share_pct: number;
  }>;
  geographic_distribution: Array<{
    country: string;
    customers: number;
    revenue: number;
    share_pct: number;
  }>;
  purchase_frequency_dist: Array<{
    bucket: string;
    count: number;
    share_pct: number;
  }>;
}

export interface CustomerListItem {
  id: string;
  customer_key: string;
  name: string;
  email: string;
  country: string;
  city?: string;
  signup_date: string;
  acquisition_channel: string;
  segment: string;
  total_orders: number;
  total_spend: number;
  avg_order_value: number;
  last_order_date?: string;
  days_since_last_order?: number;
  churn_risk_level: "Low" | "Medium" | "High";
  churn_probability: number;
  predicted_clv: number;
}

export interface OrderItem {
  id: string;
  product_name: string;
  category: string;
  quantity: number;
  unit_price: number;
  discount: number;
  total_price: number;
}

export interface Order {
  id: string;
  order_key: string;
  order_date: string;
  status: string;
  total_amount: number;
  discount_amount: number;
  payment_method: string;
  shipping_country?: string;
  items: OrderItem[];
}

export interface CustomerEvent {
  id: string;
  event_type: string;
  title: string;
  description?: string;
  event_date: string;
  metadata_json?: Record<string, any>;
}

export interface CustomerDetail {
  id: string;
  customer_key: string;
  name: string;
  email: string;
  country: string;
  city?: string;
  signup_date: string;
  acquisition_channel: string;
  segment: string;
  total_orders: number;
  total_spend: number;
  avg_order_value: number;
  purchase_frequency: number;
  last_order_date?: string;
  days_since_last_order?: number;
  historical_clv: number;
  predicted_clv: number;
  churn_probability: number;
  churn_risk_level: "Low" | "Medium" | "High";
  churn_factors?: Array<{ factor: string; impact: string }>;
  timeline: CustomerEvent[];
  orders: Order[];
}

export interface SegmentSummary {
  id: string;
  name: string;
  description?: string;
  customer_count: number;
  total_revenue: number;
  avg_order_value: number;
  purchase_frequency: number;
  churn_rate: number;
  avg_lifespan_days: number;
  color: string;
  revenue_share_pct: number;
}

export interface ChurnSummary {
  total_customers: number;
  high_risk_count: number;
  medium_risk_count: number;
  low_risk_count: number;
  avg_churn_probability: number;
  estimated_revenue_at_risk: number;
  risk_distribution: Array<{ name: string; count: number; color: string }>;
  top_churn_factors: Array<{ factor: string; importance: number }>;
}

export interface CLVSummary {
  avg_historical_clv: number;
  avg_predicted_clv: number;
  avg_cac: number;
  overall_clv_cac_ratio: number;
  clv_by_segment: Array<{
    segment: string;
    avg_historical_clv: number;
    avg_predicted_clv: number;
    customer_count: number;
  }>;
  clv_distribution: Array<{ bucket: string; count: number }>;
  clv_vs_cac_by_channel: Array<{
    channel: string;
    avg_clv: number;
    avg_cac: number;
    roi_ratio: number;
  }>;
  clv_trend: Array<{ period: string; avg_clv: number }>;
}

export interface FunnelStage {
  stage_name: string;
  count: number;
  conversion_rate: number;
  step_conversion_rate: number;
  drop_off_rate: number;
  avg_days_to_next_stage?: number;
}

export interface JourneyFunnel {
  stages: FunnelStage[];
  total_visitors: number;
  overall_conversion_rate: number;
}

export interface CohortRow {
  cohort_month: string;
  cohort_size: number;
  months: Array<number | null>;
}

export interface CohortAnalysis {
  cohorts: CohortRow[];
  avg_retention_by_month: number[];
}

export interface ProductPerformance {
  product_key: string;
  name: string;
  category: string;
  unit_price: number;
  total_units_sold: number;
  total_revenue: number;
  total_profit: number;
  order_count: number;
}

export interface AssociationRule {
  item_a: string;
  item_b: string;
  support: number;
  confidence: number;
  lift: number;
  recommendation_text: string;
}

export interface ProductAnalytics {
  top_products: ProductPerformance[];
  category_breakdown: Array<{ category: string; revenue: number; units: number; share_pct: number }>;
  association_rules: AssociationRule[];
  avg_basket_size: number;
  repeat_purchase_rate: number;
}

export interface Insight {
  id: string;
  title: string;
  explanation: string;
  supporting_metric: string;
  business_impact: string;
  suggested_action: string;
  category: string;
  severity: "high" | "medium" | "low" | "info";
  created_at: string;
}

export interface Recommendation {
  id: string;
  customer_id?: string;
  customer_name?: string;
  segment_name?: string;
  title: string;
  description: string;
  action_type: string;
  priority: "High" | "Medium" | "Low";
  estimated_impact?: string;
  created_at: string;
}

export interface CSVValidationReport {
  is_valid: boolean;
  total_rows: number;
  valid_rows: number;
  duplicate_rows: number;
  missing_fields_count: number;
  detected_columns: string[];
  sample_preview: Record<string, any>[];
  errors: string[];
}

export interface SystemStats {
  total_users: number;
  total_customers: number;
  total_orders: number;
  total_products: number;
  total_revenue: number;
  last_analytics_refresh: string;
  ml_model_status: string;
  db_type: string;
}

export interface AuditLog {
  id: string;
  user_email?: string;
  action: string;
  details?: string;
  timestamp: string;
}
