"""
train_model.py
--------------
Trains Logistic Regression, Decision Tree, and Random Forest,
then saves the best model + encoder to ml/.

Run from the project root:
    python ml/train_model.py
"""

import os, sys, joblib
import pandas as pd
import numpy as np
from sklearn.linear_model    import LogisticRegression
from sklearn.tree            import DecisionTreeClassifier
from sklearn.ensemble        import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing   import StandardScaler
from sklearn.pipeline        import Pipeline
from sklearn.metrics         import accuracy_score, classification_report

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.insert(0, PROJECT_ROOT)

from backend.preprocessing import FEATURE_COLUMNS, clean_data, encode_features

DATA_PATH    = os.path.join(PROJECT_ROOT, "data",  "credit_risk_dataset.csv")
MODEL_PATH   = os.path.join(PROJECT_ROOT, "ml",    "model.pkl")
ENCODER_PATH = os.path.join(PROJECT_ROOT, "ml",    "encoder.pkl")


def load_data():
    if not os.path.exists(DATA_PATH):
        raise FileNotFoundError(
            f"Dataset not found at {DATA_PATH}\n"
            "Download credit_risk_dataset.csv from Kaggle and place it in data/"
        )
    df = pd.read_csv(DATA_PATH)
    print(f"[INFO] Loaded {df.shape[0]:,} rows × {df.shape[1]} columns")
    return df


def preprocess(df):
    if "loan_status" not in df.columns:
        raise ValueError("Target column 'loan_status' not found in dataset.")
    df = clean_data(df)
    df = df[[c for c in FEATURE_COLUMNS + ["loan_status"] if c in df.columns]]
    df, encoder_dict = encode_features(df, fit=True)
    X = df[FEATURE_COLUMNS]
    y = df["loan_status"]
    print(f"[INFO] Class distribution:\n{y.value_counts().to_string()}")
    return X, y, encoder_dict


def train(X_train, X_test, y_train, y_test):
    candidates = {
        "Logistic Regression": Pipeline([("s", StandardScaler()), ("m", LogisticRegression(max_iter=1000, random_state=42))]),
        "Decision Tree":       Pipeline([("s", StandardScaler()), ("m", DecisionTreeClassifier(max_depth=8, random_state=42))]),
        "Random Forest":       Pipeline([("s", StandardScaler()), ("m", RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1))]),
    }
    best_name, best_model, best_acc = "", None, 0.0
    print("\n[INFO] Training models...\n")
    for name, pipe in candidates.items():
        pipe.fit(X_train, y_train)
        acc = accuracy_score(y_test, pipe.predict(X_test))
        print(f"  {name:<25} accuracy={acc:.4f}")
        print(classification_report(y_test, pipe.predict(X_test), target_names=["No Default", "Default"]))
        if acc > best_acc:
            best_acc, best_name, best_model = acc, name, pipe
    print(f"\n[INFO] Best → {best_name} ({best_acc:.4f})")
    return best_model


if __name__ == "__main__":
    df                              = load_data()
    X, y, encoder_dict              = preprocess(df)
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    best_model                      = train(X_train, X_test, y_train, y_test)
    os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
    joblib.dump(best_model,   MODEL_PATH)
    joblib.dump(encoder_dict, ENCODER_PATH)
    print(f"\n✅  model.pkl   → {MODEL_PATH}")
    print(f"✅  encoder.pkl → {ENCODER_PATH}")
