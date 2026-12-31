'use strict';
// node peek.js : peek test. Every rule, twin and look-alike is rebuilt on data cut short at 8 points per market;
// the last 300 values before each cut must equal the full-data values. Any mismatch means the signal uses the future.
const fs = require('fs'), path = require('path'), L = require('./lib.js');
const bad = {}, chk = {}; let cheatBad = 0, cheatChk = 0;
// a deliberately cheating rule (uses tomorrow's close) must be caught
const cheat = B => { const R = new Uint8Array(B.n); for (let t = 0; t < B.n - 1; t++) R[t] = B.c[t + 1] > B.c[t] ? 1 : 0; return R; };
for (const s of [...L.PANELS.etf, ...L.PANELS.stock]) {
  const full = L.bars(s); if (!full) continue; const FR = L.buildRules(full), FC = cheat(full);
  for (let i = 0; i < 8; i++) {
    const c = Math.floor(full.n * (.3 + .65 * i / 8)); const part = L.bars(s, { cut: c + 1 }), PR = L.buildRules(part), PC = cheat(part);
    for (let k = 0; k < FR.length; k++) for (const key of ['R', 'T', 'K']) { const a = FR[k][key], b = PR[k][key]; if (!a) continue; const id = FR[k].id; chk[id] = chk[id] || 0; bad[id] = bad[id] || 0; for (let t = Math.max(0, c - 300); t <= c; t++) { chk[id]++; if (a[t] !== b[t]) bad[id]++; } }
    for (let t = Math.max(0, c - 300); t <= c; t++) { cheatChk++; if (FC[t] !== PC[t]) cheatBad++; }
  }
}
const ids = Object.keys(chk), tot = ids.reduce((a, k) => a + chk[k], 0), tb = ids.reduce((a, k) => a + bad[k], 0);
const lines = [`Peek test: ${ids.length} rules, ${tot} signal values compared, mismatches ${tb}`, `Control (a rule that reads tomorrow's close): ${cheatChk} compared, mismatches ${cheatBad} (must be above 0)`, ...ids.filter(k => bad[k]).map(k => `  MISMATCH ${k}: ${bad[k]} of ${chk[k]}`)];
fs.writeFileSync(path.join(L.OUT, 'peek.txt'), lines.join('\n') + '\n'); console.log(lines.join('\n'));
