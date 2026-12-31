// The 30 published effects, each with the one setting written in PLAN.md, plus the neighbour settings (reported, never chosen).
// Every build(p) returns { W, lag, S or B, cost? } for lib.evaluate. Signals read prices only through L.get (so the peek test sees them).
const L = require('./lib.js'), Q = L.Q;
const FOMC = new Set(require('../Quant ideas backtest/fam/fomc_dates.json').scheduled);
const STOCKS = Q.U.stock.filter(s => L.raw(s));
const T = () => L.cal().length;
const zeros = () => new Float64Array(T());
const live = a => { const S = zeros(); for (let t = 0; t < S.length; t++) S[t] = a.x[t] > 0 ? 1 : 0; return S; };

// ---------- helpers
// a rule that depends on dates only: H(u) says "be in the market during session u" (close of u-1 to close of u)
function dateRule(sym, H, opts = {}) {
  const a = L.get(sym), n = T(), W = zeros(), S = zeros(), i0 = opts.from ? L.iGE(opts.from) : 0;
  for (let t = 0; t < n; t++) { if (!(a.x[t] > 0) || t < i0) continue; S[t] = 1; W[t] = (t + 2 < n && H(t + 2)) ? 1 : 0; }
  return { W: { [sym]: W }, S: { [sym]: S }, lag: 'close', cost: 0.0003 };
}
// a rule on one market from a daily in/out state decided at the close
function stateRule(sym, state, valid, lag, cost = 0.0003) {
  const n = T(), W = zeros(), S = zeros(); for (let t = 0; t < n; t++) { if (valid(t)) { S[t] = 1; W[t] = state(t) ? 1 : 0; } }
  return { W: { [sym]: W }, S: { [sym]: S }, lag, cost };
}
// month-end indexes
function monthEnds() { const F = L.calFeat(), r = []; for (let t = 0; t < T(); t++) if (F.mEnd[t]) r.push(t); return r; }
// NYSE holiday closures used by Ariel (1990): 8 holidays, by rule; a closure counts only if that weekday really had no session
function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return y * 10000 + mo * 100 + da; }
function nth(y, m, wd, n) { if (n > 0) { const f = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); return y * 10000 + m * 100 + 1 + ((wd - f + 7) % 7) + 7 * (n - 1); } const Ld = new Date(Date.UTC(y, m, 0)), ld = Ld.getUTCDate(); return y * 10000 + m * 100 + ld - ((Ld.getUTCDay() - wd + 7) % 7); }
function holidayClosures() {
  const C = L.cal(), set = new Set(C), out = [];
  const obs = d => { const w = L.dow(d); return w === 0 ? L.addDays(d, 1) : w === 6 ? L.addDays(d, -1) : d; };
  for (let y = L.year(C[0]); y <= L.year(C[C.length - 1]) + 1; y++) {
    const c = [obs(y * 10000 + 101), y >= 1971 ? nth(y, 2, 1, 3) : obs(y * 10000 + 222), L.addDays(easter(y), -2), y >= 1971 ? nth(y, 5, 1, -1) : obs(y * 10000 + 530), obs(y * 10000 + 704), nth(y, 9, 1, 1), nth(y, 11, 4, 4), obs(y * 10000 + 1225)];
    for (const d of c) { const w = L.dow(d); if (w >= 1 && w <= 5 && !set.has(d) && d > C[0] && d < C[C.length - 1]) out.push(d); }
  }
  return out.sort((a, b) => a - b);
}
// masks for the session before / after each holiday closure
function holidayMasks() { const n = T(), pre = new Uint8Array(n), pre2 = new Uint8Array(n), post = new Uint8Array(n); for (const d of holidayClosures()) { const u = L.iLE(d); if (u >= 0) { pre[u] = 1; if (u > 0) pre2[u - 1] = 1; } if (u + 1 < n) post[u + 1] = 1; } return { pre, pre2, post }; }

