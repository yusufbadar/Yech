// E6: volatility-sizing plateau on the 10-slot trend basket (signal: SMA200 with 2% band, long/flat)
const {Q,basket,SL,line,P3,scaleTo}=require('./tmp_trend_lib.js');
const B10=[SL.US,SL.SM,SL.INTL,SL.EM,SL.REIT,SL.LT,SL.IT,SL.CORP,SL.GOLD,SL.CMD];
const from=19870601;const spy=Q.hold('VFINX',{from});
const twins={};function twin(vol){const k=JSON.stringify(vol);return twins[k]||(twins[k]=Q.run(basket(B10,'sma',200,{hold:1,avail:1,vol}),{from}));}
function one(nm,o,ro={}){const r=Q.run(basket(B10,'smab',[200,.02],{mode:'lf',avail:1,...o}),{from,...ro}),st=Q.stats(r);Q.logTrial('trend','B10vol_'+nm,ro,st);const h=twin(o.vol||null);
 const a=Q.alpha(r,h),as=Q.alpha(r,spy);return `${nm.padEnd(26)} Sh ${st.sharpe.toFixed(3)} cagr ${st.cagr} vol ${st.vol} dd ${st.maxdd} to ${r.turnover.toFixed(1)} ex ${r.exposure.toFixed(2)} | twin Sh ${Q.stats(h).sharpe} a ${a.alphaYr} t ${a.t} | spy a ${as.alphaYr} t ${as.t}`;}
console.log(one('equal',{}));
console.log('-- vol lookback (tv10 cap2, rband .2)');for(const n of [10,20,40,60,120])console.log(one('n'+n,{vol:{tv:.10,n,cap:2},rband:.2}));
console.log('-- target vol (n20 cap2)');for(const tv of [.06,.08,.10,.12,.15,.20])console.log(one('tv'+tv,{vol:{tv,n:20,cap:2},rband:.2}));
console.log('-- cap (tv10 n20)');for(const cap of [1,1.5,2,3])console.log(one('cap'+cap,{vol:{tv:.10,n:20,cap},rband:.2}));
console.log('-- resize band (tv10 n20 cap2)');console.log(one('no band',{vol:{tv:.10,n:20,cap:2}}));for(const b of [.1,.2,.3,.5])console.log(one('rband'+b,{vol:{tv:.10,n:20,cap:2},rband:b}));
console.log(one('monthly resize',{vol:{tv:.10,n:20,cap:2},monthly:1}));
