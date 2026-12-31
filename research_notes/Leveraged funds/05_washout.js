// 05_washout.js: "add leverage for 3 days after a washout day" (PLAN section 5 and addendum 2b)
// Washout day, exactly as in "Quant ideas backtest/fam/mine.js": at least 7 of the 9 sector SPDRs close in the bottom 20% of their day's range.
// Funds are built from the ETFs' own open and close, so the rule can be traded at the open.
const L = require('./lf.js'), { Q, pct, num, ymd, table } = L, { C, T, ETFS, START, washout, want, etf, run } = require('./wash.js');
const SER = {}; for (const s of ETFS) SER[s] = etf(s);
const PER = {}; for (const s of ETFS) PER[s] = { D: L.idx(SER[s], 0, L.SPLIT, [], 3), F: L.idx(SER[s], L.SPLIT + 1, 99999999, [], 3), Dx: L.idx(SER[s], 0, L.SPLIT, [L.HOLE00], 3), Fx: L.idx(SER[s], L.SPLIT + 1, 99999999, [L.HOLE08], 3) };
let VARIANTS = 0;
function evaluate(lev, o = {}) {
  VARIANTS++; let w = o.w || washout(o.m ?? 7); if (o.slide) { const a = SER.SPY.t0, m = T - a, k = o.slide, s = new Uint8Array(T); for (let t = a; t < T; t++) s[t] = w[a + ((((t - a - k) % m) + m) % m)]; w = s; }
  const p = want(w, lev, o.hold ?? 3), out = {};
  for (const s of ETFS) { const rn = run(SER[s], p, o.mode || 'open', o.costMult ?? 1); out[s] = { run: rn }; for (const pn in PER[s]) out[s][pn] = L.judge(SER[s], rn, PER[s][pn]); }
  for (const pn of ['D', 'F', 'Dx', 'Fx']) { out['POOL_' + pn] = L.pool(ETFS.map(s => ({ dates: PER[s][pn].map(t => SER[s].d[t]), d: out[s][pn].d })));
    out['P1_' + pn] = L.pool(ETFS.map(s => ({ dates: PER[s][pn].map(t => SER[s].d[t]), d: PER[s][pn].map(t => out[s].run.r[t] - SER[s].r[t]) }))); }
  return out;
}
console.log('# 05 Washout add-on: hold the 1x fund, switch to the 2x or 3x fund for 3 days after a washout day\n');
const W7 = washout(7); let nW = 0, nD = 0, nF = 0; for (let t = SER.SPY.t0; t < T; t++) if (W7[t]) { nW++; if (C[t] <= L.SPLIT) nD++; else nF++; }
console.log(`Washout days ${ymd(C[SER.SPY.t0])} to ${ymd(C[T - 1])}: ${nW} (${nD} in 1999-2006, ${nF} in 2007-2016). Funds built from: ${ETFS.map(s => `${s} from ${ymd(SER[s].d[0])}`).join(', ')}.`);
console.log('PRIMARY timing: decided at the close of the washout day, switched at the next open, back to 1x at the open 3 days later. Switching costs 2 sides of 0.03%.\n');

