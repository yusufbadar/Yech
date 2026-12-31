// Leveraged funds: shared library for this folder. Reads prices only through the shared, lock-aware loader in yq.js.
// Everything here follows PLAN.md (sections 1, 2, 5, 6 and addendum 1).
const path = require('path');
if (!process.env.YQ_DATA) process.env.YQ_DATA = path.join(__dirname, '..', 'Quant ideas backtest', 'data');
const Q = require(path.join(__dirname, '..', 'Quant ideas backtest', 'yq.js'));

const FEE = 0.0095;      // yearly fee of a leveraged fund
const SPREAD = 0.005;    // financing = T-bill + 0.5% on the borrowed part
const COST = 0.0003;     // 0.03% per side on the amount traded (ETFs)
const WARM = 320;        // first scored day of every series (long enough for every neighbour setting)
const SPLIT = 20061231;  // discovery up to here, confirmation after
let TESTS = 0;           // every t-value computed is counted

// ---------------------------------------------------------------- data
const SRC = {};
function src(sym) {
  if (SRC[sym]) return SRC[sym];
  const D = Q.load(sym);
  if (!D) throw new Error(`no data for ${sym}: run fetch.js and fetch_extra.js first (see run_all.sh)`);
  const ix = new Map(); for (let i = 0; i < D.n; i++) ix.set(D.d[i], i);
  return SRC[sym] = { D, ix };
}
// daily return of a source on date d (NaN if it has no bar that day or no earlier bar)
const retOn = (s, d) => { const i = s.ix.get(d); return i === undefined || i === 0 ? NaN : s.D.x[i] / s.D.x[i - 1] - 1; };
// recorded dividends of a fund, read from the ratio adjusted/unadjusted close: [[exDate, fraction of price], ...]
function dividends(sym) {
  const D = src(sym).D, out = [];
  for (let i = 1; i < D.n; i++) { const y = 1 - (D.x[i - 1] / D.raw[i - 1]) / (D.x[i] / D.raw[i]); if (y > 2e-4) out.push([D.d[i], y]); }
  return out;
}
// 1x total-return definitions. seg: {sym, to} = use sym's returns up to and including date `to`; div = add this fund's recorded dividends.
const DEF = {
  SPX: { label: 'S&P 500', start: 19800102, low: '^GSPC', seg: [{ sym: '^GSPC', to: 19880104, div: 'VFINX' }, { sym: '^SP500TR', to: 99999999 }] },
  NDX: { label: 'Nasdaq 100', start: 19851001, low: '^NDX', seg: [{ sym: '^NDX', to: 19990310 }, { sym: 'QQQ', to: 99999999 }] },
  R2K: { label: 'Small caps (Russell 2000)', start: 19870910, low: '^RUT', seg: [{ sym: '^RUT', to: 19891229 }, { sym: 'NAESX', to: 20000526 }, { sym: 'IWM', to: 99999999 }] },
  SOX: { label: 'Semiconductors (PHLX SOX)', start: 19940504, low: '^SOX', seg: [{ sym: '^SOX', to: 20010713 }, { sym: 'SOXX', to: 99999999 }] },
  MKT: { label: 'US total market (French)', start: 19260701, rf: 'FF_RF', seg: [{ sym: 'FF_MKT', to: 99999999 }] },
};
const YAHOO4 = ['SPX', 'NDX', 'R2K', 'SOX'];
const SER = {};
// series(name) -> {name, label, n, d: dates, r: daily total return of the 1x fund (r[0]=0), rf: T-bill per day, low: day's low against the previous close (NaN if unknown)}
function series(name) {
  if (SER[name]) return SER[name];
  const def = DEF[name]; if (!def) throw new Error('unknown series ' + name);
  const dates = [], rets = [];
  let from = def.start - 1;
  for (const g of def.seg) {
    const s = src(g.sym), D = s.D;
    // dividend accrual: each recorded dividend spread evenly over this source's trading days since the previous one
    let acc = null;
    if (g.div) {
      acc = new Map(); const ev = dividends(g.div); let prev = def.start - 1;
      for (const [ex, y] of ev) {
        const days = []; for (let i = 0; i < D.n; i++) if (D.d[i] > prev && D.d[i] <= ex) days.push(D.d[i]);
        for (const d of days) acc.set(d, y / days.length); prev = ex;
      }
    }
    for (let i = 0; i < D.n; i++) {
      const d = D.d[i]; if (d <= from || d > g.to) continue;
      if (!dates.length) { dates.push(d); rets.push(0); continue; }      // first bar of the series: level only
      const r = retOn(s, d); if (!(r === r)) continue;
      dates.push(d); rets.push(r + (acc ? (acc.get(d) || 0) : 0));
    }
    from = dates[dates.length - 1];
  }
  const n = dates.length, S = { name, label: def.label, n, d: Int32Array.from(dates), r: Float64Array.from(rets), rf: new Float64Array(n), low: new Float64Array(n).fill(NaN) };
  // T-bill per day: ^IRX/100/252 (the yq.js convention) wherever ^IRX has a bar. Before that (MKT only), French's daily T-bill return,
  // which is rounded to 0.01% a day in his file: coarse (rates under about 1.3% a year show as zero), so pre-1970 financing is approximate.
  { const I = src('^IRX').D, F = def.rf ? src(def.rf) : null; let j = 0;
    for (let t = 0; t < n; t++) { while (j + 1 < I.n && I.d[j + 1] <= S.d[t]) j++;
      if (I.d[j] <= S.d[t]) S.rf[t] = I.x[j] > 0 ? I.x[j] / 100 / 252 : 0; else if (F && t > 0) { const v = retOn(F, S.d[t]); S.rf[t] = v === v ? v : 0; } } }
  if (def.low) { const s = src(def.low), D = s.D; for (let t = 1; t < n; t++) { const i = s.ix.get(S.d[t]); if (i > 0 && D.l[i] > 0 && D.l[i] < D.x[i]) S.low[t] = D.l[i] / D.x[i - 1] - 1; } }
  // calendar time of each day in years (fee, financing spread and every "per year" figure use it, so the six-day weeks before 1952 are handled)
  S.yf = new Float64Array(n); const day = d => Date.UTC(Math.floor(d / 10000), Math.floor(d / 100) % 100 - 1, d % 100) / 864e5;
  for (let t = 1; t < n; t++) S.yf[t] = (day(S.d[t]) - day(S.d[t - 1])) / 365.25;
  S.lev = new Map();
  return SER[name] = S;
}
// a series from ready-made arrays (used for the ETF-built funds of the washout rules and for run_locked)
function custom(name, label, d, r, rf) {
  const n = d.length, S = { name, label, n, d: Int32Array.from(d), r: Float64Array.from(r), rf: Float64Array.from(rf), low: new Float64Array(n).fill(NaN), yf: new Float64Array(n), lev: new Map() };
  const day = x => Date.UTC(Math.floor(x / 10000), Math.floor(x / 100) % 100 - 1, x % 100) / 864e5;
  for (let t = 1; t < n; t++) S.yf[t] = (day(S.d[t]) - day(S.d[t - 1])) / 365.25;
  return S;
}
// cut a series short (peek test): same object shape, first m days only
function truncate(S, m) { return { name: S.name, label: S.label, n: m, d: S.d.subarray(0, m), r: S.r.subarray(0, m), rf: S.rf.subarray(0, m), low: S.low.subarray(0, m), yf: S.yf.subarray(0, m), lev: new Map() }; }

