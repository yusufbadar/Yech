// node extra.js -> out/extra.json : the follow-ups appended to PLAN.md on 2027-01-01
//   A1 close-only stops (9 stops x 3 entries) against the base exit and against the intraday version of the same stop
//   A2 what price does after an intraday stop-out (random entries), against the market's normal move
const L = require('./lib.js'), fs = require('fs'), path = require('path');
const OUT = process.env.EX_OUT || path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const MK = L.panel(), T = MK[0].T, mc0 = L.mcount(MK), out = { A1: {}, A2: {} };
const STOPS = [['p2', 'p', 2], ['p5', 'p', 5], ['p8', 'p', 8], ['p10', 'p', 10], ['p15', 'p', 15], ['a1', 'a', 1], ['a2', 'a', 2], ['a3', 'a', 3], ['a4', 'a', 4]];
const word = (t, v) => t === 'p' ? `${v}% stop` : `${v}-ATR stop`;
// ---- A1
for (const entry of ['random', 'dip', 'trend']) { const N = L.BASE_N[entry], mc = entry === 'random' ? mc0.map(x => x * L.SEEDS.length) : mc0, sig = L.signalsFor(entry, MK);
  const list = [{ id: `T${N}`, group: 'time', words: `sell after ${N} days, no stop`, cap: N }];
  for (const [k, t, v] of STOPS) list.push({ id: `S_${k}_T${N}`, group: 'stop+time', words: `${word(t, v)} (intraday), else sell after ${N} days`, cap: N, stop: { t, v } });
  for (const [k, t, v] of STOPS) list.push({ id: `SC_${k}_T${N}`, group: 'close-only stop', words: `${word(t, v)} checked at the close only, else sell after ${N} days`, cap: N, stop: { t, v, close: true } });
  const one = cm => { const R = L.runGrid(MK, sig, list, { mcount: mc, costMult: cm }); return { S: L.summarize(R, list, 0, entry), V: L.summarize(R, list, 0, entry, { baseOf: list.map((d, i) => i > 9 ? i - 9 : 0) }) }; };
  const m = one(1), c2 = one(2), verdicts = m.S.map((s, i) => L.verdict(s, c2.S[i], s, m.S[0]));
  out.A1[entry] = { main: m.S, cost2: c2.S, verdicts, vsIntraday: m.V.map((s, i) => i > 9 ? { id: s.id, base: s.base, disc: s.disc.t, conf: s.conf.t, t: s.t } : null).filter(Boolean) };
  console.log('A1', entry, m.S.slice(10).map((s, i) => `${s.id} ${(+s.t).toFixed(1)} (vs intraday ${(+m.V[i + 10].t).toFixed(1)})`).join(' | ')); }
// ---- A4 the candidate default bracket, against the base, against its intraday-stop twin and against the textbook bracket
out.A4 = {};
for (const entry of ['random', 'dip', 'trend']) { const N = L.BASE_N[entry], mc = entry === 'random' ? mc0.map(x => x * L.SEEDS.length) : mc0, sig = L.signalsFor(entry, MK);
  const list = [{ id: `T${N}`, group: 'time', words: `sell after ${N} days, no stop`, cap: N },
    { id: 'DEF_c10_G3R', group: 'candidate default', words: '10% stop checked at the close, target +30%, no trailing, no time exit', cap: 250, stop: { t: 'p', v: 10, close: true }, tgt: 3 },
    { id: 'S_p10_G3R_T250', group: 'bracket only', words: '10% stop (intraday), target +30%, no time exit', cap: 250, stop: { t: 'p', v: 10 }, tgt: 3 },
    { id: 'S_a2_G2R_T250', group: 'bracket only', words: '2-ATR stop (intraday), target 2R, no time exit', cap: 250, stop: { t: 'a', v: 2 }, tgt: 2 }];
  const run = (o, baseOf) => L.summarize(L.runGrid(MK, sig, list, { mcount: mc, ...o }), list, 0, entry, baseOf ? { baseOf } : {});
  const m = run({}), c2 = run({ costMult: 2 }), op = run({ optimistic: true }), late = run({ late: 1 }), vsTwin = run({}, [0, 2, 2, 2]), vsText = run({}, [0, 3, 3, 3]);
  out.A4[entry] = { main: m, cost2: c2, optim: op, late, verdicts: m.map((s, i) => L.verdict(s, c2[i], op[i], m[0])), vsIntradayTwin: { disc: vsTwin[1].disc.t, conf: vsTwin[1].conf.t, t: vsTwin[1].t }, vsTextbook: { disc: vsText[1].disc.t, conf: vsText[1].conf.t, t: vsText[1].t, tE: vsText[1].tE, tS: vsText[1].tS } };
  const d = m[1]; console.log('A4', entry, 'default vs base t', d.disc.t.toFixed(1), d.conf.t.toFixed(1), d.t.toFixed(1), '| vs intraday twin', vsTwin[1].t.toFixed(1), '| vs textbook bracket', vsText[1].disc.t.toFixed(1), vsText[1].conf.t.toFixed(1), vsText[1].t.toFixed(1), '| avg', d.full.avg.toFixed(2), 'win', d.full.win.toFixed(1), 'pf', d.full.pf.toFixed(2), 'days', d.full.days.toFixed(0), 'worst', d.full.worst.toFixed(0), 'SR', d.disc.sharpe.toFixed(2), d.conf.sharpe.toFixed(2), out.A4[entry].verdicts[1]); }
