// 02_validate.js: the synthetic funds against the real ones over the real funds' lives up to 2016 (PLAN section 3)
const L = require('./lf.js'), { pct, num, ymd, table } = L;
L.DEF.SOXP = { label: '^SOX price only', start: 19940504, low: '^SOX', seg: [{ sym: '^SOX', to: 99999999 }] };
L.DEF.SPY1 = { label: 'SPY', start: 19930129, seg: [{ sym: 'SPY', to: 99999999 }] };
const FUNDS = [['SSO', 'SPX', 2], ['UPRO', 'SPX', 3], ['QLD', 'NDX', 2], ['TQQQ', 'NDX', 3], ['UWM', 'R2K', 2], ['TNA', 'R2K', 3], ['SOXL', 'SOX', 3], ['SOXL', 'SOXP', 3]];
function compare(fund, base, lev, model = {}) {
  const F = L.src(fund), S = L.series(base), x = L.levRet(S, lev, model), a = [], b = [], dates = [];
  for (let t = 1; t < S.n; t++) { const r = L.retOn(F, S.d[t]); if (r === r) { a.push(r); b.push(x[t]); dates.push(S.d[t]); } }
  const n = a.length; let ma = 0, mb = 0; for (let i = 0; i < n; i++) { ma += a[i]; mb += b[i]; } ma /= n; mb /= n;
  let sab = 0, saa = 0, sbb = 0, sd = 0, md = 0, ga = 1, gb = 1; const by = {}, d21 = []; let ca = 1, cb = 1;
  for (let i = 0; i < n; i++) {
    sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) ** 2; sbb += (b[i] - mb) ** 2; md += a[i] - b[i]; ga *= 1 + a[i]; gb *= 1 + b[i];
    const y = Math.floor(dates[i] / 10000); by[y] = by[y] || [1, 1, 0]; by[y][0] *= 1 + a[i]; by[y][1] *= 1 + b[i]; by[y][2]++;
    ca *= 1 + a[i]; cb *= 1 + b[i]; if ((i + 1) % 21 === 0) { d21.push(ca - cb); ca = 1; cb = 1; }
  }
  md /= n; for (let i = 0; i < n; i++) sd += (a[i] - b[i] - md) ** 2;
  const m21 = d21.reduce((s, v) => s + v, 0) / d21.length, te21 = Math.sqrt(d21.reduce((s, v) => s + (v - m21) ** 2, 0) / d21.length);
  return { n, first: dates[0], last: dates[n - 1], corr: sab / Math.sqrt(saa * sbb), te: Math.sqrt(sd / n), te21, real: Math.pow(ga, 252 / n) - 1, syn: Math.pow(gb, 252 / n) - 1, logDrift: (Math.log(ga) - Math.log(gb)) * 252 / n, by };
}
console.log('# 02 Validation: synthetic funds against the real funds, from each fund\'s first day to 2016-12-30\n');
console.log('Model: L x index return - (L-1) x (T-bill + 0.5%) - 0.95% a year. Drift = real fund growth rate minus synthetic growth rate (log, per year).\n');
const rows = [], detail = [];
for (const [f, b, lev] of FUNDS) {
  const c = compare(f, b, lev);
  // financing spread that would have made the drift zero
  let lo = -0.05, hi = 0.08; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (compare(f, b, lev, { spread: m }).logDrift > 0) hi = m; else lo = m; }
  const lim = lev === 2 ? 0.01 : 0.015, ok = c.corr >= 0.99 && Math.abs(c.logDrift) <= lim;
  rows.push([f, `${lev}x ${b}`, ymd(c.first), num(c.n / 252, 1), num(c.corr, 4), pct(c.te, 2), pct(c.te21, 2), pct(c.real), pct(c.syn), pct(c.logDrift, 2), pct((lo + hi) / 2, 2), ok ? 'PASS' : 'FAIL']);
  detail.push([f, b, c]);
}
console.log(table(['Real fund', 'Synthetic', 'From', 'Years', 'Daily correlation', 'Daily tracking error', '21-day tracking error', 'Real/yr', 'Synthetic/yr', 'Drift/yr', 'Spread that fits', 'Pass mark'], rows));
console.log('\nPass mark: correlation at least 0.99 and drift within 1.0% a year (2x) or 1.5% a year (3x).');
console.log('\n## Drift by calendar year (real fund return minus synthetic return, in that year)\n');
const yrs = []; for (let y = 2006; y <= 2016; y++) yrs.push(y);
console.log(table(['Fund / base', ...yrs], detail.map(([f, b, c]) => [`${f} / ${b}`, ...yrs.map(y => c.by[y] && c.by[y][2] > 100 ? pct(c.by[y][0] - c.by[y][1], 1) : '')])));
console.log('\n## The 1x series themselves against a real 1x fund\n');
{ // SPX series against SPY, as a sanity check of the base
  const c = compare('SPY', 'SPX', 1); console.log(`SPY against the SPX series (1x), ${ymd(c.first)} to ${ymd(c.last)}: correlation ${num(c.corr, 4)}, daily tracking error ${pct(c.te, 2)}, SPY ${pct(c.real, 2)} a year, series ${pct(c.syn, 2)} a year.`);
}
