import React, { useEffect, useState, useMemo } from "react";
import { fetchHistory } from "../utils/api.js";
import { fmtCurrency, fmtPercent } from "../utils/format.js";
import RiskBadge  from "../components/RiskBadge.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { Download, Search } from "lucide-react";

const COLUMNS = [
  { key: "id",                    label: "#",              fmt: (v) => v },
  { key: "customer_income",       label: "Income",         fmt: fmtCurrency },
  { key: "loan_amount",           label: "Loan Amount",    fmt: fmtCurrency },
  { key: "credit_history_length", label: "Credit Hist.",   fmt: (v) => `${v} yr` },
  { key: "previous_default",      label: "Prev. Default",  fmt: (v) => v },
  { key: "employment_length",     label: "Employment",     fmt: (v) => `${v} yr` },
  { key: "interest_rate",         label: "Interest",       fmt: (v) => `${v}%` },
  { key: "prediction",            label: "Risk",           fmt: null },   // rendered as badge
  { key: "probability",           label: "Probability",    fmt: fmtPercent },
  { key: "created_at",            label: "Timestamp",      fmt: (v) => v },
];

export default function History() {
  const [rows,    setRows]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const [filter,  setFilter]  = useState("All");
  const [search,  setSearch]  = useState("");

  useEffect(() => {
    fetchHistory()
      .then(setRows)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      const matchRisk   = filter === "All" || r.prediction === filter;
      const matchSearch = !search || r.created_at.includes(search);
      return matchRisk && matchSearch;
    });
  }, [rows, filter, search]);

  /* CSV download */
  const downloadCSV = () => {
    const header = COLUMNS.map((c) => c.label).join(",");
    const body   = filtered.map((r) =>
      COLUMNS.map((c) => `"${r[c.key]}"`).join(",")
    ).join("\n");
    const blob = new Blob([`${header}\n${body}`], { type: "text/csv" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = "prediction_history.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div style={s.msg}>Loading history…</div>;
  if (error)   return <div style={{ ...s.msg, color: "var(--red)" }}>Error: {error}</div>;

  return (
    <div style={s.page}>
      <PageHeader
        title="Prediction History"
        subtitle={`${rows.length} total records stored in the database`}
      />

      {/* ── Controls ── */}
      <div style={s.controls}>
        <div style={s.filterGroup}>
          {["All", "Low Risk", "Medium Risk", "High Risk"].map((opt) => (
            <button
              key={opt}
              onClick={() => setFilter(opt)}
              style={{ ...s.filterBtn, ...(filter === opt ? s.filterBtnActive : {}) }}
            >
              {opt}
            </button>
          ))}
        </div>

        <div style={s.searchWrap}>
          <Search size={14} color="var(--text-muted)" style={{ flexShrink: 0 }} />
          <input
            placeholder="Search by date…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={s.searchInput}
          />
        </div>

        <button onClick={downloadCSV} style={s.downloadBtn} title="Download CSV">
          <Download size={15} />
          <span>CSV</span>
        </button>
      </div>

      <p style={s.count}>Showing {filtered.length} of {rows.length} records</p>

      {filtered.length === 0 ? (
        <div style={s.empty}>No records match the current filter.</div>
      ) : (
        <div style={s.tableWrap}>
          <table style={s.table}>
            <thead>
              <tr>
                {COLUMNS.map((c) => (
                  <th key={c.key} style={s.th}>{c.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((row, i) => (
                <tr key={row.id} style={{ ...s.tr, background: i % 2 === 0 ? "transparent" : "rgba(255,255,255,0.015)" }}>
                  {COLUMNS.map((col) => (
                    <td key={col.key} style={s.td}>
                      {col.key === "prediction"
                        ? <RiskBadge label={row[col.key]} />
                        : col.fmt ? col.fmt(row[col.key]) : row[col.key]
                      }
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const s = {
  page:    { padding: "40px 40px 60px" },
  msg:     { padding: 40, color: "var(--text-secondary)" },

  controls: { display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 14 },

  filterGroup: { display: "flex", gap: 6 },

  filterBtn: {
    padding: "6px 14px",
    borderRadius: 20,
    border: "1px solid var(--border-light)",
    background: "transparent",
    color: "var(--text-secondary)",
    fontSize: 13,
    cursor: "pointer",
    transition: "all 0.15s",
    fontFamily: "var(--font-body)",
  },

  filterBtnActive: {
    background: "var(--accent-dim)",
    borderColor: "var(--accent)",
    color: "var(--accent)",
  },

  searchWrap: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    background: "var(--bg-card)",
    border: "1px solid var(--border-light)",
    borderRadius: "var(--radius)",
    padding: "6px 12px",
    flex: "1 1 180px",
    maxWidth: 240,
  },

  searchInput: {
    background: "transparent",
    border: "none",
    outline: "none",
    color: "var(--text-primary)",
    fontFamily: "var(--font-body)",
    fontSize: 13,
    width: "100%",
  },

  downloadBtn: {
    display: "flex", alignItems: "center", gap: 6,
    padding: "7px 14px",
    borderRadius: "var(--radius)",
    border: "1px solid var(--border-light)",
    background: "transparent",
    color: "var(--text-secondary)",
    cursor: "pointer",
    fontSize: 13,
    fontFamily: "var(--font-body)",
    transition: "all 0.15s",
    marginLeft: "auto",
  },

  count: { fontSize: 12, color: "var(--text-muted)", marginBottom: 12 },

  empty: { padding: 32, textAlign: "center", color: "var(--text-secondary)", background: "var(--bg-card)", borderRadius: "var(--radius-lg)", border: "1px solid var(--border)" },

  tableWrap: { overflowX: "auto", borderRadius: "var(--radius-lg)", border: "1px solid var(--border)" },

  table: { width: "100%", borderCollapse: "collapse", fontSize: 13 },

  th: {
    padding: "12px 16px",
    textAlign: "left",
    fontFamily: "var(--font-mono)",
    fontSize: 11,
    fontWeight: 500,
    color: "var(--text-muted)",
    letterSpacing: "0.06em",
    textTransform: "uppercase",
    background: "var(--bg-card)",
    borderBottom: "1px solid var(--border)",
    whiteSpace: "nowrap",
  },

  tr: { borderBottom: "1px solid var(--border)" },

  td: {
    padding: "11px 16px",
    color: "var(--text-primary)",
    whiteSpace: "nowrap",
    fontFamily: "var(--font-body)",
  },
};
