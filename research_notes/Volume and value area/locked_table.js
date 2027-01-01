'use strict';
// node locked_table.js FROM TO : prints the rules of frozen.txt from results/range_FROM_TO.json next to their 1994-2016 figures
const fs = require('fs'), path = require('path'), L = require('./lib.js'); const [a, b] = process.argv.slice(2);
const rng = JSON.parse(fs.readFileSync(path.join(L.OUT, `range_${a}_${b}.json`))), bp = path.join(L.OUT, 'base.json'), base = fs.existsSync(bp) ? JSON.parse(fs.readFileSync(bp)) : null;
const fz = fs.readFileSync(path.join(__dirname, 'frozen.txt'), 'utf8').split('\n').map(s => s.trim()).filter(s => s && s[0] !== '#').map(s => s.split(/\s+/));
console.log(`Range ${a} to ${b} (data set ${rng.set}, last bar ${rng.lastBar}). ADDS = volume rule minus price-only twin, t and bp a day.`);
for (const [panel, id, H] of fz) { const r = rng.rows.find(x => x.id === id && x.panel === panel && x.H === +H), o = base && base.rows.find(x => x.id === id && x.panel === panel && x.H === +H); if (!r) { console.log(`${id} ${panel} H${H}: not found`); continue; }
  console.log(`${id} ${panel} H${H}: ADDS t ${r.adds[0].t} (${r.adds[0].bp} bp, days ${r.adds[0].nA}+${r.adds[0].nB}) | OWN t ${r.own[0].t} (${r.own[0].bp} bp) | TWIN t ${r.twin[0].t}` + (o ? `   [1994-2006: ADDS t ${o.adds[0].t}, 2007-2016: ${o.adds[1].t}]` : '')); }
const ts = rng.rows.map(r => Math.abs(r.adds[0].t)); console.log(`Whole scoreboard on this range: ${ts.filter(t => t >= 2).length} of ${ts.length} tests with |ADDS t| >= 2 (chance: about ${Math.round(ts.length * .046)}), ${ts.filter(t => t >= 3).length} with |t| >= 3 (chance: about ${Math.round(ts.length * .0027)}).`);
