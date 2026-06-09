/**
 * api.js
 * Thin wrapper around fetch() for the FastAPI backend.
 * All calls go through /api which Vite proxies to localhost:8000.
 */

const BASE = "/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Request failed");
  }
  return res.json();
}

/** GET /summary → { total, low, medium, high } */
export const fetchSummary = () => request("/summary");

/** GET /history → array of prediction rows */
export const fetchHistory = () => request("/history");

/** POST /predict → { prediction, probability, recommendation, record_id } */
export const postPredict = (payload) =>
  request("/predict", { method: "POST", body: JSON.stringify(payload) });

/** GET /health → { status, model_ready } */
export const fetchHealth = () => request("/health");
