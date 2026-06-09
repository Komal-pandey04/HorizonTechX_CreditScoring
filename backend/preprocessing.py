"""
preprocessing.py
----------------
Data cleaning, label encoding, and single-row feature preparation.
"""

import numpy as np
import pandas as pd

# ── Feature configuration ─────────────────────────────────────────────────────
FEATURE_COLUMNS = [
    "person_age",
    "person_income",
    "person_home_ownership",
    "person_emp_length",
    "loan_intent",
    "loan_grade",
    "loan_amnt",
    "loan_int_rate",
    "loan_percent_income",
    "cb_person_default_on_file",
    "cb_person_cred_hist_length",
]

CATEGORICAL_COLUMNS = [
    "person_home_ownership",
    "loan_intent",
    "loan_grade",
    "cb_person_default_on_file",
]


def clean_data(df: pd.DataFrame) -> pd.DataFrame:
    """Drops mostly-empty rows, imputes missing values, clips outliers."""
    df = df.copy()

    # Drop rows missing more than half their values
    df.dropna(thresh=int(len(df.columns) * 0.5), inplace=True)

    # Impute numeric with median, categorical with mode
    for col in df.select_dtypes(include=[np.number]).columns:
        df[col].fillna(df[col].median(), inplace=True)
    for col in df.select_dtypes(include=["object"]).columns:
        df[col].fillna(df[col].mode()[0], inplace=True)

    # Clip unrealistic outliers
    if "person_income"     in df.columns: df["person_income"]     = df["person_income"].clip(upper=df["person_income"].quantile(0.99))
    if "loan_amnt"         in df.columns: df["loan_amnt"]         = df["loan_amnt"].clip(upper=df["loan_amnt"].quantile(0.99))
    if "person_age"        in df.columns: df["person_age"]        = df["person_age"].clip(upper=100)
    if "person_emp_length" in df.columns: df["person_emp_length"] = df["person_emp_length"].clip(upper=50)

    return df


def encode_features(
    df: pd.DataFrame,
    encoder_dict: dict | None = None,
    fit: bool = True,
) -> tuple[pd.DataFrame, dict]:
    """
    Label-encodes categorical columns.

    When fit=True  → builds encoder_dict from training data.
    When fit=False → uses a pre-built encoder_dict (prediction time).
    """
    df = df.copy()
    if encoder_dict is None:
        encoder_dict = {}

    for col in CATEGORICAL_COLUMNS:
        if col not in df.columns:
            continue
        if fit:
            unique = sorted(df[col].dropna().unique())
            encoder_dict[col] = {v: i for i, v in enumerate(unique)}

        df[col] = df[col].map(encoder_dict.get(col, {})).fillna(-1).astype(int)

    return df, encoder_dict


def prepare_single_input(
    person_income: float,
    loan_amnt: float,
    cb_person_cred_hist_length: int,
    cb_person_default_on_file: str,
    person_emp_length: float,
    loan_int_rate: float,
    encoder_dict: dict,
) -> pd.DataFrame:
    """Builds a model-ready single-row DataFrame from API input values."""
    row = {
        "person_age":               30,
        "person_income":            person_income,
        "person_home_ownership":    "RENT",
        "person_emp_length":        person_emp_length,
        "loan_intent":              "PERSONAL",
        "loan_grade":               "B",
        "loan_amnt":                loan_amnt,
        "loan_int_rate":            loan_int_rate,
        "loan_percent_income":      round(loan_amnt / max(person_income, 1), 4),
        "cb_person_default_on_file": cb_person_default_on_file,
        "cb_person_cred_hist_length": cb_person_cred_hist_length,
    }
    df = pd.DataFrame([row])
    df, _ = encode_features(df, encoder_dict=encoder_dict, fit=False)
    return df[FEATURE_COLUMNS]
