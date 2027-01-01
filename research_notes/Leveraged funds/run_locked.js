// run_locked.js FROM TO   (dates as yyyymmdd; defaults 20170101 99999999)
// Runs the three frozen rules of RESULTS.md, exactly as frozen, on any date range. No setting can be changed from the command line.
//   Rule 1  TREND GATE  (T2c / T3c):   hold the 2x / 3x fund only while the 1x fund closed above its 200-day average; otherwise cash.
//   Rule 2  LADDER      (STEP2 / STEP3): uptrend and calm: top rung; exactly one of the two: middle rung; neither: cash.
//   Rule 3  WASHOUT ADD-ON (W2 / W3):  hold the 1x fund; hold the 2x / 3x fund instead for 3 days after a washout day.
// Part 1 uses the synthetic funds (index total return, T-bill + 0.5% financing, 0.95% fee), traded at the next close.
// Part 2 uses the real funds through the shared engine yq.run: decided at the close, traded at the next open, 0.03% per side.
// For the locked years the coordinator fetches without YQ_END and sets YQ_SET=lock; earlier bars are then used only as warm-up.
const L = require('./lf.js'), { Q, pct, num, ymd, table } = L, W = require('./wash.js');
const FROM = +(process.argv[2] || 20170101), TO = +(process.argv[3] || 99999999);
console.log(`# Frozen rules, ${ymd(FROM)} to ${TO === 99999999 ? 'the last bar' : ymd(TO)} (data set: ${Q.SET})\n`);
const row = (name, j) => [name, pct(j.st.cagr), pct(j.st.vol), num(j.st.sharpe), pct(j.st.maxdd), pct(j.st.cagr - j.one.cagr), `${pct(j.alpha.perYear)} (${num(j.alpha.t, 1)})`, num(j.k), pct(j.bs.cagr), pct(j.bs.maxdd), pct(j.eqPerYear), num(j.tEq)];
const HEAD = ['Rule', 'Return/yr', 'Vol', 'Sharpe', 'Worst drop', 'Minus 1x /yr', 'Alpha/yr (t)', 'Same-risk k', 'Same-risk return/yr', 'Same-risk worst drop', 'Minus same-risk /yr', 't_eq'];
const RULES = ['H2', 'H3', 'T2c', 'T3c', 'STEP2', 'STEP3'];

