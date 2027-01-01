// 04_rules.js: the trend / volatility / step / Kelly rules against (a) holding 1x and (b) 1x at the same volatility (PLAN sections 5 and 6)
const L = require('./lf.js'), { pct, num, ymd, table } = L;
const RULES = ['H2', 'H3', 'T2c', 'T3c', 'T2h', 'T3h', 'V2c', 'V3c', 'V2h', 'V3h', 'B2c', 'B3c', 'B2h', 'B3h', 'STEP2', 'STEP3', 'KLAG'];
const TESTED = RULES.filter(r => r !== 'H2' && r !== 'H3');
const TEXT = { H2: 'always 2x (reference)', H3: 'always 3x (reference)', T2c: 'uptrend 2x, else cash', T3c: 'uptrend 3x, else cash', T2h: 'uptrend 2x, else 1x', T3h: 'uptrend 3x, else 1x',
  V2c: 'calm 2x, else cash', V3c: 'calm 3x, else cash', V2h: 'calm 2x, else 1x', V3h: 'calm 3x, else 1x', B2c: 'uptrend+calm 2x, else cash', B3c: 'uptrend+calm 3x, else cash', B2h: 'uptrend+calm 2x, else 1x', B3h: 'uptrend+calm 3x, else 1x',
  STEP2: 'ladder 2x/1x/1x/cash', STEP3: 'ladder 3x/2x/1x/cash', KLAG: "last decade's best constant leverage" };
const SER = {}; for (const k of [...L.YAHOO4, 'MKT']) SER[k] = L.series(k);
const PER = {}; for (const k in SER) PER[k] = L.periods(SER[k]);
const stCache = new Map();
const statesOf = (k, p) => { const key = k + JSON.stringify(p); if (!stCache.has(key)) stCache.set(key, L.states(SER[k], p)); return stCache.get(key); };
const posOf = (k, rule, p = L.PRIMARY) => rule === 'KLAG' ? L.klagPositions(SER[k]).pos : L.positions(SER[k], rule, p, statesOf(k, p));
let VARIANTS = 0; const TIMING = {}, LUCK = {};
// evaluate one rule variant on every series and period; o: {p, lag, costMult, slide}
function evaluate(rule, o = {}, keys = [...L.YAHOO4, 'MKT'], periods = null) {
  VARIANTS++; const out = {};
  for (const k of keys) {
    const S = SER[k]; let pos = posOf(k, rule, o.p || L.PRIMARY); if (o.slide) pos = L.slide(pos, o.slide);
    const run = L.runRule(S, pos, { lag: o.lag ?? 1, costMult: o.costMult ?? 1 }); out[k] = { run };
    for (const pn of periods || Object.keys(PER[k])) out[k][pn] = L.judge(S, run, PER[k][pn]);
  }
  for (const pn of periods || ['D', 'F', 'Dx', 'Fx']) out['POOL_' + pn] = L.pool(L.YAHOO4.filter(k => out[k]).map(k => ({ dates: PER[k][pn].map(t => SER[k].d[t]), d: out[k][pn].d })));
  return out;
}
console.log('# 04 Rules: trend, volatility, ladder, Kelly\n');
console.log('Timing: decided at the close of day t, traded at the close of day t+1. Cost 0.03% per side. Scored from day ' + L.WARM + ' of each series.');
console.log('DISCOVERY = to 2006-12-31, CONFIRMATION = 2007-2016. "Same risk" = the 1x fund at the constant leverage k that gives the rule\'s volatility in that period.\n');
for (const k in SER) console.log(`${k}: scored ${ymd(SER[k].d[L.WARM])} to ${ymd(SER[k].d[SER[k].n - 1])}` + Object.entries(PER[k]).map(([p, I]) => `, ${p} ${I.length} days`).join(''));

// ---------------------------------------------------------------- A. scoreboard
const BASE = {}; for (const r of RULES) BASE[r] = evaluate(r);
console.log('\n## A1. Headline: POOL (one number per day = average over SPX, NDX, R2K, SOX of rule minus the same-risk benchmark)\n');
console.log(table(['Rule', 'What', 'DISC diff/yr', 'DISC t', 'CONF diff/yr', 'CONF t', 'DISC t without 2000-02', 'CONF t without 2008', 'MKT 1927-79 t', 'MKT 1980-2006 t', 'MKT 2007-16 t'],
  RULES.map(r => { const b = BASE[r]; return [r, TEXT[r], pct(b.POOL_D.perYear), num(b.POOL_D.t), pct(b.POOL_F.perYear), num(b.POOL_F.t), num(b.POOL_Dx.t), num(b.POOL_Fx.t), num(b.MKT.OLD.tEq), num(b.MKT.D.tEq), num(b.MKT.F.tEq)]; })));
