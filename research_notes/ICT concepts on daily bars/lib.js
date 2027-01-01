// ICT concepts on daily and weekly bars: definitions. Every signal at bar t uses bars 0..t only (peek.js proves it).
// Prices come from the shared loader (../Quant ideas backtest/yq.js), which hides every bar after 2016-12-31 unless YQ_SET=lock.
'use strict';
const path = require('path');
const QDIR = path.join(__dirname, '..', 'Quant ideas backtest');
if (!process.env.YQ_DATA) process.env.YQ_DATA = path.join(QDIR, 'data');
const Q = require(path.join(QDIR, 'yq.js'));
const U = Q.U;

const PANELS = {
  stock: U.stock,
  eqETF: 'SPY QQQ IWM DIA MDY EFA EEM EWJ VGK FXI EWZ XLF XLK XLE XLV XLI XLP XLY XLU XLB SMH IBB XBI KRE XHB GDX'.split(' '),
  otherETF: 'TLT IEF LQD HYG TIP AGG GLD SLV DBC USO UNG VNQ UUP FXE FXY'.split(' '),
  index: '^GSPC ^NDX ^DJI ^RUT ^FTSE ^GDAXI ^N225 ^HSI'.split(' '),
  future: U.future,
  forex: [...U.forex, 'DX-Y.NYB'],
};
const COST = { stock: 0.0005, eqETF: 0.0003, otherETF: 0.0003 }; // per side; the other panels are signal only
const START = 19940103, SPLIT = 20070101;
const HZ = [1, 3, 5, 10, 20];
const NS = [5, 10, 20, 50];
// the settings fixed in PLAN.md
const DEF = { K: 3, W: 4, gapAge: 20, gapMin: 0.1, eqTol: 0.1, eqSpan: 60, obK: 2, obBack: 5, dispK: 2, zoneLife: 20 };

// ---------- bars
function daily(sym, cutN) {
  const D = Q.load(sym); if (!D) return null;
  const n = cutN == null ? D.n : Math.min(cutN, D.n);
  return { n, d: D.d.subarray(0, n), o: D.o.subarray(0, n), h: D.h.subarray(0, n), l: D.l.subarray(0, n), c: D.x.subarray(0, n) };
}
const MON = new Map();
function monday(ymd) {
  let v = MON.get(ymd); if (v !== undefined) return v;
  const t = Date.UTC(Math.floor(ymd / 10000), Math.floor(ymd / 100) % 100 - 1, ymd % 100), wd = (new Date(t).getUTCDay() + 6) % 7, u = new Date(t - wd * 864e5);
  v = u.getUTCFullYear() * 10000 + (u.getUTCMonth() + 1) * 100 + u.getUTCDate(); MON.set(ymd, v); return v;
}
// weekly bars from daily bars. wk[i] = index of the week that daily bar i belongs to. The last week may be incomplete:
// callers that trade weekly bars use weekly(D).n - 1 bars (see allSignals).
function weekly(D) {
  const wk = new Int32Array(D.n), k = [], d = [], o = [], h = [], l = [], c = [];
  for (let i = 0; i < D.n; i++) {
    const m = monday(D.d[i]);
    if (!k.length || k[k.length - 1] !== m) { k.push(m); d.push(D.d[i]); o.push(D.o[i]); h.push(D.h[i]); l.push(D.l[i]); c.push(D.c[i]); }
    else { const j = k.length - 1; d[j] = D.d[i]; if (D.h[i] > h[j]) h[j] = D.h[i]; if (D.l[i] < l[j]) l[j] = D.l[i]; c[j] = D.c[i]; }
    wk[i] = k.length - 1;
  }
  return { n: k.length, k: Int32Array.from(k), d: Int32Array.from(d), o: Float64Array.from(o), h: Float64Array.from(h), l: Float64Array.from(l), c: Float64Array.from(c), wk };
}
const cutBars = (B, n) => ({ n, k: B.k && B.k.subarray(0, n), d: B.d.subarray(0, n), o: B.o.subarray(0, n), h: B.h.subarray(0, n), l: B.l.subarray(0, n), c: B.c.subarray(0, n) });

