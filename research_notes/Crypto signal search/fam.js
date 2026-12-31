// fam.js: runs a family of rules the same way every time and writes results/<family>.json for the scoreboard.
const fs = require('fs'), path = require('path'), Q = require('./cq.js');
const OUT = path.join(__dirname, 'results'); fs.mkdirSync(OUT, { recursive: true });
const BAR_D = 3.5, BAR_C = 2;                                  // PLAN.md section 6
const save = (fam, obj) => fs.writeFileSync(path.join(OUT, fam + '.json'), JSON.stringify(obj, null, 1));
const r2 = x => (x === undefined || x !== x) ? null : +x.toFixed(2);

// ---- traded rules: list = [{id, name, build(P) -> W}]
function traded(P, fam, list, o = {}) {
  console.log(`\n=== ${fam}: traded rules, ${o.coins ? o.coins.map(i => P.coins[i].s).join(' ') : 'panel of ' + P.N + ' coins'} (${P.source}) ===\n` + Q.HEAD);
  const rows = [], Ws = [];
  for (const it of list) { const W = it.build(P), R = Q.evalRule(P, W, o), D = R.per.DISC, C = R.per.CONF; Ws.push(W);
    console.log(Q.line(it.id + ' ' + it.name, R)); Q.logTrial(fam, it.id + ' ' + it.name, D.t, C.t);
    rows.push({ fam, id: it.id, name: it.name, kind: 'traded', tD: r2(D.t), tC: r2(C.t), aD: r2(D.alphaYr), aC: r2(C.alphaYr), bD: r2(D.beta), bC: r2(C.beta), x17: r2(R.per.DISC_X17.t), x21: r2(R.per.CONF_X21.t),
      c0D: r2(R.c0.D.t), c0C: r2(R.c0.C.t), c25D: r2(R.c25.D.t), c25C: r2(R.c25.C.t), c100D: r2(R.c100.D.t), c100C: r2(R.c100.C.t), c100aD: r2(R.c100.D.alphaYr), c100aC: r2(R.c100.C.alphaYr), lateD: r2(R.late.D.t), lateC: r2(R.late.C.t),
      cagrD: D.e && r2(D.e.rule.cagr), holdD: D.e && r2(D.e.hold.cagr), holdEqD: D.e && r2(D.e.holdEq.cagr), ddD: D.e && r2(D.e.rule.maxdd), ddHoldD: D.e && r2(D.e.hold.maxdd), ddHoldEqD: D.e && r2(D.e.holdEq.maxdd), volD: D.e && r2(D.e.rule.vol), shD: D.e && r2(D.e.rule.sharpe), shHoldD: D.e && r2(D.e.hold.sharpe),
      cagrC: C.e && r2(C.e.rule.cagr), holdC: C.e && r2(C.e.hold.cagr), holdEqC: C.e && r2(C.e.holdEq.cagr), ddC: C.e && r2(C.e.rule.maxdd), ddHoldC: C.e && r2(C.e.hold.maxdd), ddHoldEqC: C.e && r2(C.e.holdEq.maxdd), volC: C.e && r2(C.e.rule.vol), shC: C.e && r2(C.e.rule.sharpe), shHoldC: C.e && r2(C.e.hold.sharpe),
      eqD: D.e && r2(D.e.edge), eqC: C.e && r2(C.e.edge), expoD: r2(D.exposure), expoC: r2(C.exposure), rtD: r2(D.tradesYr), rtC: r2(C.tradesYr) }); }
  // luck check: the same rules with their weights slid in time
  const cnt = a => ({ strict: a.filter(x => x.tD >= BAR_D && x.tC >= BAR_C).length, soft: a.filter(x => x.tD >= 2 && x.tC >= 1).length, maxD: Math.max(...a.map(x => x.tD)) });
  const real = cnt(rows), slid = Q.SHIFTS.map((S, j) => cnt(Ws.map(W => { const x = Q.panelRun(P, Q.slide(P, W, S), o), D = Q.mask(P, Q.PER.DISC), C = Q.mask(P, Q.PER.CONF); return { tD: Q.alpha(x.r, x.h, D).t, tC: Q.alpha(x.r, x.h, C).t }; })));
  console.log(`luck check (${list.length} settings): clear the bar (D t>=${BAR_D}, C t>=${BAR_C}): real ${real.strict}, slid ${slid.map(s => s.strict).join(' ')} | soft bar (D t>=2, C t>=1): real ${real.soft}, slid ${slid.map(s => s.soft).join(' ')} | biggest D t: real ${real.maxD.toFixed(2)}, slid ${slid.map(s => s.maxD.toFixed(2)).join(' ')}`);
  return { rows, luck: { n: list.length, real, slid } };
}

