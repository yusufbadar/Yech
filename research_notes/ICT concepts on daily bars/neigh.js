// node neigh.js : neighbour settings (PLAN.md) for the headline rule and for every signal that passed the soft EDGE mark.
// One setting is changed at a time; everything else stays as fixed in the plan.
'use strict';
const fs = require('fs'), path = require('path'), X = require('./lib.js'), E = require('./engine.js'), F = require('./frozen.js');
const OUT = (process.env.ICT_OUT || path.join(__dirname, 'results')), grid = JSON.parse(fs.readFileSync(path.join(OUT, 'grid.json')));
const VAR = [['plan', {}], ['pivot 2', { K: 2 }], ['pivot 5', { K: 5 }], ['window 2', { W: 2 }], ['window 6', { W: 6 }], ['gap age 10', { gapAge: 10 }], ['gap age 40', { gapAge: 40 }], ['gap min 0', { gapMin: 0 }], ['gap min 0.25', { gapMin: 0.25 }], ['gap min 0.5', { gapMin: 0.5 }],
  ['equal tol 0.05', { eqTol: 0.05 }], ['equal tol 0.2', { eqTol: 0.2 }], ['block move 1.5', { obK: 1.5 }], ['block move 3', { obK: 3 }], ['displacement 1.5', { dispK: 1.5 }], ['displacement 2.5', { dispK: 2.5 }], ['zone life 10', { zoneLife: 10 }], ['zone life 40', { zoneLife: 40 }]];
// targets: tf|panel -> set of signal names
const tg = new Map(), add = (tf, panel, sig) => { const k = tf + '|' + panel; if (!tg.has(k)) tg.set(k, new Set()); tg.get(k).add(sig); };
for (const p of ['stock', 'eqETF', 'otherETF']) add(F.HEADLINE.tf, p, F.HEADLINE.sig);
for (const r of grid) if (r.soft) add(r.tf, r.panel, r.sig);
const out = [];
for (const [key, sigs] of tg) {
  const [tf, panel] = key.split('|');
  for (const [name, d] of VAR) {
    const Pn = E.build(panel, tf, { ...X.DEF, ...d });
    for (const sig of sigs) E.rows(Pn, m => m.sig[sig], { e1: false }).out.forEach(r => out.push({ tf, panel, sig, variant: name, k: r.k, A: { n: r.A.n, m: +r.A.m.toPrecision(4), t: +r.A.t.toFixed(2) }, B: { n: r.B.n, m: +r.B.m.toPrecision(4), t: +r.B.t.toFixed(2) } }));
  }
  console.log('neighbours done', key, [...sigs].join(' '));
}
fs.writeFileSync(path.join(OUT, 'neigh.json'), JSON.stringify(out));