console.log('\n## A2. Same table, but against plain holding of the 1x fund: alpha per year and its t-value (regression on the 1x fund), per series\n');
console.log(table(['Rule', ...[...L.YAHOO4, 'MKT'].flatMap(k => [`${k} DISC`, `${k} CONF`]), 'MKT 1927-79'],
  RULES.map(r => [r, ...[...L.YAHOO4, 'MKT'].flatMap(k => [`${pct(BASE[r][k].D.alpha.perYear)} (${num(BASE[r][k].D.alpha.t, 1)})`, `${pct(BASE[r][k].F.alpha.perYear)} (${num(BASE[r][k].F.alpha.t, 1)})`]), `${pct(BASE[r].MKT.OLD.alpha.perYear)} (${num(BASE[r].MKT.OLD.alpha.t, 1)})`])));
console.log('\n## A3. Per series and period: the full numbers\n');
for (const k in SER) for (const pn of Object.keys(PER[k]).filter(p => p !== 'Dx' && p !== 'Fx')) {
  const I = PER[k][pn], one = BASE.H2[k][pn].one;
  console.log(`### ${k} ${pn === 'D' ? 'DISCOVERY' : pn === 'F' ? 'CONFIRMATION' : 'OLD'}: ${ymd(SER[k].d[I[0]])} to ${ymd(SER[k].d[I[I.length - 1]])}. Holding 1x: ${pct(one.cagr)} a year, volatility ${pct(one.vol)}, Sharpe ${num(one.sharpe)}, worst drop ${pct(one.maxdd)}\n`);
  console.log(table(['Rule', 'Return/yr', 'Vol', 'Sharpe', 'Worst drop', 'Days in 3x/2x/1x/cash', 'Switches/yr', 'Minus 1x /yr', 'Alpha/yr (t)', 'Same-risk k', 'Same-risk return/yr', 'Same-risk worst drop', 'Minus same-risk /yr', 't_eq'],
    RULES.map(r => { const j = BASE[r][k][pn]; return [r, pct(j.st.cagr), pct(j.st.vol), num(j.st.sharpe), pct(j.st.maxdd), r === 'KLAG' ? 'constant' : [3, 2, 1, 0].map(h => (j.share[h] * 100).toFixed(0)).join('/'), num(j.switches, 1), pct(j.st.cagr - j.one.cagr), `${pct(j.alpha.perYear)} (${num(j.alpha.t, 1)})`, num(j.k), pct(j.bs.cagr), pct(j.bs.maxdd), pct(j.eqPerYear), num(j.tEq)]; })) + '\n');
}
console.log('KLAG leverage chosen per decade: ' + Object.keys(SER).map(k => `${k}: ` + Object.entries(L.klagPositions(SER[k]).choice).map(([d, f]) => `${d}0s ${f}x`).join(', ')).join(' | '));

// ---------------------------------------------------------------- B. timing and costs
console.log('\n## B. Timing and costs: POOL t against the same-risk benchmark (DISC / CONF)\n');
{
  const V = [['primary (trade next close, cost x1)', {}], ['same close (optimistic)', { lag: 0 }], ['one bar later', { lag: 2 }], ['cost x2', { costMult: 2 }], ['cost x5', { costMult: 5 }], ['one bar later and cost x2', { lag: 2, costMult: 2 }]];
  const res = V.map(([, o]) => TESTED.map(r => Object.keys(o).length ? evaluate(r, o, L.YAHOO4, ['D', 'F']) : BASE[r]));
  console.log(table(['Rule', ...V.map(v => v[0])], TESTED.map((r, i) => [r, ...res.map(x => `${num(x[i].POOL_D.t, 1)} / ${num(x[i].POOL_F.t, 1)}`)])));
  TESTED.forEach((r, i) => { TIMING[r] = { cost2: res[3][i], late: res[2][i], lateCost2: res[5][i] }; });
}

