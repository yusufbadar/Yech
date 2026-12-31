'use strict';
// Volume and value area: shared code. Data comes only through yq.js load(), so the 2016-12-31 lock is the engine's lock.
const path = require('path'), fs = require('fs');
const QDIR = path.join(__dirname, '..', 'Quant ideas backtest');
if (!process.env.YQ_DATA) process.env.YQ_DATA = path.join(QDIR, 'data');
const Q = require(path.join(QDIR, 'yq.js'));

const PANELS = {
  etf: 'SPY QQQ IWM DIA MDY EFA EEM EWJ VGK FXI EWZ XLF XLK XLE XLV XLI XLP XLY XLU XLB SMH IBB XBI KRE XHB GDX TLT IEF LQD HYG TIP GLD SLV DBC USO VNQ'.split(' '),
  stock: Q.U.stock,
};
const WARM = 260;                       // bars of history before a market's first signal
const HOLDS = [3, 10, 20];
const PERIODS = [[19940101, 20061231], [20070101, 20161231]];
const nan = n => new Float64Array(n).fill(NaN);
const u8 = n => new Uint8Array(n);

// ---------- calendar helpers
const dow = d => new Date(Date.UTC(Math.floor(d / 10000), Math.floor(d / 100) % 100 - 1, d % 100)).getUTCDay();
let TF = null;
// third Friday of each month on the NYSE calendar (the trading day before, if that Friday is a holiday)
function thirdFridays() {
  if (TF) return TF; TF = new Set(); const C = Q.cal(); const byMonth = new Map();
  for (let t = 0; t < C.length; t++) { const k = Math.floor(C[t] / 100); if (!byMonth.has(k)) byMonth.set(k, []); byMonth.get(k).push(C[t]); }
  for (const [ym, days] of byMonth) {
    let fri = 0; for (let dd = 15; dd <= 21; dd++) if (dow(ym * 100 + dd) === 5) fri = ym * 100 + dd;
    let pick = 0; for (const d of days) if (d <= fri && d >= fri - 4) pick = d; if (pick) TF.add(pick);
  }
  return TF;
}
let SPL = null;
function splits() { if (SPL) return SPL; const f = path.join(process.env.YQ_DATA, 'splits_to_2016.json'); SPL = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : null; return SPL; }

// ---------- bars of one market, on its own trading days
// o: {cut: keep only the first cut bars (peek test), volShift: slide volume by this many bars, ex3F: blank volume on third Fridays}
function bars(sym, o = {}) {
  const D = Q.load(sym); if (!D || D.n < WARM + 40) return null;
  const n = o.cut != null ? Math.min(D.n, o.cut) : D.n;
  const B = { s: sym, cls: D.c, cost: D.cost, n, d: D.d.subarray(0, n), o: D.o.subarray(0, n), h: D.h.subarray(0, n), l: D.l.subarray(0, n), c: D.x.subarray(0, n), v: new Float64Array(n) };
  for (let i = 0; i < n; i++) B.v[i] = D.v[i] > 0 ? D.v[i] : NaN;
  if (o.volShift) { let f = 0; while (f < n && !(B.v[f] > 0)) f++; const L = n - f, c = B.v.slice(); if (L > 10) for (let i = f; i < n; i++) B.v[i] = c[f + (((i - f - o.volShift) % L) + L) % L]; }
  if (o.ex3F) { const tf = thirdFridays(); for (let i = 0; i < n; i++) if (tf.has(B.d[i])) B.v[i] = NaN; }
  return B;
}

// ---------- rolling helpers (all causal)
// mean of the previous n values (today excluded), missing skipped, needs 80% present
function meanPrev(a, n) { const T = a.length, r = nan(T); let s = 0, k = 0; for (let t = 0; t < T; t++) { if (t >= n && k >= .8 * n) r[t] = s / k; const x = a[t]; if (x === x) { s += x; k++; } if (t >= n) { const y = a[t - n]; if (y === y) { s -= y; k--; } } } return r; }
// sum and count of the last n values (today included), missing skipped
function sumIncl(a, n) { const T = a.length, S = new Float64Array(T), K = new Int32Array(T); let s = 0, k = 0; for (let t = 0; t < T; t++) { const x = a[t]; if (x === x) { s += x; k++; } if (t >= n) { const y = a[t - n]; if (y === y) { s -= y; k--; } } S[t] = s; K[t] = t >= n - 1 ? k : 0; } return { S, K }; }
function meanIncl(a, n) { const { S, K } = sumIncl(a, n), r = nan(a.length); for (let t = 0; t < a.length; t++) if (K[t] >= .8 * n) r[t] = S[t] / K[t]; return r; }
function maxIncl(a, n) { const T = a.length, r = nan(T); for (let t = n - 1; t < T; t++) { let m = -Infinity; for (let j = t - n + 1; j <= t; j++) if (a[j] > m) m = a[j]; r[t] = m; } return r; }
function minIncl(a, n) { const T = a.length, r = nan(T); for (let t = n - 1; t < T; t++) { let m = Infinity; for (let j = t - n + 1; j <= t; j++) if (a[j] < m) m = a[j]; r[t] = m; } return r; }
// is a[t] the lowest present value of the last n bars (80% present)?
function isLowest(a, n) { const T = a.length, r = u8(T); for (let t = n - 1; t < T; t++) { const x = a[t]; if (x !== x) continue; let k = 0, ok = 1; for (let j = t - n + 1; j <= t; j++) { const y = a[j]; if (y === y) { k++; if (y < x) { ok = 0; break; } } } if (ok && k >= .8 * n) r[t] = 1; } return r; }
// how many of the last W bars are above / below a[t]
function rankIn(a, W) { const T = a.length, above = new Int16Array(T).fill(-1), below = new Int16Array(T).fill(-1); for (let t = W - 1; t < T; t++) { const x = a[t]; if (x !== x) continue; let k = 0, ab = 0, be = 0; for (let j = t - W + 1; j <= t; j++) { const y = a[j]; if (y === y) { k++; if (y > x) ab++; else if (y < x) be++; } } if (k >= .8 * W) { above[t] = ab; below[t] = be; } } return { above, below }; }

