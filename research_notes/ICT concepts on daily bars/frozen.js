// The rules that run_locked.js and trade.js run. Nothing here may change after the locked years are opened.
'use strict';
// HEADLINE: the owner's model on daily bars, exactly as fixed in PLAN.md. It is run whatever the grid says.
const HEADLINE = { id: 'H', tf: 'D', sig: 'SW20>IFVG.L', hold: 5, kind: 'BUY', text: 'sweep of the 20-day low, then a bullish inverse fair value gap within 4 days; buy next open, hold 5 days' };
// FROZEN: rules that passed all the pass marks of PLAN.md (at most 3). Empty means nothing passed.
const FROZEN = [];
module.exports = { HEADLINE, FROZEN };