// ---- events: list = [{id, name, sig(P) -> per-coin 0/1 arrays, k, coins (indices scored), market (true: the same flag for every coin)}]
function events(P, fam, list, o = {}) {
  console.log(`\n=== ${fam}: events (${P.source}) ===\nbp = average daily return above the coin's own normal day while in the position. t over days (one number per day). n = days with a position.\ntraded = the same signal run as long-or-cash with 0.5% a side: t of alpha against holding (D/C).`);
  const M = {}; for (const k in Q.PER) M[k] = Q.mask(P, Q.PER[k]); const rows = [], sigs = [];
  for (const it of list) { const sig = it.sig(P); sigs.push(sig); const s = {}; for (const k in Q.PER) s[k] = Q.eventStat(P, sig, it.k, M[k], it.coins);
    const R = o.noTrade ? null : Q.evalRule(P, Q.eventW(P, sig, it.k), { coins: it.coins });
    console.log(`${Q.pad(it.id + ' ' + it.name, 46)} k${Q.pad(it.k, 2)} D: t ${Q.lpad(Q.f2(s.DISC.t), 6)} ${Q.lpad(Q.f1(s.DISC.bp), 7)}bp n${Q.pad(s.DISC.n, 5)}| C: t ${Q.lpad(Q.f2(s.CONF.t), 6)} ${Q.lpad(Q.f1(s.CONF.bp), 7)}bp n${Q.pad(s.CONF.n, 5)}| x17 ${Q.lpad(Q.f2(s.DISC_X17.t), 6)} x21 ${Q.lpad(Q.f2(s.CONF_X21.t), 6)}` + (R ? ` | traded ${Q.lpad(Q.f2(R.per.DISC.t), 6)}/${Q.lpad(Q.f2(R.per.CONF.t), 6)} a ${Q.lpad(Q.f1(R.per.DISC.alphaYr), 6)}/${Q.lpad(Q.f1(R.per.CONF.alphaYr), 6)}%/y` : ''));
    Q.logTrial(fam, it.id + ' ' + it.name + ' k' + it.k, s.DISC.t, s.CONF.t);
    rows.push({ fam, id: it.id, name: it.name, kind: 'event', k: it.k, tD: r2(s.DISC.t), tC: r2(s.CONF.t), bpD: r2(s.DISC.bp), bpC: r2(s.CONF.bp), nD: s.DISC.n, nC: s.CONF.n, x17: r2(s.DISC_X17.t), x21: r2(s.CONF_X21.t),
      trD: R && r2(R.per.DISC.t), trC: R && r2(R.per.CONF.t), traD: R && r2(R.per.DISC.alphaYr), traC: R && r2(R.per.CONF.alphaYr), trExpo: R && r2(R.per.DISC.exposure) }); }
  const cnt = a => ({ strict: a.filter(x => Math.abs(x.tD) >= BAR_D && Math.abs(x.tC) >= BAR_C && x.tD * x.tC > 0).length, soft: a.filter(x => Math.abs(x.tD) >= 2 && Math.abs(x.tC) >= 1 && x.tD * x.tC > 0).length, maxD: Math.max(...a.map(x => Math.abs(x.tD))) });
  const real = cnt(rows), slid = Q.SHIFTS.map(S => cnt(list.map((it, j) => { const sg = Q.slide(P, sigs[j], S, it.market); return { tD: Q.eventStat(P, sg, it.k, M.DISC, it.coins).t, tC: Q.eventStat(P, sg, it.k, M.CONF, it.coins).t }; })));
  console.log(`luck check (${list.length} tests): clear the bar (|t|>=${BAR_D} in D, same sign and |t|>=${BAR_C} in C): real ${real.strict}, slid ${slid.map(s => s.strict).join(' ')} | soft bar (2 and 1): real ${real.soft}, slid ${slid.map(s => s.soft).join(' ')} | biggest |t| in D: real ${real.maxD.toFixed(2)}, slid ${slid.map(s => s.maxD.toFixed(2)).join(' ')}`);
  return { rows, luck: { n: list.length, real, slid } };
}
module.exports = { traded, events, save, BAR_D, BAR_C, r2 };