// ---------- small helpers (all causal)
function priorMin(a, N) { const n = a.length, r = new Float64Array(n).fill(NaN); for (let t = N; t < n; t++) { let m = Infinity; for (let j = t - N; j < t; j++) if (a[j] < m) m = a[j]; r[t] = m; } return r; }
function priorMax(a, N) { const n = a.length, r = new Float64Array(n).fill(NaN); for (let t = N; t < n; t++) { let m = -Infinity; for (let j = t - N; j < t; j++) if (a[j] > m) m = a[j]; r[t] = m; } return r; }
function sma(a, N) { const n = a.length, r = new Float64Array(n).fill(NaN); let s = 0; for (let t = 0; t < n; t++) { s += a[t]; if (t >= N) s -= a[t - N]; if (t >= N - 1) r[t] = s / N; } return r; }
function within(sig, W) { const n = sig.length, r = new Uint8Array(n); let last = -1e9; for (let t = 0; t < n; t++) { if (sig[t]) last = t; if (t - last <= W) r[t] = 1; } return r; }
// standard deviation of the one-bar returns over the N bars ending at t (incl = true) or at t-1 (incl = false)
function retStd(c, N, incl) {
  const n = c.length, r = new Float64Array(n).fill(NaN), x = new Float64Array(n); for (let t = 1; t < n; t++) x[t] = c[t] / c[t - 1] - 1;
  for (let t = N + 1; t < n; t++) { const e = incl ? t : t - 1; let s = 0, q = 0; for (let j = e - N + 1; j <= e; j++) { s += x[j]; q += x[j] * x[j]; } const m = s / N; r[t] = Math.sqrt(Math.max(0, q / N - m * m)); }
  return r;
}
function rsi2(c) { // Wilder, 2 bars
  const n = c.length, r = new Float64Array(n).fill(NaN); let u = 0, d = 0;
  for (let i = 1; i < n; i++) { const ch = c[i] - c[i - 1], g = Math.max(ch, 0), l = Math.max(-ch, 0); if (i <= 2) { u += g / 2; d += l / 2; } else { u = (u + g) / 2; d = (d + l) / 2; } if (i >= 2) r[i] = u + d === 0 ? 50 : 100 * u / (u + d); }
  return r;
}

