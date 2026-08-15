import uuid
from datetime import datetime, timezone
from sqlalchemy import (
    Column, String, Integer, Float, Boolean, DateTime, ForeignKey, Text, JSON, Index
)
from sqlalchemy.orm import relationship
from app.core.database import Base

def generate_uuid():
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=generate_uuid)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=True)
    role = Column(String(50), default="analyst", nullable=False)  # admin, analyst, viewer
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class Customer(Base):
    __tablename__ = "customers"

    id = Column(String, primary_key=True, default=generate_uuid)
    customer_key = Column(String(100), unique=True, index=True, nullable=False)
    name = Column(String(255), nullable=False)
    email = Column(String(255), index=True, nullable=False)
    country = Column(String(100), index=True, nullable=False)
    city = Column(String(100), nullable=True)
    signup_date = Column(DateTime, index=True, nullable=False)
    acquisition_channel = Column(String(100), index=True, nullable=False) # Organic, Paid Search, Social, Referral, Email, Direct
    segment = Column(String(100), index=True, default="New Customers")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    orders = relationship("Order", back_populates="customer", cascade="all, delete-orphan")
    events = relationship("CustomerEvent", back_populates="customer", cascade="all, delete-orphan")
    support_tickets = relationship("SupportTicket", back_populates="customer", cascade="all, delete-orphan")
    churn_prediction = relationship("ChurnPrediction", back_populates="customer", uselist=False, cascade="all, delete-orphan")
    clv = relationship("CustomerCLV", back_populates="customer", uselist=False, cascade="all, delete-orphan")

class Category(Base):
    __tablename__ = "categories"

    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String(100), unique=True, index=True, nullable=False)
    description = Column(Text, nullable=True)

    products = relationship("Product", back_populates="category")

class Product(Base):
    __tablename__ = "products"

    id = Column(String, primary_key=True, default=generate_uuid)
    product_key = Column(String(100), unique=True, index=True, nullable=False)
    name = Column(String(255), nullable=False)
    category_id = Column(String, ForeignKey("categories.id", ondelete="SET NULL"), nullable=True)
    category_name = Column(String(100), index=True, nullable=False)
    unit_price = Column(Float, nullable=False, default=0.0)
    unit_cost = Column(Float, nullable=False, default=0.0)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    category = relationship("Category", back_populates="products")
    order_items = relationship("OrderItem", back_populates="product")

class Order(Base):
    __tablename__ = "orders"

    id = Column(String, primary_key=True, default=generate_uuid)
    order_key = Column(String(100), unique=True, index=True, nullable=False)
    customer_id = Column(String, ForeignKey("customers.id", ondelete="CASCADE"), index=True, nullable=False)
    order_date = Column(DateTime, index=True, nullable=False)
    status = Column(String(50), default="Completed", index=True) # Completed, Processing, Cancelled, Refunded
    total_amount = Column(Float, nullable=False, default=0.0)
    discount_amount = Column(Float, nullable=False, default=0.0)
    payment_method = Column(String(50), default="Credit Card") # Credit Card, PayPal, Apple Pay, Bank Transfer
    shipping_country = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    customer = relationship("Customer", back_populates="orders")
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")

class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(String, primary_key=True, default=generate_uuid)
    order_id = Column(String, ForeignKey("orders.id", ondelete="CASCADE"), index=True, nullable=False)
    product_id = Column(String, ForeignKey("products.id", ondelete="SET NULL"), index=True, nullable=True)
    product_name = Column(String(255), nullable=False)
    category = Column(String(100), index=True, nullable=False)
    quantity = Column(Integer, nullable=False, default=1)
    unit_price = Column(Float, nullable=False, default=0.0)
    discount = Column(Float, nullable=False, default=0.0)
    total_price = Column(Float, nullable=False, default=0.0)

    order = relationship("Order", back_populates="items")
    product = relationship("Product", back_populates="order_items")

class CustomerEvent(Base):
    __tablename__ = "customer_events"

    id = Column(String, primary_key=True, default=generate_uuid)
    customer_id = Column(String, ForeignKey("customers.id", ondelete="CASCADE"), index=True, nullable=False)
    event_type = Column(String(100), index=True, nullable=False) # signup, page_view, add_to_cart, purchase, support_ticket, refund, campaign_interaction
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    event_date = Column(DateTime, index=True, nullable=False)
    metadata_json = Column(JSON, nullable=True)

    customer = relationship("Customer", back_populates="events")

