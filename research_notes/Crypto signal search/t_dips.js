// node t_dips.js : dip rules D1-D5, held 1, 3, 7 days, with and without "close above the 100-day average". PLAN.md section 4.
const Q = require('./cq.js'), R = require('./rules.js'), F = require('./fam.js');
const P = Q.panel('bitfinex');
const TR = [['D1', 'close in bottom 20% of range', R.D1()], ['D2', 'RSI(2) < 10', R.D2()], ['D3', '3 lower closes in a row', R.D3()], ['D4', '7-day return in own bottom 10%', R.D4()], ['D5', '1-day fall > 2 sd', R.D5()]];
const L = [];
for (const [id, name, sig] of TR) for (const filt of [false, true]) { const s = filt ? R.above(sig, 100) : sig; let cache = null; const f = p => p === P ? (cache || (cache = s(p))) : s(p);
  for (const k of [1, 3, 7]) L.push({ id, name: name + (filt ? ' + above 100d avg' : ''), sig: f, k }); }
F.save('dips', { dips: F.events(P, 'dips', L) });