// cross-section of stocks: at each rebalance, rank eligible stocks by score, pick a group, hold `cohorts` overlapping picks.
// B is the equal-weighted eligible list held the same way (the list's own average).
function xsec({ syms = STOCKS, rebal, score, frac, pick = 'top', cohorts = 1, minN = 20 }) {
  const n = T(), A = syms.map(s => L.get(s)), W = {}, B = {}; syms.forEach(s => { W[s] = zeros(); B[s] = zeros(); });
  const q = []; let curW = null, curB = null;
  for (let t = 0; t < n; t++) {
    if (rebal(t)) {
      const el = []; for (let i = 0; i < A.length; i++) { const v = score(A[i], t, i); if (Number.isFinite(v)) el.push([v, i]); }
      let sel = [], elig = [];
      if (el.length >= minN) { el.sort((a, b) => b[0] - a[0] || a[1] - b[1]); const k = Math.max(1, Math.round(frac * el.length)); elig = el.map(z => z[1]); sel = pick === 'top' ? elig.slice(0, k) : elig.slice(k); }
      q.push({ sel, elig }); if (q.length > cohorts) q.shift();
      curW = new Float64Array(A.length); curB = new Float64Array(A.length);
      for (const c of q) { for (const i of c.sel) curW[i] += 1 / c.sel.length / q.length; for (const i of c.elig) curB[i] += 1 / c.elig.length / q.length; }
    }
    if (curW) for (let i = 0; i < A.length; i++) { if (curW[i]) W[syms[i]][t] = curW[i]; if (curB[i]) B[syms[i]][t] = curB[i]; }
  }
  return { W, B, lag: 'open' };
}
const F = () => L.calFeat();
const mEnd = t => F().mEnd[t] === 1, wEnd = t => F().wEnd[t] === 1;
const r = (a, t, k) => (t - k >= 0 && a.x[t] > 0 && a.x[t - k] > 0) ? a.x[t] / a.x[t - k] - 1 : NaN;

// several markets, monthly in/out per market, equal slots among the markets that have a signal
function slots(syms, inFn, minLive, lag, cost) {
  const n = T(), A = syms.map(s => L.get(s)), W = {}, S = {}; syms.forEach(s => { W[s] = zeros(); S[s] = zeros(); });
  const me = monthEnds(); let cur = null;
  for (let t = 0, j = 0; t < n; t++) {
    if (j < me.length && me[j] === t) { const sig = A.map((a, i) => inFn(a, t, me, j, i)); const k = sig.filter(v => v !== null).length; cur = k >= minLive ? sig.map(v => v === null ? null : [1 / k, v ? 1 / k : 0]) : null; j++; }
    if (cur) cur.forEach((z, i) => { if (z) { S[syms[i]][t] = z[0]; W[syms[i]][t] = z[1]; } });
  }
  return { W, S, lag, cost };
}
// in when the month-end close is above the average of the last m month-end closes (Faber's rule)
const smaMonthly = m => (a, t, me, j) => { if (j < m - 1) return null; let s = 0; for (let i = 0; i < m; i++) { const v = a.x[me[j - i]]; if (!(v > 0)) return null; s += v; } return a.x[t] > s / m; };
// in when the past `d`-day return beat T-bills over the same days
function tbCum() { const c = L.cashSig(), cum = new Float64Array(c.length); let e = 1; for (let t = 0; t < c.length; t++) { e *= 1 + c[t]; cum[t] = e; } return cum; }
const tsmom = d => { const cum = tbCum(); return (a, t) => { const v = r(a, t, d); return Number.isFinite(v) ? v > cum[t] / cum[t - d] - 1 : null; }; };

// ---------- the effects
const E = [];
const add = e => E.push(e);

add({ id: 1, name: 'Weekend (Monday) effect', fam: 'A day of week', level: 'index', pub: 1980, cite: 'French 1980', kind: 'STAY OUT', mkt: '^GSPC',
  p: { skip: 1 }, nb: [['out on Tuesdays', { skip: 2 }], ['out on Fridays', { skip: 5 }]],
  build: p => dateRule('^GSPC', u => F().DOW[u] !== p.skip) });
add({ id: 2, name: 'Friday strength', fam: 'A day of week', level: 'index', pub: 1973, cite: 'Cross 1973', kind: 'BUY', mkt: '^GSPC',
  p: { day: 5 }, nb: [['Wednesday only', { day: 3 }], ['Thursday only', { day: 4 }]],
  build: p => dateRule('^GSPC', u => F().DOW[u] === p.day) });
