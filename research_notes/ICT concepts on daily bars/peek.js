// node peek.js : the peek test. Rebuilds every signal of every market on data cut short at 6 points and compares the
// last 300 daily bars (60 weekly bars) before each cut with the build on the full data. Any mismatch means a signal used
// bars it could not have known. Then a deliberately cheating signal is run through the same test to prove the test bites.
'use strict';
const fs = require('fs'), path = require('path'), X = require('./lib.js'), E = require('./engine.js');
const syms = [...new Set(Object.values(X.PANELS).flat())];
const out = { byTf: {}, cheat: null };
for (const tf of ['D', 'W']) {
  let checked = 0, bad = 0, mk = 0; const badBy = {}, win = tf === 'D' ? 300 : 60;
  for (const s of syms) {
    const full = X.allSignals(s, tf); if (!full) continue; mk++;
    const nD = X.daily(s).n;
    for (let i = 0; i < 6; i++) {
      const cut = Math.floor(nD * (0.3 + 0.65 * i / 6)), part = X.allSignals(s, tf, X.DEF, cut); if (!part) continue;
      const m = part.B.n;
      for (let t = Math.max(0, m - win); t < m; t++) {
        if (part.key[t] !== full.key[t]) { bad++; badBy.key = (badBy.key || 0) + 1; }
        for (const k in full.sig) { checked++; if (full.sig[k][t] !== part.sig[k][t]) { bad++; badBy[k] = (badBy[k] || 0) + 1; } }
        checked += 2; if (full.cell[t] !== part.cell[t] || full.coarse[t] !== part.coarse[t]) { bad++; badBy.cell = (badBy.cell || 0) + 1; }
      }
    }
  }
  out.byTf[tf] = { markets: mk, signals: Object.keys(X.allSignals(syms.find(s => X.allSignals(s, tf)), tf).sig).length, checked, mismatches: bad, badBy };
  console.log(`${tf}: markets ${mk}, values checked ${checked}, MISMATCHES ${bad}`, bad ? JSON.stringify(badBy) : '');
}
// ---- the trap, shown on purpose: a swing low "known" on its own bar (in truth it is known 3 bars later)
function cheat(B, K = 3) { const n = B.n, r = new Uint8Array(n); for (let p = K; p < n - K; p++) { let ok = true; for (let j = 1; j <= K; j++) if (!(B.l[p] < B.l[p - j] && B.l[p] < B.l[p + j])) ok = false; if (ok) r[p] = 1; } return r; }
function honest(B, K = 3) { const c = cheat(B, K), r = new Uint8Array(B.n); for (let t = K; t < B.n; t++) r[t] = c[t - K]; return r; }
{
  let checked = 0, bad = 0, badH = 0;
  for (const s of X.PANELS.stock) {
    const D = X.daily(s); if (!D || D.n < 300) continue; const full = cheat(D), fullH = honest(D);
    for (let i = 0; i < 6; i++) { const cut = Math.floor(D.n * (0.3 + 0.65 * i / 6)), Bc = X.cutBars(D, cut), part = cheat(Bc), partH = honest(Bc); for (let t = Math.max(0, cut - 300); t < cut; t++) { checked++; if (full[t] !== part[t]) bad++; if (fullH[t] !== partH[t]) badH++; } }
  }
  const Pn = E.build('stock', 'D'), row = get => E.rows(Pn, get, { e1: false }).out.find(r => r.k === 5);
  const c = row(m => cheat(m.B)), h = row(m => honest(m.B)), f = r => ({ A: { bp: +(r.A.m * 1e4).toFixed(1), t: +r.A.t.toFixed(1) }, B: { bp: +(r.B.m * 1e4).toFixed(1), t: +r.B.t.toFixed(1) } });
  out.cheat = { checked, cheatMismatches: bad, honestMismatches: badH, cheatHold5: f(c), honestHold5: f(h) };
  console.log(`cheating pivot low (used on its own bar): values checked ${checked}, mismatches ${bad}  <- the test catches it`);
  console.log(`the same pivot low used when it is really known (3 bars later): mismatches ${badH}`);
  console.log(`FAKE edge of the cheat, stocks, hold 5: A ${f(c).A.bp} bp/day t ${f(c).A.t}, B ${f(c).B.bp} bp/day t ${f(c).B.t}`);
  console.log(`honest version, stocks, hold 5:        A ${f(h).A.bp} bp/day t ${f(h).A.t}, B ${f(h).B.bp} bp/day t ${f(h).B.t}`);
}
const OUT = process.env.ICT_OUT || path.join(__dirname, 'results'); fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, 'peek.json'), JSON.stringify(out));
if (out.byTf.D.mismatches || out.byTf.W.mismatches) process.exitCode = 1;