// ---------------------------------------------------------------- the fund model (PLAN section 2)
// daily return of constant daily-reset leverage f. f=0 cash, f=1 the 1x fund, f=2 / f=3 the leveraged funds.
// Floored at -100% (wipe-out). If the day's low is known and f x low <= -100%, the fund died inside the day.
function levRet(S, f, o = {}) {
  const key = o.fee === undefined && o.spread === undefined && !o.noCost && !o.tmp ? f : null;
  if (key !== null && S.lev.has(key)) return S.lev.get(key);
  const fee = o.noCost ? 0 : (o.fee ?? FEE), sp = o.noCost ? 0 : (o.spread ?? SPREAD), out = new Float64Array(S.n);
  const bor = Math.max(f - 1, 0), idle = Math.max(1 - f, 0), fe = fee * Math.min(Math.max(f - 1, 0), 1);
  for (let t = 1; t < S.n; t++) {
    let g = f === 0 ? S.rf[t] : f === 1 ? S.r[t] : f * S.r[t] - bor * (S.rf[t] + sp * S.yf[t]) + idle * S.rf[t] - fe * S.yf[t];
    if (f > 1 && S.low[t] === S.low[t] && f * S.low[t] <= -1) g = -1;
    out[t] = g < -1 ? -1 : g;
  }
  if (key !== null) S.lev.set(key, out);
  return out;
}

