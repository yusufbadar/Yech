// Checks the arithmetic of TradingAgents 1.0.4's compute code on a made-up price series whose
// answers are worked out here independently. No market data, no network, no model.
// Usage: node ta104_compute_check.mjs <path to built dist directory>
import { pathToFileURL } from "node:url";
import { join } from "node:path";

const dist = process.argv[2];
if (!dist) { console.error("usage: node ta104_compute_check.mjs <dist>"); process.exit(2); }
const { riskOf } = await import(pathToFileURL(join(dist, "compute/risk.js")));
const { indicatorsOf } = await import(pathToFileURL(join(dist, "compute/indicators.js")));

// 300 weekday sessions from 2010-01-04: a deterministic wave on a rising line (made up).
const dates = [], closes = [];
let d = new Date(Date.UTC(2010, 0, 4));
for (let i = 0; closes.length < 300; i++) {
  if (d.getUTCDay() !== 0 && d.getUTCDay() !== 6) {
    const k = closes.length;
    dates.push(d.toISOString().slice(0, 10));
    closes.push(+(100 + 0.05 * k + 6 * Math.sin(k / 9) + 2 * Math.cos(k / 2.3)).toFixed(4));
  }
  d = new Date(d.getTime() + 86400000);
}

// Independent answers.
const rets = closes.slice(1).map((c, i) => c / closes[i] - 1);
const mean = rets.reduce((a, b) => a + b, 0) / rets.length;
const sd = Math.sqrt(rets.reduce((a, b) => a + (b - mean) ** 2, 0) / (rets.length - 1));
const vol = sd * Math.sqrt(252) * 100;
const total = (closes.at(-1) / closes[0] - 1) * 100;
let peak = closes[0], dd = 0;
for (const c of closes) { peak = Math.max(peak, c); dd = Math.min(dd, c / peak - 1); }
const sma20 = closes.slice(-20).reduce((a, b) => a + b, 0) / 20;
// Wilder RSI(14): seed with the mean of the first 14 changes, then smooth with 1/14.
const ch = closes.slice(1).map((c, i) => c - closes[i]);
let g = 0, l = 0;
for (let i = 0; i < 14; i++) { g += Math.max(ch[i], 0); l += Math.max(-ch[i], 0); }
g /= 14; l /= 14;
for (let i = 14; i < ch.length; i++) { g = (g * 13 + Math.max(ch[i], 0)) / 14; l = (l * 13 + Math.max(-ch[i], 0)) / 14; }
const rsi = (100 * g) / (g + l);

const risk = riskOf({ label: "SYN", dates, values: closes, perYear: 252 }, 0);
const ind = indicatorsOf(
  { dates, closes, highs: closes.map(() => null), lows: closes.map(() => null), volumes: closes.map(() => null) },
  [{ name: "sma", periods: [20] }, { name: "rsi", periods: [14] }], 0);
const last = (col) => ind.columns[col].at(-1);

const rows = [
  ["total return %", total, risk.total_return_pct, 0.01],
  ["annualized volatility %", vol, risk.volatility_pct, 0.01],
  ["max drawdown %", dd * 100, -Math.abs(risk.max_drawdown.depth_pct), 0.01],
  ["SMA(20) last", sma20, last("sma_20"), 1e-6],
  ["RSI(14) last", rsi, last("rsi_14"), 1e-6],
];
let bad = 0;
console.log("check                      by hand      project      match");
for (const [name, mine, theirs, tol] of rows) {
  const ok = theirs !== undefined && theirs !== null && Math.abs(mine - theirs) <= tol;
  if (!ok) bad++;
  console.log(name.padEnd(26), mine.toFixed(4).padStart(10), String(theirs?.toFixed?.(4) ?? theirs).padStart(12), ok ? "     yes" : "     NO");
}
console.log(bad ? `${bad} of ${rows.length} checks FAILED` : `all ${rows.length} checks match`);
process.exit(bad ? 1 : 0);