add({ id: 3, name: 'Turnaround Tuesday', fam: 'I index pullbacks', level: 'index', pub: 1992, pubNote: 'folklore, no dated source: all data counts as AFTER', cite: 'folklore (unverified)', kind: 'BUY', mkt: 'SPY', sameClose: true,
  p: { drop: 0, anyDay: false }, nb: [['Monday down more than 1%', { drop: 0.01, anyDay: false }], ['any weekday after a down day', { drop: 0, anyDay: true }]],
  build: p => { const a = L.get('SPY'); return stateRule('SPY', t => (p.anyDay || F().DOW[t] === 1) && a.x[t] < a.x[t - 1] * (1 - p.drop), t => a.x[t] > 0 && a.x[t - 1] > 0, 'open'); } });
add({ id: 4, name: 'Turn of the month', fam: 'B month turn and holidays', level: 'index', pub: 1988, cite: 'Lakonishok & Smidt 1988; Ariel 1987', kind: 'BUY', mkt: '^GSPC',
  p: { sym: '^GSPC', back: 1, fwd: 3 }, nb: [['days -1..+2', { sym: '^GSPC', back: 1, fwd: 2 }], ['days -2..+3', { sym: '^GSPC', back: 2, fwd: 3 }], ['days -1..+4', { sym: '^GSPC', back: 1, fwd: 4 }]],
  rob: [['on SPY', { sym: 'SPY', back: 1, fwd: 3 }]],
  build: p => dateRule(p.sym, u => F().fromEnd[u] <= p.back || F().fromStart[u] <= p.fwd) });
add({ id: 5, name: 'Pre-holiday', fam: 'B month turn and holidays', level: 'index', pub: 1990, cite: 'Ariel 1990', kind: 'BUY', mkt: '^GSPC',
  p: { sym: '^GSPC', which: 'pre' }, nb: [['the two sessions before', { sym: '^GSPC', which: 'pre2' }], ['the session after the holiday', { sym: '^GSPC', which: 'post' }]],
  rob: [['on SPY', { sym: 'SPY', which: 'pre' }]],
  build: p => { const m = holidayMasks(); return dateRule(p.sym, u => p.which === 'pre' ? m.pre[u] : p.which === 'post' ? m.post[u] : (m.pre[u] || m.pre2[u])); } });
add({ id: 6, name: 'Sell in May (Halloween)', fam: 'C seasons', level: 'index', pub: 2002, cite: 'Bouman & Jacobsen 2002', kind: 'BUY Nov-Apr / STAY OUT May-Oct', mkt: '^GSPC',
  p: { sym: '^GSPC', months: [11, 12, 1, 2, 3, 4] }, nb: [['October-April', { sym: '^GSPC', months: [10, 11, 12, 1, 2, 3, 4] }], ['November-May', { sym: '^GSPC', months: [11, 12, 1, 2, 3, 4, 5] }], ['December-April', { sym: '^GSPC', months: [12, 1, 2, 3, 4] }]],
  rob: [['on SPY', { sym: 'SPY', months: [11, 12, 1, 2, 3, 4] }]],
  build: p => dateRule(p.sym, u => p.months.includes(F().MON[u])) });
add({ id: 7, name: 'January effect (small caps)', fam: 'C seasons', level: 'index', pub: 1983, cite: 'Keim 1983; Rozeff & Kinney 1976', kind: 'BUY', mkt: 'NAESX',
  p: { mode: 'jan' }, nb: [['first 5 sessions of January', { mode: 'first5' }], ['15 December to 31 January', { mode: 'dec15' }]],
  diag: [['small caps minus large caps in January', { mode: 'jan', rel: true }]],
  build: p => { const H = u => { const f = F(), C = L.cal(); return p.mode === 'jan' ? f.MON[u] === 1 : p.mode === 'first5' ? (f.MON[u] === 1 && f.fromStart[u] <= 5) : (f.MON[u] === 1 || (f.MON[u] === 12 && C[u] % 100 >= 15)); };
    const b = dateRule('NAESX', H); if (p.rel) { const v = dateRule('VFINX', H); return { W: b.W, B: v.W, fixedB: true, lag: 'close', cost: 0.0003 }; } return b; } });
