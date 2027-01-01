// node miner.js [shift]   machine search over single conditions and pairs, in the style of ../Quant ideas backtest/miner.js
// shift = slide every signal in time by this many days (the luck check). PLAN.md section 5.
// Stage A = DISCOVER (to 2020-12-31), stage B = CONFIRM (2021-2023). Entry at the next open. Result = the position's daily return
// minus that coin's own normal daily return of the same kind in the same stage. One number per day.
const fs = require('fs'), path = require('path'), Q = require('./cq.js'), R = require('./rules.js');
const WU = 500;   // 250 days for the measurements + 250 for the ranking
let P, T, N; const nan = () => Q.nan(T);
// rank of a[t] within its previous 250 values -> low (< .2) and high (> .8) flags
function lohi(a) { const k = Q.rank(a, 250), lo = new Uint8Array(T), hi = new Uint8Array(T); for (let t = 0; t < T; t++) { if (k[t] < .2) lo[t] = 1; else if (k[t] > .8) hi[t] = 1; } return [lo, hi]; }
function ownFeatures(c) {
  const x = c.c, r = Q.ret(x), v = Q.std(r, 60), F = {}, vol = nan(); for (let t = 0; t < T; t++) if (c.ok[t] && c.v[t] > 0) vol[t] = c.v[t];
  const f = g => { const o = nan(); for (let t = c.first + 250; t < T; t++) if (c.ok[t]) { const z = g(t); if (isFinite(z)) o[t] = z; } return o; };
  const s10 = Q.sma(x, 10), s50 = Q.sma(x, 50), s200 = Q.sma(x, 200), h20 = Q.hi(c.h, 20), l20 = Q.lo(c.l, 20), h250 = Q.hi(x, 250), l250 = Q.lo(x, 250), rs = Q.rsi(x, 2), ib = Q.ibs(c), rg = nan();
  for (let t = 0; t < T; t++) rg[t] = c.h[t] - c.l[t]; const ag = Q.sma(rg, 20), av = Q.sma(vol, 20), sd5 = Q.std(r, 5), sd20 = Q.std(r, 20);
  const st = new Int16Array(T); for (let t = 1; t < T; t++) st[t] = r[t] > 0 ? (st[t - 1] > 0 ? st[t - 1] + 1 : 1) : r[t] < 0 ? (st[t - 1] < 0 ? st[t - 1] - 1 : -1) : 0;
  const uv = nan(); for (let t = 20; t < T; t++) { let u = 0, d = 0; for (let j = t - 19; j <= t; j++) if (vol[j] > 0) { if (r[j] > 0) u += vol[j]; else d += vol[j]; } uv[t] = u / (u + d); }
  F.ibs = f(t => ib[t]); F.r1 = f(t => r[t] / v[t]); for (const n of [3, 7, 14, 30]) F['r' + n] = f(t => (x[t] / x[t - n] - 1) / (v[t] * Math.sqrt(n)));
  F.m90 = f(t => x[t] / x[t - 90] - 1); F.m250 = f(t => x[t] / x[t - 250] - 1); F.d10 = f(t => x[t] / s10[t] - 1); F.d50 = f(t => x[t] / s50[t] - 1); F.d200 = f(t => x[t] / s200[t] - 1); F.rsi2 = f(t => rs[t]);
  F.range = f(t => rg[t] / ag[t - 1]); F.volume = f(t => vol[t] / av[t - 1]); F.streak = f(t => st[t]);
  F.pos20 = f(t => (x[t] - l20[t]) / (h20[t] - l20[t])); F.pos250 = f(t => (x[t] - l250[t]) / (h250[t] - l250[t])); F.rvol = f(t => sd20[t]); F.volburst = f(t => sd5[t] / v[t]); F.upvolume = f(t => uv[t]);
  F.raw30 = f(t => x[t] / x[t - 30] - 1);
  return { F, c, r, v };
}
// conditions: name -> per-coin Uint8Array(T). Built by a function of the panel so the peek test can rebuild them on shortened data.
function build(panel) {
  P = panel; T = P.T; N = P.N;
  const own = P.coins.map(ownFeatures), btc = own[P.ix.BTC], eth = own[P.ix.ETH], CN = [], CD = [], CF = [], MKT = [];
  const add = (name, feat, arrs, market) => { CN.push(name); CF.push(feat); CD.push(arrs); MKT.push(!!market); };
  for (const k of Object.keys(own[0].F)) { if (k === 'raw30') continue; const L = [], H = []; for (const o of own) { const [l, h] = lohi(o.F[k]); L.push(l); H.push(h); } add('own ' + k + ' LOW', 'o' + k, L); add('own ' + k + ' HIGH', 'o' + k, H); }
  const pa = nan(); for (let t = 0; t < T; t++) { let s = 0, k = 0; for (const o of own) { const z = o.F.ibs[t]; if (z === z) { s += z; k++; } } if (k >= 5) pa[t] = s / k; }
  const rel = (nm, fn) => { const L = [], H = []; own.forEach((o, i) => { const z = nan(); if (i !== P.ix.BTC || nm.startsWith('close')) for (let t = 0; t < T; t++) { const q = fn(o, t); if (isFinite(q)) z[t] = q; } const [l, h] = lohi(z); L.push(l); H.push(h); }); add('own ' + nm + ' LOW', 'o' + nm, L); add('own ' + nm + ' HIGH', 'o' + nm, H); };
  rel('vs-BTC 7d', (o, t) => o.F.r7[t] - btc.F.r7[t]); rel('vs-BTC 30d', (o, t) => o.F.r30[t] - btc.F.r30[t]); rel('close-position vs group', (o, t) => o.F.ibs[t] - pa[t]);
  const MK = {}, g = (k, fn) => { const o = nan(); for (let t = 0; t < T; t++) { const z = fn(t); if (isFinite(z)) o[t] = z; } MK[k] = o; };
  for (const k of ['r1', 'r7', 'r30', 'd200', 'ibs', 'volume', 'rvol']) MK['btc_' + k] = btc.F[k];
  const share = fn => t => { let k = 0, m = 0; for (const o of own) { const z = fn(o, t); if (z !== z) continue; m++; if (z > 0) k++; } return m >= 8 ? k / m : NaN; };
  g('breadth10', share((o, t) => o.F.d10[t])); g('breadth200', share((o, t) => o.F.d200[t]));
  g('spread', t => { let q = 0, m = 0, k = 0; for (const o of own) { const z = o.c.ok[t] ? o.r[t] : NaN; if (z !== z) continue; m += z; q += z * z; k++; } if (k < 8) return NaN; m /= k; return Math.sqrt(Math.max(0, q / k - m * m)); });
  if (eth) g('ethbtc30', t => eth.F.raw30[t] - btc.F.raw30[t]);
  g('altbtc30', t => { let s = 0, k = 0; own.forEach((o, i) => { if (i === P.ix.BTC) return; const z = o.F.raw30[t]; if (z === z) { s += z; k++; } }); return k >= 5 ? s / k - btc.F.raw30[t] : NaN; });
  g('avgibs', t => pa[t]);
  for (const k in MK) { const [l, h] = lohi(MK[k]); add('mkt ' + k + ' LOW', 'm' + k, P.coins.map(() => l), true); add('mkt ' + k + ' HIGH', 'm' + k, P.coins.map(() => h), true); }
  const flag = (k, fn) => { const o = new Uint8Array(T); for (let t = 0; t < T; t++) o[t] = fn(t) ? 1 : 0; add('mkt ' + k, 'b' + k, P.coins.map(() => o), true); };
  const wo = R.washFlag(P, .7, .2, false), mu = R.washFlag(P, .7, .2, true), dom = t => P.cal[t] % 100;
  const left = t => { const d = P.cal[t], y = Math.floor(d / 10000), m = Math.floor(d / 100) % 100; return new Date(Date.UTC(y, m, 0)).getUTCDate() - d % 100; };   // days left in the month, from the date itself
  flag('washout', t => wo[t]); flag('meltup', t => mu[t]);
  flag('saturday', t => R.weekday(P, t) === 6); flag('sunday', t => R.weekday(P, t) === 0); flag('monday', t => R.weekday(P, t) === 1); flag('friday', t => R.weekday(P, t) === 5);
  flag('monthstart', t => dom(t) <= 3); flag('monthend', t => left(t) <= 2);
  return { CN, CD, CF, MKT, own };
}
module.exports = { build };
if (require.main !== module) return;
const SH = +(process.argv[2] || 0);
const { CN, CD, CF, MKT, own } = build(Q.panel(process.env.CQ_SOURCE || 'bitfinex')), K = CN.length, tA = P.cal.findIndex(d => d >= Q.CONF_FROM);
// luck check: slide every condition in time by SH days. Own conditions inside the coin's life, market ones over the whole calendar.
if (SH) for (let c = 0; c < K; c++) { if (MKT[c]) { const s = Q.slide(P, [CD[c][0]], SH, true)[0]; CD[c] = P.coins.map(() => s); } else CD[c] = Q.slide(P, CD[c], SH, false); }
// returns above the coin's own normal day, per stage. Normal is measured over the days on which the coin could have had a signal.
const HZ = [1, 3, 7, 14], MAXH = 14, xo = [], xc = [];
for (const o of own) { const c = o.c, oc = nan(), cc = nan(), s0 = c.first + WU; for (let t = Math.max(1, s0); t <= c.last; t++) if (c.ok[t]) { cc[t] = o.r[t]; oc[t] = c.c[t] / c.o[t] - 1; }
  for (const [u, w] of [[0, tA], [tA, T]]) { let s = 0, k = 0, s2 = 0, k2 = 0; for (let t = u; t < w; t++) { if (cc[t] === cc[t]) { s += cc[t]; k++; } if (oc[t] === oc[t]) { s2 += oc[t]; k2++; } } const m = k ? s / k : 0, m2 = k2 ? s2 / k2 : 0; for (let t = u; t < w; t++) { cc[t] -= m; oc[t] -= m2; } }
  xo.push(oc); xc.push(cc); }
