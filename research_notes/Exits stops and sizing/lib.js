// Exit / stop / sizing test engine. Reads prices through the shared yq.js (never edits it). See PLAN.md for every rule coded here.
const path = require('path');
const Q = require(path.join(__dirname, '..', 'Quant ideas backtest', 'yq.js'));
const { forEntry, BASE_N } = require('./designs.js');
const U = Q.U;
const ETF = [...U.etf, ...U.sector].filter(s => s !== 'BIL' && s !== 'SHY'), STK = U.stock;
const SECT = 'XLF XLK XLE XLV XLI XLP XLY XLU XLB'.split(' ');
const MIN_HIST = 260, P_RANDOM = 1 / 20, TREND_HI = 55, TREND_MA = 200, TREND_COOL = 20, CLAMP = 0.25;

// ---------- indicators (value at t uses bars <= t)
function atr(M, n) { const { h, l, c, ok } = M, T = c.length, r = new Float64Array(T).fill(NaN); let a = NaN, k = 0, s = 0, pc = NaN;
  for (let t = 0; t < T; t++) { if (!ok[t]) { r[t] = a; continue; } const tr = pc === pc ? Math.max(h[t] - l[t], Math.abs(h[t] - pc), Math.abs(l[t] - pc)) : h[t] - l[t]; pc = c[t];
    if (k < n) { s += tr; k++; if (k === n) a = s / n; } else a = (a * (n - 1) + tr) / n; r[t] = a; } return r; }
function sma(a, n) { const r = new Float64Array(a.length).fill(NaN); let s = 0, k = 0; for (let i = 0; i < a.length; i++) { if (a[i] === a[i]) { s += a[i]; k++; } if (i >= n && a[i - n] === a[i - n]) { s -= a[i - n]; k--; } if (k === n) r[i] = s / n; } return r; }
function vol20(c) { const T = c.length, r = new Float64Array(T).fill(NaN); for (let t = 20; t < T; t++) { let s = 0, q = 0, k = 0; for (let j = t - 19; j <= t; j++) { const x = c[j] / c[j - 1] - 1; if (x === x) { s += x; q += x * x; k++; } } if (k === 20) { const m = s / k; r[t] = Math.sqrt(Math.max(0, q / k - m * m)); } } return r; }

// ---------- a market: arrays on the shared calendar, cut at Tn bars (Tn < full length = the peek test)
function finish(M) { const T = M.c.length; M.T = T; M.first = -1; M.last = -1; M.hist = new Int32Array(T); let k = 0;
  for (let t = 0; t < T; t++) { if (M.ok[t]) { if (M.first < 0) M.first = t; M.last = t; k++; } M.hist[t] = k; }
  M.atr14 = atr(M, 14); M.atr22 = atr(M, 22); M.sma = {}; for (const n of [5, 10, 20, 50, 200]) M.sma[n] = sma(M.c, n); M.vol20 = vol20(M.c); return M; }
function market(sym, Tn) { const a = Q.aligned(sym); if (!a) return null; const T = Tn || Q.cal().length;
  const M = { sym, cls: a.c === 'stock' ? 'stock' : 'etf', cost: a.cost, o: a.o.slice(0, T), h: a.h.slice(0, T), l: a.l.slice(0, T), c: a.x.slice(0, T), ok: a.ok.slice(0, T), clamped: 0 };
  for (let t = 0; t < T; t++) { if (!M.ok[t]) continue; const lo = Math.min(M.o[t], M.c[t]), hi = Math.max(M.o[t], M.c[t]);
    if (M.l[t] < lo * (1 - CLAMP)) { M.l[t] = lo; M.clamped++; } if (M.h[t] > hi * (1 + CLAMP)) { M.h[t] = hi; M.clamped++; } }
  return finish(M); }
