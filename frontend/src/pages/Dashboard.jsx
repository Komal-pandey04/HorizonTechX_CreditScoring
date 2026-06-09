import React, { useEffect, useState } from "react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  ScatterChart, Scatter, ZAxis, Legend,
} from "recharts";
import { LayoutDashboard, CheckCircle, AlertTriangle, XCircle, Activity } from "lucide-react";

import { fetchSummary, fetchHistory } from "../utils/api.js";
import { fmtCurrency, fmtPercent, riskColor } from "../utils/format.js";
import StatCard    from "../components/StatCard.jsx";
import PageHeader  from "../components/PageHeader.jsx";

const COLORS = { "Low Risk": "#10e8a0", "Medium Risk": "#ffb830", "High Risk": "#ff4d6a" };

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    Promise.all([fetchSummary(), fetchHistory()])
      .then(([s, h]) => { setSummary(s); setHistory(h); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;
  if (error)   return <Error msg={error} />;

  // Donut data
  const donutData = [
    { name: "Low Risk",    value: summary.low },
    { name: "Medium Risk", value: summary.medium },
    { name: "High Risk",   value: summary.high },
  ].filter((d) => d.value > 0);

  // Bar chart — last 20 predictions (reversed to chronological)
  const barData = [...history].slice(0, 20).reverse().map((r, i) => ({
    name: `#${r.id}`,
    prob: +(r.probability * 100).toFixed(1),
    label: r.prediction,
  }));

  // Scatter — income vs loan amount
  const scatterData = history.map((r) => ({
    x: r.customer_income,
    y: r.loan_amount,
    label: r.prediction,
  }));

  return (
    <div style={s.page}>
      <PageHeader
        title="Dashboard"
        subtitle="Overview of all credit risk assessments"
      />

      {/* ── Stat cards ── */}
      <div style={s.grid4}>
        <StatCard label="Total Predictions" value={summary.total} accent="var(--accent)"  icon={<Activity size={18} />} />
        <StatCard label="Low Risk"           value={summary.low}   accent="var(--green)"   icon={<CheckCircle size={18} />} />
        <StatCard label="Medium Risk"        value={summary.medium} accent="var(--amber)"  icon={<AlertTriangle size={18} />} />
        <StatCard label="High Risk"          value={summary.high}  accent="var(--red)"     icon={<XCircle size={18} />} />
      </div>

      {summary.total === 0 && (
        <div style={s.empty}>No predictions yet — head to <b>Predict Risk</b> to get started.</div>
      )}

      {summary.total > 0 && (
        <>
          {/* ── Charts row 1 ── */}
          <div style={s.grid2}>
            {/* Donut */}
            <div style={s.card}>
              <h3 style={s.cardTitle}>Risk Distribution</h3>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={donutData} cx="50%" cy="50%" innerRadius={70} outerRadius={105}
                       paddingAngle={3} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                       labelLine={false}>
                    {donutData.map((d) => (
                      <Cell key={d.name} fill={COLORS[d.name]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => [v, "Count"]} contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Bar */}
            <div style={s.card}>
              <h3 style={s.cardTitle}>Last 20 Probability Scores</h3>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={barData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "var(--text-muted)" }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "var(--text-muted)" }} unit="%" />
                  <Tooltip formatter={(v) => [`${v}%`, "Default Prob."]} contentStyle={tooltipStyle} />
                  <Bar dataKey="prob" radius={[4, 4, 0, 0]}>
                    {barData.map((d, i) => (
                      <Cell key={i} fill={COLORS[d.label]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* ── Scatter ── */}
          <div style={s.card}>
            <h3 style={s.cardTitle}>Income vs Loan Amount</h3>
            <ResponsiveContainer width="100%" height={280}>
              <ScatterChart margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="x" type="number" name="Income" tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                       tick={{ fontSize: 11, fill: "var(--text-muted)" }} label={{ value: "Annual Income", position: "insideBottom", offset: -4, fill: "var(--text-secondary)", fontSize: 12 }} />
                <YAxis dataKey="y" type="number" name="Loan" tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                       tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
                <ZAxis range={[60, 60]} />
                <Tooltip cursor={{ strokeDasharray: "3 3" }} contentStyle={tooltipStyle}
                         formatter={(v, name) => [fmtCurrency(v), name === "x" ? "Income" : "Loan"]} />
                {Object.entries(COLORS).map(([label, color]) => {
                  const pts = scatterData.filter((d) => d.label === label);
                  return pts.length > 0 ? (
                    <Scatter key={label} name={label} data={pts} fill={color} opacity={0.8} />
                  ) : null;
                })}
                <Legend wrapperStyle={{ paddingTop: 8, fontSize: 12 }} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}

const tooltipStyle = {
  background: "var(--bg-card-alt)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  color: "var(--text-primary)",
  fontSize: 12,
};

const s = {
  page:      { padding: "40px 40px 60px" },
  grid4:     { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 },
  grid2:     { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 },
  card:      { background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "24px", marginBottom: 16 },
  cardTitle: { fontFamily: "var(--font-display)", fontSize: 15, fontWeight: 600, color: "var(--text-primary)", marginBottom: 16 },
  empty:     { background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: 32, textAlign: "center", color: "var(--text-secondary)" },
};

const Loader = () => <div style={{ padding: 40, color: "var(--text-secondary)" }}>Loading dashboard…</div>;
const Error  = ({ msg }) => <div style={{ padding: 40, color: "var(--red)" }}>Error: {msg}</div>;
