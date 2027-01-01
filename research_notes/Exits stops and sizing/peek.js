// node peek.js -> out/peek.json : rebuild every signal and every trade on data cut short at 8 points.
// Signals up to the cut day, and every trade finished before the cut, must be identical to the full build. Mismatches must be 0.
const L = require('./lib.js'), fs = require('fs'), path = require('path');
const OUT = process.env.EX_OUT || path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const T = L.Q.cal().length, res = {}, CUTS = Array.from({ length: 8 }, (_, i) => Math.floor(T * (0.3 + 0.65 * i / 8)));
// signals of the full build with t <= c against all signals of the build that only has bars 0..c
// (markets are matched by symbol: one that has no bars yet at the cut is simply absent from the short build)
function sigDiff(fullMK, full, partMK, part, c) { let chk = 0, bad = 0; const pm = new Map(partMK.map((M, i) => [M.sym, part[i]])); for (let i = 0; i < full.length; i++) { const a = full[i].filter(t => t <= c), b = pm.get(fullMK[i].sym) || []; chk += Math.max(a.length, b.length); if (a.length !== b.length) { bad += Math.abs(a.length - b.length); continue; } for (let j = 0; j < a.length; j++) if (a[j] !== b[j]) bad++; } return [chk, bad]; }
function build(entry, Tn) { const MK = L.panel(Tn), { list } = L.forEntry(entry), sig = L.signalsFor(entry, MK, { seeds: [0] }), R = L.runGrid(MK, sig, list, { mcount: L.mcount(MK), cash: L.Q.cash() }); return { MK, R, list, sig }; }
for (const entry of ['random', 'dip', 'trend']) { const full = build(entry), key = (B, k) => B.MK[B.R.tm[k]].sym + ':' + B.R.te[k]; let checked = 0, bad = 0, sChk = 0, sBad = 0;
  for (const c of CUTS) { const part = build(entry, c + 1), pm = new Map(); for (let k = 0; k < part.R.n; k++) pm.set(key(part, k), k);
    const [a, b] = sigDiff(full.MK, full.sig, part.MK, part.sig, c); sChk += a; sBad += b;
    for (let d = 0; d < full.list.length; d++) for (let k = 0; k < full.R.n; k++) { if (full.R.te[k] + full.R.days[d][k] + 1 >= c) continue; checked++; const j = pm.get(key(full, k));
      if (j === undefined || part.R.ret[d][j] !== full.R.ret[d][k] || part.R.days[d][j] !== full.R.days[d][k]) bad++; } }
  res[entry] = { signalsChecked: sChk, signalMismatches: sBad, tradesChecked: checked, tradeMismatches: bad }; console.log('peek test', entry, JSON.stringify(res[entry])); }
// control: a deliberately cheating entry ("buy when tomorrow closes higher") must be caught by the same check
{ const cheat = Tn => { const MK = L.panel(Tn).slice(0, 10); return [MK, MK.map(M => { const o = []; for (let t = 300; t < M.T; t++) if (M.ok[t] && M.c[t + 1] > M.c[t]) o.push(t); return o; })]; }; const [fMK, full] = cheat(); let bad = 0;
  for (const c of CUTS) { const [pMK, part] = cheat(c + 1); bad += sigDiff(fMK, full, pMK, part, c)[1]; } res.cheat = { signalMismatches: bad }; console.log('control, cheating rule (must be above 0):', bad); }
fs.writeFileSync(path.join(OUT, 'peek.json'), JSON.stringify(res));
const total = ['random', 'dip', 'trend'].reduce((s, e) => s + res[e].signalMismatches + res[e].tradeMismatches, 0); process.exit(total || !res.cheat.signalMismatches ? 1 : 0);