const sum = HZ.map(() => new Float64Array(T)), cnt = HZ.map(() => new Uint16Array(T));
function test(c1, c2) {
  for (const s of sum) s.fill(0); for (const c of cnt) c.fill(0); const A1 = CD[c1], A2 = c2 < 0 ? null : CD[c2];
  for (let i = 0; i < N; i++) { const a = A1[i], b = A2 ? A2[i] : null, oc = xo[i], cc = xc[i]; let last = -1e9;
    for (let t = 1; t < T; t++) { if (a[t - 1] && (!b || b[t - 1])) last = t; const age = t - last; if (age >= MAXH) continue; const r = age === 0 ? oc[t] : cc[t]; if (r !== r) continue; for (let h = 0; h < 4; h++) if (age < HZ[h]) { sum[h][t] += r; cnt[h][t]++; } } }
  const out = []; for (let h = 0; h < 4; h++) { const st = []; for (const [u, w] of [[0, tA], [tA, T]]) { let s = 0, q = 0, n = 0; for (let t = u; t < w; t++) if (cnt[h][t]) { const m = sum[h][t] / cnt[h][t]; s += m; q += m * m; n++; } const m = n ? s / n : 0, sd = n ? Math.sqrt(Math.max(0, q / n - m * m)) : 0; st.push({ n, m, t: n > 20 && sd > 0 ? m / sd * Math.sqrt(n) : 0 }); } out.push(st); }
  return out;
}
let ideas = 0, mx = 0; const TH = [2.5, 3, 3.5, 4], H1 = [0, 0, 0, 0], H2 = [0, 0, 0, 0], H3 = [0, 0, 0, 0], soft = [], strict = [];
for (let i = 0; i < K; i++) for (let j = -1; j < K; j++) { if (j >= 0 && (j <= i || CF[i] === CF[j])) continue; const r = test(i, j);
  for (let h = 0; h < 4; h++) { ideas++; const [a, b] = r[h]; if (a.n < 100) continue; const u = Math.abs(a.t), same = Math.sign(b.t) === Math.sign(a.t), ok2 = same && Math.abs(b.t) >= 2 && b.n >= 60; if (u > mx) mx = u;
    for (let q = 0; q < TH.length; q++) if (u >= TH[q]) { H1[q]++; if (ok2) { H2[q]++; if (a.t > 0) H3[q]++; } }
    const rec = { name: CN[i] + (j >= 0 ? ' + ' + CN[j] : ''), i, j, k: HZ[h], a, b };
    if (u >= 3 && ok2) soft.push(rec); if (u >= 4 && same && Math.abs(b.t) >= 2.5 && b.n >= 60) strict.push(rec); } }
