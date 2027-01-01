// The rulebook's sanity figure, computed by the shared engine (yq.js) on the prices this topic downloaded.
// usage: YQ_DATA="$PWD/data/prices" node check_yq.js      expected: SPY held 2003-2016 about 8.95% a year, Sharpe 0.49
const Q=require('../Quant ideas backtest/yq.js');
for(const s of ['SPY','VFINX'])console.log('yq.js hold',s,'2003-2016:',Q.fmt(Q.stats(Q.hold(s,{from:20030101}))));