function panel(Tn) { const out = []; for (const s of [...ETF, ...STK]) { const M = market(s, Tn); if (M && M.first >= 0) out.push(M); } return out; }
// number of tradable markets per day (the stake of a trade is 1/M of the account)
function mcount(MK) { const T = MK[0].T, r = new Float64Array(T); for (const M of MK) for (let t = 0; t < T; t++) if (M.ok[t] && M.hist[t] >= MIN_HIST) r[t]++; return r; }

// ---------- entries: each returns, per market, the list of SIGNAL days t (the buy is at the open of t+1)
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let x = a; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
function sigRandom(MK, seed) { return MK.map(M => { const r = rng(hash(M.sym) ^ Math.imul(seed + 1, 2654435761)), out = []; for (let t = 0; t < M.T; t++) { const u = r(); if (u < P_RANDOM && M.ok[t] && M.hist[t] >= MIN_HIST) out.push(t); } return out; }); }
function washoutDays(Tn, sectorMarkets) { const S = sectorMarkets || SECT.map(s => market(s, Tn)), T = S[0].T, out = [];
  for (let t = 0; t < T; t++) { let k = 0, m = 0; for (const M of S) { if (!M.ok[t] || !(M.h[t] > M.l[t])) break; m++; if ((M.c[t] - M.l[t]) / (M.h[t] - M.l[t]) < 0.2) k++; } if (m === 9 && k >= 7) out.push(t); } return out; }
function sigDip(MK, days) { return MK.map(M => days.filter(t => M.ok[t] && M.hist[t] >= MIN_HIST)); }
function sigTrend(MK) { return MK.map(M => { const out = [], c = M.c, s = M.sma[TREND_MA]; let lastSig = -1e9;
  for (let t = 0; t < M.T; t++) { if (!M.ok[t] || M.hist[t] < MIN_HIST || !(c[t] > s[t])) continue; let top = true; for (let j = t - TREND_HI + 1; j < t; j++) if (c[j] > c[t]) { top = false; break; }
    if (top && t - lastSig > TREND_COOL) { out.push(t); lastSig = t; } } return out; }); }
// slide every market's signals by k days inside its own tradable range (wraps round)
function slide(MK, sig, k) { return MK.map((M, i) => { let lo = 0; while (lo < M.T && M.hist[lo] < MIN_HIST) lo++; const hi = M.last - 1, n = hi - lo + 1; if (n <= 0) return [];
  return sig[i].map(t => lo + ((t - lo + k) % n + n) % n).filter(t => M.ok[t]).sort((a, b) => a - b); }); }

// ---------- one trade under one exit design. Returns [net return of the trade on its stake, days held]; adds the daily profit over T-bills to sink.
function compile(d) { return { id: d.id, cap: d.cap, stT: d.stop ? (d.stop.t === 'p' ? 1 : 2) : 0, stV: d.stop ? d.stop.v : 0, stC: d.stop && d.stop.close ? 1 : 0, trT: d.trail ? ({ p: 1, a: 2, c: 3 })[d.trail.t] : 0, trV: d.trail ? d.trail.v : 0,
  tgt: d.tgt || 0, half: d.half || 0, be: d.be || 0, beH: d.beAfterHalf ? 1 : 0, maN: d.ma ? d.ma.n : 0, maDir: d.ma ? (d.ma.dir === 'below' ? 1 : 2) : 0 }; }
