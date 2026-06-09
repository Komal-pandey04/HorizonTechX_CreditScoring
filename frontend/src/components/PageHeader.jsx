import React from "react";

/** Consistent page title + subtitle header */
export default function PageHeader({ title, subtitle }) {
  return (
    <div style={s.wrap}>
      <h1 style={s.title}>{title}</h1>
      {subtitle && <p style={s.sub}>{subtitle}</p>}
    </div>
  );
}

const s = {
  wrap:  { marginBottom: 32 },
  title: { fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 700, color: "var(--text-primary)", lineHeight: 1.2 },
  sub:   { marginTop: 6, color: "var(--text-secondary)", fontSize: 14 },
};
