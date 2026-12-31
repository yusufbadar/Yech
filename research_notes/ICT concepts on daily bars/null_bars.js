// node null_bars.js <dir> : writes MADE-UP random-walk bars for every market, in the same file format as fetch.js.
// Used only by null_check.sh to show what the whole pipeline reports when there is nothing to find. These are not prices.
'use strict';
const fs = require('fs'), path = require('path'), U = require(path.join(__dirname, '..', 'Quant ideas backtest', 'universe.js')), D = process.argv[2];
if (!D) { console.error('usage: node null_bars.js <dir>'); process.exit(1); }
fs.mkdirSync(D, { recursive: true });
let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, gs = () => { let u = 0; for (let i = 0; i < 12; i++) u += rnd(); return u - 6; };
const days = []; for (let t = Date.UTC(1988, 0, 4); t <= Date.UTC(2016, 11, 30); t += 864e5) { const d = new Date(t), w = d.getUTCDay(); if (w === 0 || w === 6) continue; if (rnd() < 0.035) continue; days.push(d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate()); }
let k = 0;
for (const c in U) for (const s of U[c]) {
  k++; const start = c === 'future' ? 20000901 : c === 'forex' ? 20031201 : c === 'crypto' ? 20140917 : (k % 4 === 0 ? 19990101 + ((k * 37) % 8) * 10000 : 19880101), vol = c === 'fund' ? 0.006 : 0.008 + rnd() * 0.012, b = []; let p = 50 + rnd() * 50;
  for (const d of days) {
    if (d < start) continue; if (c !== 'index' && c !== 'etf' && rnd() < 0.002) continue;
    const o = p * Math.exp(gs() * vol * 0.4), cl = o * Math.exp(gs() * vol + 0.0002), h = Math.max(o, cl) * Math.exp(Math.abs(gs()) * vol * 0.5), l = Math.min(o, cl) * Math.exp(-Math.abs(gs()) * vol * 0.5); p = cl;
    b.push(c === 'fund' ? [d, cl, cl, cl, cl, cl, 0] : s === '^IRX' ? [d, 3, 3, 3, 3, 3, 0] : [d, o, h, l, cl, cl, 1e6]);
  }
  fs.writeFileSync(path.join(D, s.replace(/[^\w-]/g, '_') + '.json'), JSON.stringify({ c, s, b }));
}
console.log('made-up random-walk files:', k, 'days:', days.length);