add({ id: 8, name: 'January barometer', fam: 'C seasons', level: 'index', pub: 1972, cite: 'Hirsch 1972 (year unverified)', kind: 'BUY / STAY OUT', mkt: '^GSPC',
  p: { sig: 'jan', until: 12 }, nb: [['first 5 sessions of January as the signal', { sig: 'first5', until: 12 }], ['hold only February-April', { sig: 'jan', until: 4 }]],
  build: p => { const a = L.get('^GSPC'), f = F(), n = T(); let on = false, base = NaN; const st = new Uint8Array(n);
    for (let t = 1; t < n; t++) {
      if (f.YR[t] !== f.YR[t - 1]) { on = false; base = a.x[t - 1]; } // new year: flat, remember the December close
      const sigDay = p.sig === 'jan' ? (f.MON[t] === 1 && f.mEnd[t]) : (f.MON[t] === 1 && f.fromStart[t] === 5);
      if (sigDay && base > 0) on = a.x[t] > base;
      st[t] = on && f.MON[t] <= p.until && !(f.MON[t] === 12 && f.mEnd[t]) && !(p.until < 12 && f.MON[t] === p.until && f.mEnd[t]) ? 1 : 0;
    }
    return stateRule('^GSPC', t => st[t], t => a.x[t] > 0 && t > 260, 'close'); } });
add({ id: 9, name: 'Pre-FOMC drift', fam: 'D Fed meetings', level: 'index', pub: 2015, pubNote: 'working paper 2011', cite: 'Lucca & Moench 2015', kind: 'BUY', mkt: 'SPY',
  p: { w: 'day' }, nb: [['two sessions ending on the statement day', { w: 'two' }], ['the session after', { w: 'after' }]],
  build: p => { const C = L.cal(); return dateRule('SPY', u => p.w === 'day' ? FOMC.has(C[u]) : p.w === 'two' ? (FOMC.has(C[u]) || (u + 1 < C.length && FOMC.has(C[u + 1]))) : FOMC.has(C[u - 1]), { from: 19940101 }); } });
add({ id: 10, name: 'Overnight against daytime', fam: 'E overnight', level: 'index', pub: 2008, cite: 'Cooper, Cliff & Gulen 2008 (unverified)', kind: 'BUY at close, SELL at open', mkt: 'SPY', alwaysOn: true,
  p: { sym: 'SPY' }, nb: [['QQQ', { sym: 'QQQ' }], ['IWM', { sym: 'IWM' }]],
  build: p => ({ custom: cm => { const a = L.alignedFull(p.sym), n = T(), cs = L.cash(), R = new Float64Array(n), Bn = new Float64Array(n); let first = n;
    for (let t = 1; t < n; t++) { if (!(a.x[t - 1] > 0) || !a.ok[t]) continue; if (first === n) first = t; R[t] = a.o[t] / a.x[t - 1] - 1 - 2 * 0.0003 * cm + 0.5 * cs[t]; Bn[t] = 0.5 * (a.x[t] / a.x[t - 1] - 1) + 0.5 * cs[t]; }
    return { R, Bn, first, EXm: 0.5, TOy: 504 }; } }) });
add({ id: 11, name: '200-day moving average', fam: 'F trend', level: 'index', pub: 1992, cite: 'Brock, Lakonishok & LeBaron 1992', kind: 'BUY above / STAY OUT below', mkt: '^GSPC',
  p: { sym: '^GSPC', n: 200, lag: 'close' }, nb: [['150 days', { sym: '^GSPC', n: 150, lag: 'close' }], ['250 days', { sym: '^GSPC', n: 250, lag: 'close' }]],
  rob: [['on SPY, next open', { sym: 'SPY', n: 200, lag: 'open' }]],
  build: p => { const a = L.get(p.sym), m = Q.sma(a.x, p.n); return stateRule(p.sym, t => a.x[t] > m[t], t => m[t] === m[t], p.lag); } });