const OUT = [0, 0];
function simulate(M, e, d, cm, optim, stake, sink, cs) {
  const o = M.o, h = M.h, l = M.l, c = M.c, last = M.last, E = o[e], a14 = M.atr14[e - 1], a22 = M.atr22[e - 1], cost = M.cost * cm;
  let stop = -Infinity, R = 2 * a14;
  if (d.stT === 1) { stop = E * (1 - d.stV / 100); R = E - stop; } else if (d.stT === 2) { stop = E - d.stV * a14; R = E - stop; }
  let cstop = -Infinity; if (d.stC) { cstop = stop; stop = -Infinity; }                                   // close-only stop (plan, appendix A1): checked at the close, sold at the next open
  if (d.trT === 1) stop = Math.max(stop, E * (1 - d.trV / 100)); else if (d.trT === 2) stop = Math.max(stop, E - d.trV * a14); else if (d.trT === 3) stop = Math.max(stop, E - d.trV * a22);
  const tg = d.tgt ? E + d.tgt * R : Infinity, beL = d.be ? E + d.be * R : Infinity, sm = d.maN ? M.sma[d.maN] : null;
  let th = d.half ? E + d.half * R : Infinity, halfSold = false, armed = sm ? c[e - 1] >= sm[e - 1] : false;
  let q = 1, mark = E, hh = -Infinity, xo = false, ret = 0, dayP = -cost, t = e, atOpen = false;
  for (; ; t++) {
    const O = o[t], H = h[t], L = l[t], Cl = c[t];
    if (xo || O <= stop) { dayP += q * (O - mark) / E - cost * q * O / E; q = 0; atOpen = true; }      // sold at the open: time/average exit, or the stop was gapped through
    else {
      if (th < Infinity && O >= th) { dayP += 0.5 * (O - mark) / E - cost * 0.5 * O / E; q -= 0.5; th = Infinity; halfSold = true; }
      if (O >= tg) { dayP += q * (O - mark) / E - cost * q * O / E; q = 0; }
      else { const hitS = L <= stop;
        if (!optim && hitS) { dayP += q * (stop - mark) / E - cost * q * stop / E; q = 0; }               // pessimistic: the stop came first
        else { if (th < Infinity && H >= th) { dayP += 0.5 * (th - mark) / E - cost * 0.5 * th / E; q -= 0.5; th = Infinity; halfSold = true; }
          if (H >= tg) { dayP += q * (tg - mark) / E - cost * q * tg / E; q = 0; }
          else if (hitS) { dayP += q * (stop - mark) / E - cost * q * stop / E; q = 0; } } } }
    if (q > 0) { dayP += q * (Cl - mark) / E; mark = Cl; if (t >= last) { dayP -= cost * q * Cl / E; q = 0; } }   // data ended: sold at the last close
    ret += dayP; if (sink) sink[t] += stake * (dayP - (q > 0 ? cs[t] * q : 0));
    if (q === 0) break; dayP = 0;
    // ---- after the close: move stops and decide tomorrow's open exits (only information up to this close)
    if (H > hh) hh = H;
    if (d.be && hh >= beL && E > stop) stop = E;
    if (d.beH && halfSold && E > stop) stop = E;
    if (d.trT) { const lv = d.trT === 1 ? hh * (1 - d.trV / 100) : d.trT === 2 ? Cl - d.trV * M.atr14[t] : hh - d.trV * M.atr22[t]; if (lv > stop) stop = lv; }
    if (sm) { if (d.maDir === 1) { if (Cl >= sm[t]) armed = true; else if (armed) xo = true; } else if (Cl > sm[t]) xo = true; }
    if (Cl <= cstop) xo = true;
    if (t - e + 1 >= d.cap) xo = true;
  }
  OUT[0] = ret; OUT[1] = t - e + (atOpen ? 0 : 1); return OUT;
}
// adding units: dir +1 = add to winners at +1R, +2R...; dir -1 = add to losers at -1R, -2R... (R = 2 ATR). No stop; everything is sold at the open after `cap` bars.
function simulateAdd(M, e, cap, dir, nAdds, cm, stake, sink, cs) {
  const o = M.o, h = M.h, l = M.l, c = M.c, last = M.last, E = o[e], R = 2 * M.atr14[e - 1], cost = M.cost * cm; let sh = 1, mark = E, j = 1, ret = 0, dayP = -cost, t = e;
  for (; ; t++) { const O = o[t], H = h[t], L = l[t], Cl = c[t];
    if (t - e >= cap) { dayP += sh * (O - mark) / E - cost * sh * O / E; sh = 0; }
    else { let add = 0, addCost = 0;                                                 // shares added today and what was paid for them
      while (j <= nAdds) { const lv = E + dir * j * R; if (!(lv > 0)) break; let p; if (dir > 0) { if (t > e && O >= lv) p = O; else if (H >= lv) p = lv; else break; } else { if (t > e && O <= lv) p = O; else if (L <= lv) p = lv; else break; }
        add += E / p; addCost += E; j++; }
      dayP += sh * (Cl - mark) / E + (add * Cl - addCost) / E - cost * addCost / E; sh += add; mark = Cl; if (t >= last) { dayP -= cost * sh * Cl / E; sh = 0; } }
    ret += dayP; if (sink) sink[t] += stake * (dayP - (sh > 0 ? cs[t] * sh * Cl / E : 0)); if (sh === 0) break; dayP = 0; }
  OUT[0] = ret; OUT[1] = t - e; return OUT;
}
const validEntry = (M, e) => e <= M.last && M.ok[e] && M.o[e] > 0 && M.atr14[e - 1] > 0 && M.hist[e - 1] >= MIN_HIST && M.vol20[e - 1] > 0;

