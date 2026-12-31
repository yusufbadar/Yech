// Arithmetic only. What the commission and slippage declared in Yech_NQ.pine cost per round trip, in index points.
// Contract facts (point value, tick size) are read from the repository's own notes, not typed in here.
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..', '..');
const src = fs.readFileSync(path.join(root, 'scripts', 'Yech_NQ.pine'), 'utf8');
const m = src.match(/commission_type = strategy\.commission\.cash_per_contract, commission_value = ([0-9.]+), slippage = ([0-9]+)/);
if (!m) throw new Error('commission line not found');
const fee = parseFloat(m[1]), slip = parseInt(m[2], 10);
const notes = fs.readFileSync(path.join(root, 'research_notes', 'NQ futures in and out trading', 'contract_costs_pine.md'), 'utf8');
const pv = notes.match(/\| Point value \| \$([0-9.]+) \| \$([0-9.]+) \|/);
const tk = notes.match(/\| Tick \| ([0-9.]+) pt = \$[0-9.]+ \| ([0-9.]+) pt = \$[0-9.]+ \|/);
const model = notes.match(/model about \*\*([0-9.]+) points on NQ[^*]*\*\* and \*\*([0-9.]+) points on MNQ/);
if (!pv || !tk || !model) throw new Error('contract facts not found in contract_costs_pine.md');
console.log('Declared in scripts/Yech_NQ.pine: $' + fee + ' per contract per side, slippage ' + slip + ' tick(s) on market and stop orders');
console.log('| Contract | Point value | Tick | Fees, round trip | Slippage, round trip | Total, points | Total, dollars | Repo notes say to model |');
console.log('|---|---|---|---|---|---|---|---|');
[['NQ', 1], ['MNQ', 2]].forEach(([name, k]) => {
  const p = parseFloat(pv[k]), t = parseFloat(tk[k]);
  const feePts = 2 * fee / p, slipPts = 2 * slip * t, tot = feePts + slipPts;
  console.log('| ' + [name, '$' + p, t + ' pt', feePts.toFixed(3) + ' pt', slipPts.toFixed(2) + ' pt', tot.toFixed(3), '$' + (tot * p).toFixed(2), model[k] + ' pt'].join(' | ') + ' |');
});
console.log('A day trade that ends at its limit target pays slippage on the entry only: one tick less than the totals above.');