const FUNDS5 = ['VFINX', 'VTRIX', 'VFITX', 'VGSIX', 'PCRIX'], ETF5 = ['SPY', 'EFA', 'IEF', 'VNQ', 'DBC'];
add({ id: 12, name: '10-month average, 5 asset classes', fam: 'F trend', level: 'index', pub: 2007, cite: 'Faber 2007', kind: 'BUY above / STAY OUT below', mkt: FUNDS5.join(' '),
  p: { syms: FUNDS5, m: 10, lag: 'close' }, nb: [['8 months', { syms: FUNDS5, m: 8, lag: 'close' }], ['12 months', { syms: FUNDS5, m: 12, lag: 'close' }]],
  rob: [['on ETFs SPY EFA IEF VNQ DBC, next open', { syms: ETF5, m: 10, lag: 'open' }]],
  build: p => slots(p.syms, smaMonthly(p.m), 3, p.lag, 0.0003) });
add({ id: 13, name: 'Bond trend (10-month average)', fam: 'F trend', level: 'index', pub: 2007, cite: 'Faber 2007 (bond leg)', kind: 'BUY above / STAY OUT below', mkt: 'VUSTX',
  p: { syms: ['VUSTX'], m: 10, lag: 'close' }, nb: [['8 months', { syms: ['VUSTX'], m: 8, lag: 'close' }], ['12 months', { syms: ['VUSTX'], m: 12, lag: 'close' }]],
  rob: [['on TLT, next open', { syms: ['TLT'], m: 10, lag: 'open' }]],
  build: p => slots(p.syms, smaMonthly(p.m), 1, p.lag, 0.0003) });
add({ id: 14, name: 'Gold trend (10-month average)', fam: 'F trend', level: 'index', pub: 2007, pubNote: "Faber's rule applied to gold; gold is not in the paper", cite: 'Faber 2007 (rule only)', kind: 'BUY above / STAY OUT below', mkt: 'GC=F',
  p: { syms: ['GC=F'], m: 10, lag: 'close' }, nb: [['8 months', { syms: ['GC=F'], m: 8, lag: 'close' }], ['12 months', { syms: ['GC=F'], m: 12, lag: 'close' }]],
  rob: [['on GLD, next open', { syms: ['GLD'], m: 10, lag: 'open' }]],
  build: p => slots(p.syms, smaMonthly(p.m), 1, p.lag, 0.0003) });
add({ id: 15, name: 'Time-series momentum (12 months)', fam: 'F trend', level: 'index', pub: 2012, cite: 'Moskowitz, Ooi & Pedersen 2012', kind: 'BUY / STAY OUT', mkt: FUNDS5.join(' '),
  p: { d: 252 }, nb: [['6 months', { d: 126 }], ['9 months', { d: 189 }]],
  build: p => slots(FUNDS5, tsmom(p.d), 3, 'close', 0.0003) });
add({ id: 16, name: 'Dual momentum', fam: 'F trend', level: 'index', pub: 2014, cite: 'Antonacci 2014', kind: 'BUY / SWITCH', mkt: 'VFINX VGTSX VFITX',
  p: { d: 252 }, nb: [['6 months', { d: 126 }], ['9 months', { d: 189 }]],
  build: p => { const syms = ['VFINX', 'VGTSX', 'VFITX'], A = syms.map(s => L.get(s)), cum = tbCum(), n = T(), W = {}, S = {}; syms.forEach(s => { W[s] = zeros(); S[s] = zeros(); }); let cur = -1;
    for (let t = 0; t < n; t++) { if (mEnd(t)) { const us = r(A[0], t, p.d), intl = r(A[1], t, p.d), bd = r(A[2], t, p.d); cur = (Number.isFinite(us) && Number.isFinite(intl) && Number.isFinite(bd)) ? (us > cum[t] / cum[t - p.d] - 1 ? (us >= intl ? 0 : 1) : 2) : -1; }
      if (cur >= 0) { syms.forEach(s => S[s][t] = 1); W[syms[cur]][t] = 1; } }
    return { W, S, lag: 'close', cost: 0.0003 }; } });
const SECT = 'XLF XLK XLE XLV XLI XLP XLY XLU XLB'.split(' ');
add({ id: 17, name: 'Sector momentum', fam: 'G relative momentum', level: 'index', pub: 1999, cite: 'Moskowitz & Grinblatt 1999', kind: 'BUY', mkt: '9 SPDR sectors',
  p: { d: 126, cohorts: 6 }, nb: [['252-day formation', { d: 252, cohorts: 6 }], ['1-month hold', { d: 126, cohorts: 1 }]],
  build: p => ({ ...xsec({ syms: SECT, rebal: mEnd, score: (a, t) => r(a, t, p.d), frac: 3 / 9, cohorts: p.cohorts, minN: 9 }), cost: 0.0003 }) });
