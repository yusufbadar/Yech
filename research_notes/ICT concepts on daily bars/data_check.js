// node data_check.js : what is on disk, before any return is measured. Stops if a bar after 2016-12-31 is visible in dev mode.
'use strict';
const X = require('./lib.js'), E = require('./engine.js'), Q = X.Q;
let worst = 0;
for (const p in X.PANELS) {
  const have = [], miss = []; let flat = 0, bars = 0;
  for (const s of X.PANELS[p]) { const D = X.daily(s); if (!D || D.n < 300) { miss.push(s); continue; } have.push([s, D.d[0], D.d[D.n - 1], D.n]); if (D.d[D.n - 1] > worst) worst = D.d[D.n - 1]; for (let i = 0; i < D.n; i++) if (D.d[i] >= X.START) { bars++; if (!(D.h[i] > D.l[i])) flat++; } }
  const f = have.map(h => h[1]).sort((a, b) => a - b);
  console.log(`${p.padEnd(8)} markets ${have.length}/${X.PANELS[p].length}  first bars ${f[0]} .. median ${f[Math.floor(f.length / 2)]} .. ${f[f.length - 1]}  split A|B at ${E.splitFor(p)}  bars since 1994: ${bars}, with no range (high = low): ${flat}${miss.length ? '  MISSING: ' + miss.join(' ') : ''}`);
}
console.log('newest bar on disk among these markets:', worst, ' data mode:', Q.SET);
if (Q.SET !== 'lock' && worst > Q.LOCK) { console.error('LOCKED BARS VISIBLE'); process.exit(1); }
