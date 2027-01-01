// node t_btc.js : does BTC lead the smaller coins? PLAN.md section 4 (L1-L5). Scored on the panel WITHOUT BTC.
const Q = require('./cq.js'), R = require('./rules.js'), F = require('./fam.js');
const P = Q.panel('bitfinex'), others = P.coins.map((_, i) => i).filter(i => i !== P.ix.BTC);
let B = null; const fl = k => p => R.all(p, (p === P ? (B || (B = R.btcFlags(p))) : R.btcFlags(p))[k]);
const L = [];
for (const k of [1, 3]) { L.push({ id: 'L1', name: 'BTC 1-day return in its top 20%', sig: fl('r1hi'), k, coins: others, market: true }); L.push({ id: 'L1', name: 'BTC 1-day return in its bottom 20%', sig: fl('r1lo'), k, coins: others, market: true }); }
for (const k of [3, 7]) { L.push({ id: 'L2', name: 'BTC 7-day return in its top 20%', sig: fl('r7hi'), k, coins: others, market: true }); L.push({ id: 'L2', name: 'BTC 7-day return in its bottom 20%', sig: fl('r7lo'), k, coins: others, market: true }); }
for (const k of [1, 3]) L.push({ id: 'L3', name: 'BTC up strongly, coin lagged it', sig: R.L3(), k, coins: others });
const out = { lead: F.events(P, 'btc_lead', L) };
const TR = [50, 100, 200].map(n => ({ id: 'L4', name: `hold coin while BTC > its ${n}d avg`, build: R.L4(n) }));
TR.push({ id: 'L4', name: 'BTC and coin both > 100d avg', build: R.L4(100, true) });
out.filter = F.traded(P, 'btc_filter', TR, { coins: others });
console.log('\nreference, not a new test: the coins\' own T1 rules on the same coins (panel without BTC)');
out.ref = F.traded(P, 'btc_filter_reference', [50, 100, 200].map(n => ({ id: 'ref', name: `coin > its own ${n}d avg`, build: R.T1(n) })), { coins: others });

// ---- L5, hourly: BTC's 1-hour return beyond +/- 2 standard deviations (last 720 hours) -> the other coins' next 1 and 4 hours
try {
  const H = Q.hourly('bitfinex', P.coins.map(c => c.s)), T = H.T, b = H.coins[H.ix.BTC], rb = Q.ret(b.c), sd = Q.std(rb, 720);
  const up = new Uint8Array(T), dn = new Uint8Array(T); for (let t = 721; t < T; t++) if (b.ok[t] && sd[t - 1] > 0) { if (rb[t] > 2 * sd[t - 1]) up[t] = 1; else if (rb[t] < -2 * sd[t - 1]) dn[t] = 1; }
  const oth = H.coins.filter(c => c.s !== 'BTC'), rets = oth.map(c => { const r = Q.ret(c.c); for (let t = 0; t < T; t++) if (!c.ok[t] || !c.ok[t - 1]) r[t] = NaN; return r; });
  const per = (from, to) => { const m = new Uint8Array(T); for (let t = 0; t < T; t++) m[t] = H.cal[t] >= from && H.cal[t] <= to ? 1 : 0; return m; }, MD = per(0, Q.DISC_END), MC = per(Q.CONF_FROM, Q.CONF_END);
  // one number per hour: average over the other coins of (return - that coin's normal hourly return in the period), for hours inside a position
  const stat = (sig, k, m) => { const sum = new Float64Array(T), cnt = new Float64Array(T); oth.forEach((c, i) => { const r = rets[i]; let s = 0, n = 0; for (let t = c.first + 721; t < T; t++) if (m[t] && r[t] === r[t]) { s += r[t]; n++; } const mu = n ? s / n : 0; let last = -1e9;
      for (let t = 1; t < T; t++) { if (sig[t - 1]) last = t; if (t - last >= k || !m[t] || t < c.first + 721 || r[t] !== r[t]) continue; sum[t] += r[t] - mu; cnt[t]++; } });
    const d = Q.nan(T); for (let t = 0; t < T; t++) if (cnt[t]) d[t] = sum[t] / cnt[t]; const x = Q.tmean(d, m); return { n: x.n, bp: x.m * 1e4, t: x.t }; };
  const slideH = (a, S) => { const o = a.slice(), L = T; for (let t = 0; t < T; t++) o[t] = a[(((t - S * 24) % L) + L) % L]; return o; };
  console.log('\n=== btc_hourly: events on 1-hour candles (bitfinex), hours ' + T + ' ===\nbp = average return per hour above the coin\'s normal hour while in the position; one number per hour. A round trip costs 100 bp.');
  const rows = [], tests = [['BTC 1h return > +2 sd', up], ['BTC 1h return < -2 sd', dn]];
  for (const [nm, sig] of tests) for (const k of [1, 4]) { const d = stat(sig, k, MD), c = stat(sig, k, MC);
    console.log(`${Q.pad('L5 ' + nm, 34)} next ${k}h  D: t ${Q.lpad(Q.f2(d.t), 6)} ${Q.lpad(Q.f1(d.bp), 6)}bp/h n${Q.pad(d.n, 6)}| C: t ${Q.lpad(Q.f2(c.t), 6)} ${Q.lpad(Q.f1(c.bp), 6)}bp/h n${c.n}`);
    const slid = Q.SHIFTS.map(S => { const sg = slideH(sig, S); return [stat(sg, k, MD).t, stat(sg, k, MC).t]; });
    console.log(`   slid in time: D t ${slid.map(x => x[0].toFixed(1)).join(' ')} | C t ${slid.map(x => x[1].toFixed(1)).join(' ')}`);
    Q.logTrial('btc_hourly', 'L5 ' + nm + ' k' + k, d.t, c.t);
    rows.push({ fam: 'btc_hourly', id: 'L5', name: nm + `, next ${k}h`, kind: 'event', k, tD: F.r2(d.t), tC: F.r2(c.t), bpD: F.r2(d.bp), bpC: F.r2(c.bp), nD: d.n, nC: c.n, slidMaxD: F.r2(Math.max(...slid.map(x => Math.abs(x[0])))), slidMaxC: F.r2(Math.max(...slid.map(x => Math.abs(x[1])))), totalBpD: F.r2(d.bp * k), totalBpC: F.r2(c.bp * k) }); }
  out.hourly = { rows };
} catch (e) { console.log('\nL5 hourly test NOT RUN: ' + e.message); out.hourly = { error: e.message }; }
F.save('btc', out);
