// node extra_checks.js : checks of the engine and of the data (PLAN.md, note of 2027-01-01). Not trading ideas.
'use strict';
const fs = require('fs'), path = require('path'), X = require('./lib.js'), E = require('./engine.js');
const OUT = process.env.ICT_OUT || path.join(__dirname, 'results'), out = {};
const bp = x => (x * 1e4).toFixed(1);
// 1. the known washout result, measured with this engine
{
  const cnt = new Map(), low = new Map();
  for (const s of 'XLF XLK XLE XLV XLI XLP XLY XLU XLB'.split(' ')) { const D = X.daily(s); for (let i = 0; i < D.n; i++) { const rg = D.h[i] - D.l[i]; if (!(rg > 0)) continue; const d = D.d[i]; cnt.set(d, (cnt.get(d) || 0) + 1); if ((D.c[i] - D.l[i]) / rg < 0.2) low.set(d, (low.get(d) || 0) + 1); } }
  const W = new Set(); for (const [d, c] of cnt) if (c === 9 && (low.get(d) || 0) >= 7) W.add(d);
  const Pn = E.build('eqETF', 'D', X.DEF, { syms: ['SPY'], from: 19990101, to: 20161231, split: null });
  const R = E.rows(Pn, m => { const r = new Uint8Array(m.B.n); for (let i = 0; i < r.length; i++) r[i] = W.has(m.B.d[i]) ? 1 : 0; return r; }, { e1: false }).out;
  out.washout = R.map(r => ({ k: r.k, bpDay: +bp(r.A.m), t: +r.A.t.toFixed(2), days: r.A.n, trades: r.ent[0], perTradePct: +(r.A.m * r.pd[0] / r.ent[0] * 100).toFixed(2) }));
  console.log(`washout days 1999-2016: ${[...W].filter(d => d >= 19990101).length}`);
  for (const r of out.washout) console.log(`  SPY after a washout day, hold ${r.k}: excess ${r.bpDay} bp/day, t ${r.t}, ${r.days} days in position, ${r.trades} trades, about ${r.perTradePct}% per trade above normal`);
}
// 2. does the next bar's open-to-close return depend on where this bar closed inside its range?
{
  out.closePos = [];
  console.log('\nnext bar open-to-close excess after a close in the bottom fifth / top fifth of the bar (bp, t), then the same one bar later');
  for (const panel of Object.keys(X.PANELS)) {
    const Pn = E.build(panel, 'D');
    const mk = (lo, late) => E.rows(Pn, m => { const B = m.B, r = new Uint8Array(B.n); for (let i = 0; i < B.n; i++) { const rg = B.h[i] - B.l[i]; if (rg > 0) { const ib = (B.c[i] - B.l[i]) / rg; r[i] = (lo ? ib < 0.2 : ib > 0.8) ? 1 : 0; } } return r; }, { e1: false, late }).out[0];
    const f = r => ({ A: { bp: +bp(r.A.m), t: +r.A.t.toFixed(1) }, B: { bp: +bp(r.B.m), t: +r.B.t.toFixed(1) } });
    const row = { panel, split: Pn.split, bottom: f(mk(true, 0)), top: f(mk(false, 0)), bottomLate: f(mk(true, 1)), topLate: f(mk(false, 1)) }; out.closePos.push(row);
    const s = q => `A ${q.A.bp} (${q.A.t}) B ${q.B.bp} (${q.B.t})`;
    console.log(`  ${panel.padEnd(8)} bottom fifth: ${s(row.bottom)} | top fifth: ${s(row.top)} || one bar later, bottom: ${s(row.bottomLate)} | top: ${s(row.topLate)}`);
  }
  // how often is the open exactly the previous close, and how often is the close outside the NEXT bar's high-low range
  console.log('\nshare of bars whose open equals the previous close exactly, and whose close lies outside the next bar\'s range');
  out.bars = [];
  for (const panel of Object.keys(X.PANELS)) for (const [nm, a, b] of [['A', X.START, E.splitFor(panel) - 1], ['B', E.splitFor(panel), 20161231]]) {
    let n = 0, same = 0, outside = 0; for (const s of X.PANELS[panel]) { const D = X.daily(s); if (!D) continue; for (let i = 1; i < D.n; i++) if (D.d[i] >= a && D.d[i] <= b) { n++; if (D.o[i] === D.c[i - 1]) same++; if (D.c[i - 1] > D.h[i] || D.c[i - 1] < D.l[i]) outside++; } }
    const row = { panel, period: nm, bars: n, openEqualsPrevClose: +(100 * same / n).toFixed(1), prevCloseOutsideNextRange: +(100 * outside / n).toFixed(1) }; out.bars.push(row);
    console.log(`  ${panel.padEnd(8)} ${nm}: bars ${n}, open = previous close ${row.openEqualsPrevClose}%, previous close outside next bar's range ${row.prevCloseOutsideNextRange}%`);
  }
}
// 3. softer descriptive count (not a pass mark)
{
  const J = f => JSON.parse(fs.readFileSync(path.join(OUT, f))), grid = J('grid.json'), luck = J('luck.json'), SH = { D: [311, 733, 1217, 1999, 2741], W: [61, 147, 243, 400, 548] };
  const hint = (a, b) => Math.abs(a) >= 2 && Math.abs(b) >= 2 && Math.sign(a) === Math.sign(b);
  const TR = ['stock', 'eqETF', 'otherETF'];
  out.hint = {};
  for (const [nm, f] of [['all panels', () => true], ['tradable panels', r => TR.includes(r.panel)]]) {
    const real = grid.filter(r => f(r) && r.A.n >= 100 && r.B.n >= 60 && hint(r.A.t, r.B.t)), slid = [0, 1, 2, 3, 4].map(i => luck.filter(r => f(r) && (r.tf === 'D' ? r.SH === SH.D[i] : r.SH === SH.W[i]) && hint(r.tA, r.tB)).length);
    out.hint[nm] = { real: real.length, realBuyPositive: real.filter(r => r.sig.endsWith('.L') && r.A.t > 0).length, slid, cells: real.map(r => `${r.tf} ${r.panel} ${r.sig} k${r.k} (${r.A.t}, ${r.B.t})`) };
    console.log(`\n|t| >= 2 in both periods, same sign, ${nm}: real ${real.length}, slid ${slid.join(', ')}`); for (const c of out.hint[nm].cells) console.log('   ' + c);
  }
}
// 4. what the t-values of the whole grid look like (a grid with nothing in it gives mean 0 and spread 1), and how many numbers were computed
{
  const J = f => JSON.parse(fs.readFileSync(path.join(OUT, f))), grid = J('grid.json'), tw = J('twins.json'), wash = J('wash.json');
  const d = a => { const m = a.reduce((x, y) => x + y, 0) / a.length, sd = Math.sqrt(a.reduce((x, y) => x + y * y, 0) / a.length - m * m); return { cells: a.length, mean: +m.toFixed(2), spread: +sd.toFixed(2), largest: +Math.max(...a.map(Math.abs)).toFixed(2) }; };
  const ok = grid.filter(r => r.A.n >= 100 && r.B.n >= 60); out.tDist = { all: { A: d(ok.map(r => r.A.t)), B: d(ok.map(r => r.B.t)) } };
  console.log(`\nt-values of the grid (cells with at least 100 days in A and 60 in B): A mean ${out.tDist.all.A.mean} spread ${out.tDist.all.A.spread} largest ${out.tDist.all.A.largest}; B mean ${out.tDist.all.B.mean} spread ${out.tDist.all.B.spread} largest ${out.tDist.all.B.largest}; cells ${ok.length}`);
  for (const tf of ['D', 'W']) for (const p of Object.keys(X.PANELS)) { const q = ok.filter(r => r.tf === tf && r.panel === p); if (!q.length) continue; const a = d(q.map(r => r.A.t)), b = d(q.map(r => r.B.t)); out.tDist[tf + ' ' + p] = { A: a, B: b }; console.log(`  ${tf} ${p.padEnd(8)} cells ${String(q.length).padStart(3)}  A: mean ${a.mean} spread ${a.spread} largest ${a.largest}   B: mean ${b.mean} spread ${b.spread} largest ${b.largest}`); }
  const top = ok.slice().sort((x, y) => Math.abs(y.A.t) - Math.abs(x.A.t)).slice(0, 5); out.top = top.map(r => `${r.tf} ${r.panel} ${r.sig} hold ${r.k}: A t ${r.A.t}, B t ${r.B.t}`); console.log('five largest |t| in A:'); for (const x of out.top) console.log('   ' + x);
  out.counts = { grid: grid.length, twinComparisons: tw.length, washoutRows: wash.length, neighbourRows: fs.existsSync(path.join(OUT, 'neigh.json')) ? J('neigh.json').length : 0 };
  console.log(`numbers computed: grid ${out.counts.grid}, twin comparisons ${out.counts.twinComparisons}, washout rows ${out.counts.washoutRows}, neighbour rows ${out.counts.neighbourRows}`);
}
fs.writeFileSync(path.join(OUT, 'extra.json'), JSON.stringify(out));