// ---------- run the whole exit grid on one set of signals
// returns trades (market, entry day) and, per design, trade returns, days held and the daily account profit of the ETF and stock halves
function runGrid(MK, sig, designs, opt = {}) { const cm = opt.costMult || 1, optim = !!opt.optimistic, late = opt.late || 0, T = MK[0].T, cs = opt.cash || Q.cash(), mc = opt.mcount || mcount(MK);
  const tm = [], te = []; for (let i = 0; i < MK.length; i++) for (const t of sig[i]) { const e = t + 1 + late; if (validEntry(MK[i], e) && mc[e] > 0) { tm.push(i); te.push(e); } }
  const n = tm.length, DS = designs.map(compile), res = { n, tm: Int32Array.from(tm), te: Int32Array.from(te), T, ret: [], days: [], pE: [], pS: [], w: null };
  for (const d of DS) { const ret = new Float32Array(n), days = new Int16Array(n), pE = new Float64Array(T), pS = new Float64Array(T);
    for (let k = 0; k < n; k++) { const M = MK[tm[k]], r = simulate(M, te[k], d, cm, optim, 1 / mc[te[k]], M.cls === 'etf' ? pE : pS, cs); ret[k] = r[0]; days[k] = r[1]; }
    res.ret.push(ret); res.days.push(days); res.pE.push(pE); res.pS.push(pS); }
  return res; }

// ---------- statistics
const idx = ymd => { const C = Q.cal(); let lo = 0, hi = C.length; while (lo < hi) { const m = (lo + hi) >> 1; if (C[m] < ymd) lo = m + 1; else hi = m; } return lo; };
function periods(entry, T) { const a = idx(entry === 'dip' ? 19990101 : 19940101), b = idx(20070101); return { disc: [a, Math.min(b, T)], conf: [Math.min(b, T), T] }; }
function tradeStats(R, w, k0list) { // k0list = indexes of the trades to count; R.ret[d], R.days[d] chosen by caller through arrays
  return (ret, days) => { let n = 0, s = 0, sd = 0, win = 0, gp = 0, gl = 0, worst = 0; const runs = new Map(); let curM = -1, run = 0, best = 0;
    const flush = () => { if (curM >= 0) runs.set(curM, Math.max(runs.get(curM) || 0, best)); };
    for (const k of k0list) { const x = ret[k] * (w ? w[k] : 1); n++; s += x; sd += days[k]; if (x > 0) { win++; gp += x; } else gl -= x; if (x < worst) worst = x;
      if (R.tm[k] !== curM) { flush(); curM = R.tm[k]; run = 0; best = 0; } if (x > 0) run = 0; else { run++; if (run > best) best = run; } } flush();
    const rv = [...runs.values()].sort((a, b) => a - b);
    return { n, avg: n ? s / n * 100 : NaN, perDay: sd ? s / sd * 1e4 : NaN, win: n ? win / n * 100 : NaN, pf: gl > 0 ? gp / gl : NaN, worst: worst * 100, days: n ? sd / n : NaN, runMed: rv.length ? rv[rv.length >> 1] : 0, runMax: rv.length ? rv[rv.length - 1] : 0 }; }; }
