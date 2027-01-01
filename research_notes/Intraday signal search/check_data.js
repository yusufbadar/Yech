// check_data.js : look at the data before trusting it (only days before the lock cut are read).
// node check_data.js
'use strict';
const yi = require('./yi.js');
const { NB, REC, O, H, L, C, V, PMH, PML, PMV } = yi;
console.log('YI_SET lock open?', yi.UNLOCKED, '(must be false)');
const spy = yi.loadSym('SPY');
console.log('SPY days before the cut:', spy.days.length, 'first', spy.days[0], 'last', spy.days[spy.days.length - 1]);
const cal = new Map(); spy.days.forEach((d, i) => cal.set(d, i));
let spyFull = 0, spyHalf = 0; const halfDays = [];
for (let q = 0; q < spy.days.length; q++) { const n = yi.validBars(spy, q); if (n === NB) spyFull++; else { spyHalf++; halfDays.push(spy.days[q] + ':' + n); } }
console.log('SPY full days (78 bars):', spyFull, ' not full:', spyHalf, halfDays.join(' '));
console.log('\nsym   days  full78  70to77  lt70  notInSPY  noPremkt  badOHLC  maxAbs5mRet  maxAbsGap  firstDay lastDay');
for (const sym of yi.FUNDS.concat(yi.STOCKS)) {
  const s = yi.loadSym(sym);
  let full = 0, mid = 0, low = 0, notIn = 0, noPm = 0, bad = 0, maxr = 0, maxg = 0, pc = 0;
  for (let q = 0; q < s.days.length; q++) {
    const n = yi.validBars(s, q), o = q * REC;
    if (!cal.has(s.days[q])) notIn++;
    if (n === NB) full++; else if (n >= 70) mid++; else low++;
    if (!(s.a[o + PMH] > 0)) noPm++;
    let prev = 0, lastC = 0;
    for (let i = 0; i < NB; i++) {
      const c = s.a[o + C + i]; if (!(c > 0)) continue;
      const op = s.a[o + O + i], hi = s.a[o + H + i], lo = s.a[o + L + i];
      if (!(hi >= lo && hi >= op * 0.99999 && hi >= c * 0.99999 && lo <= op * 1.00001 && lo <= c * 1.00001 && lo > 0)) bad++;
      if (prev > 0) { const r = Math.abs(c / prev - 1); if (r > maxr) maxr = r; }
      prev = c; lastC = c;
    }
    if (pc > 0 && n === NB) { const g = Math.abs(s.a[o + O] / pc - 1); if (g > maxg) maxg = g; }
    if (lastC > 0) pc = lastC;
  }
  console.log(sym.padEnd(5), String(s.days.length).padStart(5), String(full).padStart(6), String(mid).padStart(7), String(low).padStart(5), String(notIn).padStart(8), String(noPm).padStart(9), String(bad).padStart(8), (maxr * 100).toFixed(2).padStart(11) + '%', (maxg * 100).toFixed(2).padStart(9) + '%', s.days[0], s.days[s.days.length - 1]);
}
