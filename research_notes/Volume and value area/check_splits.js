'use strict';
// node check_splits.js : is Yahoo's share volume consistent across splits? Median volume of the 20 bars after a split / 20 bars before.
// Consistent adjustment gives a ratio near 1. An unadjusted 2-for-1 split would give about 2 (or 0.5 if adjusted twice).
const fs = require('fs'), path = require('path'), L = require('./lib.js');
const sp = L.splits(); if (!sp) throw new Error('run fetch_splits.js first');
const med = a => { const b = a.filter(x => x === x).sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : NaN; };
const lines = [], logs = [], ctrl = [], rel = [], old = [], neu = []; let nSplit = 0, jump = 0, jumpCtrl = 0;
const ratioAt = (B, i) => { if (i < 25 || i + 20 > B.n) return NaN; return med(Array.from(B.v.subarray(i, i + 20))) / med(Array.from(B.v.subarray(i - 20, i))); };
for (const s of [...L.PANELS.etf, ...L.PANELS.stock]) {
  const B = L.bars(s); if (!B || !sp[s]) continue;
  for (const [d, k] of sp[s]) {
    if (d < 19940101 || !(k > 0) || Math.abs(Math.log(k)) < 0.2) continue; let i = 0; while (i < B.n && B.d[i] < d) i++; const r = ratioAt(B, i); if (!(r > 0)) continue;
    nSplit++; logs.push(Math.log(r)); (d < 20010101 ? old : neu).push(Math.log(r)); rel.push(Math.log(r) / Math.log(k));
    const looksRaw = Math.abs(Math.log(r) - Math.log(k)) < 0.25 || Math.abs(Math.log(r) + Math.log(k)) < 0.25; if (looksRaw) jump++;
    // control: the same market 120 bars earlier and 120 bars later, no split there
    for (const off of [-120, 120]) { const c = ratioAt(B, i + off); if (c > 0) { ctrl.push(Math.log(c)); if (Math.abs(Math.log(c) - Math.log(k)) < 0.25 || Math.abs(Math.log(c) + Math.log(k)) < 0.25) jumpCtrl++; } }
    lines.push(`${s.padEnd(6)} ${d} split ${k.toFixed(3).padStart(7)}  volume after/before ${r.toFixed(2).padStart(6)} ${looksRaw ? ' <- size of the split factor' : ''}`);
  }
}
const q = (a, p) => { const b = a.slice().sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(p * b.length))]; };
const summ = (nm, a) => `${nm}: n ${a.length}, median ratio ${Math.exp(q(a, .5)).toFixed(2)}, middle half ${Math.exp(q(a, .25)).toFixed(2)} to ${Math.exp(q(a, .75)).toFixed(2)}, 5% to 95% ${Math.exp(q(a, .05)).toFixed(2)} to ${Math.exp(q(a, .95)).toFixed(2)}, share outside 0.5-2 ${(a.filter(x => Math.abs(x) > Math.log(2)).length / a.length * 100).toFixed(1)}%`;
const head = [`Splits from 1994 to 2016 in the two panels with usable volume either side: ${nSplit}`, summ('At split dates   ', logs), summ('At control dates ', ctrl), summ('Splits 1994-2000 ', old), summ('Splits 2001-2016 ', neu),
  `Ratio within 25% of the split factor (or of 1/factor): ${jump} of ${nSplit} splits (${(jump / nSplit * 100).toFixed(1)}%), against ${jumpCtrl} of ${ctrl.length} control dates (${(jumpCtrl / ctrl.length * 100).toFixed(1)}%)`, ''];
fs.writeFileSync(path.join(L.OUT, 'splits_check.txt'), head.concat(lines).join('\n') + '\n'); console.log(head.join('\n'));
