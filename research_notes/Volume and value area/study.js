'use strict';
// node study.js <mode> [number] [from to]
//   base          the 540 planned tests                      -> results/base.json
//   ex3f          third Fridays removed                      -> results/ex3f.json
//   late          enter one bar later                        -> results/late.json
//   guard         no entry for 250 bars after a split        -> results/guard.json
//   sig <bars>    luck check: signals slid in time           -> results/luck_sig_<bars>.json
//   vol <bars>    luck check: volume slid against price      -> results/luck_vol_<bars>.json
//   range <from> <to>  one period only (used by run_locked)  -> results/range_<from>_<to>.json
const fs = require('fs'), path = require('path'), L = require('./lib.js');
const mode = process.argv[2] || 'base', arg = +process.argv[3] || 0;
const o = {}; let name = mode;
if (mode === 'ex3f') o.ex3F = true; else if (mode === 'late') o.delay = 1; else if (mode === 'guard') o.guard = true;
else if (mode === 'sig') { o.sigShift = arg; name = `luck_sig_${arg}`; } else if (mode === 'vol') { o.volShift = arg; name = `luck_vol_${arg}`; }
else if (mode === 'range') { o.periods = [[+process.argv[3], +process.argv[4]]]; name = `range_${process.argv[3]}_${process.argv[4]}`; }
else if (mode !== 'base') throw new Error('unknown mode ' + mode);
if (mode === 'guard' && !L.splits()) throw new Error('splits_to_2016.json missing: run fetch_splits.js first');
const out = { mode: name, set: L.Q.SET, lastBar: L.Q.cal()[L.Q.cal().length - 1], panels: {} }; let rows = [];
for (const panel of ['etf', 'stock']) { const r = L.study({ panel, ...o }); out.panels[panel] = r.markets; out.periods = r.periods; rows = rows.concat(r.rows); }
for (const r of rows) { r.grade = L.grade(r); r.gradeOwn = L.gradeOwn(r); }
const cnt = g => rows.filter(r => r.grade === g).length, cntO = g => rows.filter(r => r.gradeOwn === g).length;
out.counts = { tests: rows.length, addsPass: cnt('PASS12'), addsSoft: cnt('SOFT') + cnt('PASS12'), ownPass: cntO('PASS12'), ownSoft: cntO('SOFT') + cntO('PASS12'), few: cnt('FEW') };
out.rows = (mode === 'sig' || mode === 'vol') ? rows.map(r => ({ id: r.id, fam: r.fam, dir: r.dir, panel: r.panel, H: r.H, own: r.own, adds: r.adds, grade: r.grade, gradeOwn: r.gradeOwn })) : rows;   // luck runs: keep only what report.js reads
fs.writeFileSync(path.join(L.OUT, name + '.json'), JSON.stringify(out));
console.log(`${name}: markets etf ${out.panels.etf} stock ${out.panels.stock}, last bar ${out.lastBar}, tests ${rows.length} | ADDS pass ${out.counts.addsPass} soft-or-better ${out.counts.addsSoft} | OWN pass ${out.counts.ownPass} soft-or-better ${out.counts.ownSoft} | too few events ${out.counts.few}`);
if (out.periods.length === 2) for (const r of rows.filter(r => r.grade === 'PASS12' || r.grade === 'SOFT').sort((a, b) => Math.abs(b.adds[0].t) - Math.abs(a.adds[0].t)).slice(0, 30))
  console.log(`  ${r.grade.padEnd(6)} ${r.id.padEnd(22)} ${r.panel.padEnd(5)} H${String(r.H).padEnd(2)} adds t ${r.adds[0].t} / ${r.adds[1].t} (${r.adds[0].bp} / ${r.adds[1].bp} bp/day) own t ${r.own[0].t} / ${r.own[1].t} twin t ${r.twin[0].t} / ${r.twin[1].t}`);
