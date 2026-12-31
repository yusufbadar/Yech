// node run.js <random|dip|trend>   -> out/<entry>.json : the whole exit grid for one entry type (main rules, double cost, optimistic bar order, one bar late)
const L = require('./lib.js'), fs = require('fs'), path = require('path');
const OUT = process.env.EX_OUT || path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const entry = process.argv[2]; if (!L.BASE_N[entry]) { console.error('usage: node run.js random|dip|trend'); process.exit(1); }
const C = L.Q.cal(); if (C[C.length - 1] > 20161231) { console.error('refusing to run: bars after 2016-12-31 are visible'); process.exit(1); }
const t0 = Date.now(), MK = L.panel(), mc = L.mcount(MK), sig = L.signalsFor(entry, MK);
// random: ten seeds share one account, so each trade gets a tenth of the usual stake
const res = L.study(MK, sig, entry, { mcount: entry === 'random' ? mc.map(x => x * L.SEEDS.length) : mc, late: true });
res.calendar = [C[0], C[C.length - 1]]; res.markets = { etf: MK.filter(m => m.cls === 'etf').map(m => m.sym), stock: MK.filter(m => m.cls === 'stock').map(m => m.sym) };
res.clamped = MK.filter(m => m.clamped).map(m => [m.sym, m.clamped]); res.signalDays = entry === 'dip' ? L.washoutDays(MK[0].T).length : undefined;
if (entry === 'random') { // spread between the ten seeds (main rules only): pooled t of every design, seed by seed
  const { list, base } = L.forEntry(entry); res.seedT = list.map(() => []); res.seedRun = list.map(() => [0, 0]); res.seedDD = list.map(() => 0);
  for (const s of L.SEEDS) { const R = L.runGrid(MK, L.signalsFor('random', MK, { seeds: [s] }), list, { mcount: mc }), S = L.summarize(R, list, base, entry); S.forEach((x, i) => { res.seedT[i].push(+x.t.toFixed(2)); res.seedRun[i][0] += x.full.runMed / L.SEEDS.length; res.seedRun[i][1] += x.full.runMax / L.SEEDS.length; res.seedDD[i] += x.full.dd / L.SEEDS.length; }); } }
fs.writeFileSync(path.join(OUT, entry + '.json'), JSON.stringify(res));
const v = res.verdicts; console.log(entry, 'trades', res.trades, 'markets', MK.length, '| IMPROVES', L.count(v, 'IMPROVES'), 'HURTS', L.count(v, 'HURTS'), 'ONLY FEELS SAFE', L.count(v, 'ONLY FEELS SAFE'), 'NO REAL DIFFERENCE', L.count(v, 'NO REAL DIFFERENCE'), `(${((Date.now() - t0) / 1000).toFixed(0)}s)`);