// ---- A2 (random entries, all ten seeds, base time exit 20 days)
{ const N = 20, sig = L.signalsFor('random', MK), P = L.periods('random', T), H = [1, 5, 20];
  // each market's normal k-day close-to-close move, per period
  const normal = MK.map(M => { const o = {}; for (const pk of ['disc', 'conf']) { o[pk] = {}; for (const k of H) { let s = 0, n = 0; for (let t = Math.max(P[pk][0], M.first + 1); t + k < P[pk][1]; t++) if (M.ok[t] && M.hist[t] >= L.MIN_HIST) { s += M.c[t + k] / M.c[t] - 1; n++; } o[pk][k] = n ? s / n : NaN; } } return o; });
  for (const [kname, st, sv] of STOPS) { const rec = {};
    for (const pk of ['disc', 'conf']) { const [a, b] = P[pk]; let nIn = 0, nGap = 0, nTr = 0, gapS = 0; const day = new Map();   // day -> sums for the one-number-per-day test
      const put = (t, f, v) => { let d = day.get(t); if (!d) { d = { same: [0, 0], 1: [0, 0], 5: [0, 0], 20: [0, 0], raw1: [0, 0], raw5: [0, 0], raw20: [0, 0] }; day.set(t, d); } d[f][0] += v; d[f][1]++; };
      for (let i = 0; i < MK.length; i++) { const M = MK[i]; for (const ts of sig[i]) { const e = ts + 1; if (e < a || e >= b || !L.validEntry(M, e)) continue; nTr++; const E = M.o[e], s = st === 'p' ? E * (1 - sv / 100) : E - sv * M.atr14[e - 1];
        for (let t = e; t < e + N && t <= M.last; t++) { if (t > e && M.o[t] <= s) { nGap++; gapS += M.o[t] / s - 1; break; }
          if (M.l[t] <= s) { nIn++; put(t, 'same', M.c[t] / s - 1); for (const k of H) if (t + k <= M.last && normal[i][pk][k] === normal[i][pk][k]) { put(t, k, M.c[t + k] / M.c[t] - 1 - normal[i][pk][k]); put(t, 'raw' + k, M.c[t + k] / M.c[t] - 1); } break; } } } }
      const stat = (f, lag) => { const x = []; let s = 0, n = 0; for (const t of [...day.keys()].sort((p, q) => p - q)) { const d = day.get(t)[f]; if (d[1]) { x.push(d[0] / d[1]); s += d[0]; n += d[1]; } } // mean = average of the daily averages (one number per day); pooled = average over all stop-outs
      return { mean: x.length ? x.reduce((p, q) => p + q, 0) / x.length * 100 : NaN, pooled: n ? s / n * 100 : NaN, days: x.length, t: x.length > 30 ? L.nwT(Float64Array.from(x), lag) : NaN }; };
      rec[pk] = { trades: nTr, intraday: nIn, gapped: nGap, gapWorse: nGap ? gapS / nGap * 100 : NaN, same: stat('same', 5), ex1: stat(1, 5), ex5: stat(5, 10), ex20: stat(20, 25), raw5: stat('raw5', 10).mean, raw20: stat('raw20', 25).mean }; }
    out.A2[kname] = rec; const f = x => (x >= 0 ? '+' : '') + x.toFixed(2);
    console.log('A2', kname.padEnd(4), ['disc', 'conf'].map(pk => { const r = rec[pk]; return `${pk}: stopped ${(100 * (r.intraday + r.gapped) / r.trades).toFixed(0)}% (gaps ${r.gapped}, ${f(r.gapWorse)}% past the stop) same-day close ${f(r.same.mean)}% t ${r.same.t.toFixed(1)} | vs normal +1d ${f(r.ex1.mean)} t ${r.ex1.t.toFixed(1)}, +5d ${f(r.ex5.mean)} t ${r.ex5.t.toFixed(1)}, +20d ${f(r.ex20.mean)} t ${r.ex20.t.toFixed(1)}`; }).join('\n        ')); } }
fs.writeFileSync(path.join(OUT, 'extra.json'), JSON.stringify(out));