add({ id: 18, name: 'Size effect', fam: 'H size', level: 'index', pub: 1981, cite: 'Banz 1981', kind: 'BUY small in place of large', mkt: 'NAESX vs VFINX', alwaysOn: true,
  p: { a: 'NAESX', b: 'VFINX', lag: 'close' }, nb: [['IWM against SPY', { a: 'IWM', b: 'SPY', lag: 'open' }], ['^RUT against ^GSPC (price only)', { a: '^RUT', b: '^GSPC', lag: 'close' }]],
  build: p => { const a = L.get(p.a), b = L.get(p.b), n = T(), W = zeros(), B = zeros(); for (let t = 0; t < n; t++) if (a.x[t] > 0 && b.x[t] > 0) { W[t] = 1; B[t] = 1; } return { W: { [p.a]: W }, B: { [p.b]: B }, fixedB: true, lag: p.lag, cost: 0.0003 }; } });
add({ id: 19, name: '2-day RSI pullback', fam: 'I index pullbacks', level: 'index', pub: 2008, cite: 'Connors & Alvarez 2008 (unverified)', kind: 'BUY', mkt: 'SPY', sameClose: true,
  p: { th: 5 }, nb: [['RSI(2) < 10', { th: 10 }], ['RSI(2) < 2', { th: 2 }]],
  build: p => { const a = L.get('SPY'), m200 = Q.sma(a.x, 200), m5 = Q.sma(a.x, 5), rs = Q.rsi(a.x, 2), n = T(), st = new Uint8Array(n); let on = false;
    for (let t = 0; t < n; t++) { if (!(m200[t] === m200[t])) continue; if (!on && a.x[t] > m200[t] && rs[t] < p.th) on = true; else if (on && a.x[t] > m5[t]) on = false; st[t] = on ? 1 : 0; }
    return stateRule('SPY', t => st[t], t => m200[t] === m200[t], 'open'); } });
add({ id: 20, name: 'Three down days', fam: 'I index pullbacks', level: 'index', pub: 2004, cite: 'Connors & Sen 2004 (unverified)', kind: 'BUY', mkt: 'SPY', sameClose: true,
  p: { k: 3 }, nb: [['2 down days', { k: 2 }], ['4 down days', { k: 4 }]],
  build: p => { const a = L.get('SPY'), n = T(), st = new Uint8Array(n); let cnt = 0;
    for (let t = p.k; t < n; t++) { let dn = true; for (let i = 0; i < p.k; i++) if (!(a.x[t - i] < a.x[t - i - 1])) { dn = false; break; } cnt = dn ? 5 : Math.max(cnt - 1, 0); st[t] = cnt > 0 ? 1 : 0; }
    return stateRule('SPY', t => st[t], t => t >= 5 && a.x[t - 5] > 0, 'open'); } });
add({ id: 21, name: 'VIX stretch', fam: 'I index pullbacks', level: 'index', pub: 2008, cite: 'Connors & Alvarez 2008 (unverified)', kind: 'BUY', mkt: 'SPY + ^VIX', sameClose: true,
  p: { days: 3, st: 0.05 }, nb: [['2 days', { days: 2, st: 0.05 }], ['10% stretch', { days: 3, st: 0.10 }]],
  build: p => { const a = L.get('SPY'), v = L.get('^VIX'), m200 = Q.sma(a.x, 200), v10 = Q.sma(v.x, 10), rs = Q.rsi(a.x, 2), n = T(), st = new Uint8Array(n); let on = false;
    for (let t = p.days; t < n; t++) { if (!(m200[t] === m200[t]) || !(v10[t - p.days + 1] === v10[t - p.days + 1])) continue; let s = true; for (let i = 0; i < p.days; i++) if (!(v.x[t - i] >= v10[t - i] * (1 + p.st))) { s = false; break; }
      if (!on && a.x[t] > m200[t] && s) on = true; else if (on && rs[t] > 65) on = false; st[t] = on ? 1 : 0; }
    return stateRule('SPY', t => st[t], t => m200[t] === m200[t] && v10[t] === v10[t], 'open'); } });