function acct(p, a, b) { let s = 0, q = 0; const n = b - a; for (let t = a; t < b; t++) { s += p[t]; q += p[t] * p[t]; } const m = s / n, sd = Math.sqrt(Math.max(0, q / n - m * m));
  let eq = 0, pk = 0, dd = 0; for (let t = a; t < b; t++) { eq += p[t]; if (eq > pk) pk = eq; if (eq - pk < dd) dd = eq - pk; }
  return { mean: m, sd, sharpe: sd > 0 ? m / sd * Math.sqrt(252) : NaN, ret: m * 252 * 100, vol: sd * Math.sqrt(252) * 100, dd: dd * 100, dd10: sd > 0 ? dd / (sd * Math.sqrt(252)) * 10 : NaN }; }
// Newey-West t of the mean of x
function nwT(x, L = 10) { const n = x.length; let m = 0; for (const v of x) m += v; m /= n; let g0 = 0; for (const v of x) g0 += (v - m) * (v - m); g0 /= n; let V = g0;
  for (let k = 1; k <= L; k++) { let g = 0; for (let i = k; i < n; i++) g += (x[i] - m) * (x[i - k] - m); g /= n; V += 2 * (1 - k / (L + 1)) * g; } return V > 0 ? m / Math.sqrt(V / n) : 0; }
// equal-risk daily difference: each series divided by its own volatility in the period
function tEq(pd, pb, a, b) { const A = acct(pd, a, b), B = acct(pb, a, b); if (!(A.sd > 0) || !(B.sd > 0)) return NaN; const x = new Float64Array(b - a); for (let t = a; t < b; t++) x[t - a] = pd[t] / A.sd - pb[t] / B.sd; return nwT(x); }
const sumSeries = (a, b) => { const r = new Float64Array(a.length); for (let i = 0; i < r.length; i++) r[i] = a[i] + b[i]; return r; };
const pool = (a, b) => (a === a && b === b) ? (a + b) / Math.SQRT2 : NaN;

// full summary of a grid run against its base design. extra = {w: per-trade stake multipliers per design (sizing)}
function summarize(R, designs, base, entry, opt = {}) { const P = opt.periods || periods(entry, R.T), out = [], all = R.pE.map((p, i) => sumSeries(p, R.pS[i]));
  const kIn = {}; for (const pk of ['disc', 'conf']) { const [a, b] = P[pk]; kIn[pk] = []; for (let k = 0; k < R.n; k++) if (R.te[k] >= a && R.te[k] < b) kIn[pk].push(k); }
  kIn.full = [...kIn.disc, ...kIn.conf].sort((a, b) => a - b); const full = [P.disc[0], P.conf[1]];
  for (let i = 0; i < designs.length; i++) { const bi = opt.baseOf ? opt.baseOf[i] : base, o = { id: designs[i].id, group: designs[i].group, words: designs[i].words, base: designs[bi].id };
    for (const pk of ['disc', 'conf', 'full']) { const [a, b] = pk === 'full' ? full : P[pk]; const w = R.w ? R.w[i] : null;
      o[pk] = { ...tradeStats(R, w, kIn[pk])(R.ret[i], R.days[i]), ...acct(all[i], a, b) };
      if (pk !== 'full') { o[pk].t = tEq(all[i], all[bi], a, b); o[pk].tE = tEq(R.pE[i], R.pE[bi], a, b); o[pk].tS = tEq(R.pS[i], R.pS[bi], a, b); } }
    o.t = pool(o.disc.t, o.conf.t); o.tE = pool(o.disc.tE, o.conf.tE); o.tS = pool(o.disc.tS, o.conf.tS); out.push(o); }
  // like-with-like: against the plain time exit with the nearest average holding time
  const TI = designs.map((d, i) => d.group === 'time' ? i : -1).filter(i => i >= 0);
  for (let i = 0; i < designs.length; i++) { let bj = TI[0], bd = Infinity; for (const j of TI) { const dd = Math.abs(Math.log(out[j].full.days / out[i].full.days)); if (dd < bd) { bd = dd; bj = j; } }
    out[i].match = designs[bj].id; out[i].tMatch = designs[i].group === 'time' ? NaN : pool(tEq(all[i], all[bj], ...P.disc), tEq(all[i], all[bj], ...P.conf)); }
  return out; }
