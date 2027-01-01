// node run_locked.js <from yyyymmdd> <to yyyymmdd> [rules, e.g. 1 or 23; default all]
// Runs exactly the three frozen rules of RESULTS.md on the given dates, with no settings to edit. Bars before <from> are warm-up only.
// (The shared loader hides bars after 2016-12-31 unless the coordinator sets YQ_SET=lock.)
const L = require('./lib.js');
const from = +process.argv[2], to = +process.argv[3], ONLY = process.argv[4] || '123';   // optional third argument: which rules to print, e.g. 1 or 23 if (!(from > 19000000) || !(to >= from)) { console.error('usage: node run_locked.js <from yyyymmdd> <to yyyymmdd>'); process.exit(1); }
const C = L.Q.cal(), MK = L.panel(), T = MK[0].T, mc = L.mcount(MK), cs = L.Q.cash(), a = L.idx(from), b = Math.min(T, L.idx(to + 1));
const f = (x, d = 2) => x === x && x != null && isFinite(x) ? x.toFixed(d) : 'n/a', sg = (x, d = 2) => x === x && isFinite(x) ? (x > 0 ? '+' : '') + x.toFixed(d) : 'n/a';
const row = r => console.log('| ' + r.join(' | ') + ' |'), head = h => { row(h); console.log('|' + h.map(() => '---').join('|') + '|'); };
// ---- the frozen designs (identical to the study's)
const D = {
  T5: { id: 'T5', words: 'sell at the open 5 days after entry, no stop, no target', cap: 5 },
  T5_a2: { id: 'S_a2_T5', words: 'same, plus a 2-ATR stop resting in the market', cap: 5, stop: { t: 'a', v: 2 } },
  T5_p5: { id: 'S_p5_T5', words: 'same, plus a 5% stop resting in the market', cap: 5, stop: { t: 'p', v: 5 } },
  T20: { id: 'T20', words: 'sell after 20 days, no stop', cap: 20 }, T60: { id: 'T60', words: 'sell after 60 days, no stop', cap: 60 },
  DEF: { id: 'DEF_c10_G3R', words: '10% stop checked at the close (sold next open), limit target +30%, no trailing stop, no time exit', cap: 250, stop: { t: 'p', v: 10, close: true }, tgt: 3 },
  TEXT: { id: 'S_a2_G2R_T250', words: 'textbook bracket: 2-ATR stop resting in the market, target at 2R', cap: 250, stop: { t: 'a', v: 2 }, tgt: 2 },
  CHAND: { id: 'TR_c3_T250', words: 'chandelier trailing stop, 3 x ATR(22) under the highest high', cap: 250, trail: { t: 'c', v: 3 } },
};
const SIG = { dip: L.signalsFor('dip', MK), trend: L.signalsFor('trend', MK), random: L.signalsFor('random', MK) }, MCR = mc.map(x => x * L.SEEDS.length);
// ---- paired comparison on identical entries (the study's method): t of the equal-risk daily difference inside the window
function paired(entry, list, cm = 1) { const R = L.runGrid(MK, SIG[entry], list, { mcount: entry === 'random' ? MCR : mc, costMult: cm }), ks = []; for (let k = 0; k < R.n; k++) if (R.te[k] >= a && R.te[k] < b) ks.push(k);
  return list.map((d, i) => { const all = L.sumSeries(R.pE[i], R.pS[i]), all0 = L.sumSeries(R.pE[0], R.pS[0]); return { d, ...L.tradeStats(R, null, ks)(R.ret[i], R.days[i]), ...L.acct(all, a, b), t: i ? L.tEq(all, all0, a, b) : NaN, tE: i ? L.tEq(R.pE[i], R.pE[0], a, b) : NaN, tS: i ? L.tEq(R.pS[i], R.pS[0], a, b) : NaN }; }); }
function showPaired(title, entry, list) { const m = paired(entry, list), c2 = paired(entry, list, 2); console.log(`\n**${title}** (${entry} entries, identical trades for every row; t = equal-risk difference from the first row, one number per day)\n`);
  head(['Exit', 'Trades', 'Average trade', 'Win rate', 'Won per $1 lost', 'Worst trade', 'Days held', 'Sharpe', 'Worst drop at equal risk', 't vs first row', 'ETF only', 'Stocks only', 'At double cost']);
  m.forEach((r, i) => row([`${r.d.id}: ${r.d.words}`, r.n, f(r.avg) + '%', f(r.win, 1) + '%', f(r.pf), f(r.worst, 0) + '%', f(r.days, 1), f(r.sharpe), f(r.dd10, 1) + '%', i ? sg(r.t, 2) : '(first row)', i ? sg(r.tE, 2) : '', i ? sg(r.tS, 2) : '', i ? sg(c2[i].t, 2) : ''])); }
// ---- the tradable account: one position per market at a time (a new signal is ignored while that market is held), against holding
function tradable(entry, d) { const dc = L.compile(d), p = new Float64Array(T), ex = new Float64Array(T); let n = 0;
  MK.forEach((M, i) => { let free = 0; for (const ts of SIG[entry][i]) { const e = ts + 1; if (e < free || !L.validEntry(M, e) || !(mc[e] > 0)) continue; const st = 1 / mc[e], r = L.simulate(M, e, dc, 1, false, st, p, cs), days = r[1]; free = e + days; for (let t = e; t < e + Math.max(1, days) && t < T; t++) ex[t] += st; if (e >= a && e < b) n++; } });
  return { p, ex, n }; }