add({ id: 22, name: "Close position in the day's range", fam: 'I index pullbacks', level: 'index', pub: 2013, cite: 'practitioner sources about 2012-13 (unverified)', kind: 'BUY', mkt: 'SPY', sameClose: true,
  p: { th: 0.2 }, nb: [['< 0.1', { th: 0.1 }], ['< 0.3', { th: 0.3 }]],
  build: p => { const a = L.get('SPY'); return stateRule('SPY', t => a.ok[t] && a.h[t] > a.l[t] && (a.x[t] - a.l[t]) / (a.h[t] - a.l[t]) < p.th, t => a.x[t] > 0, 'open'); } });

// ---- stock list (survivors: weaker evidence)
add({ id: 23, name: 'Stock momentum 12-1', fam: 'G relative momentum', level: 'stocks', pub: 1993, cite: 'Jegadeesh & Titman 1993', kind: 'BUY', mkt: 'stock list',
  p: { far: 252, frac: 0.2 }, nb: [['126-21 days', { far: 126, frac: 0.2 }], ['top third', { far: 252, frac: 1 / 3 }]],
  build: p => xsec({ rebal: mEnd, score: (a, t) => (t >= p.far && a.x[t - 21] > 0 && a.x[t - p.far] > 0) ? a.x[t - 21] / a.x[t - p.far] - 1 : NaN, frac: p.frac }) });
add({ id: 24, name: 'One-month reversal', fam: 'J stock reversal', level: 'stocks', pub: 1990, cite: 'Jegadeesh 1990', kind: 'BUY', mkt: 'stock list',
  p: { d: 21, frac: 0.2 }, nb: [['bottom third', { d: 21, frac: 1 / 3 }], ['10-day return', { d: 10, frac: 0.2 }]],
  build: p => xsec({ rebal: mEnd, score: (a, t) => -r(a, t, p.d), frac: p.frac }) });
add({ id: 25, name: 'One-week reversal', fam: 'J stock reversal', level: 'stocks', pub: 1990, cite: 'Lehmann 1990', kind: 'BUY', mkt: 'stock list',
  p: { d: 5, frac: 0.2 }, nb: [['bottom third', { d: 5, frac: 1 / 3 }], ['3-day return', { d: 3, frac: 0.2 }]],
  build: p => xsec({ rebal: wEnd, score: (a, t) => -r(a, t, p.d), frac: p.frac }) });
// the same rule on any list of stocks (used by frozen.js for the 40-name version)
const weeklyReversal = syms => xsec({ syms, rebal: wEnd, score: (a, t) => -r(a, t, 5), frac: 0.2 });
add({ id: 26, name: '52-week high', fam: 'G relative momentum', level: 'stocks', pub: 2004, cite: 'George & Hwang 2004', kind: 'BUY', mkt: 'stock list',
  p: { frac: 0.3, cohorts: 6 }, nb: [['top 20%', { frac: 0.2, cohorts: 6 }], ['1-month hold', { frac: 0.3, cohorts: 1 }]],
  build: p => xsec({ rebal: mEnd, score: (a, t) => { if (t < 251 || !(a.x[t - 251] > 0)) return NaN; let m = 0; for (let i = t - 251; i <= t; i++) if (a.x[i] > m) m = a.x[i]; return a.x[t] / m; }, frac: p.frac, cohorts: p.cohorts }) });
add({ id: 27, name: 'Low volatility', fam: 'K low risk', level: 'stocks', pub: 2007, cite: 'Blitz & van Vliet 2007', kind: 'BUY', mkt: 'stock list', useAlpha: true,
  p: { step: 5, obs: 156, frac: 0.2 }, nb: [['252 daily returns', { step: 1, obs: 252, frac: 0.2 }], ['lowest third', { step: 5, obs: 156, frac: 1 / 3 }]],
  build: p => xsec({ rebal: mEnd, score: (a, t) => { const need = p.step * p.obs; if (t < need || !(a.x[t - need] > 0)) return NaN; let s = 0, q = 0; for (let i = 0; i < p.obs; i++) { const v = a.x[t - i * p.step] / a.x[t - (i + 1) * p.step] - 1; s += v; q += v * v; } const m = s / p.obs; return -Math.sqrt(Math.max(0, q / p.obs - m * m)); }, frac: p.frac }) });
