// E9: other markets with the frozen rule (SMA200, 2% band, long/flat; equal and vol-sized)
const L=require('./tmp_trend_lib.js');const {Q,basket,pos,SL,line,H}=L;const VOL={tv:.10,n:20,cap:2};
function grp(nm,slots,from,ben){const o1={mode:'lf',avail:1},o2={mode:'lf',avail:1,vol:VOL,rband:.2};
 const t1=Q.run(basket(slots,'sma',200,{hold:1,avail:1}),{from}),t2=Q.run(basket(slots,'sma',200,{hold:1,avail:1,vol:VOL,rband:.2}),{from});
 const r1=Q.run(basket(slots,'smab',[200,.02],o1),{from}),r2=Q.run(basket(slots,'smab',[200,.02],o2),{from});
 Q.logTrial('trend','other_'+nm+'_equal',{},Q.stats(r1));Q.logTrial('trend','other_'+nm+'_vol',{},Q.stats(r2));
 const a1=Q.alpha(r1,t1),a2=Q.alpha(r2,t2);console.log('\n== '+nm+' from '+from);
 console.log(line(' passive equal',t1));console.log(line(' trend equal',r1,ben)+` || twin a ${a1.alphaYr} t ${a1.t}`);
 console.log(line(' passive volsized',t2));console.log(line(' trend volsized',r2,ben)+` || twin a ${a2.alphaYr} t ${a2.t}`);}
const spy87=Q.hold('VFINX',{from:19870601});const spy=f=>Q.hold('SPY',{from:f});
grp('Faber5',[SL.US,SL.INTL,SL.IT,SL.REIT,SL.CMD],19870601,spy87);
grp('9 sectors',['XLF','XLK','XLE','XLV','XLI','XLP','XLY','XLU','XLB'],20000101,spy(20000101));
grp('15 sectors+ind',Q.U.sector,20000101,spy(20000101));
grp('B10 ETFs only',['SPY','IWM','EFA','EEM','VNQ','TLT','IEF','LQD','GLD','DBC'],20040101,spy(20040101));
grp('extra ETFs (not in B10)',['QQQ','MDY','EWJ','VGK','FXI','EWZ','HYG','TIP','SLV','USO','FXE','FXY','UUP'],20040101,spy(20040101));
grp('foreign indices (price only)',['^FTSE','^GDAXI','^N225','^HSI'],19900101,Q.hold('VFINX',{from:19900101}));
grp('equity funds only',[SL.US,SL.SM,SL.INTL,SL.EM,SL.REIT],19870601,spy87);
grp('bond funds only',[SL.LT,SL.IT,SL.CORP,['HYG','VWEHX']],19870601,spy87);
grp('77 big stocks (survivors)',Q.U.stock,19900101,Q.hold('VFINX',{from:19900101}));
// per stock: how often does trend beat holding?
let win=0,n=0,sa=0,st_=0;for(const s of Q.U.stock){const a=Q.aligned(s);let t0=0;while(!(a.x[t0]>0))t0++;if(Q.cal().length-t0<1000)continue;const from=Q.cal()[t0+260];const h=Q.hold(s,{from}),r=Q.run({[s]:pos(s,'smab',[200,.02],{mode:'lf'})},{from});const al=Q.alpha(r,h);n++;sa+=al.alphaYr;st_+=al.t;if(Q.stats(r).sharpe>Q.stats(h).sharpe)win++;}
console.log(`\nper stock: trend Sharpe beats holding in ${win}/${n}; mean alpha ${(sa/n).toFixed(2)}%/yr mean t ${(st_/n).toFixed(2)}`);
