// Portfolio backtests with the shared engine (yq.run): decided at the close, bought at the next open, costs, T-bill on idle cash.
//   node trade.js                : the headline rule and any frozen rule, on the two test periods
//   used by run_locked.js with a date range
'use strict';
const fs = require('fs'), path = require('path'), X = require('./lib.js'), F = require('./frozen.js'), Q = X.Q;
const C = Q.cal(), T = C.length, IDX = new Map(); for (let t = 0; t < T; t++) IDX.set(C[t], t);
// weights for one rule on a list of markets. Each market gets an equal sleeve (1 / number of markets); the sleeve is in the
// market for `hold` bars after a signal and in T-bills otherwise. late = 1 enters one bar later.
function weights(syms, rule, o = {}) {
  const W = {}, w = 1 / syms.length, late = o.late || 0, P = o.P || X.DEF;
  for (const s of syms) {
    const a = X.allSignals(s, rule.tf, P); if (!a || !Q.aligned(s)) continue; const sig = a.sig[rule.sig], B = a.B, v = (W[s] = new Float64Array(T));
    for (let i = 0; i < B.n; i++) if (sig[i]) {
      let t0, t1;
      if (rule.tf === 'D') { t0 = IDX.get(B.d[i]); if (t0 === undefined) continue; t0 += late; t1 = t0 + rule.hold; }
      else { const j = Math.min(i + late, B.n - 1), e = i + late + rule.hold; t0 = IDX.get(B.d[j]); t1 = e < B.n ? IDX.get(B.d[e]) : T; if (t0 === undefined || t1 === undefined) continue; }
      for (let t = t0; t < Math.min(t1, T); t++) v[t] = w;
    }
  }
  return W;
}
function holdW(syms) { const W = {}, w = 1 / syms.length; for (const s of syms) { const a = Q.aligned(s); if (!a) continue; const v = (W[s] = new Float64Array(T)); for (let t = 0; t < T; t++) v[t] = a.x[t] > 0 ? w : 0; } return W; }
function line(tag, res, ben) {
  const s = Q.stats(res); if (!s) return { tag, n: 0 };
  const b = Q.stats(ben), al = Q.alpha(res, ben);
  return { tag, years: s.years, cagr: s.cagr, vol: s.vol, sharpe: s.sharpe, maxdd: s.maxdd, exposure: +(res.exposure * 100).toFixed(1), tradesPerYear: +(res.turnover / 2).toFixed(1), holdCagr: b.cagr, holdVol: b.vol, holdSharpe: b.sharpe, holdMaxdd: b.maxdd, alphaYr: al.alphaYr, alphaT: al.t, beta: al.beta, atHoldRisk: +(s.sharpe * b.vol).toFixed(2), holdExcess: +(b.sharpe * b.vol).toFixed(2) };
}
// test(rule, universe name, symbols, periods) -> lines for: normal, double cost, one bar late
function test(rule, uni, syms, periods) {
  const out = [], Wn = weights(syms, rule), Wl = weights(syms, rule, { late: 1 }), Wh = holdW(syms);
  for (const [a, b] of periods) {
    const ben = Q.run(Wh, { from: a, to: b });
    out.push({ rule: rule.id, sig: rule.sig, hold: rule.hold, uni, from: a, to: b, ...line('normal', Q.run(Wn, { from: a, to: b }), ben) });
    out.push({ rule: rule.id, sig: rule.sig, hold: rule.hold, uni, from: a, to: b, ...line('double cost', Q.run(Wn, { from: a, to: b, costMult: 2 }), ben) });
    out.push({ rule: rule.id, sig: rule.sig, hold: rule.hold, uni, from: a, to: b, ...line('one bar late', Q.run(Wl, { from: a, to: b }), ben) });
  }
  return out;
}
function universes(rule) {
  const u = [['stock panel', X.PANELS.stock], ['eqETF panel', X.PANELS.eqETF], ['SPY alone', ['SPY']], ['QQQ alone', ['QQQ']]];
  if (rule.panel && X.PANELS[rule.panel] && !['stock', 'eqETF'].includes(rule.panel)) u.unshift([rule.panel + ' panel', X.PANELS[rule.panel]]);
  return u;
}
const fmt = r => r.n === 0 ? `${r.uni.padEnd(12)} ${r.from}-${r.to} ${r.tag}: no data` :
  `${r.uni.padEnd(12)} ${r.from}-${r.to} ${r.tag.padEnd(12)} ${String(r.cagr).padStart(6)}%/yr vol ${String(r.vol).padStart(5)} Sharpe ${String(r.sharpe).padStart(6)} worst drop ${String(r.maxdd).padStart(6)}% invested ${String(r.exposure).padStart(5)}% | holding ${String(r.holdCagr).padStart(6)}%/yr vol ${String(r.holdVol).padStart(5)} Sharpe ${String(r.holdSharpe).padStart(6)} worst drop ${String(r.holdMaxdd).padStart(6)}% | alpha ${String(r.alphaYr).padStart(6)}%/yr t ${String(r.alphaT).padStart(5)} | at holding's risk ${r.atHoldRisk}%/yr over T-bills against ${r.holdExcess}`;
module.exports = { weights, holdW, test, universes, fmt };
if (require.main === module) {
  const periods = [[X.START, 20061231], [X.SPLIT, 20161231]], all = [], OUT = process.env.ICT_OUT || path.join(__dirname, 'results');
  for (const rule of [F.HEADLINE, ...F.FROZEN]) { console.log(`\n${rule.id}: ${rule.text}`); for (const [uni, syms] of universes(rule)) for (const r of test(rule, uni, syms, periods)) { all.push(r); console.log(fmt(r)); } }
  fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, 'trade.json'), JSON.stringify(all));
}
