// The rules that run_locked.js and trade.js run. Nothing here may change after the locked years are opened.
'use strict';
// HEADLINE: the owner's model on daily bars, exactly as fixed in PLAN.md. It is run whatever the grid says.
const HEADLINE = { id: 'H', tf: 'D', sig: 'SW20>IFVG.L', hold: 5, kind: 'BUY', text: 'sweep of the 20-day low, then a bullish inverse fair value gap within 4 days; buy next open, hold 5 days' };
// FROZEN: rules that passed all the pass marks of PLAN.md (at most 3). Empty means nothing passed.
const FROZEN = [];
// WATCH: not rules. The only cells that reached |t| >= 2 in both test periods, and they point the WRONG way for a buyer.
// Kept here so the coordinator can see in the locked years whether that lean was anything (the hold of 3 was picked after the fact).
const WATCH = [{ id: 'W1', tf: 'D', sig: 'SW20>IFVG.L', hold: 3, panel: 'stock', kind: 'WATCH, not a rule', text: 'the headline signal on stocks with a 3-day hold: was below normal in both test periods (t -2.3 and -2.4)' }];
module.exports = { HEADLINE, FROZEN, WATCH };
