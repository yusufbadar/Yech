// Engine for the replication study. A port of ../Quant ideas backtest/yq.js `run`, with two additions:
//   1. the calendar starts in 1953 (yq.js starts in 1980), using the long S&P 500 file from fetch_long.js;
//   2. volume is aligned too, and the peek test covers it.
// run_all.sh checks that this engine and yq.run give identical daily returns from 1980 on.
const path = require('path'), fs = require('fs');
process.env.YQ_DATA = process.env.YQ_DATA || path.join(__dirname, 'data');
const Q = require('../Quant ideas backtest/yq.js'); // read only; its loader hides bars after 2016-12-31 unless YQ_SET=lock
const START = 19530101;

// ---- raw series: Yahoo bars; ^GSPC and ^IRX get their pre-1970 history from the *_LONG files
const RAW = {};
function raw(s) {
  if (RAW[s]) return RAW[s];
  const a = Q.load(s); if (!a) return null;
  const longName = s === '^GSPC' ? '_GSPC_LONG' : s === '^IRX' ? '_IRX_LONG' : null;
  const L = longName && fs.existsSync(path.join(process.env.YQ_DATA, longName + '.json')) ? Q.load(longName) : null;
  const r = { s, c: a.c, cost: a.cost, d: [], o: [], h: [], l: [], x: [], v: [] };
  const push = (z, i) => { r.d.push(z.d[i]); r.o.push(z.o[i]); r.h.push(z.h[i]); r.l.push(z.l[i]); r.x.push(z.x[i]); r.v.push(z.v[i]); };
  if (L) for (let i = 0; i < L.n && L.d[i] < a.d[0]; i++) push(L, i);
  for (let i = 0; i < a.n; i++) push(a, i);
  r.n = r.d.length; return RAW[s] = r;
}

// ---- calendar: S&P 500 index days from 1953
let CAL = null;
function cal() { if (!CAL) CAL = Int32Array.from(raw('^GSPC').d.filter(d => d >= START)); return CAL; }
const ymd = d => [Math.floor(d / 10000), Math.floor(d / 100) % 100, d % 100];
const toD = d => { const [y, m, x] = ymd(d); return new Date(Date.UTC(y, m - 1, x)); };
const fromD = D => D.getUTCFullYear() * 10000 + (D.getUTCMonth() + 1) * 100 + D.getUTCDate();
const dow = d => toD(d).getUTCDay();
const addDays = (d, n) => { const D = toD(d); D.setUTCDate(D.getUTCDate() + n); return fromD(D); };
const month = d => Math.floor(d / 100) % 100, year = d => Math.floor(d / 10000);
// first calendar index with date >= d ; last index with date <= d
function iGE(d) { const C = cal(); let lo = 0, hi = C.length; while (lo < hi) { const m = (lo + hi) >> 1; if (C[m] < d) lo = m + 1; else hi = m; } return lo; }
function iLE(d) { return iGE(d + 1) - 1; }

// calendar features (dates only, never prices)
let CF = null;
function calFeat() {
  if (CF) return CF;
  const C = cal(), T = C.length, DOW = new Int8Array(T), MON = new Int8Array(T), YR = new Int16Array(T), mEnd = new Uint8Array(T), wEnd = new Uint8Array(T), fromStart = new Int16Array(T), fromEnd = new Int16Array(T);
  for (let t = 0; t < T; t++) { DOW[t] = dow(C[t]); MON[t] = month(C[t]); YR[t] = year(C[t]); }
  for (let t = 0; t < T; t++) {
    let nx; if (t + 1 < T) nx = C[t + 1]; else { nx = addDays(C[t], 1); while (dow(nx) === 0 || dow(nx) === 6) nx = addDays(nx, 1); } // after the last bar: next weekday
    mEnd[t] = month(nx) !== MON[t] ? 1 : 0; wEnd[t] = dow(nx) <= DOW[t] ? 1 : 0;
  }
  let k = 0; for (let t = 0; t < T; t++) { k = (t > 0 && MON[t] !== MON[t - 1]) ? 1 : k + 1; fromStart[t] = k; }
  k = 0; for (let t = T - 1; t >= 0; t--) { k = mEnd[t] ? 1 : k + 1; fromEnd[t] = k; }
  return CF = { DOW, MON, YR, mEnd, wEnd, fromStart, fromEnd };
}