class SupportTicket(Base):
    __tablename__ = "support_tickets"

    id = Column(String, primary_key=True, default=generate_uuid)
    ticket_key = Column(String(100), unique=True, index=True, nullable=False)
    customer_id = Column(String, ForeignKey("customers.id", ondelete="CASCADE"), index=True, nullable=False)
    subject = Column(String(255), nullable=False)
    priority = Column(String(50), default="Medium") # Low, Medium, High, Urgent
    status = Column(String(50), default="Resolved") # Open, Pending, Resolved, Closed
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    resolved_at = Column(DateTime, nullable=True)

    customer = relationship("Customer", back_populates="support_tickets")

class Segment(Base):
    __tablename__ = "segments"

    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String(100), unique=True, index=True, nullable=False)
    description = Column(Text, nullable=True)
    customer_count = Column(Integer, default=0)
    total_revenue = Column(Float, default=0.0)
    avg_order_value = Column(Float, default=0.0)
    purchase_frequency = Column(Float, default=0.0)
    churn_rate = Column(Float, default=0.0)
    avg_lifespan_days = Column(Float, default=0.0)
    color = Column(String(50), default="#3b82f6")
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class ChurnPrediction(Base):
    __tablename__ = "churn_predictions"

    id = Column(String, primary_key=True, default=generate_uuid)
    customer_id = Column(String, ForeignKey("customers.id", ondelete="CASCADE"), unique=True, index=True, nullable=False)
    churn_probability = Column(Float, nullable=False, default=0.0) # 0.0 to 1.0
    risk_level = Column(String(50), index=True, nullable=False) # Low, Medium, High
    top_factors_json = Column(JSON, nullable=True) # [{"factor": "Days Inactive", "impact": "+35%"}, ...]
    predicted_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    customer = relationship("Customer", back_populates="churn_prediction")

class CustomerCLV(Base):
    __tablename__ = "customer_lifetime_values"

    id = Column(String, primary_key=True, default=generate_uuid)
    customer_id = Column(String, ForeignKey("customers.id", ondelete="CASCADE"), unique=True, index=True, nullable=False)
    historical_clv = Column(Float, nullable=False, default=0.0)
    predicted_clv = Column(Float, nullable=False, default=0.0)
    cac = Column(Float, nullable=False, default=50.0)
    clv_cac_ratio = Column(Float, nullable=False, default=1.0)
    calculated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    customer = relationship("Customer", back_populates="clv")

class CohortData(Base):
    __tablename__ = "cohort_data"

    id = Column(String, primary_key=True, default=generate_uuid)
    cohort_month = Column(String(20), index=True, nullable=False) # "2025-01"
    month_offset = Column(Integer, nullable=False) # 0, 1, 2, 3...
    cohort_size = Column(Integer, nullable=False, default=0)
    active_customers = Column(Integer, nullable=False, default=0)
    retention_rate = Column(Float, nullable=False, default=0.0) # 0.0 to 100.0%
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class Insight(Base):
    __tablename__ = "insights"

    id = Column(String, primary_key=True, default=generate_uuid)
    title = Column(String(255), nullable=False)
    explanation = Column(Text, nullable=False)
    supporting_metric = Column(String(255), nullable=False)
    business_impact = Column(String(255), nullable=False)
    suggested_action = Column(Text, nullable=False)
    category = Column(String(100), default="General") # Churn, Revenue, Retention, Acquisition, Product
    severity = Column(String(50), default="medium") # high, medium, low, info
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class Recommendation(Base):
    __tablename__ = "recommendations"

    id = Column(String, primary_key=True, default=generate_uuid)
    customer_id = Column(String, nullable=True)
    customer_name = Column(String(255), nullable=True)
    segment_name = Column(String(100), nullable=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    action_type = Column(String(100), default="Retention") # Retention, Cross-Sell, VIP Reward, Reactivation
    priority = Column(String(50), default="Medium") # High, Medium, Low
    estimated_impact = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class DataImport(Base):
    __tablename__ = "data_imports"

    id = Column(String, primary_key=True, default=generate_uuid)
    filename = Column(String(255), nullable=False)
    row_count = Column(Integer, default=0)
    imported_rows = Column(Integer, default=0)
    status = Column(String(50), default="Completed") # Processing, Completed, Failed
    error_details = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, nullable=True)
    user_email = Column(String(255), nullable=True)
    action = Column(String(100), nullable=False)
    details = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc))
