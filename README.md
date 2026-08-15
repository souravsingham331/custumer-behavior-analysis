# BehaviorIQ — Customer Behavior Analytics & Intelligence Platform

[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Next.js](https://img.shields.io/badge/Next.js-15+-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://postgresql.org)
[![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-1.4+-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white)](https://scikit-learn.org)
[![Docker](https://img.shields.io/badge/Docker-Enabled-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://docker.com)

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/souravsingham331/custumer-behavior-analysis)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fsouravsingham331%2Fcustumer-behavior-analysis%2Ftree%2Fmain%2Ffrontend)

A production-grade, full-stack **Customer Behavior Analytics Platform** designed for high-growth e-commerce and SaaS enterprises. It blends behavioral statistics, automated RFM segmentation, machine learning churn prediction, predictive customer lifetime value (CLV), cohort retention matrices, customer journey funnel analysis, and market basket association rules into an executive-ready SaaS dashboard.

---

## 🌟 Key Platform Capabilities

1. **Executive Behavior Dashboard**:
   - 10 KPI Cards with trend indicators (% change vs previous period) and sparklines.
   - 10 Dynamic Charts: Revenue over time, New vs Returning, Retention & Churn trajectory, AOV trends, Channel acquisition, Revenue by RFM segment, Revenue by product category, Geographic customer distribution, and Purchase frequency breakdown.
   - Real-time global filtering by Date range, Country, Customer segment, Acquisition channel, and Product category.

2. **Automated RFM Customer Segmentation**:
   - Recency, Frequency, and Monetary quintile calculations mapped into 9 standard marketing tiers: *Champions, Loyal Customers, Potential Loyalists, New Customers, Promising, At Risk, Can't Lose Them, Hibernating, and Lost Customers*.
   - Interactive Segment Explorer with full customer directory drilldowns.

3. **Machine Learning Churn Prediction Engine**:
   - Supervised Scikit-Learn **Random Forest Classifier** trained on customer behavioral features (recency, frequency, monetary, average spend, customer tenure, support ticket frequency, refund count, discount sensitivity, order interval variance).
   - Generates exact churn probabilities (0–100%), High/Medium/Low risk classifications, and individualized driving factors.
   - Churn Risk Center tracking total revenue at risk ($) and feature importance attribution.

4. **Customer Lifetime Value (CLV) & CAC Efficiency**:
   - Dual Historical CLV and 36-month Predictive CLV modeling.
   - Customer Acquisition Cost (CAC) vs CLV return-on-investment comparisons across acquisition channels.
   - Segment-level CLV distributions and VIP customer ranking tables.

5. **Customer Journey & Funnel Analytics**:
   - End-to-end 5-stage funnel: *Website Visitors → Account Signups → First Purchase → Repeat Purchase → Loyal Customer (3+)*.
   - Stage conversion percentages, funnel drop-off rates, and average transition days between lifecycle milestones.

6. **Product Analytics & Market Basket Association Rules**:
   - Product sales, profitability margins, and repeat purchase rates.
   - **Apriori-based Market Basket Analysis** calculating *Support*, *Confidence*, and *Lift* to power automated cross-selling recommendations ("Customers who bought A are 3.2x more likely to buy B").

7. **Monthly Cohort Retention Matrix**:
   - Heatmap-graded retention grid tracking monthly customer decay curves from Month 0 (100%) through Month 5+.

8. **Automated Business Insights & Recommendation Engine**:
   - Statistically calculated insights identifying acquisition channel outperformance, at-risk revenue exposure, top product anchors, and support interaction friction.
   - Prescriptive playbooks for customer win-backs, loyalty upgrades, second-purchase accelerators, and reactivation campaigns.

9. **Data Ingestion Studio & CSV ETL Pipeline**:
   - Drag-and-drop CSV uploader with schema validator, duplicate detection, missing value statistics, and sample preview.
   - Instant Demo Dataset Seeder generating 250+ realistic customer profiles and 2,500+ completed orders.

10. **Reports, Export & Platform Governance**:
    - Executive PDF-ready printable report and instant CSV exports.
    - Role-Based Access Control (RBAC): `Admin` (Full access), `Analyst` (ETL & Reports), `Viewer` (Read-only).
    - Immutable security audit log tracking all data and user operations.

---

## 📐 Architecture & Data Flow

```text
Raw Transaction CSV / API Ingestion
                ↓
    Data Validation & Cleaning
                ↓
PostgreSQL / SQLite Database Engine (SQLAlchemy 2.0 ORM)
                ↓
    Analytics & ML Calculation Engine
  ├── RFM Quintile Segmentation
  ├── Scikit-Learn Random Forest Churn Classifier
  ├── Historical & Predictive CLV Engine
  ├── Cohort Retention Matrix Generator
  ├── Funnel & Journey Analyzer
  └── Market Basket Association Rules
                ↓
   FastAPI REST API (JWT RBAC Protected)
                ↓
Next.js 15+ React SaaS UI (Tailwind CSS / Recharts)
```

---

## 🧮 Core Analytics & ML Mathematical Formulations

### 1. Average Order Value (AOV)
$$\text{AOV} = \frac{\text{Total Net Revenue}}{\text{Total Completed Orders}}$$

### 2. Purchase Frequency
$$\text{Purchase Frequency} = \frac{\text{Total Completed Orders}}{\text{Total Unique Customers}}$$

### 3. Customer Retention Rate
$$\text{Retention Rate} = \left( \frac{\text{Active Customers at Period End} - \text{New Customers Acquired}}{\text{Active Customers at Period Start}} \right) \times 100$$

### 4. Churn Rate
$$\text{Churn Rate} = 100\% - \text{Retention Rate} = \left( \frac{\text{Lapsed Customers}}{\text{Active Customers at Period Start}} \right) \times 100$$

### 5. Predictive Customer Lifetime Value (CLV)
$$\text{Predicted CLV} = \text{Historical Spend} + \left( \text{AOV} \times \text{Monthly Purchase Frequency} \times \frac{\text{Expected Lifespan (Months)}}{2} \right)$$
*Where Expected Lifespan is derived dynamically from the inverse annualized churn probability $(1 - P_{\text{churn}}) \times 36$.*

### 6. Market Basket Association Rules (Lift)
$$\text{Support}(A \cap B) = \frac{\text{Orders with both A and B}}{\text{Total Orders}}$$
$$\text{Confidence}(A \to B) = \frac{\text{Orders with both A and B}}{\text{Orders with A}}$$
$$\text{Lift}(A \to B) = \frac{\text{Confidence}(A \to B)}{\text{Support}(B)} = \frac{P(A \cap B)}{P(A) \times P(B)}$$
*A Lift $> 1.0$ indicates that the occurrence of Product A significantly increases the likelihood of Product B being purchased simultaneously.*

---

## 🚀 Quickstart & Local Setup

### Prerequisites
- Python 3.10+
- Node.js 18+ & npm
- *(Optional)* Docker & Docker Compose

### 1. Backend Setup

```bash
cd backend
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt

# Run the FastAPI server:
uvicorn app.main:app --reload --port 8000
```
*The backend runs on `http://127.0.0.1:8000`. On first launch, it automatically initializes the database tables and seeds a realistic 250+ customer dataset.*

API Documentation is accessible at `http://127.0.0.1:8000/docs`.

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```
*The frontend will run on `http://localhost:3000`.*

---

## 🔑 Demo Access Accounts

The platform includes built-in 1-click login buttons on the login page for instant access:

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@analytics.com` | `admin123` | Full access, user management, retrain models, data imports |
| **Analyst** | `analyst@analytics.com` | `analyst123` | View analytics, upload datasets, export reports |
| **Viewer** | `viewer@analytics.com` | `viewer123` | Read-only analytics dashboard access |

---

## 🐳 Docker Deployment

To launch the entire platform (PostgreSQL database, FastAPI backend, and Next.js frontend) with a single command:

```bash
docker-compose up --build
```

Services will be available at:
- **Frontend**: `http://localhost:3000`
- **Backend API**: `http://localhost:8000`
- **PostgreSQL**: `localhost:5432`

---

## 🧪 Testing

### Backend Unit & Integration Tests
```bash
cd backend
python -m pytest tests/ -v
```
*Executes all 11 automated test suites covering authentication, database seeder, RFM segmentation, Random Forest churn classifier, CLV calculator, Cohort matrix, Market Basket analysis, and API routes.*

### Frontend Production Build Test
```bash
cd frontend
npm run build
```
*Compiles all static and dynamic TypeScript routes with zero type errors.*

---

## 📡 Key REST API Endpoints

- `POST /api/v1/auth/login` — User authentication & JWT issuance
- `GET  /api/v1/dashboard/summary` — 10 KPIs and 10 executive charts data
- `GET  /api/v1/customers` — Paginated customer directory with search & filters
- `GET  /api/v1/customers/{id}` — Customer behavioral profile & order history
- `GET  /api/v1/segments` — 9 RFM segmentation tiers & metrics
- `GET  /api/v1/churn/summary` — ML churn risk distribution & revenue at risk
- `POST /api/v1/churn/retrain` — Retrain the Random Forest churn model
- `GET  /api/v1/clv/summary` — Historical & predicted CLV vs CAC by channel
- `GET  /api/v1/journey/funnel` — 5-stage conversion funnel and drop-offs
- `GET  /api/v1/cohorts` — Monthly cohort retention heatmap matrix
- `GET  /api/v1/products` — Product sales and market basket association rules
- `GET  /api/v1/insights` — Programmatically calculated business discoveries
- `GET  /api/v1/recommendations` — Prescriptive operational action items
- `POST /api/v1/data/validate` — Validate uploaded CSV format without saving
- `POST /api/v1/data/upload` — Ingest CSV dataset and recalculate analytics
- `POST /api/v1/data/seed-demo` — Re-generate rich demo dataset
- `GET  /api/v1/reports` — Executive briefing report data
- `GET  /api/v1/reports/export/csv` — Stream downloadable customer analytics CSV
- `GET  /api/v1/admin/users` — Admin user management
- `POST /api/v1/admin/recalculate` — Trigger full pipeline refresh
- `GET  /api/v1/admin/audit-logs` — Immutable platform audit trail

---

## 📄 License
MIT License. Built for production customer behavioral analytics.