// ---------------------------------------------------------------- indicators (causal: value at t uses days <= t)
function level(r) { const P = new Float64Array(r.length); P[0] = 1; for (let t = 1; t < r.length; t++) P[t] = P[t - 1] * (1 + r[t]); return P; }
function sma(a, n) { const o = new Float64Array(a.length).fill(NaN); let s = 0; for (let i = 0; i < a.length; i++) { s += a[i]; if (i >= n) s -= a[i - n]; if (i >= n - 1) o[i] = s / n; } return o; }
// standard deviation of the last n daily returns (r[0] is not a return)
function rollStd(r, n) {
  const o = new Float64Array(r.length).fill(NaN); let s = 0, q = 0;
  for (let i = 1; i < r.length; i++) { s += r[i]; q += r[i] * r[i]; if (i > n) { s -= r[i - n]; q -= r[i - n] * r[i - n]; } if (i >= n) { const m = s / n; o[i] = Math.sqrt(Math.max(0, q / n - m * m)); } }
  return o;
}
// rolling quantile (nearest rank, like Pine's ta.percentile_nearest_rank) of the last W valid values including today; needs minW values. W=Infinity: all history.
function rollQuantile(v, W, minW, q) {
  const o = new Float64Array(v.length).fill(NaN), sorted = [], fifo = [];
  const pos = x => { let lo = 0, hi = sorted.length; while (lo < hi) { const m = (lo + hi) >> 1; if (sorted[m] < x) lo = m + 1; else hi = m; } return lo; };
  for (let t = 0; t < v.length; t++) {
    const x = v[t]; if (!(x === x)) continue;
    sorted.splice(pos(x), 0, x); fifo.push(x);
    if (fifo.length > W) sorted.splice(pos(fifo.shift()), 1);
    if (sorted.length >= minW) o[t] = sorted[Math.max(0, Math.ceil(q * sorted.length) - 1)];
  }
  return o;
}
// the two states of PLAN section 5. p: {sma:200, vw:20, look:1260, q:0.5}
const PRIMARY = { sma: 200, vw: 20, look: 1260, q: 0.5 };
function states(S, p = PRIMARY) {
  const P = level(S.r), m = sma(P, p.sma), v = rollStd(S.r, p.vw), med = rollQuantile(v, p.look, 252, p.q);
  const U = new Float64Array(S.n).fill(NaN), C = new Float64Array(S.n).fill(NaN);
  for (let t = 0; t < S.n; t++) { if (m[t] === m[t]) U[t] = P[t] > m[t] ? 1 : 0; if (med[t] === med[t]) C[t] = v[t] < med[t] ? 1 : 0; }
  return { U, C, P, m, v, med };
}
// rule table: position (leverage of the fund held; 0 = cash) decided at the close, from U (trend up) and C (calm)
const RULES = {
  H2: () => 2, H3: () => 3,
  T3c: (u) => u ? 3 : 0, T2c: (u) => u ? 2 : 0, T3h: (u) => u ? 3 : 1, T2h: (u) => u ? 2 : 1,
  V3c: (u, c) => c ? 3 : 0, V2c: (u, c) => c ? 2 : 0, V3h: (u, c) => c ? 3 : 1, V2h: (u, c) => c ? 2 : 1,
  B3c: (u, c) => u && c ? 3 : 0, B2c: (u, c) => u && c ? 2 : 0, B3h: (u, c) => u && c ? 3 : 1, B2h: (u, c) => u && c ? 2 : 1,
  STEP3: (u, c) => u && c ? 3 : u ? 2 : c ? 1 : 0, STEP2: (u, c) => u && c ? 2 : (u || c) ? 1 : 0,
};
function positions(S, rule, p = PRIMARY, st = null) {
  st = st || states(S, p); const f = RULES[rule], pos = new Float64Array(S.n).fill(NaN);
  for (let t = 0; t < S.n; t++) if (st.U[t] === st.U[t] && st.C[t] === st.C[t]) pos[t] = f(st.U[t] === 1, st.C[t] === 1);
  return pos;
}
// KLAG: each calendar decade uses the best constant leverage (0..3 by 0.25, after costs) of the decade before; 1x if that decade has under 1260 days
function bestConstant(S, a, b, maxF = 3, step = 0.25) {
  let best = 1, bg = -Infinity;
  for (let f = 0; f <= maxF + 1e-9; f += step) { const x = levRet(S, f); let lg = 0, dead = false; for (let t = a; t < b; t++) { if (x[t] <= -1) { dead = true; break; } lg += Math.log(1 + x[t]); } if (!dead && lg > bg) { bg = lg; best = f; } }
  return best;
}
function klagPositions(S) {
  const pos = new Float64Array(S.n).fill(1), dec = t => Math.floor(S.d[t] / 100000), range = {};
  for (let t = 1; t < S.n; t++) { const k = dec(t); if (!range[k]) range[k] = [t, t + 1]; else range[k][1] = t + 1; }
  const choice = {};
  for (const k of Object.keys(range)) { const p = range[k - 1]; choice[k] = p && p[1] - p[0] >= 1260 ? bestConstant(S, p[0], p[1]) : 1; }
  for (let t = 0; t < S.n; t++) pos[t] = choice[dec(t)];   // the new decade's leverage is decided at the close of its first trading day
  return { pos, choice };
}

