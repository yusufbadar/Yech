// node luck.js -> out/luck.json : how many "winners" the same grid finds when it should find none (see PLAN.md, "Luck and engine checks")
const L = require('./lib.js'), fs = require('fs'), path = require('path');
const OUT = process.env.EX_OUT || path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const MK = L.panel(), T = MK[0].T, mc = L.mcount(MK), res = { slid: {}, nul: {} }, t0 = Date.now();
const pack = st => ({ trades: st.trades, verdicts: st.verdicts, t: st.main.map(s => +(+s.t).toFixed(2)), tMatch: st.main.map(s => +(+s.tMatch).toFixed(2)) });
const line = (name, st) => console.log(name.padEnd(28), 'trades', String(st.trades).padStart(7), 'IMPROVES', L.count(st.verdicts, 'IMPROVES'), 'HURTS', L.count(st.verdicts, 'HURTS'), `(${((Date.now() - t0) / 1000).toFixed(0)}s)`);
// ---- A. signals slid in time
const SHIFTS = [250, 500, 1000, 1500, 2500], days = L.washoutDays(T), S9 = L.SECT.map(s => L.market(s));
let lo = 0; while (lo < T && !S9.every(M => M.ok[lo])) lo++; const nD = T - 1 - lo;
for (const entry of ['dip', 'trend']) { res.slid[entry] = {}; const real = entry === 'trend' ? L.sigTrend(MK) : null;
  for (const k of SHIFTS) { const sig = entry === 'dip' ? L.sigDip(MK, days.map(t => lo + (t - lo + k) % nD).sort((a, b) => a - b)) : L.slide(MK, real, k);
    const st = L.study(MK, sig, entry, { mcount: mc }); res.slid[entry][k] = pack(st); line(`slid ${entry} ${k}`, st); } }
// ---- B. the "nothing can work" world: markets with a full history since 1999, the days 1999-2016 put in one random order (the same order for every market)
const a = L.idx(19990101), b = L.idx(20070101), P = { disc: [a, b], conf: [b, T] }, keep = MK.filter(M => M.hist[a - 1] >= L.MIN_HIST);
function shuffled(M, perm) { const N = { sym: M.sym, cls: M.cls, cost: M.cost, clamped: 0, o: M.o.slice(), h: M.h.slice(), l: M.l.slice(), c: M.c.slice(), ok: M.ok.slice() };
  for (let j = a; j < T; j++) { const s = perm[j - a], pc = M.c[s - 1], q = N.c[j - 1] / pc; N.o[j] = M.o[s] * q; N.h[j] = M.h[s] * q; N.l[j] = M.l[s] * q; N.c[j] = M.c[s] * q; N.ok[j] = M.ok[s]; } return L.finish(N); }
res.nul.markets = keep.map(M => M.sym); res.nul.real = {}; res.nul.shuffles = [];
const mk = L.mcount(keep), mcFor = e => e === 'random' ? mk.map(x => x * L.SEEDS.length) : mk;
for (const entry of ['random', 'dip', 'trend']) { const st = L.study(keep, L.signalsFor(entry, keep), entry, { mcount: mcFor(entry), periods: P }); res.nul.real[entry] = pack(st); line(`real, same markets ${entry}`, st); }
for (let s = 0; s < 5; s++) { const r = L.rng(777 + s), perm = Array.from({ length: T - a }, (_, i) => a + i); for (let i = perm.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  const SK = keep.map(M => shuffled(M, perm)), sect = S9.map(M => shuffled(M, perm)), o = {};
  for (const entry of ['random', 'dip', 'trend']) { const st = L.study(SK, L.signalsFor(entry, SK, { sectors: sect }), entry, { mcount: mcFor(entry), periods: P }); o[entry] = pack(st); line(`shuffle ${s} ${entry}`, st); }
  res.nul.shuffles.push(o); }
fs.writeFileSync(path.join(OUT, 'luck.json'), JSON.stringify(res));
