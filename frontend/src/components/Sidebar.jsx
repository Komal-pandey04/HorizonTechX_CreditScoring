import React from "react";
import { NavLink } from "react-router-dom";
import { LayoutDashboard, ScanSearch, ClockIcon, CreditCard } from "lucide-react";

const NAV = [
  { to: "/",          label: "Dashboard",    Icon: LayoutDashboard },
  { to: "/predict",   label: "Predict Risk", Icon: ScanSearch },
  { to: "/history",   label: "History",      Icon: ClockIcon },
];

export default function Sidebar() {
  return (
    <aside style={s.aside}>
      {/* Brand */}
      <div style={s.brand}>
        <CreditCard size={22} color="var(--accent)" />
        <span style={s.brandText}>CreditScore</span>
      </div>

      <nav style={s.nav}>
        {NAV.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            style={({ isActive }) => ({ ...s.link, ...(isActive ? s.linkActive : {}) })}
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div style={s.footer}>
        <span style={s.footerText}>Scikit-Learn · FastAPI · SQLite</span>
      </div>
    </aside>
  );
}

const s = {
  aside: {
    width: 220,
    minHeight: "100vh",
    background: "var(--bg-card)",
    borderRight: "1px solid var(--border)",
    display: "flex",
    flexDirection: "column",
    padding: "28px 0 20px",
    position: "sticky",
    top: 0,
    flexShrink: 0,
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "0 24px 28px",
    borderBottom: "1px solid var(--border)",
  },
  brandText: {
    fontFamily: "var(--font-display)",
    fontSize: 17,
    fontWeight: 700,
    color: "var(--text-primary)",
    letterSpacing: "0.02em",
  },
  nav: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
    padding: "20px 12px",
    flex: 1,
  },
  link: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "10px 14px",
    borderRadius: "var(--radius)",
    color: "var(--text-secondary)",
    fontWeight: 500,
    fontSize: 14,
    transition: "all 0.15s ease",
    textDecoration: "none",
  },
  linkActive: {
    background: "var(--accent-dim)",
    color: "var(--accent)",
    borderLeft: "2px solid var(--accent)",
  },
  footer: {
    padding: "0 24px",
    borderTop: "1px solid var(--border)",
    paddingTop: 16,
  },
  footerText: {
    fontSize: 11,
    color: "var(--text-muted)",
    fontFamily: "var(--font-mono)",
  },
};
