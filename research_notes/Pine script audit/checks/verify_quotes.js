// Proves that AUDIT.md quotes the scripts truthfully.
//   1. Every reference of the form `path:line` followed by a code block: each line of the block must appear,
//      in order, on that line and the lines after it in the named file (a quoted line may be part of a long line).
//   2. Statements of the form "none of the scripts does X": the listed words must be absent from the originals.
//   3. Statements of the form "all three declare X": the listed text must be present in each original.
// Exit code 0 means every check passed.
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..', '..');
const audit = fs.readFileSync(path.join(__dirname, '..', 'AUDIT.md'), 'utf8');
const cache = {};
const lines = f => cache[f] || (cache[f] = fs.readFileSync(path.join(root, f), 'utf8').split('\n'));
let ok = 0, bad = 0;
const fail = m => { bad++; console.log('FAIL  ' + m); };

const re = /^[ \t]*`((?:scripts|research_notes|HOW_TO_USE)[^`\n]*?):(\d+)`[ \t]*\n[ \t]*```[a-z]*\n([\s\S]*?)\n[ \t]*```/gm;
let m;
while ((m = re.exec(audit)) !== null) {
  const [, file, lineStr, block] = m;
  const start = parseInt(lineStr, 10);
  const want = block.split('\n').map(s => s.trim()).filter(s => s.length > 0);
  let good = true;
  want.forEach((w, k) => {
    const have = lines(file)[start - 1 + k];
    if (have === undefined || !have.includes(w)) { good = false; fail(file + ':' + (start + k) + ' does not contain: ' + w.slice(0, 90)); }
  });
  if (good) { ok++; console.log('ok    ' + file + ':' + start + (want.length > 1 ? '-' + (start + want.length - 1) : '') + '  (' + want.length + ' line' + (want.length > 1 ? 's' : '') + ')'); }
}

const SCRIPTS = ['scripts/Yech_v3.pine', 'scripts/Yech_NQ.pine', 'scripts/Yech_Gann.pine'];
// Comment lines are ignored for the absence checks: a word in a comment is not code.
const code = f => lines(f).filter(l => !l.trim().startsWith('//')).join('\n');
const ABSENT = [/\balert\s*\(/, /\balertcondition\s*\(/, /backtest_fill_limits_assumption/, /calc_on_order_fills/, /use_bar_magnifier/, /\bvarip\b/, /calc_on_every_history_tick/];
const PRESENT = ['calc_on_every_tick = false', 'process_orders_on_close = false', 'margin_long = 5, margin_short = 5'];
for (const f of SCRIPTS) {
  for (const a of ABSENT) { if (a.test(code(f))) fail(f + ' contains ' + a); else { ok++; console.log('ok    ' + f + ' has no ' + a.source); } }
  for (const p of PRESENT) { if (!code(f).includes(p)) fail(f + ' lacks ' + p); else { ok++; console.log('ok    ' + f + ' declares ' + p); } }
}
// timenow: only in the test-period start and the live option panel of Yech v3
const tn = SCRIPTS.map(f => lines(f).map((l, i) => /\btimenow\b/.test(l) && !l.trim().startsWith('//') ? f + ':' + (i + 1) : null).filter(Boolean)).flat();
const tnWant = ['scripts/Yech_v3.pine:73', 'scripts/Yech_v3.pine:1007', 'scripts/Yech_v3.pine:1010', 'scripts/Yech_v3.pine:1042'];
if (JSON.stringify(tn) === JSON.stringify(tnWant)) { ok++; console.log('ok    timenow appears only at ' + tn.join(', ')); } else fail('timenow at ' + tn.join(', '));
// lookahead_on: list every use, so the reader sees the audit covered them all
SCRIPTS.forEach(f => lines(f).forEach((l, i) => { if (/lookahead_on/.test(l)) console.log('info  lookahead_on at ' + f + ':' + (i + 1)); }));

console.log('\n' + ok + ' checks passed, ' + bad + ' failed');
process.exit(bad ? 1 : 0);
