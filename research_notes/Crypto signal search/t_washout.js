// node t_washout.js : crypto washout (most coins close near their lows together). PLAN.md section 4 (W).
const Q = require('./cq.js'), R = require('./rules.js'), F = require('./fam.js');
const P = Q.panel('bitfinex'), btc = [P.ix.BTC];
const flag = (frac, cut, top) => { let c = null; return p => p === P ? (c || (c = R.all(p, R.washFlag(p, frac, cut, top)))) : R.all(p, R.washFlag(p, frac, cut, top)); };
const W = flag(.7, .2, false), M = flag(.7, .2, true), L = [];
for (const k of [1, 3, 7]) { L.push({ id: 'W', name: 'washout 70%/20% -> BTC', sig: W, k, coins: btc, market: true }); L.push({ id: 'W', name: 'washout 70%/20% -> panel', sig: W, k, market: true }); }
for (const [fr, cut] of [[.6, .2], [.8, .2], [.7, .15], [.7, .25]]) L.push({ id: 'W', name: `washout ${fr * 100}%/${cut * 100}% -> panel`, sig: flag(fr, cut, false), k: 3, market: true });
L.push({ id: 'W', name: 'melt-up 70%/20% -> BTC', sig: M, k: 3, coins: btc, market: true }); L.push({ id: 'W', name: 'melt-up 70%/20% -> panel', sig: M, k: 3, market: true });
const out = { washout: F.events(P, 'washout', L) };
{ const f = R.washFlag(P), D = Q.mask(P, Q.PER.DISC), C = Q.mask(P, Q.PER.CONF); let d = 0, c = 0, first = 0; for (let t = 0; t < P.T; t++) if (f[t]) { if (!first) first = P.cal[t]; if (D[t]) d++; if (C[t]) c++; } console.log(`washout days (70%/20%): ${d} in DISCOVER (first ${first}), ${c} in CONFIRM`); out.days = { d, c, first }; }
F.save('washout', out);
