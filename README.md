# 💳 Credit Scoring System

A full-stack machine learning application — **React** frontend + **FastAPI** backend + **SQLite** database — that predicts whether a loan applicant is **Low Risk**, **Medium Risk**, or **High Risk**.

---

## 🏗️ Folder Structure

```
credit_scoring_system/
│
├── backend/
│   ├── main.py            ← FastAPI REST API (start this)
│   ├── database.py        ← SQLite CRUD operations
│   ├── predictor.py       ← Model load + risk prediction
│   ├── preprocessing.py   ← Data cleaning & encoding
│   └── __init__.py
│
├── ml/
│   ├── train_model.py     ← Train & save best model
│   ├── model.pkl          ← Saved after training
│   └── encoder.pkl        ← Saved after training
│
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── index.css
│       ├── components/
│       │   ├── Sidebar.jsx
│       │   ├── StatCard.jsx
│       │   ├── RiskBadge.jsx
│       │   └── PageHeader.jsx
│       ├── pages/
│       │   ├── Dashboard.jsx
│       │   ├── Prediction.jsx
│       │   └── History.jsx
│       └── utils/
│           ├── api.js
│           └── format.js
│
├── database/
│   └── credit_scoring.db  ← Auto-created on first run
│
├── data/
│   └── credit_risk_dataset.csv   ← Add this from Kaggle
│
└── requirements.txt
```

---

## ⚡ Quick Start

### 1 — Python setup

```bash
pip install -r requirements.txt
```

### 2 — Add the dataset

Download **credit_risk_dataset.csv** from Kaggle:  
https://www.kaggle.com/datasets/laotse/credit-risk-dataset  
Place it in `data/credit_risk_dataset.csv`

### 3 — Train the ML model

```bash
python ml/train_model.py
```

Trains Logistic Regression, Decision Tree, and Random Forest.  
Automatically saves the best model to `ml/model.pkl`.

### 4 — Start the FastAPI backend

```bash
uvicorn backend.main:app --reload --port 8000
```

API docs available at: http://localhost:8000/docs

### 5 — Start the React frontend

```bash
cd frontend
npm install
npm run dev
```

Open: http://localhost:5173

---

## 🌐 API Endpoints

| Method | Endpoint    | Description                        |
|--------|-------------|------------------------------------|
| GET    | `/health`   | Health check + model status        |
| GET    | `/summary`  | Risk counts for the dashboard      |
| GET    | `/history`  | All prediction records (newest first) |
| POST   | `/predict`  | Run a credit risk prediction       |

### POST /predict — request body

```json
{
  "customer_income":       50000,
  "loan_amount":           10000,
  "credit_history_length": 5,
  "previous_default":      "No",
  "employment_length":     3.0,
  "interest_rate":         12.5
}
```

---

## 🖥️ Frontend Pages

| Page | Route | Description |
|---|---|---|
| Dashboard | `/` | Stat cards, donut chart, bar chart, scatter plot |
| Predict Risk | `/predict` | Input form → coloured risk result card |
| History | `/history` | Filterable table with CSV download |

---

## 🤖 Models Compared

| Model | Notes |
|---|---|
| Logistic Regression | Fast, interpretable baseline |
| Decision Tree | Depth-limited (max_depth=8) to reduce overfitting |
| Random Forest | Usually wins; auto-selected if best accuracy |

---

## 🗄️ Database Schema

Table: `prediction_history`

| Column | Type | Description |
|---|---|---|
| id | INTEGER | Auto-increment PK |
| customer_income | REAL | Annual income |
| loan_amount | REAL | Loan requested |
| credit_history_length | INTEGER | Years of credit history |
| previous_default | TEXT | Yes / No |
| employment_length | REAL | Years employed |
| interest_rate | REAL | Interest rate % |
| prediction | TEXT | Low / Medium / High Risk |
| probability | REAL | Default probability 0–1 |
| created_at | TEXT | Timestamp |

---

## 🔧 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router, Recharts, Lucide Icons, Vite |
| Backend | FastAPI, Uvicorn, Pydantic |
| ML | Scikit-Learn (LR, DT, RF), Pandas, NumPy, Joblib |
| Database | SQLite |
