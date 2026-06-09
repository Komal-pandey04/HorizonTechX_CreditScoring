"""
database.py
-----------
All SQLite operations: create schema, insert predictions, fetch history.
"""

import sqlite3
import os
from datetime import datetime

# Database lives in the database/ folder at project root
DB_PATH = os.path.join(os.path.dirname(__file__), "..", "database", "credit_scoring.db")


def get_connection() -> sqlite3.Connection:
    """Opens and returns a connection to the SQLite database."""
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row   # rows behave like dicts
    return conn


def create_database() -> None:
    """Creates the prediction_history table if it does not already exist."""
    conn = get_connection()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS prediction_history (
            id                    INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_income       REAL    NOT NULL,
            loan_amount           REAL    NOT NULL,
            credit_history_length INTEGER NOT NULL,
            previous_default      TEXT    NOT NULL,
            employment_length     REAL    NOT NULL,
            interest_rate         REAL    NOT NULL,
            prediction            TEXT    NOT NULL,
            probability           REAL    NOT NULL,
            created_at            TEXT    NOT NULL
        )
    """)
    conn.commit()
    conn.close()


def insert_prediction(
    customer_income: float,
    loan_amount: float,
    credit_history_length: int,
    previous_default: str,
    employment_length: float,
    interest_rate: float,
    prediction: str,
    probability: float,
) -> int:
    """
    Inserts a prediction record and returns the new row id.
    """
    conn = get_connection()
    cursor = conn.execute("""
        INSERT INTO prediction_history
            (customer_income, loan_amount, credit_history_length,
             previous_default, employment_length, interest_rate,
             prediction, probability, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        customer_income, loan_amount, credit_history_length,
        previous_default, employment_length, interest_rate,
        prediction, round(probability, 6),
        datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
    ))
    conn.commit()
    new_id = cursor.lastrowid
    conn.close()
    return new_id


def get_prediction_history() -> list[dict]:
    """Returns all prediction rows ordered newest-first."""
    conn = get_connection()
    rows = conn.execute("""
        SELECT * FROM prediction_history
        ORDER BY id DESC
    """).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def get_summary_counts() -> dict:
    """Returns aggregate counts for the dashboard."""
    conn = get_connection()
    total  = conn.execute("SELECT COUNT(*) FROM prediction_history").fetchone()[0]
    low    = conn.execute("SELECT COUNT(*) FROM prediction_history WHERE prediction='Low Risk'").fetchone()[0]
    medium = conn.execute("SELECT COUNT(*) FROM prediction_history WHERE prediction='Medium Risk'").fetchone()[0]
    high   = conn.execute("SELECT COUNT(*) FROM prediction_history WHERE prediction='High Risk'").fetchone()[0]
    conn.close()
    return {"total": total, "low": low, "medium": medium, "high": high}
