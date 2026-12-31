// E4: plateaus on the 10-slot basket, long/flat. Columns: Sharpe, maxDD, alpha t vs passive twin, turnover
const {Q,basket,SL,line}=require('./tmp_trend_lib.js');
const B10=[SL.US,SL.SM,SL.INTL,SL.EM,SL.REIT,SL.LT,SL.IT,SL.CORP,SL.GOLD,SL.CMD];
const from=19870601;const spy=Q.hold('VFINX',{from});
function one(nm,k,p,o){const vol=o.vol||null;const h=Q.run(basket(B10,'sma',200,{hold:1,avail:1,vol}),{from});const r=Q.run(basket(B10,k,p,{mode:'lf',avail:1,...o}),{from}),st=Q.stats(r);Q.logTrial('trend','B10plat_'+nm,{},st);
 const a=Q.alpha(r,h),as=Q.alpha(r,spy);return `${nm.padEnd(22)} Sh ${st.sharpe.toFixed(3)} cagr ${st.cagr} vol ${st.vol} dd ${st.maxdd} to ${r.turnover.toFixed(1)} | twin a ${a.alphaYr} t ${a.t} | spy a ${as.alphaYr} t ${as.t}`;}
console.log('-- daily SMA length');for(const n of [50,100,150,200,250,300])console.log(one('sma'+n,'sma',n,{}));
console.log('-- monthly (first day of month) SMA length');for(const n of [105,150,210,250,300])console.log(one('sma'+n+' mth','sma',n,{monthly:1}));
console.log('-- daily SMA200 with band');for(const b of [.01,.02,.03,.05])console.log(one('sma200 band'+b,'smab',[200,b],{}));
console.log('-- every 21 days, offsets (timing luck) sma200');for(const off of [0,3,6,9,12,15,18])console.log(one('sma200 e21 off'+off,'sma',200,{every:21,off}));
console.log('-- every 5 days sma200');for(const off of [0,2,4])console.log(one('sma200 e5 off'+off,'sma',200,{every:5,off}));
console.log('-- mom lookback daily');for(const n of [63,126,189,252,315,378])console.log(one('mom'+n,'mom',n,{}));
console.log('-- donchian');for(const n of [50,100,150,200,250])console.log(one('donch'+n,'donch',n,{}));
