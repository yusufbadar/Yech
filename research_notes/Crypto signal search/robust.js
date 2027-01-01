// node robust.js : the eight named robustness checks of PLAN.md section 6 / note 3 for every rule whose after-cost alpha is
// positive in both periods, then the mechanical choice of what is frozen. Reruns of planned settings only.
const Q = require('./cq.js'), R = require('./rules.js'), F = require('./fam.js');
const P0 = Q.panel('bitfinex'), names = P0.coins.map(c => c.s), PH = [8, 16].map(off => Q.panel('bitfinex', { hourly: true, off, coins: names }));
const others = P => P.coins.map((_, i) => i).filter(i => i !== P.ix.BTC), IT = [];
const grid = (fam, id, vals, nm, f) => vals.forEach((v, j) => IT.push({ fam, id, name: nm(v), build: f(v), nb: [vals[j - 1], vals[j + 1]].filter(x => x !== undefined).map(nm) }));
grid('trend', 'T1', [20, 35, 50, 70, 100, 140, 200, 280], n => `close > ${n}-day average`, n => R.T1(n));
grid('trend', 'T2', [10, 14, 20, 28, 40, 50, 70, 100, 140], n => `${n}-day breakout`, n => R.T2(n));
grid('trend', 'T3', [20, 30, 45, 60, 90, 135, 180, 270, 365], m => `${m}-day momentum`, m => R.T3(m));
for (const n of [20, 60]) grid('vol', 'V1', [.4, .6, .8], tg => `vol target ${tg * 100}% (${n}d)`, tg => R.V1(tg, n));
IT.push({ fam: 'vol', id: 'V2', name: 'T1(100) x vol 60% (20d)', build: R.V2(), nb: [] });
for (const [id, nm, sig] of [['D1', 'close in bottom 20% of range', R.D1()], ['D2', 'RSI(2) < 10', R.D2()], ['D3', '3 lower closes in a row', R.D3()], ['D4', '7-day return in own bottom 10%', R.D4()], ['D5', '1-day fall > 2 sd', R.D5()]])
  for (const filt of [false, true]) { const s = filt ? R.above(sig, 100) : sig; grid('dips', id, [1, 3, 7], k => `${nm}${filt ? ' + above 100d avg' : ''}, hold ${k}d`, k => p => Q.eventW(p, s(p), k)); }