// ---- aligned series on the calendar, with a cut for the peek test
const AL = {}; let CUT = Infinity;
function alignedFull(s) {
  if (AL[s]) return AL[s];
  const D = raw(s); if (!D) return null;
  const C = cal(), T = C.length, r = { s, c: D.c, cost: D.cost, o: new Float64Array(T).fill(NaN), h: new Float64Array(T).fill(NaN), l: new Float64Array(T).fill(NaN), x: new Float64Array(T).fill(NaN), v: new Float64Array(T), ok: new Uint8Array(T) };
  let j = 0; for (let t = 0; t < T; t++) {
    let hit = false; while (j < D.n && D.d[j] <= C[t]) { hit = D.d[j] === C[t] ? true : hit; j++; } const k = j - 1; if (k < 0) continue;
    if (hit) { r.o[t] = D.o[k]; r.h[t] = D.h[k]; r.l[t] = D.l[k]; r.x[t] = D.x[k]; r.v[t] = D.v[k]; r.ok[t] = 1; } else { r.o[t] = r.h[t] = r.l[t] = r.x[t] = D.x[k]; }
  }
  return AL[s] = r;
}
// get(sym): what signals must use. While a cut is active every value after the cut is garbage, so any peek changes the signal.
function get(s) {
  const a = alignedFull(s); if (!a || CUT === Infinity) return a;
  const T = cal().length, b = { s, c: a.c, cost: a.cost, o: a.o.slice(), h: a.h.slice(), l: a.l.slice(), x: a.x.slice(), v: a.v.slice(), ok: a.ok.slice() };
  const base = a.x[CUT] > 0 ? a.x[CUT] : 100;
  for (let t = CUT + 1; t < T; t++) { const g = base * (1 + ((t * 7919) % 13 - 6) / 10); b.o[t] = g * 1.01; b.h[t] = g * 1.03; b.l[t] = g * 0.97; b.x[t] = g; b.v[t] = ((t * 31) % 17 + 1) * 1e6; b.ok[t] = 1; }
  return b;
}
// T-bill rate per day (13-week bill, percent a year / 252). 0 before the series starts in 1960.
function cashOf(a) { const T = cal().length, c = new Float64Array(T); for (let t = 0; t < T; t++) c[t] = (a.x[t] > 0 ? a.x[t] : 0) / 100 / 252; return c; }
let CASH = null; function cash() { return CASH || (CASH = cashOf(alignedFull('^IRX'))); }
const cashSig = () => cashOf(get('^IRX')); // for signals (respects the cut)

// ---- the backtest: same arithmetic as yq.run
// W[s][t] = share of the account wanted in s, decided with data up to the close of day t.
// 'open' mode: bought at the open of t+1. 'close' mode (and all funds): bought at the close of t+1.
// returns full-length daily arrays R (net return), TO (turnover), EX (exposure)
function run(W, opts = {}) {
  const C = cal(), T = C.length, cm = opts.costMult ?? 1, cs = cash(), lagClose = opts.lag === 'close';
  const R = new Float64Array(T), TO = new Float64Array(T), EX = new Float64Array(T);
  for (const s of Object.keys(W)) {
    const a = alignedFull(s), w = W[s]; if (!a) throw new Error('no data ' + s);
    const cost = opts.cost ?? a.cost, cl = lagClose || a.c === 'fund';
    for (let t = 2; t < T; t++) {
      const wo = w[t - 2] || 0, wn = w[t - 1] || 0; if (!(a.x[t - 1] > 0) || !(a.x[t] > 0)) continue;
      const g = cl ? wo * (a.x[t] / a.x[t - 1] - 1) : wo * (a.o[t] / a.x[t - 1] - 1) + wn * (a.x[t] / a.o[t] - 1);
      const tr = Math.abs(wn - wo); R[t] += g - tr * cost * cm; TO[t] += tr; EX[t] += cl ? wo : wn;
    }
  }
  if (opts.financing !== false) for (let t = 2; t < T; t++) { const idle = 1 - EX[t]; R[t] += idle >= 0 ? idle * cs[t] : idle * (cs[t] + .005 / 252); }
  return { R, TO, EX };
}

