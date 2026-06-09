import React from "react";
import { riskColor, riskDimColor } from "../utils/format.js";

/** Coloured pill badge for risk labels. */
export default function RiskBadge({ label }) {
  return (
    <span style={{
      display: "inline-block",
      padding: "3px 10px",
      borderRadius: 20,
      fontSize: 12,
      fontWeight: 600,
      fontFamily: "var(--font-mono)",
      background: riskDimColor(label),
      color: riskColor(label),
      border: `1px solid ${riskColor(label)}55`,
      whiteSpace: "nowrap",
    }}>
      {label}
    </span>
  );
}