const maxScore = k => (a, t) => { if (t < 21 || !(a.x[t - 21] > 0)) return NaN; const v = []; for (let i = t - 20; i <= t; i++) v.push(a.x[i] / a.x[i - 1] - 1); v.sort((x, y) => y - x); let s = 0; for (let i = 0; i < k; i++) s += v[i]; return s / k; };
add({ id: 28, name: 'Lottery stocks (stay out)', fam: 'K low risk', level: 'stocks', pub: 2011, cite: 'Bali, Cakici & Whitelaw 2011', kind: 'STAY OUT', mkt: 'stock list', useAlpha: true,
  p: { frac: 0.2, k: 1, pick: 'rest' }, nb: [['top tenth excluded', { frac: 0.1, k: 1, pick: 'rest' }], ['average of the 5 largest gains', { frac: 0.2, k: 5, pick: 'rest' }]],
  diag: [['the excluded top quintile on its own', { frac: 0.2, k: 1, pick: 'top' }]],
  build: p => xsec({ rebal: mEnd, score: maxScore(p.k), frac: p.frac, pick: p.pick }) });
add({ id: 29, name: 'High-volume return premium', fam: 'L volume', level: 'stocks', pub: 2001, cite: 'Gervais, Kaniel & Mingelgrin 2001', kind: 'BUY', mkt: 'stock list',
  p: { hold: 20 }, nb: [['10-session hold', { hold: 10 }], ['50-session hold', { hold: 50 }]],
  build: p => { const n = T(), A = STOCKS.map(s => L.get(s)), W = {}, B = {}; STOCKS.forEach(s => { W[s] = zeros(); B[s] = zeros(); });
    const sig = A.map(a => { const z = new Uint8Array(n); let run = 0; for (let t = 0; t < n; t++) { run = (a.ok[t] && a.v[t] > 0) ? run + 1 : 0; if (run < 50) { z[t] = run >= 50 ? 1 : 0; continue; } let g = 0; for (let i = t - 49; i < t; i++) if (a.v[i] > a.v[t]) g++; z[t] = g < 5 ? 2 : 1; } return z; }); // 2 = high-volume day, 1 = eligible
    const cnt = A.map(() => new Int16Array(n)); for (let i = 0; i < A.length; i++) { let c = 0; for (let t = 0; t < n; t++) { if (sig[i][t] === 2) c++; if (t >= p.hold && sig[i][t - p.hold] === 2) c--; cnt[i][t] = c; } }
    for (let t = 0; t < n; t++) { let tot = 0, el = 0; for (let i = 0; i < A.length; i++) { if (sig[i][t] >= 1) { el++; tot += cnt[i][t]; } } if (el < 20) continue;
      for (let i = 0; i < A.length; i++) if (sig[i][t] >= 1) { B[STOCKS[i]][t] = 1 / el; if (tot > 0) W[STOCKS[i]][t] = cnt[i][t] / tot; } }
    return { W, B, lag: 'open' }; } });
add({ id: 30, name: 'Own-month seasonality', fam: 'M stock seasonality', level: 'stocks', pub: 2008, cite: 'Heston & Sadka 2008', kind: 'BUY', mkt: 'stock list',
  p: { yrs: 5 }, nb: [['previous 10 years', { yrs: 10 }], ['last year only', { yrs: 1 }]],
  build: p => { const me = monthEnds(), pos = new Int32Array(T()).fill(-1); me.forEach((t, j) => pos[t] = j);
    // at month end j the coming month is j+1; the same calendar month k years ago is month-end j+1-12k, measured from j-12k
    return xsec({ rebal: mEnd, score: (a, t) => { const j = pos[t]; if (j < 12 * p.yrs) return NaN; let s = 0; for (let k = 1; k <= p.yrs; k++) { const e = me[j + 1 - 12 * k], b = me[j - 12 * k]; if (!(a.x[b] > 0) || !(a.x[e] > 0)) return NaN; s += a.x[e] / a.x[b] - 1; } return s / p.yrs; }, frac: 0.2 }); } });

E.sort((a, b) => a.id - b.id);
module.exports = { E, STOCKS, holidayClosures, holidayMasks, FOMC, weeklyReversal };
