// node run_locked.js FROM TO   (yyyymmdd). Runs exactly the rules in frozen.js on that date range. Called by run_locked.sh.
// Bars before FROM are used only as warm-up for the averages. Same engine, same costs, same coins as the research.
const Q = require('./cq.js'), FZ = require('./frozen.js');
const from = +process.argv[2], to = +process.argv[3]; if (!(from > 20000000 && to >= from)) { console.error('usage: node run_locked.js FROM TO'); process.exit(2); }
if (to > Q.CONF_END && !Q.UNLOCK) { console.error('REFUSED: range reaches the locked years. Use run_locked.sh (coordinator only).'); process.exit(2); }
const P = Q.panel('bitfinex'), m = Q.mask(P, { from, to }), p1 = x => (x >= 0 ? '+' : '') + x.toFixed(1), p2 = x => (x >= 0 ? '+' : '') + x.toFixed(2);
console.log(`frozen rules on ${from} to ${to}. Data: bitfinex daily, ${P.N} coins (${P.coins.map(c => c.s).join(' ')}), calendar ends ${P.cal[P.T - 1]}.`);
console.log('Each rule is compared with HOLDING THE SAME COINS over the same days (equal weight, one number per day). Costs are per side.');
console.log('The coin list is survivors: the holding figures are a benchmark, not a return anyone could have picked in advance.\n');
function block(label, W, coins, byYear) {
  const base = Q.panelRun(P, W, { coins }), e = Q.eqvol(base.r, base.h, m); if (!e) { console.log(`  ${label}: not enough days in the range`); return null; }
  const a = Q.alpha(base.r, base.h, m); let ex = 0, tr = 0, n = 0; for (let t = 0; t < P.T; t++) if (m[t] && base.r[t] === base.r[t]) { ex += base.ex[t]; tr += base.tr[t]; n++; }
  console.log(`  ${label}  (${n} days)`);
  console.log(`    rule, 0.5% a side:      ${p1(e.rule.cagr)}% a year, volatility ${e.rule.vol.toFixed(0)}%, Sharpe ${e.rule.sharpe.toFixed(2)}, worst drop ${e.rule.maxdd.toFixed(0)}%, invested ${(ex / n * 100).toFixed(0)}% of the time, ${(tr / n * Q.YEAR / 2).toFixed(1)} round trips a year`);
  console.log(`    holding:                ${p1(e.hold.cagr)}% a year, volatility ${e.hold.vol.toFixed(0)}%, Sharpe ${e.hold.sharpe.toFixed(2)}, worst drop ${e.hold.maxdd.toFixed(0)}%`);
  console.log(`    holding at equal vol:   ${p1(e.holdEq.cagr)}% a year (coin share ${(e.f * 100).toFixed(0)}%, rest cash), worst drop ${e.holdEq.maxdd.toFixed(0)}%   -> rule minus this: ${p1(e.edge)} points a year`);
  console.log(`    alpha against holding:  ${p1(a.alphaYr)}% a year, beta ${a.beta.toFixed(2)}, t ${p2(a.t)}`);
  const v = o => { const x = Q.panelRun(P, W, { coins, ...o }), al = Q.alpha(x.r, x.h, m), s = Q.stats(x.r, m); return `${p1(s.cagr)}% a year, alpha t ${p2(al.t)}`; };
  console.log(`    stress: no cost ${v({ cost: 0 })} | 0.25% ${v({ cost: .0025 })} | 1.0% ${v({ cost: .01 })} | one day late (0.5%) ${v({ delay: 1 })}`);
  if (byYear) { const Y = {}; for (let t = 0; t < P.T; t++) if (m[t] && base.r[t] === base.r[t]) { const y = Math.floor(P.cal[t] / 10000); Y[y] = Y[y] || [1, 1]; Y[y][0] *= 1 + base.r[t]; Y[y][1] *= 1 + base.h[t]; }
    console.log('    by calendar year, rule vs holding (%): ' + Object.keys(Y).map(y => `${y}: ${p1((Y[y][0] - 1) * 100)} vs ${p1((Y[y][1] - 1) * 100)}`).join(' | ')); }
  return { a, e };
}
for (const f of FZ) { console.log(`${f.id}. ${f.name}   [${f.kind}]`); const W = f.build(P), cs = f.coins ? f.coins(P) : undefined;
  const r = block(`panel of ${cs ? cs.length : P.N} coins`, W, cs, true); for (const s of f.alone) if (s in P.ix) block(`${s} alone`, W, [P.ix[s]]);
  if (r) console.log(`  VERDICT on this range (marks fixed in RESULTS.md before the locked years were opened): ${r.a.t >= 2 && r.e.edge > 0 ? 'CONFIRMED: panel alpha t >= 2 and ahead of holding at equal volatility' : r.a.t > 0 && r.e.edge > 0 ? 'NOT CONFIRMED: right sign, but alpha t below 2' : 'FAILED: no better than holding the same coins'}`);
  console.log(''); }