// ---- statistics over calendar indexes i0..i1 (inclusive)
function stats(R, i0, i1) {
  const cs = cash(); let eq = 1, pk = 1, mdd = 0, s = 0, q = 0; const n = i1 - i0 + 1; if (n < 2) return null;
  for (let t = i0; t <= i1; t++) { eq *= 1 + R[t]; if (eq > pk) pk = eq; if (eq / pk - 1 < mdd) mdd = eq / pk - 1; const e = R[t] - cs[t]; s += e; q += e * e; }
  const m = s / n, sd = Math.sqrt(Math.max(0, q / n - m * m));
  return { n, years: n / 252, cagr: (Math.pow(eq, 252 / n) - 1) * 100, vol: sd * Math.sqrt(252) * 100, sharpe: sd > 0 ? m / sd * Math.sqrt(252) : 0, maxdd: mdd * 100 };
}
// mean of a daily difference series, per year in %, and its t-value
function meanT(D, i0, i1) { let s = 0, q = 0; const n = i1 - i0 + 1; for (let t = i0; t <= i1; t++) { s += D[t]; q += D[t] * D[t]; } const m = s / n, sd = Math.sqrt(Math.max(0, q / n - m * m)); return { edge: m * 252 * 100, t: sd > 0 ? m / sd * Math.sqrt(n) : 0, n }; }
// regress strategy excess return on comparison excess return
function alpha(R, B, i0, i1) {
  const cs = cash(), n = i1 - i0 + 1; let mx = 0, my = 0; for (let t = i0; t <= i1; t++) { mx += B[t] - cs[t]; my += R[t] - cs[t]; } mx /= n; my /= n;
  let sxx = 0, sxy = 0; for (let t = i0; t <= i1; t++) { const X = B[t] - cs[t] - mx; sxx += X * X; sxy += X * (R[t] - cs[t] - my); }
  if (!(sxx > 0)) return { beta: 0, alphaYr: my * 252 * 100, t: 0 };
  const be = sxy / sxx, al = my - be * mx; let se = 0; for (let t = i0; t <= i1; t++) { const e = (R[t] - cs[t]) - al - be * (B[t] - cs[t]); se += e * e; }
  const s2 = se / (n - 2), sa = Math.sqrt(s2 * (1 / n + mx * mx / sxx)); return { beta: be, alphaYr: al * 252 * 100, t: sa > 0 ? al / sa : 0 };
}
const shiftArr = (a, k) => { const T = a.length, r = new Float64Array(T); if (k >= 0) { for (let t = k; t < T; t++) r[t] = a[t - k]; } else { for (let t = 0; t < T + k; t++) r[t] = a[t - k]; } return r; };
const shiftAll = (W, k) => { if (!k) return W; const o = {}; for (const s in W) o[s] = shiftArr(W[s], k); return o; };