function base(B) {
  const n = B.n, { h, l, c } = B, r = nan(n), tr = nan(n), tp = nan(n), clv = new Float64Array(n);
  for (let t = 0; t < n; t++) { tp[t] = (h[t] + l[t] + c[t]) / 3; clv[t] = h[t] > l[t] ? ((c[t] - l[t]) - (h[t] - c[t])) / (h[t] - l[t]) : 0; if (t) { r[t] = c[t] / c[t - 1] - 1; tr[t] = Math.max(h[t], c[t - 1]) - Math.min(l[t], c[t - 1]); } }
  return { r, tr, tp, clv };
}

// ---------- the rule families. Each pushes {id, fam, dir (+1 BUY, -1 SELL), kind, R (volume rule), T (price-only twin), K (range look-alike or null)}
// kind 'gated': R is "price condition AND volume condition", T is the price condition. kind 'weighted': T is R rebuilt with volume = 1.
const FAM = {
  // A. volume against its n-bar average, by the day's direction
  A(B, F, out, { n, hi = 2, lo = .5, tag = '' }) {
    const N = B.n, av = meanPrev(B.v, n), at = meanPrev(F.tr, n), R = [0, 1, 2, 3].map(() => u8(N)), T = [0, 1, 2, 3].map(() => u8(N)), K = [0, 1, 2, 3].map(() => u8(N));
    for (let t = 1; t < N; t++) {
      const v = B.v[t], a = av[t], r = F.r[t], x = F.tr[t], b = at[t]; if (!(v === v && a === a && r === r && b === b)) continue;
      if (r > 0) { T[0][t] = T[2][t] = 1; if (v >= hi * a) R[0][t] = 1; if (v <= lo * a) R[2][t] = 1; if (x >= hi * b) K[0][t] = 1; if (x <= lo * b) K[2][t] = 1; }
      if (r < 0) { T[1][t] = T[3][t] = 1; if (v >= hi * a) R[1][t] = 1; if (v <= lo * a) R[3][t] = 1; if (x >= hi * b) K[1][t] = 1; if (x <= lo * b) K[3][t] = 1; }
    }
    [['hi_up', 1], ['hi_dn', -1], ['lo_up', -1], ['lo_dn', 1]].forEach(([nm, dir], i) => out.push({ id: `A_${nm}_${n}${tag}`, fam: 'A', dir, kind: 'gated', R: R[i], T: T[i], K: K[i] }));
  },
  // B. up-volume share over N bars
  B(B, F, out, { N, thr = .6, tag = '' }) {
    const n = B.n, uv = nan(n), tv = nan(n), uc = nan(n), tc = nan(n);
    for (let t = 1; t < n; t++) { const v = B.v[t], r = F.r[t]; if (v === v && r === r) { tv[t] = v; uv[t] = r > 0 ? v : 0; tc[t] = 1; uc[t] = r > 0 ? 1 : 0; } }
    const a = sumIncl(uv, N), b = sumIncl(tv, N), c = sumIncl(uc, N), d = sumIncl(tc, N), R1 = u8(n), R2 = u8(n), T1 = u8(n), T2 = u8(n);
    for (let t = N; t < n; t++) { if (b.K[t] < .8 * N || !(b.S[t] > 0)) continue; const ud = a.S[t] / b.S[t], uf = c.S[t] / d.S[t]; if (ud >= thr) R1[t] = 1; if (ud <= 1 - thr) R2[t] = 1; if (uf >= thr) T1[t] = 1; if (uf <= 1 - thr) T2[t] = 1; }
    out.push({ id: `B_acc_${N}${tag}`, fam: 'B', dir: 1, kind: 'weighted', R: R1, T: T1, K: null }, { id: `B_dis_${N}${tag}`, fam: 'B', dir: -1, kind: 'weighted', R: R2, T: T2, K: null });
  },
  // C. on-balance volume against its N-bar average, and price/OBV divergence at N-bar extremes
  C(B, F, out, { N, tag = '' }) {
    const n = B.n, obv = new Float64Array(n), fob = new Float64Array(n);
    for (let t = 1; t < n; t++) { const v = B.v[t], r = F.r[t], s = r > 0 ? 1 : r < 0 ? -1 : 0, ok = v === v && r === r; obv[t] = obv[t - 1] + (ok ? s * v : 0); fob[t] = fob[t - 1] + (ok ? s : 0); }
    const so = meanIncl(obv, N), sf = meanIncl(fob, N), vk = sumIncl(B.v, N).K, U = u8(n), Dn = u8(n), TU = u8(n), TD = u8(n);
    const mxC = maxIncl(B.c, N), mnC = minIncl(B.c, N), mxO = maxIncl(obv, N), mnO = minIncl(obv, N), Be = u8(n), Bu = u8(n), TBe = u8(n), TBu = u8(n);
    for (let t = N; t < n; t++) {
      if (vk[t] < .8 * N || !(B.v[t] === B.v[t])) continue;
      if (obv[t] > so[t]) U[t] = 1; if (obv[t] < so[t]) Dn[t] = 1; if (fob[t] > sf[t]) TU[t] = 1; if (fob[t] < sf[t]) TD[t] = 1;
      if (B.c[t] >= mxC[t]) { TBe[t] = 1; if (obv[t] < mxO[t]) Be[t] = 1; }
      if (B.c[t] <= mnC[t]) { TBu[t] = 1; if (obv[t] > mnO[t]) Bu[t] = 1; }
    }
    out.push({ id: `C_obv_up_${N}${tag}`, fam: 'C', dir: 1, kind: 'weighted', R: U, T: TU, K: null }, { id: `C_obv_dn_${N}${tag}`, fam: 'C', dir: -1, kind: 'weighted', R: Dn, T: TD, K: null },
      { id: `C_div_bear_${N}${tag}`, fam: 'C', dir: -1, kind: 'gated', R: Be, T: TBe, K: null }, { id: `C_div_bull_${N}${tag}`, fam: 'C', dir: 1, kind: 'gated', R: Bu, T: TBu, K: null });
  },
  // D. Chaikin money flow
  Dcmf(B, F, out, { N, thr = .1, tag = '' }) {
    const n = B.n, cv = nan(n), vv = nan(n), cf = nan(n);
    for (let t = 0; t < n; t++) { const v = B.v[t]; if (v === v) { cv[t] = F.clv[t] * v; vv[t] = v; cf[t] = F.clv[t]; } }
    const a = sumIncl(cv, N), b = sumIncl(vv, N), c = sumIncl(cf, N), R1 = u8(n), R2 = u8(n), T1 = u8(n), T2 = u8(n);
    for (let t = N; t < n; t++) { if (b.K[t] < .8 * N || !(b.S[t] > 0)) continue; const m = a.S[t] / b.S[t], f = c.S[t] / c.K[t]; if (m >= thr) R1[t] = 1; if (m <= -thr) R2[t] = 1; if (f >= thr) T1[t] = 1; if (f <= -thr) T2[t] = 1; }
    out.push({ id: `D_cmf_pos_${N}${tag}`, fam: 'D', dir: 1, kind: 'weighted', R: R1, T: T1, K: null }, { id: `D_cmf_neg_${N}${tag}`, fam: 'D', dir: -1, kind: 'weighted', R: R2, T: T2, K: null });
  },
  // D. accumulation/distribution line against its N-bar average
  Dadl(B, F, out, { N, tag = '' }) {
    const n = B.n, adl = new Float64Array(n), fad = new Float64Array(n);
    for (let t = 0; t < n; t++) { const v = B.v[t], ok = v === v, p = t ? adl[t - 1] : 0, q = t ? fad[t - 1] : 0; adl[t] = p + (ok ? F.clv[t] * v : 0); fad[t] = q + (ok ? F.clv[t] : 0); }
    const sa = meanIncl(adl, N), sf = meanIncl(fad, N), vk = sumIncl(B.v, N).K, R1 = u8(n), R2 = u8(n), T1 = u8(n), T2 = u8(n);
    for (let t = N; t < n; t++) { if (vk[t] < .8 * N || !(B.v[t] === B.v[t])) continue; if (adl[t] > sa[t]) R1[t] = 1; if (adl[t] < sa[t]) R2[t] = 1; if (fad[t] > sf[t]) T1[t] = 1; if (fad[t] < sf[t]) T2[t] = 1; }
    out.push({ id: `D_adl_up_${N}${tag}`, fam: 'D', dir: 1, kind: 'weighted', R: R1, T: T1, K: null }, { id: `D_adl_dn_${N}${tag}`, fam: 'D', dir: -1, kind: 'weighted', R: R2, T: T2, K: null });
  },
  // D. money flow index
  Dmfi(B, F, out, { n: N = 14, lo = 20, tag = '' }) {
    const n = B.n, pv = nan(n), nv = nan(n), pf = nan(n), nf = nan(n);
    for (let t = 1; t < n; t++) { const v = B.v[t]; if (v !== v) continue; const up = F.tp[t] > F.tp[t - 1], dn = F.tp[t] < F.tp[t - 1]; pv[t] = up ? F.tp[t] * v : 0; nv[t] = dn ? F.tp[t] * v : 0; pf[t] = up ? F.tp[t] : 0; nf[t] = dn ? F.tp[t] : 0; }
    const a = sumIncl(pv, N), b = sumIncl(nv, N), c = sumIncl(pf, N), d = sumIncl(nf, N), R1 = u8(n), R2 = u8(n), T1 = u8(n), T2 = u8(n);
    for (let t = N; t < n; t++) { if (a.K[t] < .8 * N) continue; const s = a.S[t] + b.S[t], f = c.S[t] + d.S[t]; if (!(s > 0 && f > 0)) continue; const m = 100 * a.S[t] / s, g = 100 * c.S[t] / f; if (m <= lo) R1[t] = 1; if (m >= 100 - lo) R2[t] = 1; if (g <= lo) T1[t] = 1; if (g >= 100 - lo) T2[t] = 1; }
    out.push({ id: `D_mfi_lo${tag}`, fam: 'D', dir: 1, kind: 'weighted', R: R1, T: T1, K: null }, { id: `D_mfi_hi${tag}`, fam: 'D', dir: -1, kind: 'weighted', R: R2, T: T2, K: null });
  },
  // E. volume dry-up: lowest volume of N bars, plain and on a down day above the 50-bar average
  E(B, F, out, { N, tag = '' }) {
    const n = B.n, lv = isLowest(B.v, N), lt = isLowest(F.tr, N), s50 = meanIncl(B.c, 50), vk = sumIncl(B.v, N).K, R1 = u8(n), T1 = u8(n), K1 = u8(n), R2 = u8(n), T2 = u8(n), K2 = u8(n);
    for (let t = N; t < n; t++) {
      if (vk[t] < .8 * N || !(B.v[t] === B.v[t])) continue; T1[t] = 1; if (lv[t]) R1[t] = 1; if (lt[t]) K1[t] = 1;
      if (B.c[t] > s50[t] && F.r[t] < 0) { T2[t] = 1; if (lv[t]) R2[t] = 1; if (lt[t]) K2[t] = 1; }
    }
    out.push({ id: `E_dry_${N}${tag}`, fam: 'E', dir: 1, kind: 'gated', R: R1, T: T1, K: K1 }, { id: `E_drypb_${N}${tag}`, fam: 'E', dir: 1, kind: 'gated', R: R2, T: T2, K: K2 });
  },
  // F. volume climax: 3x average volume on a wide bar
  F(B, F, out, { n: N, vm = 3, wm = 2, tag = '' }) {
    const n = B.n, av = meanPrev(B.v, N), at = meanPrev(F.tr, 20), R1 = u8(n), R2 = u8(n), T1 = u8(n), T2 = u8(n);
    for (let t = 1; t < n; t++) { const v = B.v[t], a = av[t], b = at[t], r = F.r[t]; if (!(v === v && a === a && b === b && r === r)) continue; if (!(F.tr[t] >= wm * b)) continue; const big = v >= vm * a; if (r < 0) { T1[t] = 1; if (big) R1[t] = 1; } if (r > 0) { T2[t] = 1; if (big) R2[t] = 1; } }
    out.push({ id: `F_sellclimax_${N}${tag}`, fam: 'F', dir: 1, kind: 'gated', R: R1, T: T1, K: null }, { id: `F_buyclimax_${N}${tag}`, fam: 'F', dir: -1, kind: 'gated', R: R2, T: T2, K: null });
  },
  // G. price move per unit of dollar volume, short window against long window
  G(B, F, out, { s = 20, L = 250, thr = 1.5, tag = '' }) {
    const n = B.n, il = nan(n), ab = nan(n);
    for (let t = 1; t < n; t++) { const v = B.v[t], r = F.r[t]; if (v === v && r === r) { il[t] = Math.abs(r) / (B.c[t] * v); ab[t] = Math.abs(r); } }
    const a = meanIncl(il, s), b = meanIncl(il, L), c = meanIncl(ab, s), d = meanIncl(ab, L), R1 = u8(n), R2 = u8(n), T1 = u8(n), T2 = u8(n);
    for (let t = L; t < n; t++) { if (!(a[t] === a[t] && b[t] > 0 && d[t] > 0)) continue; const x = a[t] / b[t], y = c[t] / d[t]; if (x >= thr) R1[t] = 1; if (x <= 1 / thr) R2[t] = 1; if (y >= thr) T1[t] = 1; if (y <= 1 / thr) T2[t] = 1; }
    out.push({ id: `G_illiq_hi${tag}`, fam: 'G', dir: 1, kind: 'weighted', R: R1, T: T1, K: null }, { id: `G_illiq_lo${tag}`, fam: 'G', dir: -1, kind: 'weighted', R: R2, T: T2, K: null });
  },
  // H. high-volume return premium: today's volume among the k highest / lowest of the last W bars
  H(B, F, out, { W = 50, k = 5, tag = '' }) {
    const n = B.n, rv = rankIn(B.v, W), rt = rankIn(F.tr, W), R1 = u8(n), R2 = u8(n), T = u8(n), K1 = u8(n), K2 = u8(n);
    for (let t = W; t < n; t++) { if (rv.above[t] < 0 || rt.above[t] < 0) continue; T[t] = 1; if (rv.above[t] < k) R1[t] = 1; if (rv.below[t] < k) R2[t] = 1; if (rt.above[t] < k) K1[t] = 1; if (rt.below[t] < k) K2[t] = 1; }
    out.push({ id: `H_hvp_hi${tag}`, fam: 'H', dir: 1, kind: 'gated', R: R1, T, K: K1 }, { id: `H_hvp_lo${tag}`, fam: 'H', dir: -1, kind: 'gated', R: R2, T, K: K2 });
  },
  // V. value area from daily bars: each day's volume spread evenly over its low-high range, NB bins, value area = VA share around the fullest bin
  V(B, F, out, { L, NB = 100, VA = .7, tag = '' }) {
    const n = B.n, names = ['val_bounce', 'val_break', 'vah_reject', 'vah_break', 'poc_support', 'poc_resist', 'reenter_low', 'reenter_high', 'thin_up', 'thin_dn'], dirs = [1, -1, -1, 1, 1, -1, 1, -1, 1, -1];
    const R = names.map(() => u8(n)), T = names.map(() => u8(n));
    const dv = new Float64Array(NB + 1), df = new Float64Array(NB + 1), hv = new Float64Array(NB), hf = new Float64Array(NB), lev = [{}, {}];
    const levels = (hist, pmin, bw, o) => {
      let tot = 0, pi = 0; for (let b = 0; b < NB; b++) { tot += hist[b]; if (hist[b] > hist[pi]) pi = b; } if (!(tot > 0)) return false;
      let lo = pi, hi = pi, acc = hist[pi]; const target = VA * tot;
      while (acc < target && (lo > 0 || hi < NB - 1)) { const up = hi < NB - 1 ? hist[hi + 1] : -1, dn = lo > 0 ? hist[lo - 1] : -1; if (up >= dn) { hi++; acc += up; } else { lo--; acc += dn; } }
      o.poc = pmin + (pi + .5) * bw; o.val = pmin + lo * bw; o.vah = pmin + (hi + 1) * bw; o.mean = tot / NB; o.iLo = -1; o.iHi = -1;
      for (let b = 0; b < NB; b++) if (hist[b] >= o.mean) { if (o.iLo < 0) o.iLo = b; o.iHi = b; } return true;
    };
    const thin = (hist, o, p, pmin, bw) => { const b = Math.floor((p - pmin) / bw); return b >= 0 && b < NB && hist[b] < .5 * o.mean && b > o.iLo && b < o.iHi; };
    for (let t = L; t < n; t++) {
      let pmin = Infinity, pmax = -Infinity, k = 0; for (let j = t - L; j < t; j++) if (B.v[j] === B.v[j]) { k++; if (B.l[j] < pmin) pmin = B.l[j]; if (B.h[j] > pmax) pmax = B.h[j]; }
      if (k < .8 * L || !(pmax > pmin)) continue; const bw = (pmax - pmin) / NB; dv.fill(0); df.fill(0); hv.fill(0); hf.fill(0);
      for (let j = t - L; j < t; j++) {
        const w = B.v[j]; if (w !== w) continue; const fl = (B.l[j] - pmin) / bw, fh = (B.h[j] - pmin) / bw;
        if (fh - fl < 1e-9) { const b = Math.min(NB - 1, Math.floor(fl)); hv[b] += w; hf[b] += 1; continue; }
        const b0 = Math.floor(fl), b1 = Math.min(NB - 1, Math.floor(fh)), dw = w / (fh - fl), d1 = 1 / (fh - fl);
        dv[b0] += dw; dv[b1 + 1] -= dw; hv[b0] -= dw * (fl - b0); hv[b1] -= dw * (b1 + 1 - fh);
        df[b0] += d1; df[b1 + 1] -= d1; hf[b0] -= d1 * (fl - b0); hf[b1] -= d1 * (b1 + 1 - fh);
      }
      let a = 0, b_ = 0; for (let b = 0; b < NB; b++) { a += dv[b]; b_ += df[b]; hv[b] += a; hf[b] += b_; if (hv[b] < 0) hv[b] = 0; if (hf[b] < 0) hf[b] = 0; }
      if (!levels(hv, pmin, bw, lev[0]) || !levels(hf, pmin, bw, lev[1])) continue;
      const c1 = B.c[t - 1], c = B.c[t], h = B.h[t], l = B.l[t];
      for (let z = 0; z < 2; z++) {
        const o = lev[z], S = z ? T : R, hist = z ? hf : hv;
        if (c1 > o.val && l <= o.val && c > o.val) S[0][t] = 1;
        if (c1 >= o.val && c < o.val) S[1][t] = 1;
        if (c1 < o.vah && h >= o.vah && c < o.vah) S[2][t] = 1;
        if (c1 <= o.vah && c > o.vah) S[3][t] = 1;
        if (c1 > o.poc && l <= o.poc && c > o.poc) S[4][t] = 1;
        if (c1 < o.poc && h >= o.poc && c < o.poc) S[5][t] = 1;
        if (c1 < o.val && c >= o.val) S[6][t] = 1;
        if (c1 > o.vah && c <= o.vah) S[7][t] = 1;
        if (thin(hist, o, c, pmin, bw) && !thin(hist, o, c1, pmin, bw)) { if (c > c1) S[8][t] = 1; if (c < c1) S[9][t] = 1; }
      }
    }
    names.forEach((nm, i) => out.push({ id: `V_${nm}_${L}${tag}`, fam: 'V', dir: dirs[i], kind: 'weighted', R: R[i], T: T[i], K: null }));
  },
  // W. anchored VWAP from daily typical price and volume
  W(B, F, out, { look = 250, runUp = 5, tag = '', only = null }) {
    const n = B.n, PV = new Float64Array(n + 1), VV = new Float64Array(n + 1), PT = new Float64Array(n + 1), CN = new Float64Array(n + 1);
    for (let t = 0; t < n; t++) { const v = B.v[t], ok = v === v; PV[t + 1] = PV[t] + (ok ? F.tp[t] * v : 0); VV[t + 1] = VV[t] + (ok ? v : 0); PT[t + 1] = PT[t] + (ok ? F.tp[t] : 0); CN[t + 1] = CN[t] + (ok ? 1 : 0); }
    const anchors = { YS: new Int32Array(n).fill(-1), LL: new Int32Array(n).fill(-1), HH: new Int32Array(n).fill(-1), BV: new Int32Array(n).fill(-1), BVf: new Int32Array(n).fill(-1) };
    let ys = 0; for (let t = 0; t < n; t++) {
      if (t && Math.floor(B.d[t] / 10000) !== Math.floor(B.d[t - 1] / 10000)) ys = t; anchors.YS[t] = ys;
      if (t < look - 1) continue; let il = t, ih = t, ib = -1, ir = -1, bv = -1, br = -1;
      for (let j = t - look + 1; j <= t; j++) { if (B.l[j] <= B.l[il]) il = j; if (B.h[j] >= B.h[ih]) ih = j; const v = B.v[j]; if (v === v && v >= bv) { bv = v; ib = j; } const q = j ? F.tr[j] / B.c[j - 1] : NaN; if (q === q && q >= br) { br = q; ir = j; } }
      anchors.LL[t] = il; anchors.HH[t] = ih; anchors.BV[t] = ib; anchors.BVf[t] = ir;
    }
    for (const X of (only || ['YS', 'LL', 'HH', 'BV'])) {
      const av = nan(n), af = nan(n), aV = anchors[X], aF = X === 'BV' ? anchors.BVf : anchors[X];
      for (let t = 0; t < n; t++) { const a = aV[t], b = aF[t]; if (a < 0 || b < 0) continue; const dv = VV[t + 1] - VV[a], dc = CN[t + 1] - CN[b]; if (dv > 0 && dc > 0 && CN[t + 1] - CN[a] > 0) { av[t] = (PV[t + 1] - PV[a]) / dv; af[t] = (PT[t + 1] - PT[b]) / dc; } }
      const R = [0, 1, 2, 3].map(() => u8(n)), T = [0, 1, 2, 3].map(() => u8(n));
      for (let t = runUp + 1; t < n; t++) {
        if (!(av[t] === av[t] && af[t] === af[t])) continue; const c = B.c[t];
        for (let z = 0; z < 2; z++) {
          const A = z ? af : av, S = z ? T : R; if (c > A[t]) S[0][t] = 1; if (c < A[t]) S[1][t] = 1;
          let run = 1; for (let k = 1; k <= runUp; k++) if (!(B.c[t - k] > A[t - k])) { run = 0; break; } if (!run) continue; const lv = A[t - 1];
          if (B.l[t] <= lv && c >= lv) S[2][t] = 1; if (c < lv) S[3][t] = 1;
        }
      }
      [['above', 1], ['below', -1], ['touch_hold', 1], ['touch_break', -1]].forEach(([nm, dir], i) => out.push({ id: `W_${nm}_${X}${tag}`, fam: 'W', dir, kind: 'weighted', R: R[i], T: T[i], K: null }));
    }
  },
};
// the 90 rules of PLAN.md
const SPEC = [['A', { n: 20 }], ['A', { n: 50 }], ['B', { N: 10 }], ['B', { N: 20 }], ['B', { N: 50 }], ['C', { N: 20 }], ['C', { N: 50 }], ['Dcmf', { N: 20 }], ['Dcmf', { N: 50 }], ['Dadl', { N: 20 }], ['Dadl', { N: 50 }], ['Dmfi', {}],
  ['E', { N: 10 }], ['E', { N: 20 }], ['F', { n: 20 }], ['F', { n: 50 }], ['G', {}], ['H', {}], ['V', { L: 20 }], ['V', { L: 60 }], ['V', { L: 250 }], ['W', {}]];
