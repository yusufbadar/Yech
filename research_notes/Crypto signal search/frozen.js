// frozen.js: the rules frozen on 2027-01-01, chosen mechanically by robust.js (PLAN.md note 3). Nothing here may be edited
// after the pull request is opened. Both are WEAK = "not proven": neither cleared the t bars set in PLAN.md.
const R = require('./rules.js');
module.exports = [
  { id: 'F1', name: 'BTC filter: hold a coin (not BTC) only while BTC closes above its own 50-day average', kind: 'BUY / STAY OUT',
    build: R.L4(50), coins: P => P.coins.map((_, i) => i).filter(i => i !== P.ix.BTC), alone: ['ETH'] },
  { id: 'F2', name: '28-day breakout: buy at a 28-day high close, sell at a 14-day low close', kind: 'BUY / SELL',
    build: R.T2(28), coins: null, alone: ['BTC', 'ETH'] },
];