grid('btc', 'L4', [50, 100, 200], n => `hold coin while BTC > its ${n}d avg`, n => R.L4(n)); IT.forEach(it => { if (it.id === 'L4') it.coins = others; });
IT.push({ fam: 'btc', id: 'L4', name: 'BTC and coin both > 100d avg', build: R.L4(100, true), nb: [], coins: others });
for (const [k1, nm] of [['r1hi', 'BTC 1-day return in its top 20%'], ['r1lo', 'BTC 1-day return in its bottom 20%']]) grid('btc', 'L1', [1, 3], k => `${nm}, hold ${k}d`, k => p => Q.eventW(p, R.all(p, R.btcFlags(p)[k1]), k));
for (const [k1, nm] of [['r7hi', 'BTC 7-day return in its top 20%'], ['r7lo', 'BTC 7-day return in its bottom 20%']]) grid('btc', 'L2', [3, 7], k => `${nm}, hold ${k}d`, k => p => Q.eventW(p, R.all(p, R.btcFlags(p)[k1]), k));
grid('btc', 'L3', [1, 3], k => `BTC up strongly, coin lagged it, hold ${k}d`, k => p => Q.eventW(p, R.L3()(p), k));
IT.forEach(it => { if (/^L[123]$/.test(it.id)) it.coins = others; });
grid('washout', 'W', [1, 3, 7], k => `washout 70%/20% -> panel, hold ${k}d`, k => p => Q.eventW(p, R.all(p, R.washFlag(p)), k));
grid('calendar', 'C2', [0], () => 'hold only Sat + Sun', () => R.holdDays([6, 0])); grid('calendar', 'C2', [0], () => 'hold only Mon to Fri', () => R.holdDays([1, 2, 3, 4, 5]));
const M = P => ({ D: Q.mask(P, Q.PER.DISC), C: Q.mask(P, Q.PER.CONF), X17: Q.mask(P, Q.PER.DISC_X17), X21: Q.mask(P, Q.PER.CONF_X21) }), M0 = M(P0);
const tt = (P, W, o, m) => { const x = Q.panelRun(P, W, o); m = m || M(P); return { D: Q.alpha(x.r, x.h, m.D).t, C: Q.alpha(x.r, x.h, m.C).t, x }; };
const pos = a => a.D > 0 && a.C > 0, res = {};
for (const it of IT) { const W = it.build(P0), cs = it.coins ? it.coins(P0) : undefined, b = tt(P0, W, { coins: cs }, M0); res[it.id + ' ' + it.name] = { it, W, cs, b, ok: pos(b) }; }
const rows = [];
for (const key in res) { const r = res[key], it = r.it; if (!r.ok) continue; const W = r.W, cs = r.cs, x = r.b.x;
  const eD = Q.eqvol(x.r, x.h, M0.D), eC = Q.eqvol(x.r, x.h, M0.C), c = {};
  c.a = pos(tt(P0, W, { coins: cs, cost: .01 }, M0));
  c.b = Q.alpha(x.r, x.h, M0.X17).t > 0; c.c = Q.alpha(x.r, x.h, M0.X21).t > 0;
  c.d = it.nb.every(n => res[it.id + ' ' + n] && res[it.id + ' ' + n].ok);
  c.e = pos(tt(P0, W, { coins: cs, delay: 1 }, M0));
  c.f = PH.every(p => pos(tt(p, it.build(p), { coins: it.coins ? it.coins(p) : undefined })));
  c.g = eD.edge > 0 && eC.edge > 0;
  c.h = (it.coins ? ['ETH'] : ['BTC', 'ETH']).every(s => pos(tt(P0, W, { coins: [P0.ix[s]] }, M0)));
  const failed = Object.keys(c).filter(k => !c[k]);
  rows.push({ fam: it.fam, id: it.id, name: it.name, tD: F.r2(r.b.D), tC: F.r2(r.b.C), sum: F.r2(r.b.D + r.b.C), checks: c, failed, grade: r.b.D >= 3.5 && r.b.C >= 2 && !failed.length ? 'PASS' : failed.length <= 1 ? 'WEAK' : 'FAIL' }); }
rows.sort((a, b) => b.sum - a.sum);
console.log(`rules evaluated: ${IT.length}; positive after-cost alpha in both periods: ${rows.length}`);
console.log('checks: a 1% cost | b without 2017 | c without 2021 | d neighbours | e one day late | f 08:00 and 16:00 closes | g equal volatility | h BTC alone and ETH alone (BTC-filter rules: ETH alone)');
console.log(Q.pad('rule', 58) + ' D t    C t    sum   a b c d e f g h  failed  grade');
for (const r of rows) console.log(Q.pad(r.id + ' ' + r.name, 58) + `${Q.lpad(Q.f2(r.tD), 6)} ${Q.lpad(Q.f2(r.tC), 6)} ${Q.lpad(Q.f2(r.sum), 6)}   ${'abcdefgh'.split('').map(k => r.checks[k] ? 'y' : '-').join(' ')}  ${Q.lpad(r.failed.length, 4)}    ${r.grade}`);
const frozen = [], seen = new Set(); for (const g of ['PASS', 'WEAK']) for (const r of rows) if (r.grade === g && !seen.has(r.fam) && frozen.length < 3) { seen.add(r.fam); frozen.push(r); }
console.log('\nPASS: ' + rows.filter(r => r.grade === 'PASS').length + ' | WEAK: ' + rows.filter(r => r.grade === 'WEAK').length + ' | positive in both periods but 2+ checks failed: ' + rows.filter(r => r.grade === 'FAIL').length);
console.log('frozen by the rule in PLAN.md (best D t + C t, one per family, at most 3):'); for (const r of frozen) console.log(`  ${r.id} ${r.name}  [${r.grade}${r.grade === 'WEAK' ? ', not proven' : ''}]  D t ${Q.f2(r.tD)}, C t ${Q.f2(r.tC)}${r.failed.length ? ', failed check: ' + r.failed.join(',') : ''}`);
F.save('robust', { rows: rows.map(r => ({ ...r })), frozen: frozen.map(r => r.id + ' ' + r.name) });
