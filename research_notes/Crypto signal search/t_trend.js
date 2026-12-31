// node t_trend.js : trend rules (T1, T2, T3) and sizing by volatility (V1, V2). PLAN.md section 4.
const Q = require('./cq.js'), R = require('./rules.js'), F = require('./fam.js');
const P = Q.panel('bitfinex');
const T = [];
for (const n of [20, 35, 50, 70, 100, 140, 200, 280]) T.push({ id: 'T1', name: `close > ${n}-day average`, build: R.T1(n) });
for (const n of [10, 14, 20, 28, 40, 50, 70, 100, 140]) T.push({ id: 'T2', name: `${n}-day breakout`, build: R.T2(n) });
for (const m of [20, 30, 45, 60, 90, 135, 180, 270, 365]) T.push({ id: 'T3', name: `${m}-day momentum`, build: R.T3(m) });
const V = [];
for (const tg of [.4, .6, .8]) for (const n of [20, 60]) V.push({ id: 'V1', name: `vol target ${tg * 100}% (${n}d)`, build: R.V1(tg, n) });
V.push({ id: 'V2', name: 'T1(100) x vol 60% (20d)', build: R.V2() });
const out = { trend: F.traded(P, 'trend', T), vol: F.traded(P, 'vol', V) };
// the same trend rules on BTC alone and ETH alone (the two coins a retail account is most likely to trade)
for (const s of ['BTC', 'ETH']) if (s in P.ix) out['trend_' + s] = F.traded(P, 'trend_' + s, T, { coins: [P.ix[s]] });
F.save('trend', out);
