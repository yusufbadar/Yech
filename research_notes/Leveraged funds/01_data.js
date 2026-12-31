// 01_data.js: what the 1x series are made of, and the checks promised in PLAN.md (no rule is tested here)
const L = require('./lf.js'), { pct, num, ymd, table } = L;
console.log('# 01 Data: the 1x total-return series\n');
const rows = [];
for (const k of [...L.YAHOO4, 'MKT']) {
  const S = L.series(k), I = []; for (let t = 1; t < S.n; t++) I.push(t); const st = L.stats(S, S.r, I);
  let big = 0; for (let t = 1; t < S.n; t++) if (Math.abs(S.r[t]) > 0.3) big++;
  rows.push([k, S.label, ymd(S.d[0]), ymd(S.d[S.n - 1]), S.n, pct(st.cagr), pct(st.vol), num(st.sharpe), pct(st.maxdd), big]);
}
console.log(table(['Series', 'What', 'First day', 'Last day', 'Days', 'Return/yr', 'Volatility', 'Sharpe', 'Worst drop', 'Days moving >30%'], rows));
console.log('\nSplices: ' + Object.entries(L.DEF).map(([k, d]) => `${k} = ` + d.seg.map(g => `${g.sym}${g.div ? ' + ' + g.div + ' dividends' : ''}${g.to < 99999999 ? ' to ' + ymd(g.to) : ''}`).join(', then ')).join('; '));

// check of the "price index + recorded fund dividends" construction: build it for 1988-1995 and compare with the official total-return index
console.log('\n## Check: S&P price index + VFINX recorded dividends, against the official total-return index (years where both exist)\n');
{
  const G = L.src('^GSPC'), T = L.src('^SP500TR'), ev = L.dividends('VFINX'), acc = new Map(); let prev = 19800101;
  for (const [ex, y] of ev) { const days = []; for (let i = 0; i < G.D.n; i++) if (G.D.d[i] > prev && G.D.d[i] <= ex) days.push(G.D.d[i]); for (const d of days) acc.set(d, y / days.length); prev = ex; }
  const by = {}; let s = 0, q = 0, n = 0;
  for (let i = 1; i < T.D.n; i++) { const d = T.D.d[i], y = Math.floor(d / 10000); if (y > 1995) break; const a = L.retOn(G, d) + (acc.get(d) || 0), b = L.retOn(T, d); if (!(a === a)) continue; by[y] = by[y] || [1, 1]; by[y][0] *= 1 + a; by[y][1] *= 1 + b; s += a - b; q += (a - b) ** 2; n++; }
  console.log(table(['Year', 'Built series', 'Official total return', 'Difference'], Object.keys(by).map(y => [y, pct(by[y][0] - 1, 2), pct(by[y][1] - 1, 2), pct(by[y][0] - by[y][1], 2)])));
  console.log(`\nDaily difference 1988-1995: mean ${pct(s / n * 252, 2)} a year, standard deviation ${pct(Math.sqrt(q / n - (s / n) ** 2), 3)} a day.`);
  const dv = {}; for (const [ex, y] of ev) { const yr = Math.floor(ex / 10000); if (yr <= 1987) dv[yr] = (dv[yr] || 0) + y; }
  console.log('Dividends added to the price index, per year: ' + Object.keys(dv).map(y => `${y} ${pct(dv[y], 2)}`).join(', '));
}
// how much return is missing where only a price index exists
console.log('\n## Dividends missing in the price-only stretches (measured on the later years where a fund with dividends exists)\n');
{
  const gap = (fund, index, from) => { const F = L.src(fund), X = L.src(index); let a = 1, b = 1, n = 0; for (let i = 1; i < F.D.n; i++) { const d = F.D.d[i]; if (d < from) continue; const x = L.retOn(X, d), f = L.retOn(F, d); if (!(x === x)) continue; a *= 1 + f; b *= 1 + x; n++; } return [n / 252, Math.pow(a, 252 / n) - Math.pow(b, 252 / n)]; };
  const r = [['NDX', 'QQQ', '^NDX', 19990311, '1985-10 to 1999-03'], ['SOX', 'SOXX', '^SOX', 20010716, '1994-05 to 2001-07'], ['R2K', 'IWM', '^RUT', 20000530, '1987-09 to 1989-12']].map(([k, f, x, d, miss]) => { const g = gap(f, x, d); return [k, miss, `${f} minus ${x}`, num(g[0], 1), pct(g[1], 2)]; });
  console.log(table(['Series', 'Price-only stretch', 'Measured on', 'Years', 'Fund minus price index, per year'], r));
  console.log('\nSo the 1x return in the price-only stretches is understated by roughly that much a year, and a 3x fund by about three times that.');
}
// worst days and the wipe-out line
console.log('\n## The ten worst days of each 1x series, and what a 2x and 3x fund did that day\n');
for (const k of [...L.YAHOO4, 'MKT']) {
  const S = L.series(k), o = []; for (let t = 1; t < S.n; t++) o.push(t); o.sort((a, b) => S.r[a] - S.r[b]);
  const f2 = L.levRet(S, 2), f3 = L.levRet(S, 3);
  console.log(`### ${k} (${S.label})\n`);
  console.log(table(['Day', '1x', '2x fund', '3x fund', 'Index fall needed to wipe out 3x', 'Low of the day (1x)'], o.slice(0, 10).map(t => [ymd(S.d[t]), pct(S.r[t], 2), pct(f2[t], 2), pct(f3[t], 2), '-33.3%', S.low[t] === S.low[t] ? pct(S.low[t], 2) : 'n/a'])));
  let lowMin = 0, lowT = -1, dead2 = 0, dead3 = 0; for (let t = 1; t < S.n; t++) { if (S.low[t] < lowMin) { lowMin = S.low[t]; lowT = t; } if (f2[t] <= -1) dead2++; if (f3[t] <= -1) dead3++; }
  console.log(`\nDeepest intraday low against the previous close: ${lowT > 0 ? pct(lowMin, 2) + ' on ' + ymd(S.d[lowT]) : 'no intraday data'}. Days the 2x fund was wiped out: ${dead2}. Days the 3x fund was wiped out: ${dead3}.\n`);
}
// the real funds' own worst days (no model involved)
console.log('## Worst single days of the real leveraged funds up to 2016 (their own prices)\n');
console.log(table(['Fund', 'Day', 'Close-to-close'], ['SSO', 'QLD', 'UWM', 'UPRO', 'TQQQ', 'TNA', 'SOXL'].map(s => { const D = L.src(s).D; let w = 0, wd = 0; for (let i = 1; i < D.n; i++) { const r = D.x[i] / D.x[i - 1] - 1; if (r < w) { w = r; wd = D.d[i]; } } return [s, ymd(wd), pct(w, 1)]; })));