// like-with-like event check on the 1x ETFs (the earlier study's definition: open after the signal to the close 3 days later)
console.log('## A. Like with like: 1x ETF return from the open after a washout day to the close 3 days later, against the same window on every day\n');
{
  const rows = [];
  for (const s of ETFS) { const a = Q.aligned(s); for (const [nm, lo, hi] of [['1999-2006', START, L.SPLIT], ['2007-2016', L.SPLIT + 1, 99999999]]) {
    const ev = [], all = []; let last = -9; for (let t = SER[s].t0; t + 3 < T; t++) { if (C[t] < lo || C[t] > hi || !(a.o[t + 1] > 0)) continue; const f = a.x[t + 3] / a.o[t + 1] - 1; all.push(f); if (W7[t] && t - last >= 3) { ev.push(f); last = t; } }
    const base = all.reduce((x, y) => x + y, 0) / all.length, r = L.tOf(ev.map(x => x - base));
    rows.push([s, nm, ev.length, pct(r.mean + base, 2), pct(base, 2), pct(r.mean, 2), num(r.t, 1)]); } }
  console.log(table(['ETF', 'Period', 'Events', 'After washout', 'Normal 3 days', 'Difference', 't'], rows));
}
// scoreboard
const BASE = { W2: evaluate(2), W3: evaluate(3) }, VAR = {};
console.log('\n## B. Headline: POOL over the four ETF-built fund families (one number per day)\n');
console.log(table(['Rule', 'Against', 'DISC diff/yr', 'DISC t', 'CONF diff/yr', 'CONF t', 'DISC t without 2000-02', 'CONF t without 2008'],
  ['W2', 'W3'].flatMap(r => [[r, 'same-risk 1x', pct(BASE[r].POOL_D.perYear), num(BASE[r].POOL_D.t), pct(BASE[r].POOL_F.perYear), num(BASE[r].POOL_F.t), num(BASE[r].POOL_Dx.t), num(BASE[r].POOL_Fx.t)],
    [r, 'plain 1x', pct(BASE[r].P1_D.perYear), num(BASE[r].P1_D.t), pct(BASE[r].P1_F.perYear), num(BASE[r].P1_F.t), num(BASE[r].P1_Dx.t), num(BASE[r].P1_Fx.t)]])));
console.log('\n## C. Per ETF and period\n');
for (const s of ETFS) for (const pn of ['D', 'F']) { const I = PER[s][pn], one = BASE.W3[s][pn].one;
  console.log(`### ${s} ${pn === 'D' ? 'DISCOVERY' : 'CONFIRMATION'}: ${ymd(SER[s].d[I[0]])} to ${ymd(SER[s].d[I[I.length - 1]])}. Holding 1x: ${pct(one.cagr)} a year, volatility ${pct(one.vol)}, Sharpe ${num(one.sharpe)}, worst drop ${pct(one.maxdd)}\n`);
  console.log(table(['Rule', 'Return/yr', 'Vol', 'Sharpe', 'Worst drop', 'Days leveraged', 'Minus 1x /yr', 'Alpha/yr (t)', 'Same-risk k', 'Same-risk return/yr', 'Minus same-risk /yr', 't_eq'],
    ['W2', 'W3'].map(r => { const j = BASE[r][s][pn]; return [r, pct(j.st.cagr), pct(j.st.vol), num(j.st.sharpe), pct(j.st.maxdd), pct(j.share[2] + j.share[3], 0), pct(j.st.cagr - j.one.cagr), `${pct(j.alpha.perYear)} (${num(j.alpha.t, 1)})`, num(j.k), pct(j.bs.cagr), pct(j.eqPerYear), num(j.tEq)]; })) + '\n'); }
