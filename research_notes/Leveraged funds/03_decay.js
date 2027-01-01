// 03_decay.js: what daily leverage does by itself (PLAN section 4). Descriptive: no rule is tested here.
const L = require('./lf.js'), { pct, num, ymd, table } = L;
const ALL = [...L.YAHOO4, 'MKT'];
console.log('# 03 Decay, crashes and the conditions under which leverage paid\n');

// ---- A. buy and hold, full history
console.log('## A. Buy and hold over the full history of each series (after financing and fee)\n');
{
  const rows = [];
  for (const k of ALL) { const S = L.series(k), I = []; for (let t = 1; t < S.n; t++) I.push(t);
    for (const f of [1, 2, 3]) { const st = L.stats(S, L.levRet(S, f), I); rows.push([k, f + 'x', ymd(S.d[0]), pct(st.cagr), pct(st.vol), num(st.sharpe), pct(st.maxdd), '$' + (1 + st.total).toFixed(st.total < 10 ? 2 : 0)]); } }
  console.log(table(['Series', 'Fund', 'From', 'Return/yr', 'Volatility', 'Sharpe', 'Worst drop', '$1 became'], rows));
}

// ---- A2. what the borrowing and the fee cost, decade by decade
console.log('\n## A2. Financing and fee per year, by decade (T-bill + 0.5% on the borrowed part, plus 0.95%)\n');
{
  const rows = [];
  for (const k of ['MKT', 'SPX']) { const S = L.series(k), dec = {}; for (let t = 1; t < S.n; t++) { const d = Math.floor(S.d[t] / 100000) * 10; dec[d] = dec[d] || { rf: 0, y: 0 }; dec[d].rf += S.rf[t]; dec[d].y += S.yf[t]; }
    for (const d in dec) { const tb = dec[d].rf / dec[d].y; rows.push([k, d + 's', pct(tb, 2), pct(tb + L.SPREAD + L.FEE, 2), pct(2 * (tb + L.SPREAD) + L.FEE, 2)]); } }
  console.log(table(['Rates from', 'Decade', 'Average T-bill rate', 'Cost of the 2x fund per year', 'Cost of the 3x fund per year'], rows));
  console.log('\nThe cost is paid on the fund\'s own value every year, whatever the index does.');
}

