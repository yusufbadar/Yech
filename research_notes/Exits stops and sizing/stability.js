// node stability.js <data A> <data B> <out A> <out B>
// Compares two complete runs of run_all.sh made from two separate downloads of the same bars, and writes out/rerun_check.md.
// Yahoo does not serve bit-identical history twice, so this measures how much that moves the results.
const fs = require('fs'), path = require('path');
const [dA, dB, oA, oB] = process.argv.slice(2);
if (!oB) { console.error('usage: node stability.js <data A> <data B> <out A> <out B>'); process.exit(1); }
let files = 0, differ = 0, nums = 0, numDiff = 0, maxRel = 0, lenDiff = 0;
const walk = (u, v) => {
  if (typeof u === 'number' && typeof v === 'number') { nums++; if (u !== v) { numDiff++; const r = Math.abs(u - v) / Math.max(1e-9, Math.abs(v)); if (r > maxRel) maxRel = r; } }
  else if (Array.isArray(u) && Array.isArray(v)) { if (u.length !== v.length) lenDiff++; for (let i = 0; i < Math.min(u.length, v.length); i++) walk(u[i], v[i]); }
  else if (u && v && typeof u === 'object') for (const k of Object.keys(u)) walk(u[k], v[k]);
};
for (const f of fs.readdirSync(dA)) { if (!fs.existsSync(path.join(dB, f))) continue; files++;
  const x = fs.readFileSync(path.join(dA, f), 'utf8'), y = fs.readFileSync(path.join(dB, f), 'utf8'); if (x === y) continue; differ++; walk(JSON.parse(x), JSON.parse(y)); }
const W = ['### Rerun check: two separate downloads of the same bars', '',
  `Price files compared: ${files}. Files that differ: ${differ}. In those, numbers that differ: ${numDiff} of ${nums}; largest relative difference ${maxRel.toExponential(1)}; series with a different number of bars: ${lenDiff}.`, '',
  '| Entry | Trades, run A | Trades, run B | Verdicts that changed (of 118) | Largest change in a pooled t | Largest change in an average trade, points |', '|---|---|---|---|---|---|'];
for (const e of ['random', 'dip', 'trend']) { const a = JSON.parse(fs.readFileSync(path.join(oA, e + '.json'))), b = JSON.parse(fs.readFileSync(path.join(oB, e + '.json')));
  let vd = 0, mt = 0, ma = 0; a.main.forEach((s, i) => { if (a.verdicts[i] !== b.verdicts[i]) vd++; mt = Math.max(mt, Math.abs(s.t - b.main[i].t)); ma = Math.max(ma, Math.abs(s.full.avg - b.main[i].full.avg)); });
  W.push(`| ${e} | ${a.main[0].full.n} | ${b.main[0].full.n} | ${vd} | ${mt.toFixed(3)} | ${ma.toFixed(4)} |`); }
fs.writeFileSync(path.join(__dirname, 'out', 'rerun_check.md'), W.join('\n') + '\n'); console.log(W.join('\n'));
