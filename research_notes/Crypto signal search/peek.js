// node peek.js : the peek test on every signal in PLAN.md. Each is rebuilt on prices cut short at 8 dates and compared with the full build.
const Q = require('./cq.js'), R = require('./rules.js'), F = require('./fam.js'), M = require('./miner.js');
const P = Q.panel('bitfinex'), L = [], f64 = sig => p => sig(p).map(a => Float64Array.from(a));
for (const n of [20, 35, 50, 70, 100, 140, 200, 280]) L.push([`T1 ${n}`, R.T1(n)]);
for (const n of [10, 14, 20, 28, 40, 50, 70, 100, 140]) L.push([`T2 ${n}`, R.T2(n)]);
for (const m of [20, 30, 45, 60, 90, 135, 180, 270, 365]) L.push([`T3 ${m}`, R.T3(m)]);
for (const tg of [.4, .6, .8]) for (const n of [20, 60]) L.push([`V1 ${tg} ${n}`, R.V1(tg, n)]); L.push(['V2', R.V2()]);
for (const [id, s] of [['D1', R.D1()], ['D2', R.D2()], ['D3', R.D3()], ['D4', R.D4()], ['D5', R.D5()]]) { L.push([id, f64(s)]); L.push([id + ' + above 100d', f64(R.above(s, 100))]); for (const k of [1, 3, 7]) L.push([`${id} traded k${k}`, p => Q.eventW(p, s(p), k)]); }
for (let wd = 0; wd < 7; wd++) L.push([`C1 weekday ${wd}`, f64(R.dayBefore(wd))]); L.push(['C2 weekend', R.holdDays([6, 0])]); L.push(['C2 weekdays', R.holdDays([1, 2, 3, 4, 5])]);
for (const k of ['r1hi', 'r1lo', 'r7hi', 'r7lo']) L.push([`L1/L2 ${k}`, f64(p => R.all(p, R.btcFlags(p)[k]))]); L.push(['L3', f64(R.L3())]);
for (const n of [50, 100, 200]) L.push([`L4 ${n}`, R.L4(n)]); L.push(['L4 100 own', R.L4(100, true)]);
for (const [fr, cut, top] of [[.7, .2, false], [.6, .2, false], [.8, .2, false], [.7, .15, false], [.7, .25, false], [.7, .2, true]]) L.push([`W ${fr} ${cut}${top ? ' melt-up' : ''}`, f64(p => R.all(p, R.washFlag(p, fr, cut, top)))]);
let bad = 0, chk = 0; const rows = [];
for (const [nm, f] of L) { const l = Q.leak(P, f); bad += l.mismatches; chk += l.checked; rows.push({ name: nm, ...l }); if (l.mismatches) console.log('MISMATCH', nm, JSON.stringify(l)); }
console.log(`hand-written signals: ${L.length} builders, ${chk} values compared, ${bad} mismatches`);
const lm = Q.leak(P, p => { const b = M.build(p), o = []; for (const arrs of b.CD) { const seen = new Set(); for (const a of arrs) { if (seen.has(a)) continue; seen.add(a); o.push(Float64Array.from(a)); } } return o; }, 8);
console.log(`miner conditions: ${lm.checked} values compared, ${lm.mismatches} mismatches`);
F.save('peek', { hand: { builders: L.length, checked: chk, mismatches: bad }, miner: lm, rows });
process.exit(bad + lm.mismatches ? 1 : 0);
