// Arithmetic only. No price data.
// Reads the published totals in HOW_TO_USE.md (trades and total return per symbol, from TradingView's own report)
// and works out what each total becomes if the cost per side is higher than the 0.02% the scripts declare.
//
// Assumptions, stated so they can be attacked:
//   1. Every trade used the whole account (both scripts default to 100% of equity, pyramiding 0).
//   2. The same trades happen at the new cost.
//   3. Each side of a trade multiplies the account by (1 - cost). So a total built from N trades scales by
//      ((1 - new) / (1 - old)) ^ (2 N).
// The average trade is the geometric mean: (1 + total) ^ (1 / N) - 1.
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..', '..');
const guide = fs.readFileSync(path.join(root, 'HOW_TO_USE.md'), 'utf8').split('\n');

// The cost each script declares, read from the script itself.
function declared(file) {
  const src = fs.readFileSync(path.join(root, 'scripts', file), 'utf8');
  const m = src.match(/commission_type = strategy\.commission\.percent, commission_value = ([0-9.]+), slippage = ([0-9]+)/);
  if (!m) throw new Error('commission line not found in ' + file);
  return { pct: parseFloat(m[1]), slip: parseInt(m[2], 10) };
}

function table(headingStart) {
  const i = guide.findIndex(l => l.startsWith(headingStart));
  if (i < 0) throw new Error('heading not found: ' + headingStart);
  const rows = [];
  let j = i + 1;
  while (j < guide.length && !guide[j].startsWith('|')) j++;
  for (; j < guide.length && guide[j].startsWith('|'); j++) {
    const c = guide[j].split('|').map(s => s.trim()).filter((s, k, a) => k > 0 && k < a.length - 1);
    const ret = c[4] && c[4].replace(/\*/g, '').match(/^([+-])([0-9,]+)%$/);
    if (!ret || !/^[0-9,]+$/.test(c[1])) continue;
    rows.push({ sym: c[0], n: parseInt(c[1].replace(/,/g, ''), 10), total: (ret[1] === '-' ? -1 : 1) * parseFloat(ret[2].replace(/,/g, '')) / 100 });
  }
  return rows;
}

const NEW = [0.03, 0.05, 0.10];
const pct = x => (x >= 0 ? '+' : '') + (100 * x).toFixed(0) + '%';
function report(title, file, heading) {
  const d = declared(file);
  const rows = table(heading);
  console.log('\n' + title);
  console.log('Declared in scripts/' + file + ': ' + d.pct + '% per side, slippage ' + d.slip + ' ticks');
  console.log('| Symbol | Trades | Published total | Average trade | At ' + NEW.map(c => c.toFixed(2) + '%').join(' | At ') + ' | Cost per side that takes it to zero |');
  console.log('|---|---|---|---|' + NEW.map(() => '---|').join('') + '---|');
  for (const r of rows) {
    const avg = Math.pow(1 + r.total, 1 / r.n) - 1;
    const at = NEW.map(c => (1 + r.total) * Math.pow((1 - c / 100) / (1 - d.pct / 100), 2 * r.n) - 1);
    // cost per side c0 with (1 + total) * ((1 - c0) / (1 - old)) ^ (2N) = 1
    const zero = 1 - (1 - d.pct / 100) * Math.pow(1 + r.total, -1 / (2 * r.n));
    console.log('| ' + [r.sym, r.n, pct(r.total), (100 * avg).toFixed(2) + '%', ...at.map(pct), r.total > 0 ? (100 * zero).toFixed(2) + '%' : 'already below zero'].join(' | ') + ' |');
  }
}
report('Yech v3, 1D (HOW_TO_USE.md, "On TradingView, 1D chart, default settings")', 'Yech_v3.pine', '**On TradingView, 1D chart, default settings');
report('Yech v3, 1W (HOW_TO_USE.md, "Same settings on 1W")', 'Yech_v3.pine', '**Same settings on 1W');
report('Yech Gann, 1D (HOW_TO_USE.md, "TradingView\'s own report, 1D, all history, default settings")', 'Yech_Gann.pine', "**TradingView's own report, 1D, all history");
console.log('\nRulebook standard (research_notes/START_HERE.md, section 3): ETFs 0.03%, stocks 0.05% per side, and show double cost too.');