const bench = (() => { const ew = new Float64Array(T), spy = new Float64Array(T), S = MK.find(M => M.sym === 'SPY'); for (let t = 1; t < T; t++) { let s = 0, k = 0; for (const M of MK) if (M.ok[t] && M.ok[t - 1] && M.hist[t - 1] >= L.MIN_HIST) { s += M.c[t] / M.c[t - 1] - 1; k++; } ew[t] = k ? s / k - cs[t] : 0; spy[t] = S.ok[t] && S.ok[t - 1] ? S.c[t] / S.c[t - 1] - 1 - cs[t] : 0; } return { ew, spy }; })();
function ols(y, x) { const n = b - a; let mx = 0, my = 0; for (let t = a; t < b; t++) { mx += x[t]; my += y[t]; } mx /= n; my /= n; let sxx = 0, sxy = 0; for (let t = a; t < b; t++) { sxx += (x[t] - mx) ** 2; sxy += (x[t] - mx) * (y[t] - my); }
  const be = sxy / sxx, al = my - be * mx; let se = 0; for (let t = a; t < b; t++) se += (y[t] - al - be * x[t]) ** 2; return { beta: be, alphaYr: al * 252 * 100, t: al / Math.sqrt(se / (n - 2) * (1 / n + mx * mx / sxx)) }; }
// worst drop of a compounded account (what a chart of the account would show)
const ddc = p => { let eq = 1, pk = 1, dd = 0; for (let t = a; t < b; t++) { eq *= 1 + p[t]; if (eq > pk) pk = eq; if (eq / pk - 1 < dd) dd = eq / pk - 1; } return dd * 100; };
function showTradable(title, entry, d) { const A = tradable(entry, d), s = L.acct(A.p, a, b), E = L.acct(bench.ew, a, b), S = L.acct(bench.spy, a, b), ae = ols(A.p, bench.ew), as = ols(A.p, bench.spy); let inv = 0, exs = 0; for (let t = a; t < b; t++) { if (A.ex[t] > 0) inv++; exs += A.ex[t]; }
  console.log(`\n**${title}** as one account (${entry} entries, ${d.id}; one position per market, stake = account / number of markets; all figures over T-bills, after costs)\n`);
  head(['', 'Return per year', 'Volatility', 'Sharpe', 'Worst drop (compounded)', 'Days with a position', 'Average share invested', 'Return at the volatility of holding the panel', 'Alpha vs holding the panel (t)', 'Alpha vs holding SPY (t)']);
  row([`the rule (${A.n} trades)`, f(s.ret) + '%', f(s.vol) + '%', f(s.sharpe), f(ddc(A.p), 1) + '%', f(100 * inv / (b - a), 0) + '%', f(100 * exs / (b - a), 0) + '%', f(s.sharpe * E.vol) + '%', `${sg(ae.alphaYr)}% (${f(ae.t)}), beta ${f(ae.beta)}`, `${sg(as.alphaYr)}% (${f(as.t)}), beta ${f(as.beta)}`]);
  row(['holding every market in the panel equally', f(E.ret) + '%', f(E.vol) + '%', f(E.sharpe), f(ddc(bench.ew), 1) + '%', '100%', '100%', f(E.ret) + '%', '', '']); row(['holding SPY', f(S.ret) + '%', f(S.vol) + '%', f(S.sharpe), f(ddc(bench.spy), 1) + '%', '100%', '100%', '', '', '']); }

console.log(`## Frozen rules on ${from} to ${to}\n\nData mode: ${L.Q.SET}. Calendar ends ${C[T - 1]}. Days scored: ${b - a}. Markets: ${MK.length}.`);
if (ONLY.includes('1')) {
console.log('\n### Rule 1 (BUY): washout dip, sell after 5 days, no stop');
showPaired('Rule 1 and what a stop does to it', 'dip', [D.T5, D.T5_a2, D.T5_p5]);
showTradable('Rule 1', 'dip', D.T5);
}
if (ONLY.includes('2')) {
console.log('\n### Rule 2 (SELL): the default bracket for a long swing trade');
showPaired('Rule 2 on trend entries', 'trend', [D.T60, D.DEF, D.TEXT]);
showPaired('Rule 2 on random entries (placebo)', 'random', [D.T20, D.DEF, D.TEXT]);
{ const m = paired('trend', [D.TEXT, D.DEF]), r = paired('random', [D.TEXT, D.DEF]); console.log(`\nDefault bracket against the textbook bracket directly, equal-risk t: trend entries ${sg(m[1].t)}, random entries ${sg(r[1].t)} (positive = the default is better).`); }
showTradable('Rule 2', 'trend', D.DEF);
}
if (ONLY.includes('3')) {
console.log('\n### Rule 3 (STAY OUT of this exit): the 3-ATR chandelier trailing stop');
showPaired('Rule 3 on trend entries', 'trend', [D.T60, D.CHAND]);
showPaired('Rule 3 on random entries (placebo)', 'random', [D.T20, D.CHAND]);
}
console.log('\nPredictions written before the locked years were opened: Rule 1 row 1 keeps a positive alpha against holding the panel, and rows 2 and 3 (the stops) have t at or below zero. Rule 2: the default has t near zero against the time exit and above zero against the textbook bracket. Rule 3: t below zero on both entries.');
