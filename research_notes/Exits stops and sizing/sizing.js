// node sizing.js -> out/sizing.json : the 7 sizing designs per entry, each against a fixed amount on the same exit (see PLAN.md, "Sizing")
const L = require('./lib.js'), fs = require('fs'), path = require('path');
const OUT = process.env.EX_OUT || path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const MK = L.panel(), T = MK[0].T, mc0 = L.mcount(MK), cs = L.Q.cash(), out = {};
const DES = [['FIX_TN', 'time', 'fixed amount, sell after N days', 0], ['FIX_A2', 'time', 'fixed amount, 2-ATR stop, else sell after N days', 1],
  ['ER_A2', 'sizing', 'equal risk: stake x min(3, 4% / stop distance), 2-ATR stop, else N days', 1], ['VOL_TN', 'sizing', 'volatility scaled: stake x min(3, 1.5% / 20-day volatility), sell after N days', 0],
  ['KELLY_ROLL', 'sizing', 'rolling half-Kelly leverage (last 750 days, 0 to 2), sell after N days', 0],
  ['ADDW1', 'sizing', 'add one unit at +1R, sell all after N days', 0], ['ADDW2', 'sizing', 'add a unit at +1R and at +2R, sell all after N days', 0],
  ['ADDL1', 'sizing', 'add one unit at -1R, sell all after N days', 0], ['ADDL2', 'sizing', 'add a unit at -1R and at -2R, sell all after N days', 0]].map(([id, group, words, b]) => ({ id, group, words, b }));
function run(entry, cm) { const N = L.BASE_N[entry], sig = L.signalsFor(entry, MK), mc = entry === 'random' ? mc0.map(x => x * L.SEEDS.length) : mc0;
  const tm = [], te = []; for (let i = 0; i < MK.length; i++) for (const t of sig[i]) if (L.validEntry(MK[i], t + 1) && mc[t + 1] > 0) { tm.push(i); te.push(t + 1); }
  const n = tm.length, R = { n, tm: Int32Array.from(tm), te: Int32Array.from(te), T, ret: [], days: [], pE: [], pS: [], w: [] };
  for (const d of DES) { R.ret.push(new Float32Array(n)); R.days.push(new Int16Array(n)); R.pE.push(new Float64Array(T)); R.pS.push(new Float64Array(T)); R.w.push(null); }
  const tN = L.compile({ id: 't', cap: N }), a2 = L.compile({ id: 's', cap: N, stop: { t: 'a', v: 2 } }), wER = new Float32Array(n), wV = new Float32Array(n);
  for (let k = 0; k < n; k++) { const M = MK[tm[k]], e = te[k], st = 1 / mc[e], E = M.o[e], sink = i => M.cls === 'etf' ? R.pE[i] : R.pS[i]; let r;
    const put = (i, r) => { R.ret[i][k] = r[0]; R.days[i][k] = r[1]; };
    put(0, L.simulate(M, e, tN, cm, false, st, sink(0), cs)); put(1, L.simulate(M, e, a2, cm, false, st, sink(1), cs));
    wER[k] = Math.min(3, 0.04 / (2 * M.atr14[e - 1] / E)); put(2, L.simulate(M, e, a2, cm, false, st * wER[k], sink(2), cs));
    wV[k] = Math.min(3, 0.015 / M.vol20[e - 1]); put(3, L.simulate(M, e, tN, cm, false, st * wV[k], sink(3), cs));
    put(5, L.simulateAdd(M, e, N, 1, 1, cm, st, sink(5), cs)); put(6, L.simulateAdd(M, e, N, 1, 2, cm, st, sink(6), cs)); put(7, L.simulateAdd(M, e, N, -1, 1, cm, st, sink(7), cs)); put(8, L.simulateAdd(M, e, N, -1, 2, cm, st, sink(8), cs)); }
  R.w[2] = wER; R.w[3] = wV;
  // rolling half-Kelly on the account of the fixed-amount base: leverage for day t from days t-750..t-1; 1 until there are 750 days of record
  const p0 = L.sumSeries(R.pE[0], R.pS[0]), lev = new Float64Array(T).fill(1); let first = 0; while (first < T && p0[first] === 0) first++;
  let s = 0, q = 0; for (let t = first; t < T; t++) { if (t - first >= 750) { const m = s / 750, v = q / 750 - m * m; lev[t] = v > 0 ? Math.min(2, Math.max(0, 0.5 * m / v)) : 1; } s += p0[t]; q += p0[t] * p0[t]; if (t - first >= 750) { s -= p0[t - 750]; q -= p0[t - 750] * p0[t - 750]; } }
  for (let t = 0; t < T; t++) { R.pE[4][t] = lev[t] * R.pE[0][t]; R.pS[4][t] = lev[t] * R.pS[0][t]; } R.ret[4] = R.ret[0]; R.days[4] = R.days[0]; R.w[4] = Float32Array.from(R.te, e => lev[e]);
  const S = L.summarize(R, DES, 0, entry, { baseOf: DES.map(d => d.b) });
  // static Kelly: leverage = mean/variance of the base account on the discovery period, applied to the confirmation period (compounded)
  const P = L.periods(entry, T), A = L.acct(p0, ...P.disc), f = A.mean / (A.sd * A.sd), kelly = { f, rows: [] };
  for (const [name, lv] of [['as tested (1x)', 1], ['quarter Kelly', f / 4], ['half Kelly', f / 2], ['full Kelly', f], ['double Kelly', 2 * f]]) { let eq = 1, pk = 1, dd = 0, dead = false; for (let t = P.conf[0]; t < P.conf[1]; t++) { eq *= 1 + lv * p0[t]; if (eq <= 0) { dead = true; break; } if (eq > pk) pk = eq; if (eq / pk - 1 < dd) dd = eq / pk - 1; }
    kelly.rows.push({ name, lev: lv, growth: dead ? -100 : (Math.pow(eq, 252 / (P.conf[1] - P.conf[0])) - 1) * 100, dd: dead ? -100 : dd * 100, dead }); }
  return { S, kelly, trades: n, levMean: lev.slice(P.disc[0]).reduce((a, b) => a + b, 0) / (T - P.disc[0]) }; }
for (const entry of ['random', 'dip', 'trend']) { const m = run(entry, 1), c2 = run(entry, 2);
  const verdicts = m.S.map((s, i) => DES[i].group === 'time' ? 'BASE' : L.verdict(s, c2.S[i], s, m.S[DES[i].b]));
  out[entry] = { trades: m.trades, main: m.S, cost2: c2.S, verdicts, kelly: m.kelly, levMean: m.levMean };
  console.log(entry, 'trades', m.trades, m.S.map((s, i) => `${s.id} ${DES[i].group === 'time' ? '' : (+s.t).toFixed(1)}`).join(' | ')); }
fs.writeFileSync(path.join(OUT, 'sizing.json'), JSON.stringify(out));