// ---- B. decay by volatility regime
const yrsBetween = (S, a, b) => { let y = 0; for (let t = a + 1; t <= b; t++) y += S.yf[t]; return y; };
const BUCKETS = [[0, .10, 'under 10%'], [.10, .15, '10-15%'], [.15, .20, '15-20%'], [.20, .30, '20-30%'], [.30, .40, '30-40%'], [.40, 9, 'over 40%']];
function decay(S, win, f) {
  const x = L.levRet(S, f), out = BUCKETS.map(() => ({ n: 0, r1: 0, rf: 0, pure: 0, ahead: 0, lg: 0, th: 0, y: 0, gaps: [] }));
  for (let a = 1; a + win <= S.n; a += win) {
    let p1 = 1, pf = 1, pp = 1, s = 0, q = 0, yrs = 0;
    for (let t = a; t < a + win; t++) { p1 *= 1 + S.r[t]; pf *= 1 + x[t]; pp *= Math.max(0, 1 + f * S.r[t]); s += S.r[t]; q += S.r[t] * S.r[t]; yrs += S.yf[t]; }
    const vol = Math.sqrt((q / win - (s / win) ** 2) * win / yrs), b = out[BUCKETS.findIndex(([lo, hi]) => vol >= lo && vol < hi)];
    b.n++; b.r1 += p1 - 1; b.rf += pf - 1; b.pure += pp - 1; if (pf - 1 > f * (p1 - 1)) b.ahead++;
    b.lg += Math.log(Math.max(pp, 1e-12)) - f * Math.log(p1); b.th += -(f * f - f) / 2 * (q / win - (s / win) ** 2) * win; b.y += yrs; b.gaps.push(pf - 1 - f * (p1 - 1));
  }
  return out;
}
for (const [win, name] of [[252, 'one-year (252-day)'], [21, 'one-month (21-day)']]) {
  console.log(`\n## B. Decay by volatility regime, ${name} windows that do not overlap\n`);
  console.log('Gap = fund return minus L times the 1x return over the same window. It splits into a compounding part (daily reset, no costs) and a cost part (financing + fee).');
  console.log('Decay per year = log growth of a cost-free daily-reset fund minus L times the log growth of the index: the pure price of resetting every day. Textbook decay = -(L x L - L)/2 x variance.\n');
  for (const f of [3, 2]) for (const k of ALL) {
    const S = L.series(k), d = decay(S, win, f);
    console.log(`### ${f}x fund on ${k}\n`);
    const med = a => { const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
    console.log(table(['Volatility of the window', 'Windows', 'Avg 1x return', `Avg ${f} x that`, `Avg ${f}x fund`, 'Avg gap', 'Median gap', 'Compounding part', 'Cost part', `Fund beat ${f} x index`, 'Decay per year (log, before costs)', 'Textbook decay'],
      d.map((b, i) => b.n ? [BUCKETS[i][2], b.n, pct(b.r1 / b.n), pct(f * b.r1 / b.n), pct(b.rf / b.n), pct((b.rf - f * b.r1) / b.n), pct(med(b.gaps)), pct((b.pure - f * b.r1) / b.n), pct((b.rf - b.pure) / b.n), pct(b.ahead / b.n, 0), pct(b.lg / b.y), pct(b.th / b.y)] : [BUCKETS[i][2], 0, '', '', '', '', '', '', '', '', '', ''])) + '\n');
  }
}

// ---- C. the bear markets in full
console.log('\n## C. Every fall of 30% or more in a 1x series: what the 2x and 3x funds did to someone who bought at the top\n');
console.log('Depth = lowest value against the purchase at the 1x peak. Back to even = first day the fund was worth the purchase price again.\n');
for (const k of ALL) {
  const S = L.series(k), eps = L.drawdowns(S, S.r, 1, 0.3), rows = [];
  for (const e of eps) for (const f of [1, 2, 3]) {
    const x = L.levRet(S, f); let v = 1, lo = 1, loT = e.pkT, back = null;
    for (let t = e.pkT + 1; t < S.n; t++) { v *= 1 + x[t]; if (v < lo && back === null) { lo = v; loT = t; } if (v >= 1 && t > loT && lo < 1 && back === null) back = t; }
    let atTrough = 1; for (let t = e.pkT + 1; t <= e.trT; t++) atTrough *= 1 + x[t];
    rows.push([f === 1 ? `${ymd(e.peak)} to ${ymd(e.trough)}` : '', f + 'x', pct(atTrough - 1), pct(lo - 1), ymd(S.d[loT]), back ? ymd(S.d[back]) : 'not by ' + ymd(S.d[S.n - 1]), back ? num(yrsBetween(S, e.pkT, back), 1) : `over ${num(yrsBetween(S, e.pkT, S.n - 1), 1)}`, back ? '' : pct(v - 1)]);
  }
  console.log(`### ${k} (${S.label})\n`);
  console.log(table(['1x peak to 1x trough', 'Fund', 'Return peak to trough', 'Deepest point', 'On', 'Back to even', 'Years under water', 'Still down at the end'], rows) + '\n');
}

// ---- C2. the two crashes on the same dates for every series
console.log('\n## C2. 2000-2002 and 2008 on the same dates for every series (bought at the close of the first date)\n');
console.log('Back to even = first day after the end of the window on which the fund was worth the purchase price again.\n');
for (const [nm, from, to] of [['2000-03-24 to 2002-10-09 (dot-com bust)', 20000324, 20021009], ['2007-10-09 to 2009-03-09 (financial crisis)', 20071009, 20090309]]) {
  const rows = [];
  for (const k of ALL) { const S = L.series(k); let a = 0; while (S.d[a] < from) a++; let b = a; while (S.d[b] < to) b++;
    for (const f of [1, 2, 3]) { const x = L.levRet(S, f); let v = 1, lo = 1, loT = a, back = null, end = 1; for (let t = a + 1; t < S.n; t++) { v *= 1 + x[t]; if (t === b) end = v; if (back === null && v < lo) { lo = v; loT = t; } if (back === null && t > b && v >= 1) back = t; }
      rows.push([f === 1 ? k : '', f + 'x', pct(end - 1), pct(lo - 1), ymd(S.d[loT]), back ? ymd(S.d[back]) : 'not by ' + ymd(S.d[S.n - 1]), back ? num(yrsBetween(S, a, back), 1) : `over ${num(yrsBetween(S, a, S.n - 1), 1)}`, back ? '' : pct(v - 1)]); } }
  console.log(`### ${nm}\n`); console.log(table(['Series', 'Fund', 'Return over the window', 'Deepest point after purchase', 'On', 'Back to even', 'Years under water', 'Still down at the end'], rows) + '\n');
}

// ---- D. rolling windows
console.log('\n## D. Rolling windows (a new one starts every 21 trading days)\n');
{
  const rows = [];
  for (const k of ALL) { const S = L.series(k), lg = [1, 2, 3].map(f => { const x = L.levRet(S, f), c = new Float64Array(S.n); for (let t = 1; t < S.n; t++) c[t] = c[t - 1] + Math.log(Math.max(1e-12, 1 + x[t])); return c; });
    for (const [h, nm] of [[252, '1 year'], [1260, '5 years'], [2520, '10 years']]) {
      let n = 0, a2 = 0, a3 = 0, h1 = 0, h2 = 0, h3 = 0, l1 = 0, l2 = 0, l3 = 0;
      for (let a = 0; a + h < S.n; a += 21) { const g = lg.map(c => Math.exp(c[a + h] - c[a]) - 1); n++; if (g[1] > g[0]) a2++; if (g[2] > g[0]) a3++; if (g[0] < -.5) h1++; if (g[1] < -.5) h2++; if (g[2] < -.5) h3++; if (g[0] < 0) l1++; if (g[1] < 0) l2++; if (g[2] < 0) l3++; }
      rows.push([k, nm, n, pct(a2 / n, 0), pct(a3 / n, 0), pct(l1 / n, 0), pct(l2 / n, 0), pct(l3 / n, 0), pct(h1 / n, 0), pct(h2 / n, 0), pct(h3 / n, 0)]);
    } }
  console.log(table(['Series', 'Holding time', 'Windows', '2x ended ahead of 1x', '3x ended ahead of 1x', '1x lost money', '2x lost money', '3x lost money', '1x lost over half', '2x lost over half', '3x lost over half'], rows));
}

// ---- E. growth by state
console.log('\n## E. Growth by market state (state known at the previous close; U = above the 200-day average, C = 20-day volatility below its 5-year median)\n');
console.log('Growth = average daily log growth of each fund on the days in that state, per year of calendar time spent in that state. Best leverage = mean excess return / variance (uncapped, before costs).\n');
const TALLY = {};
for (const k of ALL) {
  const S = L.series(k), st = L.states(S), P = L.periods(S), f = [0, 1, 2, 3].map(x => L.levRet(S, x));
  for (const [pn, I] of Object.entries(P)) { if (pn === 'Dx' || pn === 'Fx') continue;
    const cell = {}; for (const key of ['U C', 'U -', '- C', '- -']) cell[key] = { n: 0, e: 0, q: 0, y: 0, g: [0, 0, 0, 0] };
    for (const t of I) { const c = cell[`${st.U[t - 1] === 1 ? 'U' : '-'} ${st.C[t - 1] === 1 ? 'C' : '-'}`], e = S.r[t] - S.rf[t]; c.n++; c.y += S.yf[t]; c.e += e; c.q += e * e; for (let j = 0; j < 4; j++) c.g[j] += Math.log(Math.max(1e-12, 1 + f[j][t])); }
    const nm = { 'U C': 'uptrend, calm', 'U -': 'uptrend, volatile', '- C': 'downtrend, calm', '- -': 'downtrend, volatile' };
    for (const [key, c] of Object.entries(cell)) { if (c.n < 100) continue; const y = TALLY[key] = TALLY[key] || { n: 0, a3: 0, a2: 0, neg3: 0, neg1: 0 }; y.n++; if (c.g[3] > c.g[1]) y.a3++; if (c.g[2] > c.g[1]) y.a2++; if (c.g[3] < 0) y.neg3++; if (c.g[1] < 0) y.neg1++; }
    console.log(`### ${k}, ${pn === 'D' ? 'discovery' : pn === 'F' ? 'confirmation' : 'old (before 1980)'}: ${ymd(S.d[I[0]])} to ${ymd(S.d[I[I.length - 1]])}\n`);
    console.log(table(['State', 'Share of days', '1x excess return/yr', '1x volatility', 'Best leverage', 'Cash growth', '1x growth', '2x growth', '3x growth'],
      Object.entries(cell).map(([key, c]) => { const m = c.e / c.n, v = c.q / c.n - m * m, A = c.n / c.y; return [nm[key], pct(c.n / I.length, 0), pct(m * A), pct(Math.sqrt(v * A)), num(m / v, 1), ...c.g.map(g => pct(g / c.y))]; })) + '\n');
  }
}

console.log('### Count over the 11 series-periods above (a state needs at least 100 days in a period to count)\n');
console.log(table(['State', 'Series-periods', '2x grew faster than 1x', '3x grew faster than 1x', '3x lost money', '1x lost money'], Object.entries(TALLY).map(([key, y]) => [{ 'U C': 'uptrend, calm', 'U -': 'uptrend, volatile', '- C': 'downtrend, calm', '- -': 'downtrend, volatile' }[key], y.n, y.a2, y.a3, y.neg3, y.neg1])) + '\n');

// ---- F. Kelly: best constant leverage per decade
console.log('\n## F. Best constant leverage per decade (growth per year after financing and fee; above 3x no fund exists, shown for the shape only)\n');
for (const k of ALL) {
  const S = L.series(k), dec = {}; for (let t = 1; t < S.n; t++) { const d = Math.floor(S.d[t] / 100000) * 10; (dec[d] = dec[d] || []).push(t); } dec['all'] = []; for (let t = 1; t < S.n; t++) dec['all'].push(t);
  const fs = [0, 0.5, 1, 1.5, 2, 2.5, 3, 4, 5], rows = [];
  for (const [d, I] of Object.entries(dec)) {
    const g = f => { const x = L.levRet(S, f); let lg = 0, y = 0; for (const t of I) { if (x[t] <= -1) return -1; lg += Math.log(1 + x[t]); y += S.yf[t]; } return Math.exp(lg / y) - 1; };
    let best = 0, bg = -9; for (let f = 0; f <= 5.001; f += 0.25) { const v = g(f); if (v > bg) { bg = v; best = f; } }
    rows.push([d === 'all' ? 'whole history' : d + 's', num(I.reduce((s, t) => s + S.yf[t], 0), 1), ...fs.map(f => pct(g(f))), num(best, 2), pct(bg)]);
  }
  console.log(`### ${k}\n`); console.log(table(['Decade', 'Years', ...fs.map(f => f + 'x'), 'Best', 'Growth at best'], rows) + '\n');
}