// ---------------------------------------------------------------- C. neighbours
console.log('\n## C. Neighbour settings: POOL t against the same-risk benchmark (DISC / CONF). Primary: 200-day average, 20-day volatility, 1260-day median, 50th percentile\n');
{
  const NB = ['T3c', 'T3h', 'V3c', 'V3h', 'B3c', 'B3h', 'STEP3', 'STEP2'];
  const sets = [...[100, 150, 175, 200, 225, 250, 300].map(v => [`average ${v} days`, { ...L.PRIMARY, sma: v }, 'TBS']), ...[10, 15, 20, 25, 30, 40, 60].map(v => [`volatility ${v} days`, { ...L.PRIMARY, vw: v }, 'VBS']),
    ...[504, 1260, 2520, Infinity].map(v => [`median over ${v === Infinity ? 'all history' : v + ' days'}`, { ...L.PRIMARY, look: v }, 'VBS']), ...[0.4, 0.5, 0.6].map(v => [`calm = below the ${v * 100}th percentile`, { ...L.PRIMARY, q: v }, 'VBS'])];
  const rows = [];
  for (const [name, p, fam] of sets) rows.push([name, ...NB.map(r => { if (!fam.includes(r[0])) return ''; const e = evaluate(r, { p }, L.YAHOO4, ['D', 'F']); return `${num(e.POOL_D.t, 1)} / ${num(e.POOL_F.t, 1)}`; })]);
  console.log(table(['Setting', ...NB], rows));
}

// ---------------------------------------------------------------- D. luck check
console.log('\n## D. Luck check: every position series slid in time, whole scoreboard rerun\n');
{
  const SH = [250, 500, 750, 1000, 1250, 1500, 1750, 2000, 2500, 3000].flatMap(k => [k, -k]);
  const count = (get) => { let strict = 0, soft = 0; for (const r of TESTED) { const [d, f] = get(r); if (d >= 3.5 && f >= 2) strict++; if (d >= 2 && f >= 1) soft++; } return [strict, soft]; };
  const real = count(r => [BASE[r].POOL_D.t, BASE[r].POOL_F.t]), realS = L.YAHOO4.map(k => count(r => [BASE[r][k].D.tEq, BASE[r][k].F.tEq]));
  const slid = [], best = {}; for (const r of TESTED) best[r] = { d: [], f: [] };
  for (const sh of SH) { const E = {}; for (const r of TESTED) { E[r] = evaluate(r, { slide: sh }, L.YAHOO4, ['D', 'F']); VARIANTS--; best[r].d.push(E[r].POOL_D.t); best[r].f.push(E[r].POOL_F.t); }
    slid.push([sh, count(r => [E[r].POOL_D.t, E[r].POOL_F.t]), L.YAHOO4.map(k => count(r => [E[r][k].D.tEq, E[r][k].F.tEq]))]); }
  const sum = a => a.reduce((s, v) => s + v, 0);
  console.log(`Strict pass = POOL t at least 3.5 in DISCOVERY and at least 2.0 in CONFIRMATION. Soft = 2.0 and 1.0. ${TESTED.length} rules.\n`);
  console.log(table(['Run', 'POOL strict passes', 'POOL soft passes', 'Per-series strict (4 x 15)', 'Per-series soft (4 x 15)'],
    [['REAL', real[0], real[1], sum(realS.map(x => x[0])), sum(realS.map(x => x[1]))], ...slid.map(([sh, c, cs]) => [`slid ${sh > 0 ? '+' : ''}${sh} days`, c[0], c[1], sum(cs.map(x => x[0])), sum(cs.map(x => x[1]))])]));
  console.log('\nPer rule: the real POOL t against the 20 slid runs\n');
  console.log(table(['Rule', 'Real DISC t', 'Slid DISC t: lowest / median / highest', 'Slid runs at or above real', 'Real CONF t', 'Slid CONF t: lowest / median / highest', 'Slid runs at or above real'],
    TESTED.map(r => { const q = a => { const s = [...a].sort((x, y) => x - y); return `${num(s[0], 1)} / ${num((s[9] + s[10]) / 2, 1)} / ${num(s[19], 1)}`; }; const b = BASE[r];
      return [r, num(b.POOL_D.t), q(best[r].d), best[r].d.filter(v => v >= b.POOL_D.t).length, num(b.POOL_F.t), q(best[r].f), best[r].f.filter(v => v >= b.POOL_F.t).length]; })));
  for (const r of TESTED) LUCK[r] = [best[r].d.filter(v => v >= BASE[r].POOL_D.t).length, best[r].f.filter(v => v >= BASE[r].POOL_F.t).length];
}

