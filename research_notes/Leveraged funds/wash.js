// wash.js: the washout signal and the ETF-built fund engine, shared by 05_washout.js and run_locked.js
// Washout day, exactly as in "Quant ideas backtest/fam/mine.js": at least 7 of the 9 sector SPDRs close in the bottom 20% of their day's range.
const L = require('./lf.js'), { Q } = L;
const C = Q.cal(), T = C.length, SECT = 'XLF XLK XLE XLV XLI XLP XLY XLU XLB'.split(' '), ETFS = ['SPY', 'QQQ', 'IWM', 'SOXX'], START = 19981222;
// washout flags on the shared calendar. m = sectors needed, cutoff = 0.2
function washout(m = 7) { const S = SECT.map(s => Q.aligned(s)), w = new Uint8Array(T); for (let t = 0; t < T; t++) { let k = 0; for (const a of S) { const g = a.h[t] - a.l[t]; if (a.ok[t] && g > 0 && (a.x[t] - a.l[t]) / g < 0.2) k++; } w[t] = k >= m ? 1 : 0; } return w; }
// position wanted at the close of t: lev for `hold` days after a washout day, else 1
function want(w, lev, hold = 3) { const p = new Float64Array(T).fill(1); for (let t = 0; t < T; t++) for (let j = 0; j < hold; j++) if (t - j >= 0 && w[t - j]) { p[t] = lev; break; } return p; }
// one ETF as a series on the shared calendar, from its first bar (not before the sector funds exist), with overnight returns
function etf(sym) {
  const a = Q.aligned(sym), cs = Q.cash(); let t0 = 0; while (t0 < T && (!(a.x[t0] > 0) || !a.ok[t0] || C[t0] < START)) t0++;
  const d = [], r = [], rf = [], ro = [], map = [];
  for (let t = t0; t < T; t++) { d.push(C[t]); map.push(t); r.push(t === t0 ? 0 : a.x[t] / a.x[t - 1] - 1); ro.push(t === t0 ? 0 : a.o[t] / a.x[t - 1] - 1); rf.push(cs[t]); }
  const S = L.custom(sym, sym, d, r, rf); S.ro = Float64Array.from(ro); S.map = map; S.t0 = t0; return S;
}
// run a wanted-position series (on the shared calendar) on an ETF-built fund family.
// mode 'open': decided at close t, switched at the open of t+1 (primary). 'close0': switched at the same close. 'open2': open of t+2. 'close1': close of t+1.
function run(S, wantCal, mode = 'open', costMult = 1) {
  const n = S.n, r = new Float64Array(n), held = new Float64Array(n).fill(1);
  const W = k => (k < 0 ? 1 : wantCal[S.map[k]]);
  for (let t = 1; t < n; t++) {
    let a, b; // a = fund held over the night into day t, b = fund held from the open to the close of day t
    if (mode === 'open') { a = W(t - 2); b = W(t - 1); } else if (mode === 'open2') { a = W(t - 3); b = W(t - 2); } else if (mode === 'close0') { a = b = W(t - 1); } else { a = b = W(t - 2); }
    const prev = mode === 'open' ? W(t - 2) : mode === 'open2' ? W(t - 3) : mode === 'close0' ? W(t - 2) : W(t - 3);
    const full = f => L.levRet(S, f)[t], night = f => f * S.ro[t];
    let g = a === b ? full(b) : (1 + night(a)) * ((1 + full(b)) / (1 + night(b))) - 1;
    const from = (mode === 'open' || mode === 'open2') ? a : prev;
    if (from !== b) g -= 2 * L.COST * costMult;
    r[t] = g; held[t] = b;
  }
  return { r, held };
}
module.exports = { C, T, SECT, ETFS, START, washout, want, etf, run };