// ---------------------------------------------------------------- the rule engine
// pos[t]: leverage wanted, decided with data to the close of day t. lag 1 (primary): traded at the close of t+1. lag 0: same close. lag 2: one more bar late.
// Returns r (daily net return) and held (leverage carried through each day). Switching funds = 2 sides, to/from cash = 1 side.
function runRule(S, pos, o = {}) {
  const lag = o.lag ?? 1, cm = o.costMult ?? 1, n = S.n, r = new Float64Array(n), held = new Float64Array(n).fill(1), cache = new Map();
  const lr = f => { if (!cache.has(f)) cache.set(f, levRet(S, f, o.model || {})); return cache.get(f); };
  let switches = 0;
  for (let t = 1; t < n; t++) {
    const k = t - 1 - lag, h = k >= 0 && pos[k] === pos[k] ? pos[k] : 1; held[t] = h;
    let g = lr(h)[t];
    if (t > 1 && held[t] !== held[t - 1]) { g -= ((held[t - 1] > 0) + (held[t] > 0)) * COST * cm; if (t >= WARM) switches++; }
    r[t] = g < -1 ? -1 : g;
  }
  return { r, held, switches };
}
// slide a position series in time by k days inside the scored part (wrapping round): the luck check
function slide(pos, k, a = WARM) { const n = pos.length, m = n - a, out = Float64Array.from(pos); for (let t = a; t < n; t++) out[t] = pos[a + ((((t - a - k) % m) + m) % m)]; return out; }