// ---------------------------------------------------------------- E. peek test
console.log('\n## E. Peek test: every position series rebuilt on data cut short at 8 dates, compared over the last 300 days before each cut\n');
{
  let checked = 0, bad = 0;
  for (const k in SER) { const S = SER[k]; for (let i = 0; i < 8; i++) { const c = Math.floor(S.n * (0.3 + 0.65 * i / 8)), Sc = L.truncate(S, c + 1), st = L.states(Sc);
    for (const r of TESTED) { const full = posOf(k, r), part = r === 'KLAG' ? L.klagPositions(Sc).pos : L.positions(Sc, r, L.PRIMARY, st);
      for (let t = Math.max(0, c - 300); t <= c; t++) { checked++; const a = full[t], b = part[t]; if (!((a !== a && b !== b) || Math.abs(a - b) < 1e-9)) bad++; } } } }
  console.log(`Checked ${checked} values, mismatches ${bad}.`);
}

// ---------------------------------------------------------------- F. the bear markets, rule by rule
console.log('\n## F. Bear markets (every fall of 30% or more in the 1x series): return from the 1x peak to the 1x trough\n');
console.log('Same-risk = 1x at the constant leverage that matches the rule\'s volatility over all scored days. "Rule lost less" counts the episodes.\n');
{
  const SHOW = ['T2c', 'T3c', 'V3c', 'B3c', 'STEP2', 'STEP3']; const tally = {}; for (const r of SHOW) tally[r] = [0, 0, 0];
  for (const k in SER) { const S = SER[k], eps = L.drawdowns(S, S.r, 1, 0.3).filter(e => e.pkT >= L.WARM), all = L.idx(S, 0, 99999999), rows = [];
    const ret = (x, e) => { let v = 1; for (let t = e.pkT + 1; t <= e.trT; t++) v *= 1 + x[t]; return v - 1; };
    for (const e of eps) { const row = [`${ymd(e.peak)} to ${ymd(e.trough)}`, pct(ret(S.r, e)), pct(ret(L.levRet(S, 2), e)), pct(ret(L.levRet(S, 3), e))];
      for (const r of SHOW) { const run = BASE[r][k].run, b = L.eqVol(S, run.r, all), a = ret(run.r, e), bb = ret(b.r, e); row.push(`${pct(a)} vs ${pct(bb)}`); tally[r][0]++; if (a > bb) tally[r][1]++; if (a > ret(S.r, e)) tally[r][2]++; }
      rows.push(row); }
    console.log(`### ${k}\n`); console.log(table(['1x peak to trough', '1x', '2x fund', '3x fund', ...SHOW.map(r => `${r} vs same-risk`)], rows) + '\n'); }
  console.log(table(['Rule', 'Bear markets', 'Rule lost less than same-risk', 'Rule lost less than plain 1x'], SHOW.map(r => [r, tally[r][0], tally[r][1], tally[r][2]])));
  // the weaker claim of PLAN section 6: is the rule's worst drop shallower than the same-risk benchmark's, period by period?
  { const cells = []; for (const k in SER) for (const pn of Object.keys(PER[k]).filter(p => p !== 'Dx' && p !== 'Fx')) cells.push([k, pn]);
    console.log('\n### Worst drop of the rule against the worst drop of its same-risk benchmark, over the ' + cells.length + ' series-periods of section A3\n');
    console.log(table(['Rule', 'Series-periods', 'Rule\'s worst drop was shallower', 'Shallower in DISCOVERY and CONFIRMATION on (of SPX, NDX, R2K, SOX)', 'Average worst drop: rule', 'Average worst drop: same-risk'],
      RULES.filter(r => r[0] !== 'H').map(r => { let n = 0, a = 0, b = 0; for (const [k, pn] of cells) { const j = BASE[r][k][pn]; if (j.st.maxdd > j.bs.maxdd) n++; a += j.st.maxdd; b += j.bs.maxdd; }
        const both = L.YAHOO4.filter(k => ['D', 'F'].every(pn => BASE[r][k][pn].st.maxdd > BASE[r][k][pn].bs.maxdd));
        return [r, cells.length, n, both.length + (both.length ? ' (' + both.join(', ') + ')' : ''), pct(a / cells.length), pct(b / cells.length)]; })) + '\n'); }
  console.log('\nThe same bear market seen through several correlated indexes is not several events. The 19 rows are about nine separate bear markets: 1929-32, 1968-70, 1973-74, 1987, 1990, 1995-96 (semiconductors), 1997-98, 2000-02 and 2007-09.');
}
// ---------------------------------------------------------------- G. for someone who would otherwise sit in the leveraged fund all the time (descriptive)
console.log('\n## G. All scored days of each series: sitting in the fund against each rule (descriptive, no pass mark)\n');
{
  const SHOW = ['1x', 'H2', 'T2c', 'T2h', 'V2c', 'B2c', 'STEP2', 'H3', 'T3c', 'T3h', 'V3c', 'B3c', 'STEP3', 'KLAG'];
  for (const k in SER) { const S = SER[k], I = L.idx(S, 0, 99999999), rows = [];
    for (const r of SHOW) { const x = r === '1x' ? S.r : BASE[r][k].run.r, st = L.stats(S, x, I), dd = L.drawdowns(S, x, L.WARM, 0); let uw = 0, uwFrom = 0, open = false;
      for (const e of dd) { let y = 0; for (let t = e.pkT + 1; t <= (e.recT ?? S.n - 1); t++) y += S.yf[t]; if (y > uw) { uw = y; uwFrom = e.peak; open = e.recT === null; } }
      const held = r === '1x' ? null : BASE[r][k].run.held; let lev = 0; if (held) { for (const t of I) lev += held[t]; lev /= I.length; }
      rows.push([r, r === '1x' ? 'hold the 1x fund' : TEXT[r], pct(st.cagr), pct(st.vol), num(st.sharpe), pct(st.maxdd), `${num(uw, 1)}${open ? '+' : ''} (from ${ymd(uwFrom)})`, '$' + (1 + st.total).toFixed(st.total < 10 ? 2 : 0), held ? num(lev, 2) : '1.00']); }
    console.log(`### ${k}: ${ymd(S.d[I[0]])} to ${ymd(S.d[I[I.length - 1]])}\n`);
    console.log(table(['Rule', 'What', 'Return/yr', 'Vol', 'Sharpe', 'Worst drop', 'Longest time under water, years', '$1 became', 'Average leverage'], rows) + '\n'); }
  console.log('A "+" after the years means the fund was still under water on the last day.');
}
// ---------------------------------------------------------------- H. the scoreboard in the START_HERE format
console.log('\n## H. Scoreboard (POOL against the same-risk benchmark; pass mark: DISCOVERY t at least 3.5 and CONFIRMATION t at least 2.0, plus marks 2-6 of PLAN section 6)\n');
console.log(table(['Rule', 'What', 'Discovery t', 'Confirmation t', 'Confirmation t without 2008', '1927-79 t (MKT)', 'Luck: slid runs at or above real, of 20 (disc / conf)', 'After costs, minus same-risk per year (disc / conf)', 'Double cost t (disc / conf)', 'One bar late t (disc / conf)', 'Result'],
  TESTED.map(r => { const b = BASE[r], x = TIMING[r], strict = b.POOL_D.t >= 3.5 && b.POOL_F.t >= 2, soft = b.POOL_D.t >= 2 && b.POOL_F.t >= 1;
    return [r, TEXT[r], num(b.POOL_D.t), num(b.POOL_F.t), num(b.POOL_Fx.t), num(b.MKT.OLD.tEq), `${LUCK[r][0]} / ${LUCK[r][1]}`, `${pct(b.POOL_D.perYear)} / ${pct(b.POOL_F.perYear)}`, `${num(x.cost2.POOL_D.t, 1)} / ${num(x.cost2.POOL_F.t, 1)}`, `${num(x.late.POOL_D.t, 1)} / ${num(x.late.POOL_F.t, 1)}`, strict ? 'meets mark 1' : soft ? 'suggestive' : 'FAIL']; })));
console.log(`\nRule variants evaluated in this file (rule x setting x timing x cost): ${VARIANTS}. t-values computed, luck runs included: ${L.tests()}.`);
