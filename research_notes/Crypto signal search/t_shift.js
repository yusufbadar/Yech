// node t_shift.js : robustness of the core settings. Not new ideas (PLAN.md sections 2, 3, 7):
//  A. a shifted daily close: days ending 00:00, 08:00 and 16:00 UTC, built from 1-hour candles; and a fill one hour late
//  B. a second venue (Binance USDT pairs, daily)   C. BTC alone on Bitstamp back to 2011
const Q = require('./cq.js'), R = require('./rules.js'), F = require('./fam.js');
const P0 = Q.panel('bitfinex'), names = P0.coins.map(c => c.s), out = {};
const CORE = [];
for (const n of [50, 100, 200]) CORE.push([`T1 close > ${n}-day average`, R.T1(n)]);
for (const n of [20, 50, 100]) CORE.push([`T2 ${n}-day breakout`, R.T2(n)]);
for (const m of [30, 90, 180, 365]) CORE.push([`T3 ${m}-day momentum`, R.T3(m)]);
CORE.push(['V2 T1(100) x vol 60% (20d)', R.V2()]);
const noBTC = P => P.coins.map((_, i) => i).filter(i => i !== P.ix.BTC);   // the BTC-filter rules are scored on the panel without BTC
CORE.push(['L4 BTC and coin both > 100d avg', R.L4(100, true), noBTC]);
CORE.push(['F1 = L4 coin while BTC > its 50d avg', R.L4(50), noBTC]); CORE.push(['F2 = T2 28-day breakout', R.T2(28)]);   // the two frozen rules
const M = P => ({ D: Q.mask(P, Q.PER.DISC), C: Q.mask(P, Q.PER.CONF) });
const tt = (P, W, o) => { const x = Q.panelRun(P, W, o || {}), m = M(P); return [Q.alpha(x.r, x.h, m.D).t, Q.alpha(x.r, x.h, m.C).t]; };
const cell = a => `${Q.lpad(Q.f2(a[0]), 6)}/${Q.lpad(Q.f2(a[1]), 6)}`;
let PH = null;
try { PH = [0, 8, 16].map(off => Q.panel('bitfinex', { hourly: true, off, coins: names })); } catch (e) { console.log('hourly candles missing, shifted-close checks NOT RUN: ' + e.message); out.error = e.message; }
if (PH) {
  console.log('hourly-built panels: ' + PH.map(p => `ends ${String(p.off).padStart(2, '0')}:00 UTC: ${p.N} coins, ${p.cal[0]}-${p.cal[p.T - 1]}`).join(' | '));
  console.log('coins whose hourly history starts later than their daily history: ' + (PH[0].coins.filter(c => { const a = P0.coins[P0.ix[c.s]]; return PH[0].cal[c.first] > P0.cal[a.first]; }).map(c => `${c.s} ${PH[0].cal[c.first]}`).join(', ') || 'none'));
  console.log('\n=== A1. traded rules: t of alpha against holding after 0.5% a side, DISCOVER/CONFIRM ===');
  console.log(Q.pad('rule', 34) + ['daily file', 'ends 00:00', 'ends 08:00', 'ends 16:00', '1 hour late'].map(s => Q.lpad(s, 15)).join(''));
  out.traded = [];
  for (const [nm, f, cf] of CORE) { const co = p => cf ? { coins: cf(p) } : {}, a = tt(P0, f(P0), co(P0)), b = PH.map(p => tt(p, f(p), co(p))), l = tt(PH[0], f(PH[0]), { px: 'o1', ...co(PH[0]) }); console.log(Q.pad(nm, 34) + [a, ...b, l].map(x => Q.lpad(cell(x), 15)).join('')); out.traded.push({ name: nm, daily: a.map(F.r2), off0: b[0].map(F.r2), off8: b[1].map(F.r2), off16: b[2].map(F.r2), late1h: l.map(F.r2) }); }
  console.log('\n=== A2. events: t (one number per day), DISCOVER/CONFIRM ===');
  console.log(Q.pad('event', 52) + ['daily file', 'ends 00:00', 'ends 08:00', 'ends 16:00'].map(s => Q.lpad(s, 15)).join(''));
  const EV = [];
  for (const [id, nm, sig] of [['D1', 'close in bottom 20% of range', R.D1()], ['D2', 'RSI(2) < 10', R.D2()], ['D3', '3 lower closes in a row', R.D3()], ['D4', '7-day return in own bottom 10%', R.D4()], ['D5', '1-day fall > 2 sd', R.D5()]])
    for (const filt of [false, true]) for (const k of [1, 3]) EV.push([`${id} ${nm}${filt ? ' + above 100d' : ''} k${k}`, filt ? R.above(sig, 100) : sig, k, null]);
  for (const k of [1, 3]) EV.push([`W washout 70%/20% -> panel k${k}`, p => R.all(p, R.washFlag(p)), k, null]);
  EV.push(['W washout 70%/20% -> BTC k3', p => R.all(p, R.washFlag(p)), 3, 'BTC']);
  ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].forEach((d, wd) => EV.push([`C1 ${d} against the other days`, R.dayBefore(wd), 1, null]));
  out.events = [];
  for (const [nm, sig, k, only] of EV) { const row = [P0, ...PH].map(p => { const m = M(p), s = sig(p), cs = only ? [p.ix[only]] : undefined; return [Q.eventStat(p, s, k, m.D, cs).t, Q.eventStat(p, s, k, m.C, cs).t]; }); console.log(Q.pad(nm, 52) + row.map(x => Q.lpad(cell(x), 15)).join('')); out.events.push({ name: nm, daily: row[0].map(F.r2), off0: row[1].map(F.r2), off8: row[2].map(F.r2), off16: row[3].map(F.r2) }); }
}
// ---- B. second venue
try { const PB = Q.panel('binance', { coins: names }); console.log(`\n=== B. second venue: Binance USDT pairs, daily, ${PB.N} coins (${PB.coins.map(c => c.s).join(' ')}), ${PB.cal[0]}-${PB.cal[PB.T - 1]} ===`);
  console.log('Same rules, same costs. DISCOVER here is only 2018-08 to 2020 (the venue opened in 2017-08 and a coin is scored after 365 days).\n' + Q.HEAD);
  out.binance = []; for (const [nm, f, cf] of CORE) { if (cf && !('BTC' in PB.ix)) continue; const Rr = Q.evalRule(PB, f(PB), cf ? { coins: cf(PB) } : {}); console.log(Q.line(nm, Rr)); out.binance.push({ name: nm, tD: F.r2(Rr.per.DISC.t), tC: F.r2(Rr.per.CONF.t), aD: F.r2(Rr.per.DISC.alphaYr), aC: F.r2(Rr.per.CONF.alphaYr) }); }
} catch (e) { console.log('\nBinance check NOT RUN: ' + e.message); }
// ---- C. BTC alone, long history
try { const PS = Q.panel('bitstamp', { coins: ['BTC'] }); console.log(`\n=== C. BTC alone on Bitstamp, daily, ${PS.cal[0]}-${PS.cal[PS.T - 1]} (scored from ${PS.cal[PS.coins[0].start]}) ===`);
  const m = { D: Q.mask(PS, Q.PER.DISC), C: Q.mask(PS, Q.PER.CONF), x13: Q.mask(PS, { from: 0, to: Q.DISC_END, ex: [2013] }), x17: Q.mask(PS, { from: 0, to: Q.DISC_END, ex: [2017] }), x1317: Q.mask(PS, { from: 0, to: Q.DISC_END, ex: [2013, 2017] }), x21: Q.mask(PS, Q.PER.CONF_X21) };
  console.log('t of alpha against holding BTC after 0.5% a side; "ex" = that year removed; eqvol = rule return a year vs BTC scaled to the same volatility (worst drop in brackets)');
  console.log(Q.pad('rule', 30) + ['DISCOVER', 'ex 2013', 'ex 2017', 'ex both', 'CONFIRM', 'ex 2021'].map(s => Q.lpad(s, 9)).join('') + '   eqvol DISCOVER                    eqvol CONFIRM');
  out.bitstamp = []; const hb = Q.stats(Q.panelRun(PS, [new Float64Array(PS.T).fill(1)], { cost: 0 }).h, m.D), hc = Q.stats(Q.panelRun(PS, [new Float64Array(PS.T).fill(1)], { cost: 0 }).h, m.C);
  console.log(`holding BTC: DISCOVER ${Q.f1(hb.cagr)}% a year, volatility ${hb.vol.toFixed(0)}%, worst drop ${hb.maxdd.toFixed(0)}% | CONFIRM ${Q.f1(hc.cagr)}% a year, volatility ${hc.vol.toFixed(0)}%, worst drop ${hc.maxdd.toFixed(0)}%`);
  for (const [nm, f, cf] of CORE) { if (cf) continue; const x = Q.panelRun(PS, f(PS)), a = {}; for (const k in m) a[k] = Q.alpha(x.r, x.h, m[k]).t; const eD = Q.eqvol(x.r, x.h, m.D), eC = Q.eqvol(x.r, x.h, m.C);
    const g = e => `${Q.lpad(Q.f1(e.rule.cagr), 7)}% (${e.rule.maxdd.toFixed(0)}%) vs ${Q.lpad(Q.f1(e.holdEq.cagr), 7)}% (${e.holdEq.maxdd.toFixed(0)}%)`;
    console.log(Q.pad(nm, 30) + ['D', 'x13', 'x17', 'x1317', 'C', 'x21'].map(k => Q.lpad(Q.f2(a[k]), 9)).join('') + '   ' + g(eD) + '   ' + g(eC));
    out.bitstamp.push({ name: nm, tD: F.r2(a.D), x13: F.r2(a.x13), x17: F.r2(a.x17), x1317: F.r2(a.x1317), tC: F.r2(a.C), x21: F.r2(a.x21), cagrD: F.r2(eD.rule.cagr), holdEqD: F.r2(eD.holdEq.cagr), cagrC: F.r2(eC.rule.cagr), holdEqC: F.r2(eC.holdEq.cagr) }); }
} catch (e) { console.log('\nBitstamp BTC check NOT RUN: ' + e.message); }
F.save('shift', out);
