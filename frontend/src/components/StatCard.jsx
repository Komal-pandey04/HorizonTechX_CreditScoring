import React from "react";

/**
 * StatCard — a simple metric display tile.
 * Props: label, value, accent (CSS color string), icon (React element)
 */
export default function StatCard({ label, value, accent = "var(--accent)", icon }) {
  return (
    <div style={{ ...s.card, borderColor: accent + "44", background: accent + "0d" }}>
      <div style={s.top}>
        <span style={{ ...s.iconWrap, background: accent + "22", color: accent }}>
          {icon}
        </span>
        <span style={s.label}>{label}</span>
      </div>
      <div style={{ ...s.value, color: accent }}>{value}</div>
    </div>
  );
}

const s = {
  card: {
    border: "1px solid",
    borderRadius: "var(--radius-lg)",
    padding: "20px 24px",
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  top: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 8,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  label: {
    fontSize: 13,
    color: "var(--text-secondary)",
    fontWeight: 500,
    letterSpacing: "0.04em",
    textTransform: "uppercase",
  },
  value: {
    fontFamily: "var(--font-display)",
    fontSize: 38,
    fontWeight: 700,
    lineHeight: 1,
  },
};