// ---------------------------------------------------------------- periods and statistics
// idx(S, from, to, holes): scored day indices with from <= date <= to, skipping any [a,b] date range in holes
function idx(S, from, to, holes = [], warm = WARM) { const o = []; for (let t = warm; t < S.n; t++) { const d = S.d[t]; if (d < from || d > to) continue; if (holes.some(([a, b]) => d >= a && d <= b)) continue; o.push(t); } return o; }
const HOLE00 = [20000301, 20021231], HOLE08 = [20071001, 20090331];
function periods(S) {
  const P = S.name === 'MKT'
    ? { OLD: idx(S, 0, 19791231), D: idx(S, 19800101, SPLIT), F: idx(S, SPLIT + 1, 99999999) }
    : { D: idx(S, 0, SPLIT), F: idx(S, SPLIT + 1, 99999999) };
  P.Dx = idx(S, S.name === 'MKT' ? 19800101 : 0, SPLIT, [HOLE00]); P.Fx = idx(S, SPLIT + 1, 99999999, [HOLE08]);
  return P;
}
// stats of daily returns x of series S over the day indices I. "Per year" uses calendar time.
function stats(S, x, I) {
  const n = I.length; if (!n) return null; let eq = 1, pk = 1, mdd = 0, s = 0, q = 0, sr = 0, qr = 0, yrs = 0;
  for (const t of I) { eq *= 1 + x[t]; if (eq > pk) pk = eq; if (eq / pk - 1 < mdd) mdd = eq / pk - 1; const e = x[t] - S.rf[t]; s += e; q += e * e; sr += x[t]; qr += x[t] * x[t]; yrs += S.yf[t]; }
  const m = s / n, sd = Math.sqrt(q / n - m * m), mr = sr / n, sdr = Math.sqrt(qr / n - mr * mr), A = n / yrs;
  return { n, years: yrs, perYear: A, cagr: eq > 0 ? Math.pow(eq, 1 / yrs) - 1 : -1, vol: sdr * Math.sqrt(A), sd: sdr, sharpe: m / sd * Math.sqrt(A), maxdd: mdd, t: m / sd * Math.sqrt(n), total: eq - 1 };
}
// t-value of a list of daily numbers
function tOf(a) { const n = a.length; if (n < 30) return { n, mean: NaN, t: NaN }; let s = 0, q = 0; for (const x of a) { s += x; q += x * x; } const m = s / n, sd = Math.sqrt(q / n - m * m); TESTS++; return { n, mean: m, t: sd > 0 ? m / (sd / Math.sqrt(n)) : 0 }; }
// benchmark (b): the 1x fund at the constant leverage k that gives the same volatility as x over the days I
function eqVol(S, x, I) {
  let a = 0, a2 = 0, b = 0, b2 = 0; const n = I.length; for (const t of I) { a += x[t]; a2 += x[t] * x[t]; b += S.r[t]; b2 += S.r[t] * S.r[t]; }
  const k = Math.sqrt(Math.max(0, a2 / n - (a / n) ** 2)) / Math.sqrt(b2 / n - (b / n) ** 2);
  return { k, r: levRet(S, k, { tmp: true }) };
}
// paired comparison of two daily return series over I: difference per year and its t-value
function paired(S, x, y, I) { const d = I.map(t => x[t] - y[t]), r = tOf(d); let yrs = 0; for (const t of I) yrs += S.yf[t]; return { perYear: r.mean * I.length / yrs, t: r.t, d }; }
// alpha of y against x (both minus T-bills) over I: regression intercept per year and its t-value
function alpha(S, y, x, I) {
  const n = I.length, rf = S.rf; let yrs = 0; for (const t of I) yrs += S.yf[t]; let mx = 0, my = 0; for (const t of I) { mx += x[t] - rf[t]; my += y[t] - rf[t]; } mx /= n; my /= n;
  let sxx = 0, sxy = 0; for (const t of I) { sxx += (x[t] - rf[t] - mx) ** 2; sxy += (x[t] - rf[t] - mx) * (y[t] - rf[t] - my); }
  const be = sxy / sxx, al = my - be * mx; let se = 0; for (const t of I) se += (y[t] - rf[t] - al - be * (x[t] - rf[t])) ** 2;
  TESTS++; return { beta: be, perYear: al * n / yrs, t: al / Math.sqrt(se / (n - 2) * (1 / n + mx * mx / sxx)) };
}
// judge one rule on one series and one period: everything PLAN section 6 asks for
function judge(S, run, I) {
  const st = stats(S, run.r, I), one = stats(S, S.r, I), b = eqVol(S, run.r, I), bs = stats(S, b.r, I);
  const vsB = paired(S, run.r, b.r, I), vsA = paired(S, run.r, S.r, I), al = alpha(S, run.r, S.r, I);
  const share = { 0: 0, 1: 0, 2: 0, 3: 0, other: 0 }; let sw = 0;
  for (const t of I) { const h = run.held[t]; if (h in share) share[h]++; else share.other++; if (run.held[t] !== run.held[t - 1]) sw++; }
  for (const k in share) share[k] /= I.length;
  return { st, one, k: b.k, bs, eqPerYear: vsB.perYear, tEq: vsB.t, d: vsB.d, vs1PerYear: vsA.perYear, t1: vsA.t, alpha: al, share, switches: sw / st.years };
}
// pooled t: one number per calendar day = average over the series of (rule - benchmark)
function pool(list) { // list of {dates:[], d:[]}
  const M = new Map(); for (const { dates, d } of list) for (let i = 0; i < d.length; i++) { const e = M.get(dates[i]); if (e) { e[0] += d[i]; e[1]++; } else M.set(dates[i], [d[i], 1]); }
  const a = []; for (const e of M.values()) a.push(e[0] / e[1]); const r = tOf(a); return { perYear: r.mean * 252, t: r.t, n: r.n };
}
// drawdown episodes of a daily return series from index a: [{peak, trough, depth, recovered (date or null), days down, days to recover}]
function drawdowns(S, x, a = 1, minDepth = 0.2) {
  const out = []; let eq = 1, pk = 1, pkT = a - 1, cur = null;
  for (let t = a; t < S.n; t++) {
    eq *= 1 + x[t];
    if (eq >= pk && eq > 0) { if (cur) { cur.recovered = S.d[t]; cur.recT = t; out.push(cur); cur = null; } pk = eq; pkT = t; continue; }
    const dd = eq / pk - 1;
    if (!cur) cur = { peak: S.d[pkT], pkT, trough: S.d[t], trT: t, depth: dd, recovered: null, recT: null, last: dd };
    if (dd < cur.depth) { cur.depth = dd; cur.trough = S.d[t]; cur.trT = t; }
    cur.last = dd;
  }
  if (cur) out.push(cur);
  return out.filter(e => e.depth <= -minDepth);
}