// ---------- one side. sgn = +1 builds the bullish signals. sgn = -1 flips the chart upside down and builds the same
// rules there, which gives the exact bearish mirrors.
function side(B, P, sgn, tf, ctx) {
  const n = B.n, O = new Float64Array(n), H = new Float64Array(n), L = new Float64Array(n), C = new Float64Array(n);
  for (let i = 0; i < n; i++) { if (sgn > 0) { O[i] = B.o[i]; H[i] = B.h[i]; L[i] = B.l[i]; C[i] = B.c[i]; } else { O[i] = -B.o[i]; H[i] = -B.l[i]; L[i] = -B.h[i]; C[i] = -B.c[i]; } }
  const S = {}, mk = k => (S[k] = new Uint8Array(n));
  // AR[t] = average range of the 20 bars before t
  const AR = new Float64Array(n).fill(NaN); { let s = 0; for (let i = 0; i < n; i++) { if (i >= 20) { AR[i] = s / 20; s -= H[i - 20] - L[i - 20]; } s += H[i] - L[i]; } }
  const K = P.K;
  const SWPV = mk('SWPV'), SWEQ = mk('SWEQ'), FVG = mk('FVG'), FVGTAP = mk('FVGTAP'), IFVG = mk('IFVG'), BOS = mk('BOS'), CHOCH = mk('CHOCH'), OB = mk('OB'), OBRET = mk('OBRET'), DISC = mk('DISC'), DISP = mk('DISP');
  const stackL = [];            // confirmed pivot lows not yet traded through, newest (and highest) last
  let eq = null;                // equal lows level
  let phU = null, plD = null, dir = 0, lastPL = NaN, lastPH = NaN, prevPiv = null, both = 0;
  const dirArr = new Int8Array(n), bullGaps = [], bearGaps = [], obs = [];
  for (let t = 0; t < n; t++) {
    const ar = AR[t], ok = ar > 0;
    // --- 1. levels and zones that were known before this bar
    if (stackL.length && L[t] < stackL[stackL.length - 1]) { if (C[t] > stackL[stackL.length - 1]) SWPV[t] = 1; while (stackL.length && stackL[stackL.length - 1] > L[t]) stackL.pop(); }
    if (eq && L[t] < eq.level) { if (C[t] > eq.level) SWEQ[t] = 1; eq = null; }
    for (let q = obs.length - 1; q >= 0; q--) { const z = obs[q]; if (t - z.born > P.zoneLife) { obs.splice(q, 1); continue; } if (L[t] <= z.top) { if (C[t] >= z.bot) OBRET[t] = 1; obs.splice(q, 1); } }
    for (let q = bullGaps.length - 1; q >= 0; q--) { const z = bullGaps[q]; if (t - z.born > P.zoneLife) { bullGaps.splice(q, 1); continue; } if (L[t] <= z.top) { if (C[t] >= z.bot) FVGTAP[t] = 1; bullGaps.splice(q, 1); } }
    for (let q = bearGaps.length - 1; q >= 0; q--) { const z = bearGaps[q]; if (t - z.born > P.gapAge) { bearGaps.splice(q, 1); continue; } if (C[t] > z.top) { IFVG[t] = 1; bearGaps.splice(q, 1); } }
    // structure: a close through the latest confirmed pivot
    const up = phU && phU.alive && C[t] > phU.p, dn = plD && plD.alive && C[t] < plD.p;
    if (up && dn) both++;
    if (up) {
      phU.alive = false; if (dir > 0) BOS[t] = 1; else if (dir < 0) CHOCH[t] = 1; dir = 1;
      if ((BOS[t] || CHOCH[t]) && ok) { // order block: the latest down bar before the break
        let b = -1; for (let j = t - 1; j >= Math.max(0, t - P.obBack); j--) if (C[j] < O[j]) { b = j; break; }
        if (b >= 0 && C[t] - L[b] >= P.obK * ar) { OB[t] = 1; obs.push({ bot: L[b], top: H[b], born: t }); }
      }
    } else if (dn) { plD.alive = false; dir = -1; }
    // new gaps made by this bar
    if (t >= 2 && ok) {
      const g = L[t] - H[t - 2]; if (g > 0 && g >= P.gapMin * ar) { FVG[t] = 1; bullGaps.push({ bot: H[t - 2], top: L[t], born: t }); }
      const g2 = L[t - 2] - H[t]; if (g2 > 0 && g2 >= P.gapMin * ar) bearGaps.push({ bot: H[t], top: L[t - 2], born: t });
    }
    // --- 2. the pivot at bar t-K becomes known now, at the close of bar t, and not one bar earlier
    if (t >= 2 * K) {
      const p = t - K; let isL = true, isH = true;
      for (let j = 1; j <= K; j++) { if (!(L[p] < L[p - j] && L[p] < L[p + j])) isL = false; if (!(H[p] > H[p - j] && H[p] > H[p + j])) isH = false; }
      if (isL) {
        lastPL = L[p]; stackL.push(L[p]); if (stackL.length > 80) stackL.shift(); plD = { p: L[p], alive: true }; eq = null;
        if (prevPiv && ok && p - prevPiv.i <= P.eqSpan && Math.abs(prevPiv.p - L[p]) <= P.eqTol * ar) {
          const lvl = Math.min(prevPiv.p, L[p]); let clean = true; for (let j = prevPiv.i + 1; j <= t; j++) if (L[j] < lvl) { clean = false; break; }
          if (clean) eq = { level: lvl };
        }
        prevPiv = { i: p, p: L[p] };
      }
      if (isH) { lastPH = H[p]; phU = { p: H[p], alive: true }; }
    }
    // --- 3. states
    if (lastPH > lastPL) { const pos = (C[t] - lastPL) / (lastPH - lastPL); if (pos >= 0 && pos < 0.5) DISC[t] = 1; }
    if (ok && H[t] - L[t] > P.dispK * ar && C[t] - L[t] >= 0.75 * (H[t] - L[t])) DISP[t] = 1;
    dirArr[t] = dir;
  }
  // --- simple level signals and plain twins
  const UP3 = mk('UP3'), THRUST = mk('THRUST'), BRK20 = mk('BRK20'), PB20 = mk('PB20'), POS20 = mk('POS20'), BIGUP = mk('BIGUP'), DIPUP = mk('DIPUP');
  const lows = {}; for (const N of NS) lows[N] = priorMin(L, N);
  const hi3 = priorMax(H, 3), hi20 = priorMax(H, 20), lo19 = priorMin(L, 19), hi19 = priorMax(H, 19);
  for (const N of NS) {
    const sw = mk('SW' + N), lo = mk('LOW' + N), lt = mk('LOWTOP' + N), lv = lows[N];
    for (let t = N; t < n; t++) if (L[t] < lv[t]) { lo[t] = 1; if (C[t] > lv[t]) sw[t] = 1; if (C[t] - L[t] >= 0.5 * (H[t] - L[t])) lt[t] = 1; }
  }
  const trendN = tf === 'D' ? 200 : 40, avg = sma(C, trendN), sd = retStd(B.c, 60, false), rs = rsi2(B.c);
  let brk = -1e9, armed = false;
  for (let t = 3; t < n; t++) {
    if (C[t] > hi3[t]) UP3[t] = 1;
    if (C[t] > H[t - 2]) THRUST[t] = 1;
    if (t >= 20) {
      if (armed && t - brk <= 20 && C[t] < C[t - 1] && L[t] < L[t - 1]) { PB20[t] = 1; armed = false; }
      if (C[t] > hi20[t]) { BRK20[t] = 1; brk = t; armed = true; }
      const hh = Math.max(hi19[t], H[t]), ll = Math.min(lo19[t], L[t]); if (C[t] < (hh + ll) / 2) POS20[t] = 1;
    }
    if (sd[t] > 0 && sgn * (B.c[t] / B.c[t - 1] - 1) >= 2 * sd[t]) BIGUP[t] = 1;
    const r = sgn > 0 ? rs[t] : 100 - rs[t]; if (r < 10 && C[t] > avg[t]) DIPUP[t] = 1;
  }
  // --- last week's low and high as the key level (daily bars only)
  if (tf === 'D') {
    const LOWPW = mk('LOWPW'), SWPW = mk('SWPW'), PWB = mk('PWB'), wk = ctx.wk;
    let cur = -1, pl = NaN, ph = NaN, wl = Infinity, wh = -Infinity, pierced = false, broke = false;
    for (let t = 0; t < n; t++) {
      if (wk[t] !== cur) { pl = cur < 0 ? NaN : wl; ph = cur < 0 ? NaN : wh; wl = Infinity; wh = -Infinity; cur = wk[t]; pierced = false; broke = false; }
      if (!pierced && L[t] < pl) { pierced = true; LOWPW[t] = 1; if (C[t] > pl) SWPW[t] = 1; }
      if (!broke && H[t] > ph) { broke = true; PWB[t] = 1; }
      if (L[t] < wl) wl = L[t]; if (H[t] > wh) wh = H[t];
    }
  }
  // --- combinations
  const and = (name, a, b) => { const r = mk(name); for (let t = 0; t < n; t++) r[t] = a[t] && b[t] ? 1 : 0; return r; };
  for (const N of NS) { const w = within(S['SW' + N], P.W); and('SW' + N + '>DISP', DISP, w); and('SW' + N + '>IFVG', IFVG, w); and('REV' + N, UP3, within(S['LOW' + N], P.W)); }
  const zone = mk('ZONE'), zraw = new Uint8Array(n);
  for (let t = 0; t < n; t++) { zraw[t] = (OBRET[t] || FVGTAP[t]) && DISC[t] ? 1 : 0; zone[t] = zraw[t] && C[t] > avg[t] ? 1 : 0; }
  if (tf === 'D') {
    and('PWP>IFVG', IFVG, within(S.LOWPW, P.W)); and('PWB>IFVG', IFVG, within(S.PWB, P.W));
    const zw = mk('ZONEW'), wd = ctx.wdir; for (let t = 0; t < n; t++) { const w = ctx.wk[t] - 1; zw[t] = zraw[t] && w >= 0 && wd[w] === 1 ? 1 : 0; }
  }
  return { S, dir: dirArr, both };
}

