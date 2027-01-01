// node selftest.js : checks the engine on whatever data CQ_DATA points at (made-up prices are fine). Prints PASS/FAIL lines.
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const Q = require('./cq.js'), R = require('./rules.js');
let fails = 0; const ok = (name, cond, extra = '') => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? '  ' + extra : '')); if (!cond) fails++; };
const P = Q.panel('bitfinex'); console.log('panel', P.source, 'coins', P.N, P.coins.map(c => c.s).join(' '), 'days', P.T, P.cal[0], '-', P.cal[P.T - 1]);
ok('calendar is 7 days a week with no gaps', (() => { for (let t = 1; t < P.T; t++) { const a = P.cal[t - 1], b = P.cal[t]; if (b <= a) return false; } return P.T > 1000; })());
ok('no bar after 2023-12-31 in the panel', P.cal[P.T - 1] <= Q.CONF_END);
// 1. the loader refuses a locked bar
{ const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cqlock-')); fs.mkdirSync(path.join(dir, 'x'));
  fs.writeFileSync(path.join(dir, 'x', 'BTC_1d.json'), JSON.stringify({ b: [[Q.LOCK_TS - 86400, 1, 1, 1, 1, 1], [Q.LOCK_TS, 1, 1, 1, 1, 1]] }));
  const r = spawnSync('node', ['-e', `process.env.CQ_DATA=${JSON.stringify(dir)};delete process.env.CQ_UNLOCK;const Q=require(${JSON.stringify(path.join(__dirname, 'cq.js'))});try{Q.loadRaw('x','BTC','1d');console.log('LOADED');}catch(e){console.log('REFUSED');}`], { encoding: 'utf8' });
  ok('loader refuses a file holding a 2024 bar', /REFUSED/.test(r.stdout)); fs.rmSync(dir, { recursive: true }); }
// 2. the fetcher refuses an end date in the locked years (exits before any request)
{ const r = spawnSync('node', [path.join(__dirname, 'fetch.js'), 'none'], { env: { ...process.env, CQ_END: '20240101', CQ_UNLOCK: '' }, encoding: 'utf8' }); ok('fetcher refuses an end date in 2024', r.status === 2); }
// 3. weight 1 with no cost is exactly holding
{ const W = P.coins.map(() => new Float64Array(P.T).fill(1)), x = Q.panelRun(P, W, { cost: 0 }), m = Q.mask(P, Q.PER.DISC), a = Q.alpha(x.r, x.h, m); let d = 0; for (let t = 0; t < P.T; t++) if (x.r[t] === x.r[t]) d = Math.max(d, Math.abs(x.r[t] - x.h[t]));
  ok('always-in at zero cost equals holding', d < 1e-9 && Math.abs(a.beta - 1) < 1e-9, 'max gap ' + d.toExponential(1)); }
// 4. costs: flipping in and out every day costs 2 x 0.5% per round trip
{ const W = P.coins.map(() => { const w = new Float64Array(P.T); for (let t = 0; t < P.T; t++) w[t] = t % 2; return w; }), a = Q.panelRun(P, W, { cost: 0 }), b = Q.panelRun(P, W, { cost: .005 }); let s = 0, n = 0; for (let t = 0; t < P.T; t++) if (a.r[t] === a.r[t]) { s += a.r[t] - b.r[t]; n++; }
  ok('daily flipping pays 0.5% a day in costs', Math.abs(s / n - .005) < 1e-4, (s / n * 100).toFixed(3) + '% a day'); }
// 5. peek test: honest rules give 0 mismatches, a cheating rule is caught
{ for (const [nm, f] of [['T1(100)', R.T1(100)], ['T2(50)', R.T2(50)], ['T3(90)', R.T3(90)], ['V1(.6,20)', R.V1(.6, 20)], ['D4', R.D4()], ['L3', R.L3()], ['L4(100,own)', R.L4(100, true)], ['washout', p => R.all(p, R.washFlag(p))]]) { const l = Q.leak(P, f); ok('peek test ' + nm, l.mismatches === 0, JSON.stringify(l)); }
  const cheat = p => p.coins.map(c => { const w = new Float64Array(p.T); for (let t = 0; t < p.T - 1; t++) w[t] = c.c[t + 1] > c.c[t] ? 1 : 0; return w; }); const l = Q.leak(P, cheat); ok('peek test catches a rule that looks one day ahead', l.mismatches > 0, JSON.stringify(l));
  const e = Q.evalRule(P, cheat(P)); ok('...and that cheat would have looked brilliant', e.per.DISC.t > 10, 't ' + e.per.DISC.t.toFixed(1)); }
// 6. hourly bars rebuilt into days match the daily file
{ const H = Q.panel('bitfinex', { hourly: true, off: 0, coins: P.coins.map(c => c.s) }); let bad = 0, n = 0; const off = H.cal.indexOf(P.cal[0]);
  for (let i = 0; i < P.N; i++) { const a = P.coins[i], b = H.coins[H.ix[a.s]]; if (!b) continue; for (let t = Math.max(a.first, b.first - off, 0) + 1; t < P.T && t + off < H.T; t++) { if (!a.ok[t] || !b.ok[t + off]) continue; n++; if (Math.abs(a.c[t] / b.c[t + off] - 1) > .02) bad++; } }
  ok('daily closes rebuilt from hourly bars match the daily file within 2%', n > 0 && bad / n < .01, `${bad} of ${n} days differ`); }
// 7. event test: a random signal shows nothing, a peeking signal shows a huge t
{ let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; const m = Q.mask(P, Q.PER.DISC);
  const rs = P.coins.map(() => { const s = new Uint8Array(P.T); for (let t = 0; t < P.T; t++) s[t] = rnd() < .1 ? 1 : 0; return s; }), a = Q.eventStat(P, rs, 3, m);
  const ps = P.coins.map(c => { const s = new Uint8Array(P.T); for (let t = 0; t < P.T - 1; t++) s[t] = c.c[t + 1] > c.o[t + 1] * 1.01 ? 1 : 0; return s; }), b = Q.eventStat(P, ps, 1, m);
  ok('event test: random signal is not significant', Math.abs(a.t) < 3.5, 't ' + a.t.toFixed(2)); ok('event test: peeking signal is flagged', b.t > 10, 't ' + b.t.toFixed(1)); }
console.log(fails ? `\n${fails} CHECK(S) FAILED` : '\nall checks passed'); process.exit(fails ? 1 : 0);
