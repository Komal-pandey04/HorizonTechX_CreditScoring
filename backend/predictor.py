"""
predictor.py
------------
Model loading and risk prediction logic.
"""

import os
import joblib
import pandas as pd

MODEL_PATH   = os.path.join(os.path.dirname(__file__), "..", "ml", "model.pkl")
ENCODER_PATH = os.path.join(os.path.dirname(__file__), "..", "ml", "encoder.pkl")


def load_model() -> tuple:
    """Loads model and encoder from disk. Raises FileNotFoundError if not trained yet."""
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError("Model not found. Run: python ml/train_model.py")
    if not os.path.exists(ENCODER_PATH):
        raise FileNotFoundError("Encoder not found. Run: python ml/train_model.py")
    return joblib.load(MODEL_PATH), joblib.load(ENCODER_PATH)


def predict_risk(model, feature_df: pd.DataFrame) -> tuple[str, float]:
    """
    Returns (risk_label, probability) from a prepared feature DataFrame.

    Probability thresholds:
      < 0.35  → Low Risk
      < 0.65  → Medium Risk
      >= 0.65 → High Risk
    """
    prob_default = float(model.predict_proba(feature_df)[0][1])

    if prob_default < 0.35:
        label = "Low Risk"
    elif prob_default < 0.65:
        label = "Medium Risk"
    else:
        label = "High Risk"

    return label, prob_default


def get_recommendation(risk_label: str, probability: float) -> str:
    """Returns an actionable recommendation string for the given risk tier."""
    pct = f"{probability * 100:.1f}%"
    return {
        "Low Risk":    f"Excellent profile — default probability is only {pct}. Approve with standard terms.",
        "Medium Risk": f"Moderate risk detected ({pct}). Consider reduced amount, collateral, or a co-signer.",
        "High Risk":   f"High default risk ({pct}). Approval not recommended. Suggest financial counselling.",
    }.get(risk_label, "")
