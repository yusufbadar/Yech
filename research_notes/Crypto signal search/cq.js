// cq.js: small test engine for 7-day crypto data. See PLAN.md section 3 for the conventions.
// LOCK: a bar dated 2024-01-01 or later on disk makes the loader throw. Only run_locked.sh may set CQ_UNLOCK.
const fs = require('fs'), path = require('path'), U = require('./universe.js');
const UNLOCK = process.env.CQ_UNLOCK === 'coordinator-opens-locked-years';
const DD = process.env.CQ_DATA || path.join(__dirname, 'data');
const LOCK_TS = Date.UTC(2024, 0, 1) / 1000, DISC_END = 20201231, CONF_FROM = 20210101, CONF_END = 20231231, WARM = 365, YEAR = 365;
const BASE_COST = 0.005, SHIFTS = [211, 389, 577, 743, 919, 1103, 1297, 1481, 1663, 1847];
const ymd = ts => { const d = new Date(ts * 1000); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
const nan = n => new Float64Array(n).fill(NaN);

// ---------------------------------------------------------------- loading
function loadRaw(source, coin, tf) {
  const f = path.join(DD, source, `${coin}_${tf}.json`); if (!fs.existsSync(f)) return null;
  const b = JSON.parse(fs.readFileSync(f)).b;
  if (!UNLOCK) for (const z of b) if (z[0] >= LOCK_TS) throw new Error(`LOCKED BAR on disk in ${f}. Refusing to load. Delete the file and fetch again.`);
  return b;
}
// daily rows from hourly rows, the day ending at `off` hours UTC. Row: [dayNumber, o, h, l, c, v, o1] (o1 = price one hour into the day)
function dailyFromHourly(hb, off) {
  const sh = off * 3600, out = []; let cur = null; const endLimit = hb.length ? hb[hb.length - 1][0] + 3600 : 0;
  for (const z of hb) {
    const day = Math.floor((z[0] - sh) / 86400);
    if (!cur || cur[0] !== day) { if (cur) out.push(cur); cur = [day, z[1], z[2], z[3], z[4], 0, NaN]; }
    if (z[2] > cur[2]) cur[2] = z[2]; if (z[3] < cur[3]) cur[3] = z[3]; cur[4] = z[4]; cur[5] += z[5];
    if (z[0] === day * 86400 + sh) cur[6] = z[4];
  }
  if (cur && (cur[0] + 1) * 86400 + sh <= endLimit) out.push(cur);    // drop an unfinished last day
  return out;
}
// which candidates pass the universe rule on this source (first bar by 2018-06-30, 900+ real daily bars to 2020-12-31)
function universe(source) {
  const keep = [];
  for (const c of U.CANDIDATES) { const b = loadRaw(source, c, '1d'); if (!b || !b.length) continue;
    let n = 0; for (const z of b) if (ymd(z[0]) <= DISC_END) n++;
    if (ymd(b[0][0]) <= U.FIRST_BY && n >= U.MIN_BARS) keep.push(c); }
  return keep;
}
// panel(source, {coins, hourly, off, end}) -> {cal (yyyymmdd label of each day), T, N, coins:[{s,o,h,l,c,v,ok,first,start,(o1)}], ix}
// Every UTC day is on the calendar. Days with no trade are filled flat from the last close with ok=0.
function panel(source, opts = {}) {
  const names = opts.coins || universe(source), off = opts.off || 0, raw = [];
  for (const s of names) {
    let rows;
    if (opts.hourly) { const hb = loadRaw(source, s, '1h'); if (!hb) continue; rows = dailyFromHourly(hb, off); }
    else { const b = loadRaw(source, s, '1d'); if (!b) continue; rows = b.map(z => [Math.round(z[0] / 86400), z[1], z[2], z[3], z[4], z[5], NaN]); }
    if (rows.length) raw.push({ s, rows });
  }
  if (!raw.length) throw new Error('no data for ' + source + ' (run fetch.js first)');
  let d0 = Infinity, d1 = -Infinity; for (const r of raw) { d0 = Math.min(d0, r.rows[0][0]); d1 = Math.max(d1, r.rows[r.rows.length - 1][0]); }
  if (opts.from) d0 = Math.max(d0, Math.round(Date.UTC(Math.floor(opts.from / 10000), Math.floor(opts.from / 100) % 100 - 1, opts.from % 100) / 86400000));
  const T = d1 - d0 + 1, cal = new Int32Array(T); for (let t = 0; t < T; t++) cal[t] = ymd((d0 + t) * 86400);
  const coins = raw.map(({ s, rows }) => {
    const c = { s, o: nan(T), h: nan(T), l: nan(T), c: nan(T), v: nan(T), o1: nan(T), ok: new Uint8Array(T), first: -1 };
    for (const z of rows) { const t = z[0] - d0; if (t < 0 || t >= T) continue; if (c.first < 0) c.first = t;
      c.o[t] = z[1]; c.h[t] = Math.max(z[1], z[2], z[4]); c.l[t] = Math.min(z[1], z[3], z[4]); c.c[t] = z[4]; c.v[t] = z[5]; c.o1[t] = z[6]; c.ok[t] = 1; }
    for (let t = c.first + 1; t < T; t++) if (!c.ok[t]) { c.o[t] = c.h[t] = c.l[t] = c.c[t] = c.c[t - 1]; c.v[t] = 0; }
    c.last = c.first; for (let t = T - 1; t >= 0; t--) if (c.ok[t]) { c.last = t; break; }
    c.start = c.first + WARM; return c;
  }).filter(c => c.first >= 0);
  const ix = {}; coins.forEach((c, i) => ix[c.s] = i);
  return { source, off, cal, T, N: coins.length, coins, ix };
}
// hourly(source, names) -> closes on one common hourly grid: {T, cal (yyyymmdd of each hour), coins:[{s,c,ok,first}], ix}. Missing hours are filled flat, ok=0.
function hourly(source, names) {
  const raw = []; for (const s of names) { const b = loadRaw(source, s, '1h'); if (b && b.length) raw.push({ s, b }); }
  let h0 = Infinity, h1 = -Infinity; for (const r of raw) { h0 = Math.min(h0, r.b[0][0] / 3600); h1 = Math.max(h1, r.b[r.b.length - 1][0] / 3600); }
  const T = h1 - h0 + 1, cal = new Int32Array(T); for (let t = 0; t < T; t++) cal[t] = ymd((h0 + t) * 3600);
  const coins = raw.map(({ s, b }) => { const c = { s, c: nan(T), ok: new Uint8Array(T), first: -1 }; for (const z of b) { const t = z[0] / 3600 - h0; if (c.first < 0) c.first = t; c.c[t] = z[4]; c.ok[t] = 1; }
    for (let t = c.first + 1; t < T; t++) if (!c.ok[t]) c.c[t] = c.c[t - 1]; return c; });
  const ix = {}; coins.forEach((c, i) => ix[c.s] = i); return { source, T, cal, coins, ix, N: coins.length };
}
// the same panel cut short at calendar index `cut` (for the peek test)
function truncate(P, cut) {
  const T = cut + 1, coins = P.coins.map(c => { const d = { s: c.s, first: c.first, start: c.start, last: Math.min(c.last, cut) }; for (const k of ['o', 'h', 'l', 'c', 'v', 'o1', 'ok']) d[k] = c[k].slice(0, T); return d; });
  return { source: P.source, off: P.off, cal: P.cal.slice(0, T), T, N: P.N, coins, ix: P.ix };
}

// ---------------------------------------------------------------- indicators (value at t uses bars up to t only)
const sma = (a, n) => { const r = nan(a.length); let s = 0, k = 0; for (let i = 0; i < a.length; i++) { if (a[i] === a[i]) { s += a[i]; k++; } if (i >= n && a[i - n] === a[i - n]) { s -= a[i - n]; k--; } if (k === n) r[i] = s / n; } return r; };
const ret = (a, n = 1) => { const r = nan(a.length); for (let i = n; i < a.length; i++) r[i] = a[i] / a[i - n] - 1; return r; };
const std = (a, n) => { const r = nan(a.length); for (let i = n - 1; i < a.length; i++) { let s = 0, q = 0, k = 0; for (let j = i - n + 1; j <= i; j++) if (a[j] === a[j]) { s += a[j]; q += a[j] * a[j]; k++; } if (k >= n * .8) { const m = s / k; r[i] = Math.sqrt(Math.max(0, q / k - m * m)); } } return r; };
const hi = (a, n) => { const r = nan(a.length); for (let i = n - 1; i < a.length; i++) { let m = -Infinity, k = 0; for (let j = i - n + 1; j <= i; j++) if (a[j] === a[j]) { k++; if (a[j] > m) m = a[j]; } if (k === n) r[i] = m; } return r; };
const lo = (a, n) => { const r = nan(a.length); for (let i = n - 1; i < a.length; i++) { let m = Infinity, k = 0; for (let j = i - n + 1; j <= i; j++) if (a[j] === a[j]) { k++; if (a[j] < m) m = a[j]; } if (k === n) r[i] = m; } return r; };
const rsi = (a, n) => { const r = nan(a.length); let u = 0, d = 0, k = 0; for (let i = 1; i < a.length; i++) { const c = a[i] - a[i - 1]; if (c !== c) continue; k++; const g = Math.max(c, 0), l = Math.max(-c, 0); if (k <= n) { u += g / n; d += l / n; } else { u = (u * (n - 1) + g) / n; d = (d * (n - 1) + l) / n; } if (k >= n) r[i] = d === 0 ? 100 : 100 - 100 / (1 + u / d); } return r; };
// close position inside the day's range, 0 = at the low, 1 = at the high. NaN on filled days and zero-range days.
const ibs = c => { const T = c.c.length, r = nan(T); for (let t = 0; t < T; t++) if (c.ok[t] && c.h[t] > c.l[t]) r[t] = (c.c[t] - c.l[t]) / (c.h[t] - c.l[t]); return r; };
// rank of a[t] inside its own previous n values (0..1); needs at least 80% of them
function rank(a, n) { const T = a.length, r = nan(T); for (let t = n; t < T; t++) { const v = a[t]; if (v !== v) continue; let b = 0, k = 0; for (let j = t - n; j < t; j++) { const u = a[j]; if (u === u) { k++; if (u < v) b++; } } if (k >= n * .8) r[t] = b / k; } return r; }

// ---------------------------------------------------------------- the backtest
// w[t] = wanted weight (0..1) decided with data up to the close of day t; bought at the open of day t+1 (+delay days).
// o.px = 'o1' fills one hour after the day starts instead (needs an hourly-built panel).
function runCoin(c, w, o = {}) {
  const cost = o.cost ?? BASE_COST, delay = o.delay || 0, px = o.px ? c[o.px] : null, T = c.c.length, R = nan(T), POS = new Float64Array(T), TR = new Float64Array(T);
  for (let u = 2 + delay; u < T; u++) {
    const a = c.c[u - 1], b = c.c[u]; if (!(a > 0 && b > 0)) continue;
    let pp = w[u - 2 - delay], p = w[u - 1 - delay]; if (!(pp >= 0)) pp = 0; if (!(p >= 0)) p = 0;
    let ex = px ? px[u] : c.o[u]; if (!(ex > 0)) ex = a;
    R[u] = (1 + pp * (ex / a - 1)) * (1 + p * (b / ex - 1)) - 1 - cost * Math.abs(p - pp); POS[u] = p; TR[u] = Math.abs(p - pp);   // old position to the fill, new position from the fill, compounded
  }
  return { R, POS, TR };
}
// panelRun: equal weight across the coins that are past their warm-up that day. ONE NUMBER PER DAY.
// returns r (rule), h (holding the same coins, no cost), exposure and trades arrays, NaN where no coin is alive
function panelRun(P, W, o = {}) {
  const T = P.T, r = new Float64Array(T), h = new Float64Array(T), k = new Float64Array(T), ex = new Float64Array(T), tr = new Float64Array(T);
  const list = o.coins || P.coins.map((_, i) => i);
  for (const i of list) { const c = P.coins[i], x = runCoin(c, W[i], o);
    for (let u = c.start; u <= c.last; u++) { if (x.R[u] !== x.R[u]) continue; r[u] += x.R[u]; h[u] += c.c[u] / c.c[u - 1] - 1; ex[u] += x.POS[u]; tr[u] += x.TR[u]; k[u]++; } }
  for (let u = 0; u < T; u++) if (k[u]) { r[u] /= k[u]; h[u] /= k[u]; ex[u] /= k[u]; tr[u] /= k[u]; } else { r[u] = h[u] = NaN; }
  return { r, h, ex, tr, k };
}
// a period is {from, to, ex:[years to drop]}; mask(P, per) -> Uint8Array
const PER = { DISC: { name: 'DISCOVER', from: 0, to: DISC_END }, CONF: { name: 'CONFIRM', from: CONF_FROM, to: CONF_END },
  DISC_X17: { name: 'DISCOVER without 2017', from: 0, to: DISC_END, ex: [2017] }, CONF_X21: { name: 'CONFIRM without 2021', from: CONF_FROM, to: CONF_END, ex: [2021] } };
function mask(P, per) { const m = new Uint8Array(P.T); for (let t = 0; t < P.T; t++) { const d = P.cal[t]; if (d >= per.from && d <= per.to && !(per.ex && per.ex.includes(Math.floor(d / 10000)))) m[t] = 1; } return m; }
function stats(r, m) {
  let eq = 1, pk = 1, mdd = 0, s = 0, q = 0, n = 0;
  for (let t = 0; t < r.length; t++) { if (!m[t] || r[t] !== r[t]) continue; eq *= 1 + r[t]; if (eq > pk) pk = eq; if (eq / pk - 1 < mdd) mdd = eq / pk - 1; s += r[t]; q += r[t] * r[t]; n++; }
  if (n < 30) return { n };
  const mu = s / n, sd = Math.sqrt(Math.max(0, q / n - mu * mu));
  return { n, years: n / YEAR, cagr: (Math.pow(eq, YEAR / n) - 1) * 100, vol: sd * Math.sqrt(YEAR) * 100, sharpe: sd > 0 ? mu / sd * Math.sqrt(YEAR) : 0, maxdd: mdd * 100, total: (eq - 1) * 100, sd };
}
// alpha(y, x, m): y = a + b x. t-value of a with Newey-West (10 lags). "Does the rule add anything to holding?"
function alpha(y, x, m, lags = 10) {
  const X = [], Y = []; for (let t = 0; t < y.length; t++) if (m[t] && y[t] === y[t] && x[t] === x[t]) { X.push(x[t]); Y.push(y[t]); }
  const n = X.length; if (n < 60) return { n, t: 0, alphaYr: 0, beta: 0 };
  let mx = 0, my = 0; for (let i = 0; i < n; i++) { mx += X[i]; my += Y[i]; } mx /= n; my /= n;
  let sxx = 0, sxy = 0; for (let i = 0; i < n; i++) { sxx += (X[i] - mx) ** 2; sxy += (X[i] - mx) * (Y[i] - my); }
  if (!(sxx > 0)) return { n, t: 0, alphaYr: 0, beta: 0 };
  const be = sxy / sxx, al = my - be * mx, e = new Float64Array(n); for (let i = 0; i < n; i++) e[i] = Y[i] - al - be * X[i];
  // sandwich: (X'X)^-1 S (X'X)^-1 with regressors [1, x]
  let s00 = 0, s01 = 0, s11 = 0;
  for (let l = 0; l <= lags; l++) { const wt = l === 0 ? 1 : 2 * (1 - l / (lags + 1)); let a = 0, b = 0, c = 0;
    for (let i = l; i < n; i++) { const g = e[i] * e[i - l]; a += g; b += g * (X[i] + X[i - l]) / 2; c += g * X[i] * X[i - l]; } s00 += wt * a; s01 += wt * b; s11 += wt * c; }
  const a00 = n, a01 = n * mx, a11 = sxx + n * mx * mx, det = a00 * a11 - a01 * a01, i00 = a11 / det, i01 = -a01 / det;
  const va = i00 * i00 * s00 + 2 * i00 * i01 * s01 + i01 * i01 * s11, se = Math.sqrt(Math.max(va, 1e-30));
  return { n, beta: be, alphaYr: al * YEAR * 100, t: al / se };
}
// holding scaled down (or up) to the rule's volatility: a fixed coin/cash mix
function eqvol(y, x, m) {
  const sy = stats(y, m), sx = stats(x, m); if (!(sy.n >= 30) || !(sx.sd > 0)) return null;
  const f = sy.sd / sx.sd, z = new Float64Array(x.length); for (let t = 0; t < x.length; t++) z[t] = f * x[t];
  const sz = stats(z, m); return { f, rule: sy, hold: sx, holdEq: sz, edge: sy.cagr - sz.cagr };
}
// plain t-test of the mean of a[] over masked finite entries
function tmean(a, m) { let s = 0, q = 0, n = 0; for (let t = 0; t < a.length; t++) if ((!m || m[t]) && a[t] === a[t]) { s += a[t]; q += a[t] * a[t]; n++; } if (n < 20) return { n, m: 0, t: 0 }; const mu = s / n, sd = Math.sqrt(Math.max(0, q / n - mu * mu)); return { n, m: mu, t: sd > 0 ? mu / sd * Math.sqrt(n) : 0 }; }

// ---------------------------------------------------------------- events (dips, weekdays, washout, BTC leads, miner)
// sig[i][t] = 1: signal for coin i at the close of day t. Position for the next k days: entry day measured open-to-close against
// the coin's normal open-to-close day, later days close-to-close against its normal close-to-close day (same period, same coin).
// Coins in a position on a day are averaged into one number for that day.
function eventStat(P, sig, k, m, coins) {
  const T = P.T, sum = new Float64Array(T), cnt = new Float64Array(T), list = coins || P.coins.map((_, i) => i);
  for (const i of list) { const c = P.coins[i], s = sig[i]; if (!s) continue;
    let so = 0, no = 0, sc = 0, nc = 0;
    for (let u = Math.max(1, c.start); u < T; u++) if (m[u] && c.ok[u]) { const oc = c.c[u] / c.o[u] - 1, cc = c.c[u] / c.c[u - 1] - 1; if (oc === oc) { so += oc; no++; } if (cc === cc) { sc += cc; nc++; } }
    const mo = no ? so / no : 0, mc = nc ? sc / nc : 0; let last = -1e9;
    for (let u = 1; u < T; u++) { if (s[u - 1]) last = u; const age = u - last; if (age >= k || !m[u] || u < c.start || !c.ok[u]) continue;
      const r = age === 0 ? c.c[u] / c.o[u] - 1 - mo : c.c[u] / c.c[u - 1] - 1 - mc; if (r === r) { sum[u] += r; cnt[u]++; } } }
  const d = nan(T); for (let u = 0; u < T; u++) if (cnt[u]) d[u] = sum[u] / cnt[u];
  const x = tmean(d, m); return { n: x.n, bp: x.m * 1e4, t: x.t };
}
// the traded form of an event: in the coin for k days after each signal
function eventW(P, sig, k) { return sig.map(s => { const w = new Float64Array(P.T); if (!s) return w; let last = -1e9; for (let t = 0; t < P.T; t++) { if (s[t]) last = t; w[t] = t - last < k ? 1 : 0; } return w; }); }
// slide a per-coin array in time by S days, circular inside the coin's own life (the luck check)
function slide(P, A, S, market) { return A.map((a, i) => { if (!a) return a; const f = market ? 0 : Math.max(0, P.coins[i].first), L = P.T - f, b = a.slice(); if (L < 2) return b; for (let t = f; t < P.T; t++) b[t] = a[f + (((t - f - S) % L) + L) % L]; return b; }); }

// ---------------------------------------------------------------- peek test
// build(P) -> per-coin arrays. Rebuild on the panel cut short at 8 dates; values up to the cut must equal the full build.
function leak(P, build, k = 8) {
  const full = build(P); let bad = 0, chk = 0;
  for (let i = 0; i < k; i++) { const c = Math.floor(P.T * (.3 + .65 * i / k)), part = build(truncate(P, c));
    for (let j = 0; j < full.length; j++) { const a = full[j], b = part[j]; if (!a) continue; for (let t = Math.max(0, c - 300); t <= c; t++) { chk++; const u = a[t], v = b ? b[t] : NaN; if (u !== u && v !== v) continue; if (!(Math.abs(u - v) <= 1e-9)) bad++; } } }
  return { checked: chk, mismatches: bad };
}

// ---------------------------------------------------------------- one standard report for a traded rule
// returns the numbers the scoreboard needs; logs the trial
const TRIALS = path.join(__dirname, 'results', 'trials.tsv');
function logTrial(family, name, tD, tC) { try { fs.mkdirSync(path.dirname(TRIALS), { recursive: true }); fs.appendFileSync(TRIALS, [family, name, (+tD).toFixed(2), (+tC).toFixed(2)].join('\t') + '\n'); } catch (e) { } }
function evalRule(P, W, o = {}) {
  const M = {}; for (const k in PER) M[k] = mask(P, PER[k]);
  const base = panelRun(P, W, o), out = { per: {} };
  for (const k in PER) { const a = alpha(base.r, base.h, M[k]), e = eqvol(base.r, base.h, M[k]); let ex = 0, tr = 0, n = 0; for (let t = 0; t < P.T; t++) if (M[k][t] && base.r[t] === base.r[t]) { ex += base.ex[t]; tr += base.tr[t]; n++; }
    out.per[k] = { ...a, e, exposure: n ? ex / n : 0, tradesYr: n ? tr / n * YEAR / 2 : 0 }; }
  const v = (oo) => { const x = panelRun(P, W, { ...o, ...oo }); return { D: alpha(x.r, x.h, M.DISC), C: alpha(x.r, x.h, M.CONF) }; };
  out.c0 = v({ cost: 0 }); out.c25 = v({ cost: .0025 }); out.c100 = v({ cost: .01 }); out.late = v({ delay: (o.delay || 0) + 1 });
  out.base = base; return out;
}
function luckRule(P, W, o = {}) { const D = mask(P, PER.DISC), C = mask(P, PER.CONF); return SHIFTS.map(S => { const x = panelRun(P, slide(P, W, S), o); return { S, tD: alpha(x.r, x.h, D).t, tC: alpha(x.r, x.h, C).t }; }); }

// ---------------------------------------------------------------- printing helpers
const f1 = x => (x === undefined || x !== x) ? '   n/a' : (x >= 0 ? '+' : '') + x.toFixed(1);
const f2 = x => (x === undefined || x !== x) ? '   n/a' : (x >= 0 ? '+' : '') + x.toFixed(2);
const pad = (s, n) => String(s).padEnd(n), lpad = (s, n) => String(s).padStart(n);
// one-line summary of evalRule output
function line(name, R) {
  const D = R.per.DISC, C = R.per.CONF, g = p => p.e ? `${lpad(f1(p.e.rule.cagr), 7)}% vs ${lpad(f1(p.e.holdEq.cagr), 7)}%` : 'n/a';
  return `${pad(name, 30)} D: t ${lpad(f2(D.t), 6)} a ${lpad(f1(D.alphaYr), 6)}%/y b ${D.beta.toFixed(2)} | C: t ${lpad(f2(C.t), 6)} a ${lpad(f1(C.alphaYr), 6)}%/y b ${C.beta.toFixed(2)} | x17 ${lpad(f2(R.per.DISC_X17.t), 6)} x21 ${lpad(f2(R.per.CONF_X21.t), 6)} | 1%: ${lpad(f2(R.c100.D.t), 6)}/${lpad(f2(R.c100.C.t), 6)} late: ${lpad(f2(R.late.D.t), 6)}/${lpad(f2(R.late.C.t), 6)} | eqvol D ${g(D)} C ${g(C)} | in ${(D.exposure * 100).toFixed(0)}% rt/y ${D.tradesYr.toFixed(1)}`;
}
const HEAD = 'D = DISCOVER (to 2020), C = CONFIRM (2021-2023). t = t-value of alpha against holding the same coins, after 0.5% a side. a = alpha a year, b = beta.\n' +
  'x17 / x21 = t without 2017 (D) and without 2021 (C). 1%: t at 1.0% a side (D/C). late: t when traded one day late (D/C).\n' +
  'eqvol = rule return a year vs holding scaled to the same volatility. in = share of time invested (D). rt/y = round trips a year (D).';
module.exports = { U, DD, UNLOCK, LOCK_TS, DISC_END, CONF_FROM, CONF_END, WARM, YEAR, BASE_COST, SHIFTS, ymd, nan, loadRaw, dailyFromHourly, universe, panel, hourly, truncate,
  sma, ret, std, hi, lo, rsi, ibs, rank, runCoin, panelRun, PER, mask, stats, alpha, eqvol, tmean, eventStat, eventW, slide, leak, logTrial, evalRule, luckRule, f1, f2, pad, lpad, line, HEAD };
