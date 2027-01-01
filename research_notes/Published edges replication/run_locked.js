// node run_locked.js <from yyyymmdd> <to yyyymmdd>
// Runs exactly the frozen rule(s) of RESULTS.md on the given date range and prints one table. No settings, no edits.
// For the locked years the coordinator fetches full data and sets YQ_SET=lock, e.g.
//   YQ_SET=lock YQ_DATA=/path/to/full/data node run_locked.js 20170101 20261231
// Without YQ_SET=lock the shared loader hides every bar after 2016-12-31, so this script cannot open the locked years by accident.
const L = require('./lib.js'), FR = require('./frozen.js');
const from = +process.argv[2], to = +process.argv[3];
if (!(from > 19000000) || !(to >= from)) { console.error('usage: node run_locked.js <from yyyymmdd> <to yyyymmdd>'); process.exit(1); }
const C = L.cal(), f2 = v => (v >= 0 ? '+' : '') + v.toFixed(2), n1 = v => v.toFixed(1), n2 = v => v.toFixed(2);
console.log(`mode ${L.Q.SET}; data ends ${C[C.length - 1]}; asked for ${from} to ${to}`);
if (to > C[C.length - 1]) console.log(`NOTE: the data on disk ends ${C[C.length - 1]}; the window is cut there.`);
console.log('\n| Rule | Window | Net edge over the list average, % a year (t) | Gross | At double cost | One bar late (t) | Alpha (t), beta | Rule: return, vol, Sharpe, worst drop | List average: return, vol, Sharpe, worst drop | Stocks in list |\n|---|---|---|---|---|---|---|---|---|---|');
for (const r of FR.rules) {
  const b = r.build(), n = L.evaluate(b, from, to, { cm: 1 }); if (!n) { console.log(`| ${r.key} | no data in this window | | | | | | | | |`); continue; }
  const g = L.evaluate(b, from, to, { cm: 0 }), x2 = L.evaluate(b, from, to, { cm: 2 }), lt = L.evaluate(b, from, to, { cm: 1, late: 1 }), st = q => `${n1(q.cagr)}%, ${n1(q.vol)}, ${n2(q.sharpe)}, ${n1(q.maxdd)}%`;
  let live = 0; for (const s in b.B) if (b.B[s][n.i1 - 2] > 0) live++;
  console.log(`| ${r.key} | ${n.from}-${n.to} | ${f2(n.edge)} (${n1(n.t)}) | ${f2(g.edge)} | ${f2(x2.edge)} | ${f2(lt.edge)} (${n1(lt.t)}) | ${f2(n.al.alphaYr)} (${n1(n.al.t)}), ${n2(n.al.beta)} | ${st(n.s)} | ${st(n.b)} | ${live} |`);
}
console.log('\nR1 = bottom fifth of the universe.js stock list by 5-day return at the last session of each week, bought at the close of the next session, held one week, against the equal-weighted list. R1-pine = the same on the 40 names in frozen.js.');
console.log('Pass mark written in RESULTS.md before the locked years were opened: net edge > 0 with t >= 2 for R1, and net edge > 0 for R1-pine.');
