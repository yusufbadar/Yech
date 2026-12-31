'use strict';
// node trade.js <panel> <ruleId> <hold> <buy|avoid> [from to]
// Against holding. Each market gets 1/N of the account (N = panel markets with at least 260 bars so far).
//   buy:   in the market for <hold> bars after each signal, otherwise in T-bills.
//   avoid: always in the market EXCEPT for <hold> bars after each signal.
// Decided at the close, traded at the next open (yq.js run). Compared with the same panel held equally.
// Also shown: the price-only twin traded the same way, double costs, and one bar late.
const fs = require('fs'), path = require('path'), L = require('./lib.js'), Q = L.Q;
const [panel, id, Hs, side = 'buy', from, to] = process.argv.slice(2); const H = +Hs;
const periods = from ? [[+from, +to]] : L.PERIODS; const fam0 = L.SPEC.filter(([f, p]) => true);
const C = Q.cal(), T = C.length, cidx = new Map(); for (let t = 0; t < T; t++) cidx.set(C[t], t);
function weights(which, delay) {
  const W = {}, live = new Float64Array(T), on = {};
  for (const s of L.PANELS[panel]) {
    const B = L.bars(s); if (!B) continue; const r = L.buildRules(B).find(x => x.id === id); if (!r) throw new Error('unknown rule ' + id); const S = r[which];
    const st = new Float64Array(T).fill(NaN); let last = -1e9, prev = -1;
    for (let j = 0; j < B.n; j++) { const t = cidx.get(B.d[j]); if (t === undefined) continue; const sj = j - delay; if (sj >= L.WARM && S[sj]) last = sj; const v = j >= L.WARM ? (sj - last < H ? 1 : 0) : NaN; for (let u = prev + 1; u < t; u++) st[u] = prev >= 0 ? st[prev] : NaN; st[t] = v; prev = t; }
    on[s] = st; for (let t = 0; t < T; t++) if (st[t] === st[t]) live[t]++;
  }
  const Hd = {}; for (const s in on) { const w = new Float64Array(T), h = new Float64Array(T); for (let t = 0; t < T; t++) { const v = on[s][t]; if (v !== v || !live[t]) continue; h[t] = 1 / live[t]; w[t] = (side === 'avoid' ? 1 - v : v) / live[t]; } W[s] = w; Hd[s] = h; }
  return { W, Hd };
}
const cs = Q.cash(); const scaled = (res, k) => { const r = new Float64Array(res.r.length); for (let i = 0; i < r.length; i++) { const c = cs[cidx.get(res.d[i])]; r[i] = c + k * (res.r[i] - c); } return Q.stats(r, res.d); };
const lines = [`${id} on the ${panel} panel, hold ${H} bars, mode ${side}. Data set: ${Q.SET}, last bar ${C[T - 1]}`];
const A = weights('R', 0), Tw = weights('T', 0), Lt = weights('R', 1);
for (const [a, b] of periods) {
  const o = { from: a, to: b }, hold = Q.run(A.Hd, o), hs = Q.stats(hold); lines.push('', `Period ${a} to ${b}`, `  holding the panel equally : ${Q.fmt(hs)}`);
  const show = (nm, W, opt) => { const r = Q.run(W, { ...o, ...opt }), s = Q.stats(r); if (!s) { lines.push(`  ${nm}: no data`); return; } const al = Q.alpha(r, hold), k = s.vol > 0 ? hs.vol / s.vol : 0, sc = scaled(r, k);
    lines.push(`  ${nm.padEnd(26)}: ${Q.fmt(s)} | invested ${(r.exposure * 100).toFixed(0)}% of the time, turnover ${r.turnover.toFixed(1)}x a year | alpha ${al.alphaYr}%/yr t ${al.t} beta ${al.beta} | at holding's volatility (x${k.toFixed(2)}): ${sc.cagr}%/yr, worst drop ${sc.maxdd}%`); };
  show('volume rule', A.W, {}); show('volume rule, double cost', A.W, { costMult: 2 }); show('volume rule, one bar late', Lt.W, {}); show('price-only twin', Tw.W, {});
}
fs.writeFileSync(path.join(L.OUT, `trade_${panel}_${id}_${H}_${side}${from ? `_${from}_${to}` : ''}.txt`), lines.join('\n') + '\n'); console.log(lines.join('\n'));