// timing, cost, neighbours
console.log('## D. Timing, cost and neighbours: POOL t against same-risk 1x (DISC / CONF), then alpha t against plain 1x per ETF is in C\n');
{
  const V = [['PRIMARY: next open, 7 sectors, 3 days', {}], ['same close (as the event was first measured)', { mode: 'close0' }], ['one bar late: open of t+2', { mode: 'open2' }], ['next close', { mode: 'close1' }], ['cost x2', { costMult: 2 }], ['cost x5', { costMult: 5 }],
    ['hold 2 days', { hold: 2 }], ['hold 4 days', { hold: 4 }], ['hold 5 days', { hold: 5 }], ['6 sectors', { m: 6 }], ['8 sectors', { m: 8 }]];
  console.log(table(['Variant', 'W2 vs same-risk', 'W3 vs same-risk', 'W2 vs plain 1x', 'W3 vs plain 1x', 'Washout days'], V.map(([nm, o]) => { const a = Object.keys(o).length ? evaluate(2, o) : BASE.W2, b = Object.keys(o).length ? evaluate(3, o) : BASE.W3; const w = washout(o.m ?? 7); let k = 0; for (let t = SER.SPY.t0; t < T; t++) k += w[t];
    VAR[nm] = { W2: a, W3: b }; return [nm, `${num(a.POOL_D.t, 1)} / ${num(a.POOL_F.t, 1)}`, `${num(b.POOL_D.t, 1)} / ${num(b.POOL_F.t, 1)}`, `${num(a.P1_D.t, 1)} / ${num(a.P1_F.t, 1)}`, `${num(b.P1_D.t, 1)} / ${num(b.P1_F.t, 1)}`, k]; })));
}
// luck
console.log('\n## E. Luck check: the washout-day series slid in time, 20 runs (primary timing)\n');
const LUCK = {};
{
  const SH = [250, 500, 750, 1000, 1250, 1500, 1750, 2000, 2500, 3000].flatMap(k => [k, -k]), ge = (a, v) => a.filter(x => x >= v).length;
  for (const [r, lev] of [['W2', 2], ['W3', 3]]) { const rows = [], d = [], f = [], d1 = [], f1 = [];
    for (const sh of SH) { const e = evaluate(lev, { slide: sh }); VARIANTS--; d.push(e.POOL_D.t); f.push(e.POOL_F.t); d1.push(e.P1_D.t); f1.push(e.P1_F.t); rows.push([`slid ${sh > 0 ? '+' : ''}${sh}`, num(e.POOL_D.t), num(e.POOL_F.t), num(e.P1_D.t), num(e.P1_F.t)]); }
    console.log(`### ${r}\n`);
    console.log(table(['Run', 'DISC t vs same-risk', 'CONF t vs same-risk', 'DISC t vs plain 1x', 'CONF t vs plain 1x'], [['REAL', num(BASE[r].POOL_D.t), num(BASE[r].POOL_F.t), num(BASE[r].P1_D.t), num(BASE[r].P1_F.t)], ...rows]));
    LUCK[r] = [ge(d, BASE[r].POOL_D.t), ge(f, BASE[r].POOL_F.t)];
    console.log(`\nSlid runs at or above the real value: DISC vs same-risk ${LUCK[r][0]} of 20, CONF vs same-risk ${LUCK[r][1]} of 20, DISC vs 1x ${ge(d1, BASE[r].P1_D.t)} of 20, CONF vs 1x ${ge(f1, BASE[r].P1_F.t)} of 20.`);
    console.log(`Slid runs passing the soft mark (2.0 and 1.0) against same-risk: ${SH.filter((_, i) => d[i] >= 2 && f[i] >= 1).length} of 20.\n`); }
}
// peek
console.log('\n## F. Peek test (yq.leak on the wanted-position series)\n');
{ const lk = Q.leak(() => ({ W3: want(washout(7), 3), W2: want(washout(7), 2) })); console.log(`Checked ${lk.checked} values, mismatches ${lk.mismatches}.`); }
console.log('\n## G. Scoreboard (POOL against the same-risk benchmark; same pass mark as file 04)\n');
console.log(table(['Rule', 'What', 'Discovery t', 'Confirmation t', 'Confirmation t without 2008', 'Luck: slid runs at or above real, of 20 (disc / conf)', 'After costs, minus same-risk per year (disc / conf)', 'Double cost t (disc / conf)', 'One bar late t (disc / conf)', 'Against plain 1x t (disc / conf)', 'Result'],
  ['W2', 'W3'].map(r => { const b = BASE[r], c2 = VAR['cost x2'][r], lt = VAR['one bar late: open of t+2'][r], strict = b.POOL_D.t >= 3.5 && b.POOL_F.t >= 2, soft = b.POOL_D.t >= 2 && b.POOL_F.t >= 1;
    return [r, `1x, but ${r[1]}x for 3 days after a washout day`, num(b.POOL_D.t), num(b.POOL_F.t), num(b.POOL_Fx.t), `${LUCK[r][0]} / ${LUCK[r][1]}`, `${pct(b.POOL_D.perYear)} / ${pct(b.POOL_F.perYear)}`, `${num(c2.POOL_D.t, 1)} / ${num(c2.POOL_F.t, 1)}`, `${num(lt.POOL_D.t, 1)} / ${num(lt.POOL_F.t, 1)}`, `${num(b.P1_D.t, 1)} / ${num(b.P1_F.t, 1)}`, strict ? 'meets mark 1' : soft ? 'suggestive' : 'FAIL']; })));
console.log(`\nRule variants evaluated in this file: ${VARIANTS}. t-values computed, luck runs included: ${L.tests()}.`);
