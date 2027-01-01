// The frozen rule(s) handed to the coordinator, built by the same code as the study (effects.js). Nothing here is tuned.
const L = require('./lib.js'), { E, STOCKS } = require('./effects.js');
const e25 = E.find(e => e.id === 25);
// the 40 names with the earliest first bar (ties: order in universe.js): the list a single Pine script can read
const first = s => L.raw(s).d[0];
const STOCKS40 = STOCKS.map((s, i) => [s, i]).sort((a, b) => first(a[0]) - first(b[0]) || a[1] - b[1]).slice(0, 40).map(z => z[0]);
const { xsecWeekly } = (() => { // same rule as #25, on a given list
  const eff = require('./effects.js'); return { xsecWeekly: syms => { const b = eff.weeklyReversal(syms); b.lag = 'close'; return b; } }; })();
module.exports = { STOCKS40, rules: [
  { key: 'R1', name: 'One-week reversal, full stock list (the rule as tested, #25)', build: () => xsecWeekly(STOCKS), n: STOCKS.length },
  { key: 'R1-pine', name: 'One-week reversal, 40-name list (the version a Pine script can read, line F1)', build: () => xsecWeekly(STOCKS40), n: 40 },
] };
