import React, { useState } from "react";
import { postPredict } from "../utils/api.js";
import { fmtPercent, riskColor, riskDimColor, riskEmoji } from "../utils/format.js";
import PageHeader from "../components/PageHeader.jsx";

/* ── Form field configuration ──────────────────────────────────────────────── */
const FIELDS = [
  { id: "customer_income",       label: "Annual Income ($)",          type: "number", min: 1000,  max: 10000000, step: 1000,  default: 50000,  hint: "Customer's yearly income in USD" },
  { id: "loan_amount",           label: "Loan Amount ($)",            type: "number", min: 500,   max: 500000,   step: 500,   default: 10000,  hint: "Total loan amount requested" },
  { id: "credit_history_length", label: "Credit History (years)",     type: "number", min: 0,     max: 50,       step: 1,     default: 5,      hint: "Years of active credit history" },
  { id: "employment_length",     label: "Employment Length (years)",  type: "number", min: 0,     max: 50,       step: 0.5,   default: 5,      hint: "Years in current or total employment" },
  { id: "interest_rate",         label: "Interest Rate (%)",          type: "number", min: 1,     max: 30,       step: 0.5,   default: 12,     hint: "Annual interest rate on the loan" },
];

const INITIAL = FIELDS.reduce((acc, f) => ({ ...acc, [f.id]: f.default }), {
  previous_default: "No",
});

export default function Prediction() {
  const [form,    setForm]    = useState(INITIAL);
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const handleChange = (id, value) => setForm((f) => ({ ...f, [id]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      // Convert numeric strings to numbers
      const payload = {
        ...form,
        customer_income:       +form.customer_income,
        loan_amount:           +form.loan_amount,
        credit_history_length: +form.credit_history_length,
        employment_length:     +form.employment_length,
        interest_rate:         +form.interest_rate,
      };
      const data = await postPredict(payload);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const probPct = result ? result.probability * 100 : 0;

  return (
    <div style={s.page}>
      <PageHeader
        title="Credit Risk Prediction"
        subtitle="Enter customer details to assess default risk"
      />

      <div style={s.layout}>
        {/* ── Form ── */}
        <form onSubmit={handleSubmit} style={s.form}>
          <div style={s.grid2}>
            {FIELDS.map((f) => (
              <div key={f.id} style={s.field}>
                <label style={s.label}>{f.label}</label>
                <input
                  type={f.type}
                  min={f.min} max={f.max} step={f.step}
                  value={form[f.id]}
                  onChange={(e) => handleChange(f.id, e.target.value)}
                  required
                  style={s.input}
                />
                <span style={s.hint}>{f.hint}</span>
              </div>
            ))}

            {/* Previous default select */}
            <div style={s.field}>
              <label style={s.label}>Previous Default on File</label>
              <select
                value={form.previous_default}
                onChange={(e) => handleChange("previous_default", e.target.value)}
                style={s.input}
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
              <span style={s.hint}>Has the customer ever defaulted on a loan?</span>
            </div>
          </div>

          <button type="submit" disabled={loading} style={{ ...s.btn, opacity: loading ? 0.6 : 1 }}>
            {loading ? "Analysing…" : "Predict Risk"}
          </button>

          {error && <div style={s.errorBox}>⚠️ {error}</div>}
        </form>

        {/* ── Result panel ── */}
        {result && (
          <div style={{ ...s.result, background: riskDimColor(result.prediction), borderColor: riskColor(result.prediction) + "55" }}>
            <p style={s.resultEyebrow}>RISK ASSESSMENT</p>
            <h2 style={{ ...s.resultLabel, color: riskColor(result.prediction) }}>
              {riskEmoji(result.prediction)} {result.prediction.toUpperCase()}
            </h2>

            {/* Probability bar */}
            <div style={s.probSection}>
              <div style={s.probHeader}>
                <span style={s.probTitle}>Default Probability</span>
                <span style={{ ...s.probValue, color: riskColor(result.prediction) }}>
                  {fmtPercent(result.probability)}
                </span>
              </div>
              <div style={s.barTrack}>
                <div style={{
                  ...s.barFill,
                  width: `${Math.min(probPct, 100)}%`,
                  background: riskColor(result.prediction),
                  boxShadow: `0 0 12px ${riskColor(result.prediction)}88`,
                }} />
              </div>
            </div>

            {/* Recommendation */}
            <div style={s.recBox}>
              <p style={s.recTitle}>Recommendation</p>
              <p style={s.recText}>{result.recommendation}</p>
            </div>

            <p style={s.recordId}>Record saved → ID #{result.record_id}</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Styles ──────────────────────────────────────────────────────────────── */
const s = {
  page: { padding: "40px 40px 60px" },

  layout: { display: "flex", gap: 24, alignItems: "flex-start", flexWrap: "wrap" },

  form: {
    flex: "1 1 480px",
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-lg)",
    padding: 28,
  },

  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginBottom: 24 },

  field: { display: "flex", flexDirection: "column", gap: 5 },

  label: { fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", letterSpacing: "0.06em", textTransform: "uppercase" },

  input: {
    background: "var(--bg-card-alt)",
    border: "1px solid var(--border-light)",
    borderRadius: "var(--radius)",
    padding: "10px 12px",
    color: "var(--text-primary)",
    fontFamily: "var(--font-body)",
    fontSize: 14,
    outline: "none",
    transition: "border-color 0.15s",
    width: "100%",
  },

  hint: { fontSize: 11, color: "var(--text-muted)" },

  btn: {
    width: "100%",
    padding: "13px",
    background: "var(--accent)",
    color: "#080d1a",
    border: "none",
    borderRadius: "var(--radius)",
    fontFamily: "var(--font-display)",
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
    letterSpacing: "0.04em",
    transition: "opacity 0.15s",
  },

  errorBox: {
    marginTop: 14,
    background: "var(--red-dim)",
    border: "1px solid var(--red)",
    borderRadius: "var(--radius)",
    padding: "10px 14px",
    color: "var(--red)",
    fontSize: 13,
  },

  result: {
    flex: "0 0 320px",
    border: "1px solid",
    borderRadius: "var(--radius-lg)",
    padding: 28,
    display: "flex",
    flexDirection: "column",
    gap: 20,
  },

  resultEyebrow: { fontSize: 11, color: "var(--text-muted)", fontFamily: "var(--font-mono)", letterSpacing: "0.1em" },

  resultLabel: { fontFamily: "var(--font-display)", fontSize: 32, fontWeight: 800, lineHeight: 1.1 },

  probSection: { display: "flex", flexDirection: "column", gap: 8 },

  probHeader: { display: "flex", justifyContent: "space-between", alignItems: "center" },

  probTitle: { fontSize: 12, color: "var(--text-secondary)", fontWeight: 500 },

  probValue: { fontFamily: "var(--font-mono)", fontSize: 18, fontWeight: 600 },

  barTrack: { height: 8, borderRadius: 4, background: "var(--border)", overflow: "hidden" },

  barFill: { height: "100%", borderRadius: 4, transition: "width 0.6s ease" },

  recBox: {
    background: "rgba(0,0,0,0.25)",
    borderRadius: "var(--radius)",
    padding: "14px 16px",
  },

  recTitle: { fontSize: 11, color: "var(--text-muted)", fontFamily: "var(--font-mono)", marginBottom: 6 },

  recText: { fontSize: 13, color: "var(--text-primary)", lineHeight: 1.6 },

  recordId: { fontSize: 11, color: "var(--text-muted)", fontFamily: "var(--font-mono)", textAlign: "right" },
};