// ---- evaluate one built rule over one window
// built = { W, lag, cost?, S? (slots: weight the rule would hold if its signal were on), B? (explicit comparison weights, unscaled), fixedB? }
// The comparison holds each market at the rule's own average weight over the window (S given), or B scaled to the rule's average exposure.
// o = { cm: cost multiple, shift: slide everything later by k days (luck check), late: 1 = trade one bar late, sameClose: trade at the signal's own close (diagnostic) }
function evaluate(built, from, to, o = {}) {
  const C = cal(), T = C.length, cm = o.cm ?? 1, K = o.shift || 0;
  if (built.custom) { // rule supplies its own daily series (overnight rule: two trades a day cannot be written as one weight)
    const { R, Bn, first, EXm, TOy } = built.custom(cm); let i0 = Math.max(iGE(from), first), i1 = iLE(to); if (i1 - i0 < 60) return null;
    const D = new Float64Array(T); for (let t = i0; t <= i1; t++) D[t] = R[t] - Bn[t];
    return { i0, i1, from: C[i0], to: C[i1], ...meanT(D, i0, i1), s: stats(R, i0, i1), b: stats(Bn, i0, i1), al: alpha(R, Bn, i0, i1), expo: EXm, turn: TOy };
  }
  let lag = built.lag, W = shiftAll(built.W, K + (o.late ? 1 : 0));
  if (o.sameClose) { W = shiftAll(built.W, -1); lag = 'close'; }
  const S = built.S ? shiftAll(built.S, K) : null, B0 = built.B ? shiftAll(built.B, K) : null, L = lag === 'close' ? 2 : 1;
  // first day on which the rule could have been in the market
  let first = T; const ref = B0 || S || W; for (const s in ref) { const a = ref[s]; for (let t = 0; t < first; t++) if (a[t] > 0) { first = t; break; } }
  const i0 = Math.max(iGE(from), first + L), i1 = iLE(to); if (i1 - i0 < 60) return null;
  const st = run(W, { lag, costMult: cm, cost: built.cost });
  const Bw = {};
  if (B0) { let gw = 0, gb = 0; for (let t = i0; t <= i1; t++) { for (const s in W) gw += W[s][t - L]; for (const s in B0) gb += B0[s][t - L]; } const k = built.fixedB ? 1 : (gb > 0 ? gw / gb : 0); for (const s in B0) Bw[s] = B0[s].map(v => v * k); }
  else { for (const s in W) { const sl = S ? S[s] : null; let a = 0, b = 0; for (let t = i0; t <= i1; t++) { a += W[s][t - L]; b += sl ? sl[t - L] : 1; } const f = b > 0 ? a / b : 0; Bw[s] = sl ? sl.map(v => v * f) : new Float64Array(T).fill(f); } }
  const be = run(Bw, { lag, costMult: cm, cost: built.cost });
  const D = new Float64Array(T); let ex = 0, to_ = 0; for (let t = i0; t <= i1; t++) { D[t] = st.R[t] - be.R[t]; ex += st.EX[t]; to_ += st.TO[t]; }
  const n = i1 - i0 + 1;
  return { i0, i1, from: C[i0], to: C[i1], ...meanT(D, i0, i1), s: stats(st.R, i0, i1), b: stats(be.R, i0, i1), al: alpha(st.R, be.R, i0, i1), expo: ex / n, turn: to_ / (n / 252) };
}

// ---- peek test: rebuild the rule on data cut short at k points; weights up to each cut must equal the full build
function leak(buildFn, k = 8) {
  CUT = Infinity; const full = buildFn(), T = cal().length; if (full.custom) return { checked: 0, mismatches: 0, note: 'always in the market: no signal to check' };
  let bad = 0, chk = 0;
  for (let i = 0; i < k; i++) {
    const c = Math.floor(T * (.3 + .65 * i / k)); CUT = c; const part = buildFn(); CUT = Infinity;
    for (const key of ['W', 'S', 'B']) { if (!full[key]) continue; for (const s in full[key]) { const a = full[key][s], b = (part[key] || {})[s] || []; for (let t = Math.max(0, c - 300); t <= c; t++) { chk++; if (Math.abs((a[t] || 0) - (b[t] || 0)) > 1e-9) bad++; } } }
  }
  CUT = Infinity; return { checked: chk, mismatches: bad };
}

module.exports = { Q, START, raw, cal, calFeat, get, alignedFull, cash, cashSig, run, stats, meanT, alpha, evaluate, leak, shiftArr, shiftAll, iGE, iLE, dow, month, year, addDays, ymd, toD, fromD };
