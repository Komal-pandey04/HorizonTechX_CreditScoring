import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Sidebar    from "./components/Sidebar.jsx";
import Dashboard  from "./pages/Dashboard.jsx";
import Prediction from "./pages/Prediction.jsx";
import History    from "./pages/History.jsx";

export default function App() {
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <main style={{ flex: 1, minWidth: 0, overflowY: "auto" }}>
        <Routes>
          <Route path="/"         element={<Dashboard />}  />
          <Route path="/predict"  element={<Prediction />} />
          <Route path="/history"  element={<History />}    />
          <Route path="*"         element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
