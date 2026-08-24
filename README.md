# NexusAI — AI-Powered Customer Purchase Analysis & Product Recommendation System

[![FastAPI](https://img.shields.io/badge/FastAPI-0.110.0-009688?logo=fastapi)](https://fastapi.tiangolo.com)
[![Express.js](https://img.shields.io/badge/Express.js-4.19-000000?logo=express)](https://expressjs.com)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react)](https://reactjs.org)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?logo=tailwind-css)](https://tailwindcss.com)
[![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-1.4-F7931E?logo=scikit-learn)](https://scikit-learn.org)

**NexusAI** is an enterprise-grade, full-stack AI/ML e-commerce customer intelligence platform. The system ingests and analyzes historical customer transaction data, computes Recency, Frequency, and Monetary (RFM) behavioral profiles, powers a 4-algorithm Hybrid Recommendation Engine with transparent natural-language explanations, and provides an interactive dual-portal experience for both **Customers** (storefront, AI shopping assistant, personal analytics) and **Admins** (executive dashboard, model evaluation benchmarks, CSV dataset ingestion pipeline, AI business strategist).

---

## 🌟 Key Highlights & Capabilities

### 1. Hybrid AI/ML Recommendation Engine
Combines four distinct recommendation methodologies into a weighted ensemble:
- **Collaborative Filtering**: User-Item interaction cosine similarity with k-nearest neighbors.
- **Content-Based Filtering**: TF-IDF feature extraction on product descriptions, brands, categories, and price tiers compared against the customer's purchase vector.
- **Association Rule Mining (Market Basket)**: Computes Support, Confidence, and Lift metrics to uncover items frequently bought together.
- **Popularity & Cold-Start Engine**: Calculates velocity, customer rating weightings, and category momentum for zero-history users.

$$\text{Recommendation Score} = w_{\text{collab}} \cdot S_{\text{collab}} + w_{\text{content}} \cdot S_{\text{content}} + w_{\text{assoc}} \cdot S_{\text{assoc}} + w_{\text{pop}} \cdot S_{\text{pop}}$$

*Weights are dynamically configurable in real time via the UI or API.*

### 2. Transparent Natural Language Explanations
For every product recommendation, NexusAI synthesizes an explanation grounded in actual data:
> *"Why we recommend it: You recently purchased Sony Wireless Headphones and USB-C Hub. Customers with similar buying patterns frequently purchase the Ergonomic Laptop Stand with high satisfaction."*

### 3. RFM Customer Segmentation & Lifetime Value (CLV)
Automatically categorizes customers into behavioral cohorts:
- **High-Value Champions** ($R \ge 4, F \ge 4, M \ge 4$)
- **Frequent Buyers** ($F \ge 3, R \ge 3$)
- **Potential Loyalists** ($F \ge 2, R \ge 3$)
- **New Customers** ($F = 1, R \ge 4$)
- **At-Risk Customers** ($R \le 2, M \ge 3$)
- **Inactive / Occasional** ($R \le 2, F \le 2$)

Calculates **Customer Lifetime Value (CLV)** using frequency, average order value, and behavioral multipliers.

### 4. Interactive Grounded AI Assistant (Chatbot)
Context-aware conversational agent answering shopping and analytics questions:
- *"What should I buy next?"*
- *"What are my buying habits?"*
- *"Why was this product recommended?"*
- *"Which products are frequently purchased together?"*

### 5. Automated Dataset Ingestion Pipeline
Upload any transaction CSV (`customer_id`, `product_id`, `product_name`, `category`, `price`, `quantity`, `order_date`). The pipeline automatically validates formats, deduplicates records, recalibrates RFM clusters, and retrains recommendation models live.

### 6. Machine Learning Evaluation Benchmark
Evaluates and compares models side-by-side at Rank $K$ ($K=3, 5, 10$):
- **Precision@K**
- **Recall@K**
- **F1 Score@K**
- **Hit Rate@K**
- **NDCG@K (Normalized Discounted Cumulative Gain)**
- **Estimated Recommendation CTR / Conversion Rate**

---

## 🏛️ System Architecture

```text
React 18 + Tailwind Frontend (Port 3000)
          │
          ▼  REST / JWT
Node.js + Express Backend (Port 5000)
       ┌──┴────────────────────────┐
       ▼                           ▼
SQLite Database Layer      Python FastAPI ML Service (Port 8001)
(Users, Products, Orders,          ├─ Collaborative Filtering (k-NN)
 Recommendations, RFM)             ├─ Content-Based (TF-IDF + Cosine)
                                   ├─ Association Rules (Apriori Lift)
                                   ├─ Popularity & Cold-Start Engine
                                   ├─ RFM Segmentation & CLV
                                   ├─ Model Evaluator (NDCG / Precision)
                                   └─ LLM Natural Language Insights
```

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js**: v18+ (tested on Node v20/v24)
- **Python**: 3.10+ (tested on Python 3.13)
- **npm**: 9+

### Option A: One-Command Startup (Recommended)

From the project root directory, run:

```bash
python start_system.py
```

*Or on Windows double-click `scripts/start-all.bat`.*

This script automatically launches:
1. **Python ML Service** at `http://127.0.0.1:8001`
2. **Node.js Express Backend** at `http://localhost:5000`
3. **React Vite Frontend** at `http://localhost:3000`

---

### Option B: Manual Service-by-Service Startup

#### 1. Python ML Service
```bash
cd ml_service
pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8001 --reload
```

#### 2. Backend API
```bash
cd backend
npm install
node src/config/seed.js   # Seed initial catalog & orders
node src/server.js
```

#### 3. Frontend Application
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## 🔐 Default Demo Accounts

| Role | Email | Password | Features Accessible |
|---|---|---|---|
| **Customer** | `customer@demo.com` | `password123` | Storefront, AI Recommendations, Cart & Checkout, Order History, Personal RFM Analytics, AI Assistant |
| **Customer** | `sarah@demo.com` | `password123` | Tech buyer profile with personalized electronics recommendations |
| **Customer** | `david@demo.com` | `password123` | Fitness enthusiast profile |
| **Admin** | `admin@demo.com` | `admin123` | Executive Overview, RFM Customer Matrix, Inventory Management, ML Model Benchmarks, CSV Dataset Pipeline, AI Business Strategist |

*(You can also use the 1-click Demo Role Switcher button in the Navbar or Login page).*

---

## 📋 API Endpoints Reference

### Authentication
- `POST /api/auth/register` — Register a new customer or admin account.
- `POST /api/auth/login` — Authenticate and receive a JWT token.
- `GET  /api/auth/me` — Retrieve current authenticated user profile.

### Products & Catalog
- `GET    /api/products` — List catalog products with search, category, and price filters.
- `GET    /api/products/:id` — Get product details and frequently bought together bundles.
- `POST   /api/products` — *(Admin)* Create a new product and trigger model update.
- `PUT    /api/products/:id` — *(Admin)* Update existing product specifications.
- `DELETE /api/products/:id` — *(Admin)* Remove product from catalog.

### Orders & Checkout
- `POST /api/orders` — Complete multi-item checkout with promo discounts.
- `GET  /api/orders/my-orders` — View authenticated user's order history.
- `GET  /api/orders` — *(Admin)* View all store transactions.

### Customer Analytics
- `GET /api/customers/my-analytics` — Personal spending trends, favorite categories, and RFM badge.
- `GET /api/customers/:id/analytics` — Detailed analytics for a specific customer ID.
- `GET /api/customers` — *(Admin)* Customer segmentation summary and full customer directory.

### AI/ML Recommendations
- `GET  /api/recommendations/:customerId` — Personalized 4-way hybrid recommendations with explanations.
- `POST /api/recommendations/generate` — Generate recommendations with custom algorithm weights.
- `GET  /api/recommendations/popular` — Top-rated/trending cold-start items.

### Admin Intelligence & Operations
- `GET  /api/admin/dashboard` — Revenue KPIs, sales trends, top products, and RFM cohort summary.
- `GET  /api/admin/metrics` — Precision@K, Recall@K, Hit Rate, and NDCG benchmark comparison.
- `POST /api/admin/dataset/upload` — Multipart CSV dataset upload, validation, and auto-retraining.

### AI & Natural Language Reasoning
- `POST /api/ai/analyze-customer` — Structured JSON customer purchase profile analysis (Requirement 17 schema).
- `POST /api/ai/explain-recommendation` — Transparent natural-language rationale for recommended items.
- `GET  /api/ai/business-insights` — Executive business intelligence with churn risk & growth drivers.
- `POST /api/ai/chat` — Conversational AI shopping and analytics assistant.

---

## 🧪 Verification & Testing

To run the Python ML algorithmic unit tests:
```bash
python ml_service/test_ml.py
```

To build and verify the frontend production bundle:
```bash
cd frontend
npm run build
```

---

## 📄 License
MIT License. Built for advanced AI/ML Customer Intelligence & Product Recommendation.