function buildRules(B, spec = SPEC) { const F = base(B), out = []; for (const [f, p] of spec) FAM[f](B, F, out, p); return out; }

// ---------- the event study
// opts: panel, spec, holds, periods, delay (extra bars before entry), sigShift, volShift, ex3F, guard (no entry for 250 bars after a split), costMult
// returns one row per rule x hold with OWN, TWIN, ADDS (and LOOK) per period
function study(opts) {
  const syms = PANELS[opts.panel], spec = opts.spec || SPEC, holds = opts.holds || HOLDS, periods = opts.periods || PERIODS, delay = opts.delay || 0;
  const C = Q.cal(), TC = C.length, cidx = new Map(); for (let t = 0; t < TC; t++) cidx.set(C[t], t);
  const pOf = new Int8Array(TC).fill(-1); for (let t = 0; t < TC; t++) for (let p = 0; p < periods.length; p++) if (C[t] >= periods[p][0] && C[t] <= periods[p][1]) pOf[t] = p;
  const cs = Q.cash(), NP = periods.length, tf = thirdFridays(), sp = opts.guard ? splits() : null;
  let tests = null, used = 0; const NSET = 6;
  for (const sym of syms) {
    const B = bars(sym, { volShift: opts.volShift, ex3F: opts.ex3F }); if (!B) continue; used++;
    const rules = buildRules(B, spec), n = B.n;
    if (!tests) { tests = []; for (const r of rules) for (const H of holds) tests.push({ id: r.id, fam: r.fam, dir: r.dir, kind: r.kind, hasLook: !!r.K, H, sum: Array.from({ length: NSET }, () => new Float64Array(TC)), cnt: Array.from({ length: NSET }, () => new Uint16Array(TC)), tr: Array.from({ length: NP }, () => ({ n: 0, ex: 0, raw: 0, cash: 0, cost: 0, days: 0 })) }); }
    // entry masks
    const mask = u8(n).fill(1); for (let t = 0; t < Math.min(WARM, n); t++) mask[t] = 0;
    if (opts.ex3F) for (let t = 0; t < n; t++) if (tf.has(B.d[t])) mask[t] = 0;
    if (sp && sp[sym]) for (const [d] of sp[sym]) { let i = 0; while (i < n && B.d[i] < d) i++; for (let t = i; t < Math.min(n, i + 250); t++) mask[t] = 0; }
    const ti = new Int32Array(n), cc = nan(n), oc = nan(n), ccx = nan(n), ocx = nan(n);
    const mc = new Float64Array(NP), mo = new Float64Array(NP), kc = new Int32Array(NP);
    for (let j = 0; j < n; j++) { const t = cidx.get(B.d[j]); ti[j] = t === undefined ? -1 : t; if (j) { cc[j] = B.c[j] / B.c[j - 1] - 1; oc[j] = B.c[j] / B.o[j] - 1; const p = ti[j] >= 0 ? pOf[ti[j]] : -1; if (p >= 0) { mc[p] += cc[j]; mo[p] += oc[j]; kc[p]++; } } }
    for (let j = 1; j < n; j++) { const p = ti[j] >= 0 ? pOf[ti[j]] : -1; if (p >= 0 && kc[p] >= 60) { ccx[j] = cc[j] - mc[p] / kc[p]; ocx[j] = oc[j] - mo[p] / kc[p]; } }
    const shift = a => { if (!opts.sigShift || !a) return a; const L = n - WARM; if (L < 20) return a; const c = a.slice(); for (let t = WARM; t < n; t++) a[t] = c[WARM + (((t - WARM - opts.sigShift) % L) + L) % L]; return a; };
    let q = 0;
    for (const r of rules) {
      for (const a of [r.R, r.T, r.K]) if (a) { for (let t = 0; t < n; t++) if (!mask[t]) a[t] = 0; shift(a); }
      for (const H of holds) {
        const X = tests[q++], S = X.sum, N = X.cnt; let lr = -1e9, lt = -1e9, lk = -1e9, pr = 0, pt = 0, pk = 0, spell = null;
        for (let j = 1; j < n; j++) {
          const s = j - 1 - delay; if (s >= 0) { if (r.R[s]) lr = s; if (r.T[s]) lt = s; if (r.K && r.K[s]) lk = s; }
          const inR = s - lr < H ? 1 : 0, inT = s - lt < H ? 1 : 0, inK = r.K && s - lk < H ? 1 : 0, t = ti[j];
          const xr = inR && !pr ? ocx[j] : ccx[j], xt = inT && !pt ? ocx[j] : ccx[j], xk = inK && !pk ? ocx[j] : ccx[j];
          if (t >= 0 && xr === xr && xt === xt) {
            if (inR) { S[0][t] += xr; N[0][t]++; } if (inT) { S[1][t] += xt; N[1][t]++; }
            if (r.kind === 'gated') { if (inR) { S[2][t] += xr; N[2][t]++; } else if (inT) { S[3][t] += xt; N[3][t]++; } }
            else { if (inR && !inT) { S[2][t] += xr; N[2][t]++; } if (inT && !inR) { S[3][t] += xt; N[3][t]++; } }
            if (r.K) { if (inR && !inK) { S[4][t] += xr; N[4][t]++; } if (inK && !inR) { S[5][t] += xk; N[5][t]++; } }
            if (inR) { const p = pOf[t]; if (!pr) { spell = X.tr[p]; spell.n++; spell.cost += 2 * B.cost * (opts.costMult || 1); } if (spell) { spell.ex += xr; spell.raw += pr ? cc[j] : oc[j]; spell.cash += cs[t]; spell.days++; } }
          }
          if (!inR) spell = null; pr = inR; pt = inT; pk = inK;
        }
      }
    }
  }
  // per-period statistics
  const one = (S, N, p) => { let s = 0, q = 0, n = 0; for (let t = 0; t < TC; t++) if (pOf[t] === p && N[t]) { const m = S[t] / N[t]; s += m; q += m * m; n++; } const m = n ? s / n : 0, sd = n > 1 ? Math.sqrt(Math.max(0, q / n - m * m)) : 0; return { n, bp: +(m * 1e4).toFixed(2), t: n > 20 && sd > 0 ? +(m / sd * Math.sqrt(n)).toFixed(2) : 0 }; };
  const diff = (SA, NA, SB, NB_, p) => {
    let sa = 0, na = 0, sb = 0, nb = 0; for (let t = 0; t < TC; t++) if (pOf[t] === p) { if (NA[t]) { sa += SA[t] / NA[t]; na++; } if (NB_[t]) { sb += SB[t] / NB_[t]; nb++; } }
    if (na < 2 || nb < 2) return { nA: na, nB: nb, bp: 0, t: 0 }; const ma = sa / na, mb = sb / nb; let v = 0;
    for (let t = 0; t < TC; t++) if (pOf[t] === p) { let psi = 0; if (NA[t]) psi += (SA[t] / NA[t] - ma) / na; if (NB_[t]) psi -= (SB[t] / NB_[t] - mb) / nb; v += psi * psi; }
    return { nA: na, nB: nb, bp: +((ma - mb) * 1e4).toFixed(2), t: v > 0 ? +((ma - mb) / Math.sqrt(v)).toFixed(2) : 0 };
  };
  const rows = tests.map(X => ({ id: X.id, fam: X.fam, dir: X.dir, kind: X.kind, panel: opts.panel, H: X.H,
    own: periods.map((_, p) => one(X.sum[0], X.cnt[0], p)), twin: periods.map((_, p) => one(X.sum[1], X.cnt[1], p)),
    adds: periods.map((_, p) => diff(X.sum[2], X.cnt[2], X.sum[3], X.cnt[3], p)),
    look: X.hasLook ? periods.map((_, p) => diff(X.sum[4], X.cnt[4], X.sum[5], X.cnt[5], p)) : null,
    trades: X.tr.map(z => ({ n: z.n, exPct: z.n ? +(z.ex / z.n * 100).toFixed(3) : 0, costPct: z.n ? +(z.cost / z.n * 100).toFixed(3) : 0, rawBpDay: z.days ? +(z.raw / z.days * 1e4).toFixed(2) : 0, cashBpDay: z.days ? +(z.cash / z.days * 1e4).toFixed(2) : 0, days: z.days })) }));
  return { panel: opts.panel, markets: used, periods, rows };
}
// PLAN.md pass marks on the ADDS figure (marks 1 and 2 only; the other marks are checked by the robustness runs)
function grade(row) {
  if (row.adds.length < 2) return 'n/a'; const [a, b] = row.adds; const same = Math.sign(a.t) === Math.sign(b.t) && a.t !== 0;
  const nOK = a.nA >= 100 && a.nB >= 100 && b.nA >= 60 && b.nB >= 60;
  if (nOK && same && Math.abs(a.t) >= 3.5 && Math.abs(b.t) >= 2.5) return 'PASS12';
  if (nOK && same && Math.abs(a.t) >= 3.0 && Math.abs(b.t) >= 2.0) return 'SOFT';
  return nOK ? 'FAIL' : 'FEW';
}
// same marks applied to the rule's OWN return against the market's normal (reported, not the topic's question)
function gradeOwn(row) {
  if (row.own.length < 2) return 'n/a'; const [a, b] = row.own; const same = Math.sign(a.t) === Math.sign(b.t) && a.t !== 0, nOK = a.n >= 100 && b.n >= 60;
  if (nOK && same && Math.abs(a.t) >= 3.5 && Math.abs(b.t) >= 2.5) return 'PASS12'; if (nOK && same && Math.abs(a.t) >= 3.0 && Math.abs(b.t) >= 2.0) return 'SOFT'; return nOK ? 'FAIL' : 'FEW';
}
const OUT = path.join(__dirname, 'results'); if (!fs.existsSync(OUT)) fs.mkdirSync(OUT);
module.exports = { Q, PANELS, WARM, HOLDS, PERIODS, SPEC, FAM, bars, base, buildRules, study, grade, gradeOwn, thirdFridays, splits, OUT, dow };
