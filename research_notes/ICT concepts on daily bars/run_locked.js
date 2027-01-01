// node run_locked.js <from yyyymmdd> <to yyyymmdd>
// Runs exactly the rules in frozen.js (the headline rule, any frozen rule, and the watch item) on the given date range. Nothing else.
// For the locked years the coordinator fetches the full data and sets YQ_SET=lock:
//   YQ_SET=lock YQ_DATA=<dir with all bars> node run_locked.js 20170101 20261231
'use strict';
const X = require('./lib.js'), E = require('./engine.js'), TR = require('./trade.js'), F = require('./frozen.js');
const from = +process.argv[2], to = +process.argv[3];
if (!(from > 19000000 && to >= from)) { console.error('usage: node run_locked.js <from yyyymmdd> <to yyyymmdd>'); process.exit(1); }
if (to > X.Q.LOCK && X.Q.SET !== 'lock') { console.error('This range reaches into the locked years. Only the coordinator may run it, with YQ_SET=lock.'); process.exit(1); }
console.log(`range ${from} to ${to}, data mode ${X.Q.SET}`);
const bp = x => (x * 1e4).toFixed(1);
for (const rule of [F.HEADLINE, ...F.FROZEN, ...F.WATCH]) {
  console.log(`\n=== ${rule.id} (${rule.kind}): ${rule.text}`);
  const panels = rule.panel ? [rule.panel] : ['stock', 'eqETF', 'otherETF'];
  for (const panel of panels) {
    const Pn = E.build(panel, rule.tf, X.DEF, { from, to, split: null }), get = m => m.sig[rule.sig], R = E.rows(Pn, get), h = X.HZ.indexOf(rule.hold), r = R.out[h], late = E.rows(Pn, get, { late: 1 }).out[h], cost = X.COST[panel];
    console.log(`${panel.padEnd(8)} hold ${rule.hold}: excess over normal ${bp(r.A.m)} bp/day, t ${r.A.t.toFixed(2)}, days ${r.A.n}, trades ${r.ent[0]} | beyond plain dip ${bp(r.A1.m)} bp/day, t ${r.A1.t.toFixed(2)} | one bar late ${bp(late.A.m)} bp/day, t ${late.A.t.toFixed(2)} | net per trade ${cost ? E.net(r, 1, cost).toFixed(1) : 'n/a'} bp, at double cost ${cost ? E.net(r, 1, cost, 2).toFixed(1) : 'n/a'} bp`);
    const base = rule.sig.slice(0, -2), sd = rule.sig.slice(-2);
    for (const t of X.twins(base)) { const tn = t + sd; if (!Pn.mk[0] || !Pn.mk[0].sig[tn]) continue;
      const only = E.rows(Pn, m => { const a = m.sig[rule.sig], b = m.sig[tn], q = new Uint8Array(a.length); for (let i = 0; i < q.length; i++) q[i] = b[i] && !a[i] ? 1 : 0; return q; }, { e1: false }), v = E.versus(R.acc, only.acc, h, Pn.perG, 1);
      console.log(`         against plain twin ${tn}: twin-only ${bp(only.out[h].A.m)} bp/day (t ${only.out[h].A.t.toFixed(2)}); rule minus twin-only ${bp(v.m)} bp/day, t ${v.t.toFixed(2)} on ${v.n} shared days`); }
  }
  for (const [uni, syms] of TR.universes(rule)) for (const q of TR.test(rule, uni, syms, [[from, to]])) console.log(TR.fmt(q));
}