// the plain state of each bar, used for the "beyond the plain dip" benchmark (E1). -1 = not defined yet.
function cells(B, tf) {
  const n = B.n, cell = new Int16Array(n).fill(-1), coarse = new Int8Array(n).fill(-1), sd = retStd(B.c, 60, true), avg = sma(B.c, tf === 'D' ? 200 : 40), lo = priorMin(B.l, 20), hi = priorMax(B.h, 20);
  for (let t = 61; t < n; t++) {
    if (!(sd[t] > 0)) continue;
    const z = (B.c[t] / B.c[t - 5] - 1) / (sd[t] * Math.sqrt(5)), r5 = z < -1.5 ? 0 : z < -0.5 ? 1 : z < 0.5 ? 2 : z < 1.5 ? 3 : 4;
    const rg = B.h[t] - B.l[t], ib = rg > 0 ? (B.c[t] - B.l[t]) / rg : 0.5, i3 = ib < 1 / 3 ? 0 : ib < 2 / 3 ? 1 : 2;
    coarse[t] = r5 * 3 + i3;
    if (avg[t] !== avg[t]) continue;
    const nl = B.l[t] < lo[t], nh = B.h[t] > hi[t], x = nl && nh ? (ib < 0.5 ? 1 : 2) : nl ? 1 : nh ? 2 : 0;
    cell[t] = ((r5 * 3 + i3) * 3 + x) * 2 + (B.c[t] > avg[t] ? 1 : 0);
  }
  return { cell, coarse };
}
const NCELL = 90, NCOARSE = 15;