// ------------------------------------------------------------ Part 1a: synthetic funds, trend gate and ladder
console.log('## Part 1a. Synthetic funds: trend gate and ladder (decided at the close, traded at the next close)\n');
{
  const poolD = {}; for (const r of RULES) poolD[r] = [];
  for (const k of L.YAHOO4) {
    const S = L.series(k), I = L.idx(S, FROM, TO); if (I.length < 60) { console.log(`${k}: fewer than 60 scored days in this range, skipped.\n`); continue; }
    const st = L.states(S), one = L.stats(S, S.r, I), rows = [];
    for (const r of RULES) { const j = L.judge(S, L.runRule(S, L.positions(S, r, L.PRIMARY, st)), I); rows.push(row(r, j)); poolD[r].push({ dates: I.map(t => S.d[t]), d: j.d }); }
    console.log(`### ${k} (${S.label}): ${ymd(S.d[I[0]])} to ${ymd(S.d[I[I.length - 1]])}. Holding 1x: ${pct(one.cagr)} a year, volatility ${pct(one.vol)}, Sharpe ${num(one.sharpe)}, worst drop ${pct(one.maxdd)}\n`);
    console.log(table(HEAD, rows) + '\n');
  }
  console.log('POOL (one number per day: average over the series of rule minus same-risk 1x): ' + RULES.filter(r => r[0] !== 'H' && poolD[r].length).map(r => { const p = L.pool(poolD[r]); return `${r} ${pct(p.perYear)} a year, t ${num(p.t)}`; }).join('; ') + '\n');
}
// ------------------------------------------------------------ Part 1b: ETF-built funds, washout add-on
console.log('## Part 1b. ETF-built synthetic funds: washout add-on (decided at the close, switched at the next open, back to 1x at the open 3 days later)\n');
{
  const w = W.washout(7), poolD = { W2: [], W3: [] }, rows = [];
  for (const s of W.ETFS) { const S = W.etf(s), I = L.idx(S, FROM, TO, [], 3); if (I.length < 60) continue;
    for (const [r, lev] of [['W2', 2], ['W3', 3]]) { const j = L.judge(S, W.run(S, W.want(w, lev, 3), 'open'), I); rows.push(row(`${r} on ${s}`, j)); poolD[r].push({ dates: I.map(t => S.d[t]), d: j.d }); } }
  if (rows.length) { console.log(table(HEAD, rows) + '\n'); console.log('POOL: ' + ['W2', 'W3'].map(r => { const p = L.pool(poolD[r]); return `${r} ${pct(p.perYear)} a year against same-risk 1x, t ${num(p.t)}`; }).join('; ') + '\n'); }
  else console.log('No ETF has 60 scored days in this range.\n');
}
// ------------------------------------------------------------ Part 2: the real funds through yq.run
console.log('## Part 2. Real funds (yq.run: decided at the close, traded at the next open, 0.03% per side, idle cash earns T-bills)\n');
{
  const C = Q.cal(), T = C.length, FAM = [['SPY', 'SSO', 'UPRO'], ['QQQ', 'QLD', 'TQQQ'], ['IWM', 'UWM', 'TNA'], ['SOXX', null, 'SOXL']];
  const first = s => { const a = Q.aligned(s); let t = 0; while (t < T && !a.ok[t]) t++; return t; };
  const wash = W.washout(7), poolD = {}, rows = [];
  for (const [one, two, three] of FAM) {
    for (const s of [one, two, three]) if (s) { if (!Q.aligned(s)) throw new Error('no data for ' + s); Q.aligned(s).cost = L.COST; }      // the leveraged ETFs are not in universe.js: give them the ETF cost
    // the two states, from the 1x ETF's dividend-adjusted closes, with exactly the code used on the synthetic series
    const a = Q.aligned(one), t0 = first(one), d = [], r = [], rf = []; for (let t = t0; t < T; t++) { d.push(C[t]); r.push(t === t0 ? 0 : a.x[t] / a.x[t - 1] - 1); rf.push(0); }
    const st = L.states(L.custom(one, one, d, r, rf)), U = t => t >= t0 ? st.U[t - t0] : NaN, Cm = t => t >= t0 ? st.C[t - t0] : NaN;
    const fund = { 1: one, 2: two, 3: three };
    const build = (posAt) => { const Wt = {}; for (const f of [1, 2, 3]) if (fund[f]) Wt[fund[f]] = new Float64Array(T); for (let t = 0; t < T; t++) { const p = posAt(t); if (p > 0 && fund[p]) Wt[fund[p]][t] = 1; } return Wt; };
    const rulePos = name => t => { const u = U(t), c = Cm(t); return u === u && c === c ? L.RULES[name](u === 1, c === 1) : 1; };
    const boost = t => (wash[t] || (t > 0 && wash[t - 1]) || (t > 1 && wash[t - 2]));
    const defs = [['H2', [two], t => 2], ['H3', [three], t => 3], ['T2c', [two], rulePos('T2c')], ['T3c', [three], rulePos('T3c')], ['STEP2', [two], rulePos('STEP2')], ['STEP3', [two, three], rulePos('STEP3')],
      ['W2', [two], t => boost(t) ? 2 : 1], ['W3', [three], t => boost(t) ? 3 : 1]];
    for (const [name, needs, posAt] of defs) {
      if (needs.some(s => !s)) { rows.push([`${name} ${one}`, `no real ${needs.includes(two) && !two ? '2x' : '3x'} fund on this index`, '', '', '', '', '', '', '', '', '', '', '']); continue; }
      const start = Math.max(FROM, ...needs.map(s => C[Math.min(T - 1, first(s) + 3)]), C[Math.min(T - 1, t0 + L.WARM)]), o = { from: start, to: TO };
      const res = Q.run(build(posAt), o); if (res.r.length < 60) { rows.push([`${name} ${one}`, 'fewer than 60 days', '', '', '', '', '', '', '', '', '', '', '']); continue; }
      const hold = Q.hold(one, o), sd = x => { let s = 0, q = 0; for (const v of x) { s += v; q += v * v; } return Math.sqrt(q / x.length - (s / x.length) ** 2); }, k = sd(res.r) / sd(hold.r);
      const bench = Q.run({ [one]: new Float64Array(T).fill(k) }, o), diff = Array.from(res.r, (v, i) => v - bench.r[i]), tt = L.tOf(diff), s1 = Q.stats(res), sh = Q.stats(hold), sb = Q.stats(bench), al = Q.alpha(res, hold);
      rows.push([`${name} ${one}`, `${ymd(res.d[0])} to ${ymd(res.d[res.d.length - 1])}`, s1.cagr + '%', s1.vol + '%', num(s1.sharpe), s1.maxdd + '%', `${sh.cagr}% / ${sh.maxdd}%`, `${al.alphaYr}% (${al.t})`, num(k), sb.cagr + '%', sb.maxdd + '%', pct(tt.mean * 252), num(tt.t)]);
      if (name[0] !== 'H') (poolD[name] = poolD[name] || []).push({ dates: Array.from(res.d), d: diff });
    }
  }
  console.log(table(['Rule and 1x ETF', 'Scored', 'Return/yr', 'Vol', 'Sharpe', 'Worst drop', 'Holding 1x: return / worst drop', 'Alpha/yr (t)', 'Same-risk k', 'Same-risk return/yr', 'Same-risk worst drop', 'Minus same-risk /yr', 't_eq'], rows));
  console.log('\nFunds: ' + FAM.map(f => f.filter(Boolean).join('/')).join(', ') + '. Same-risk = the 1x ETF at constant weight k (borrowing at T-bill + 0.5% when k is above 1), k chosen to match the rule\'s volatility.');
  console.log('POOL (one number per day): ' + Object.keys(poolD).map(r => { const p = L.pool(poolD[r]); return `${r} ${pct(p.perYear)} a year, t ${num(p.t)}`; }).join('; '));
  // peek test of the Part 2 weights with the shared tool
  const lk = Q.leak(() => { const out = {}; for (const [one] of FAM) { const a = Q.aligned(one), t0 = first(one), d = [], r = [], rf = []; for (let t = t0; t < T; t++) { d.push(C[t]); r.push(t === t0 ? 0 : a.x[t] / a.x[t - 1] - 1); rf.push(0); } const st = L.states(L.custom(one, one, d, r, rf)); for (const nm of ['T3c', 'STEP3', 'STEP2']) { const w = new Float64Array(T); for (let t = t0; t < T; t++) { const u = st.U[t - t0], c = st.C[t - t0]; w[t] = u === u && c === c ? L.RULES[nm](u === 1, c === 1) : 1; } out[one + nm] = w; } } const ws = W.washout(7); out.W = Float64Array.from(ws); return out; });
  console.log(`Peek test (yq.leak) on the Part 2 signals: checked ${lk.checked}, mismatches ${lk.mismatches}.`);
}
