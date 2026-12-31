// E10: C1 neighbours of the signal, start-date/N convention, unadjusted-price signal, year table
const L=require('./tmp_trend_lib.js');const {Q,basket,SL,H}=L;const VOL={tv:.10,n:20,cap:2};const from=19870601;
const B10=[SL.US,SL.SM,SL.INTL,SL.EM,SL.REIT,SL.LT,SL.IT,SL.CORP,SL.GOLD,SL.CMD];
const twin=Q.run(basket(B10,'sma',200,{hold:1,avail:1,vol:VOL,rband:.2}),{from}),spy=Q.hold('VFINX',{from});
const f=(nm,k,p,o={},ro={})=>{const r=Q.run(basket(B10,k,p,{mode:'lf',avail:1,vol:VOL,rband:.2,...o}),{from,...ro}),st=Q.stats(r);Q.logTrial('trend','C1nb_'+nm,{},st);const a=Q.alpha(r,twin),b=Q.alpha(r,spy);return `${nm.padEnd(20)} Sh ${st.sharpe.toFixed(3)} cagr ${st.cagr} vol ${st.vol} dd ${st.maxdd} to ${r.turnover.toFixed(1)} | twin a ${a.alphaYr} t ${a.t} | spy a ${b.alphaYr} t ${b.t}`;};
console.log('-- SMA length x band');for(const n of [100,150,200,250,300])console.log([0,.01,.02,.03,.05].map(b=>f(`sma${n} b${b}`,'smab',[n,b]).slice(0,31)).join(' | '));
console.log('-- other signals, same sizing');console.log(f('mom252','mom',252));console.log(f('mom126','mom',126));console.log(f('donch100','donch',100));console.log(f('donch200','donch',200));console.log(f('cross50/200','cross',[50,200]));console.log(f('blend3/6/12','blend',[['mom',63],['mom',126],['mom',252]]));console.log(f('ema200 b2','ema',200));
console.log('-- conventions');console.log(f('fixed N=10','smab',[200,.02],{avail:0}));
// year table
const r=Q.run(basket(B10,'smab',[200,.02],{mode:'lf',avail:1,vol:VOL,rband:.2}),{from});const Y={},YS={};for(let i=0;i<r.r.length;i++){const y=Math.floor(r.d[i]/10000);Y[y]=(Y[y]||1)*(1+r.r[i]);}for(let i=0;i<spy.r.length;i++){const y=Math.floor(spy.d[i]/10000);YS[y]=(YS[y]||1)*(1+spy.r[i]);}
console.log('year: C1 / VFINX  '+Object.keys(Y).map(y=>`${y.slice(2)}:${((Y[y]-1)*100).toFixed(0)}/${((YS[y]-1)*100).toFixed(0)}`).join(' '));
const neg=Object.keys(Y).filter(y=>Y[y]<1).length;console.log('losing years',neg,'of',Object.keys(Y).length);