// every signal of one market on one timeframe. Names end in .L (bullish, a buy) or .S (the bearish mirror).
// cutN keeps only the first cutN DAILY bars: that is how peek.js rebuilds on shortened data.
function allSignals(sym, tf, P = DEF, cutN) {
  const D = daily(sym, cutN); if (!D || D.n < 300) return null;
  const Wf = weekly(D); let B, ctx = null;
  if (tf === 'D') { B = D; ctx = { wk: Wf.wk }; } else { B = cutBars(Wf, Wf.n - 1); }
  const sig = {}; let both = 0;
  for (const sgn of [1, -1]) {
    if (tf === 'D') ctx.wdir = side(Wf, P, sgn, 'W', null).dir;
    const r = side(B, P, sgn, tf, ctx); both += r.both;
    for (const k in r.S) sig[k + (sgn > 0 ? '.L' : '.S')] = r.S[k];
  }
  const c = cells(B, tf);
  return { sym, tf, B, key: tf === 'D' ? B.d : B.k, sig, cell: c.cell, coarse: c.coarse, both };
}

// the signals that are counted as tests (PLAN.md: 56 on daily bars, 48 on weekly bars)
function grid(tf) {
  const g = [...NS.map(N => 'SW' + N), 'SWEQ', 'SWPV', ...(tf === 'D' ? ['SWPW'] : []), 'FVG', 'FVGTAP', 'IFVG', 'BOS', 'CHOCH', 'OB', 'OBRET', 'DISC', 'DISP',
    ...NS.map(N => 'SW' + N + '>DISP'), ...NS.map(N => 'SW' + N + '>IFVG'), ...(tf === 'D' ? ['PWP>IFVG', 'PWB>IFVG'] : []), 'ZONE', ...(tf === 'D' ? ['ZONEW'] : [])];
  return g.flatMap(k => [k + '.L', k + '.S']);
}
// plain twins and, for combinations, their own parts (PLAN.md)
function twins(base) {
  let m;
  if ((m = /^SW(\d+)$/.exec(base))) return ['LOW' + m[1], 'LOWTOP' + m[1]];
  if ((m = /^SW(\d+)>(DISP|IFVG)$/.exec(base))) return ['REV' + m[1], 'SW' + m[1], m[2]];
  return { SWPW: ['LOWPW'], SWEQ: ['LOW20', 'LOWTOP20'], SWPV: ['LOW20', 'LOWTOP20'], FVG: ['THRUST'], FVGTAP: ['PB20'], OBRET: ['PB20'], IFVG: ['UP3'], BOS: ['BRK20'], CHOCH: ['BRK20'], OB: ['BRK20'],
    DISC: ['POS20'], DISP: ['BIGUP'], 'PWP>IFVG': ['REV5', 'LOWPW', 'IFVG'], 'PWB>IFVG': ['UP3', 'PWB', 'IFVG'], ZONE: ['DIPUP'], ZONEW: ['DIPUP'] }[base] || [];
}
const LABEL = { SWEQ: 'sweep of equal lows', SWPV: 'sweep of last swing low', SWPW: "sweep of last week's low", FVG: 'fair value gap made', FVGTAP: 'return into a gap', IFVG: 'inverse gap',
  BOS: 'break of structure', CHOCH: 'change of character', OB: 'order block made', OBRET: 'return into order block', DISC: 'discount (premium for .S)', DISP: 'displacement',
  'PWP>IFVG': "last week's low pierced, then inverse gap (owner v3 form)", 'PWB>IFVG': "last week's high broken, then inverse gap (owner NQ form)", ZONE: 'block or gap return in discount, above 200-bar average', ZONEW: 'block or gap return in discount, weekly structure up' };
function label(name) { const b = name.slice(0, -2); let m; if ((m = /^SW(\d+)$/.exec(b))) return `sweep of ${m[1]}-bar low`; if ((m = /^SW(\d+)>DISP$/.exec(b))) return `sweep of ${m[1]}-bar low, then displacement`; if ((m = /^SW(\d+)>IFVG$/.exec(b))) return `sweep of ${m[1]}-bar low, then inverse gap`; return LABEL[b] || b; }

module.exports = { Q, U, PANELS, COST, START, SPLIT, HZ, NS, DEF, daily, weekly, cutBars, monday, side, cells, NCELL, NCOARSE, allSignals, grid, twins, label, sma, within };
