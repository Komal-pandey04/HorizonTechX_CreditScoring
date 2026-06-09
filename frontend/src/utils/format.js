/** Formats 45000 → "$45,000" */
export const fmtCurrency = (n) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

/** Formats 0.732 → "73.2%" */
export const fmtPercent = (n) => `${(n * 100).toFixed(1)}%`;

/** Maps risk label to CSS color var */
export const riskColor = (label) =>
  ({ "Low Risk": "var(--green)", "Medium Risk": "var(--amber)", "High Risk": "var(--red)" }[label] ?? "var(--text-secondary)");

export const riskDimColor = (label) =>
  ({ "Low Risk": "var(--green-dim)", "Medium Risk": "var(--amber-dim)", "High Risk": "var(--red-dim)" }[label] ?? "transparent");

export const riskEmoji = (label) =>
  ({ "Low Risk": "✅", "Medium Risk": "⚠️", "High Risk": "❌" }[label] ?? "");