console.log(`shift ${String(SH).padStart(4)}: conditions ${K}, ideas ${ideas} | STRICT (|t|>=4 in A, same sign and |t|>=2.5 in B): ${strict.length} | SOFT (3 and 2): ${soft.length} | |t| in A at least ${TH.join('/')}: ${H1.join('/')} ideas, of which confirmed at |t|>=2 in B: ${H2.join('/')}, of those buys: ${H3.join('/')} | biggest |t| in A ${mx.toFixed(2)}`);
const fmt = r => `${r.name.padEnd(58)} k${String(r.k).padEnd(2)} A: t ${r.a.t.toFixed(1).padStart(5)} ${(r.a.m * 1e4).toFixed(0).padStart(4)}bp/day n${String(r.a.n).padEnd(5)}| B: t ${r.b.t.toFixed(1).padStart(5)} ${(r.b.m * 1e4).toFixed(0).padStart(4)}bp/day n${r.b.n}`;
const outF = path.join(__dirname, 'results', 'miner_runs.json'); let runs = {}; try { runs = JSON.parse(fs.readFileSync(outF)); } catch (e) { }
runs[SH] = { ideas, conditions: K, strict: strict.length, soft: soft.length, H1, H2, H3, maxA: +mx.toFixed(2) }; fs.mkdirSync(path.dirname(outF), { recursive: true }); fs.writeFileSync(outF, JSON.stringify(runs, null, 1));
if (!SH) { const key = r => Math.abs(r.a.t) + Math.abs(r.b.t); soft.sort((x, y) => key(y) - key(x)); strict.sort((x, y) => key(y) - key(x));
  fs.writeFileSync(path.join(__dirname, 'results', 'miner_soft.json'), JSON.stringify(soft.map(r => ({ name: r.name, i: r.i, j: r.j, k: r.k, tA: +r.a.t.toFixed(2), bpA: +(r.a.m * 1e4).toFixed(1), nA: r.a.n, tB: +r.b.t.toFixed(2), bpB: +(r.b.m * 1e4).toFixed(1), nB: r.b.n, strict: strict.includes(r) })), null, 0));
  console.log('--- strict survivors'); for (const r of strict.slice(0, 40)) console.log(fmt(r)); console.log('--- soft survivors (top ' + Math.min(soft.length, +(process.env.TOP || 30)) + ' of ' + soft.length + ')'); for (const r of soft.slice(0, +(process.env.TOP || 30))) console.log(fmt(r)); }