// verdict of one design. S = main summary row, S2 = same at double cost, SO = optimistic bar order. BAR from the plan.
const BAR = 3.5;
function verdict(S, S2, SO, B) { if (S.id === B.id) return 'BASE'; const same = (x, s) => x === x && Math.sign(x) === s;
  if (S.disc.t > 0 && S.conf.t > 0 && S.t >= BAR && S2 && S2.disc.t > 0 && S2.conf.t > 0 && same(S.tE, 1) && same(S.tS, 1)) return 'IMPROVES';
  if (S.disc.t < 0 && S.conf.t < 0 && S.t <= -BAR && SO && SO.disc.t < 0 && SO.conf.t < 0) return 'HURTS';
  const safer = (S.full.win - B.full.win >= 5) || (S.full.worst > B.full.worst + 1e-9); return safer && !(S.t > 0) ? 'ONLY FEELS SAFE' : 'NO REAL DIFFERENCE'; }

module.exports = { Q, U, ETF, STK, SECT, MIN_HIST, BAR, BASE_N, forEntry, finish, market, panel, mcount, rng, hash, sigRandom, washoutDays, sigDip, sigTrend, slide, compile, simulate, simulateAdd, validEntry, runGrid,
  idx, periods, tradeStats, acct, nwT, tEq, sumSeries, pool, summarize, verdict };

// ---------- one complete study: the grid under the main rules, at double cost, under the optimistic bar order (and one bar late), with verdicts
function study(MK, sig, entry, opt = {}) { const { list, base } = forEntry(entry), mc = opt.mcount || mcount(MK), o = { costMult: 1, mcount: mc, cash: opt.cash }, sopt = { periods: opt.periods };
  const one = extra => { const R = runGrid(MK, sig, list, { ...o, ...extra }); return { n: R.n, S: summarize(R, list, base, entry, sopt) }; };
  const main = one({}), cost2 = one({ costMult: 2 }), optim = one({ optimistic: true }), late = opt.late ? one({ late: 1 }) : null;
  const verdicts = main.S.map((s, i) => verdict(s, cost2.S[i], optim.S[i], main.S[base]));
  return { entry, base: list[base].id, trades: main.n, main: main.S, cost2: cost2.S, optim: optim.S, late: late && late.S, verdicts }; }
const count = (v, w) => v.filter(x => x === w).length;
// the three entry signal sets on a panel. Random = ten seeds pooled into one account.
const SEEDS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
function signalsFor(entry, MK, o = {}) { if (entry === 'random') { const per = (o.seeds || SEEDS).map(s => sigRandom(MK, s)); return MK.map((_, i) => per.flatMap(p => p[i]).sort((a, b) => a - b)); }
  if (entry === 'dip') return sigDip(MK, o.days || washoutDays(MK[0].T, o.sectors)); return sigTrend(MK); }
Object.assign(module.exports, { study, count, SEEDS, signalsFor });
