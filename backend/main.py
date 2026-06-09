"""
main.py
-------
FastAPI REST API that serves the React frontend.

Start with:
    uvicorn backend.main:app --reload --port 8000
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from backend.database      import create_database, insert_prediction, get_prediction_history, get_summary_counts
from backend.predictor     import load_model, predict_risk, get_recommendation
from backend.preprocessing import prepare_single_input

# ── App setup ─────────────────────────────────────────────────────────────────
app = FastAPI(title="Credit Scoring API", version="1.0.0")

# Allow the React dev server (port 5173) to call the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Startup: create DB table and load model once ──────────────────────────────
create_database()

try:
    _model, _encoder = load_model()
    _model_ready = True
except FileNotFoundError:
    _model_ready = False
    _model = _encoder = None


# ── Request / Response schemas ────────────────────────────────────────────────
class PredictionRequest(BaseModel):
    customer_income:       float = Field(..., gt=0,  description="Annual income in USD")
    loan_amount:           float = Field(..., gt=0,  description="Loan amount in USD")
    credit_history_length: int   = Field(..., ge=0,  description="Years of credit history")
    previous_default:      str   = Field(...,        description="'Yes' or 'No'")
    employment_length:     float = Field(..., ge=0,  description="Years employed")
    interest_rate:         float = Field(..., gt=0,  description="Interest rate in %")


class PredictionResponse(BaseModel):
    prediction:     str
    probability:    float
    recommendation: str
    record_id:      int


# ── Endpoints ─────────────────────────────────────────────────────────────────
@app.get("/health")
def health():
    """Simple health check."""
    return {"status": "ok", "model_ready": _model_ready}


@app.get("/summary")
def summary():
    """Returns aggregate counts for the dashboard."""
    return get_summary_counts()


@app.get("/history")
def history():
    """Returns all prediction history rows, newest first."""
    return get_prediction_history()


@app.post("/predict", response_model=PredictionResponse)
def predict(req: PredictionRequest):
    """
    Accepts customer data, runs the ML model, persists the result,
    and returns the risk label + recommendation.
    """
    if not _model_ready:
        raise HTTPException(
            status_code=503,
            detail="Model not trained yet. Run: python ml/train_model.py",
        )

    # Map UI Yes/No to dataset encoding Y/N
    cb_default = "Y" if req.previous_default == "Yes" else "N"

    try:
        feature_df = prepare_single_input(
            person_income              = req.customer_income,
            loan_amnt                  = req.loan_amount,
            cb_person_cred_hist_length = req.credit_history_length,
            cb_person_default_on_file  = cb_default,
            person_emp_length          = req.employment_length,
            loan_int_rate              = req.interest_rate,
            encoder_dict               = _encoder,
        )

        risk_label, probability = predict_risk(_model, feature_df)
        recommendation          = get_recommendation(risk_label, probability)

        record_id = insert_prediction(
            customer_income       = req.customer_income,
            loan_amount           = req.loan_amount,
            credit_history_length = req.credit_history_length,
            previous_default      = req.previous_default,
            employment_length     = req.employment_length,
            interest_rate         = req.interest_rate,
            prediction            = risk_label,
            probability           = probability,
        )

        return PredictionResponse(
            prediction     = risk_label,
            probability    = probability,
            recommendation = recommendation,
            record_id      = record_id,
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