// ---------------------------------------------------------------- printing helpers
const pct = (x, k = 1) => x === null || x === undefined || !(x === x) ? 'n/a' : (x * 100).toFixed(k) + '%';
const num = (x, k = 2) => x === null || x === undefined || !(x === x) ? 'n/a' : x.toFixed(k);
const ymd = d => { const s = String(d); return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6)}`; };
function table(head, rows) { const all = [head, ...rows].map(r => r.map(String)), w = head.map((_, i) => Math.max(...all.map(r => (r[i] || '').length))); const line = r => '| ' + r.map((c, i) => c.padEnd(w[i])).join(' | ') + ' |'; return [line(all[0]), '|' + w.map(x => '-'.repeat(x + 2)).join('|') + '|', ...all.slice(1).map(line)].join('\n'); }
const years = (S, a, b) => (b - a) / 252;

module.exports = { Q, FEE, SPREAD, COST, WARM, SPLIT, DEF, YAHOO4, PRIMARY, RULES, HOLE00, HOLE08, src, retOn, dividends, series, custom, truncate, levRet, level, sma, rollStd, rollQuantile, states, positions,
  bestConstant, klagPositions, runRule, slide, idx, periods, stats, tOf, eqVol, paired, alpha, judge, pool, drawdowns, pct, num, ymd, table, years, tests: () => TESTS };
