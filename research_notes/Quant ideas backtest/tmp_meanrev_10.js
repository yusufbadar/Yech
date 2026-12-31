// finalists with full diagnostics, compact
const L=require('./tmp_meanrev_lib.js'),{Q,T,C}=L;
const US14=['SPY','QQQ','IWM','DIA','MDY','XLF','XLK','XLE','XLV','XLI','XLP','XLY','XLU','XLB'];
const P=[[19940101,19991231],[20000101,20071231],[20080101,20121231],[20130101,20161231]];
function ewHold(syms){const W={};for(const s of syms){const a=Q.aligned(s);W[s]=Float64Array.from(a.x,v=>v>0?1/syms.length:0);}return W;}
const F={
 'F1 ibs<.2 x>prevHi':s=>L.sig({sym:s,e:'ibs',th:.2,x:'prevHigh'}),
 'F2 rsi2<10 x>sma5':s=>L.sig({sym:s,e:'rsi2',th:10,x:'sma5'}),
 'F3 rsi2<10 x>sma5 >200':s=>L.sig({sym:s,e:'rsi2',th:10,x:'sma5',trend:200}),
 'F4 ibs<.2|rsi2<10 x>prevHi':s=>{const I=L.ind(s);return L.pos(t=>I.ok[t]&&(I.ibs[t]<.2||I.rsi2[t]<10),t=>I.x[t]>I.h[t-1]);},
 'F5 ibs<.2&rsi2<20 x>prevHi':s=>{const I=L.ind(s);return L.pos(t=>I.ok[t]&&(I.ibs[t]<.2&&I.rsi2[t]<20),t=>I.x[t]>I.h[t-1]);},
 'F6 half F1 + half F2':s=>{const a=F['F1 ibs<.2 x>prevHi'](s),b=F['F2 rsi2<10 x>sma5'](s);return a.map((v,t)=>(v+b[t])/2);},
 'F7 >200d OR F1':s=>{const I=L.ind(s),a=F['F1 ibs<.2 x>prevHi'](s);return a.map((v,t)=>Math.max(v,I.x[t]>I.s200[t]?1:0));},
 'F8 rsi2<15 hold5d':s=>L.sig({sym:s,e:'rsi2',th:15,x:'days',maxHold:5}),
 'F9 ibs<.2 x>sma5':s=>L.sig({sym:s,e:'ibs',th:.2,x:'sma5'}),
 'F10 ibs<.2 x ibs>.8':s=>L.sig({sym:s,e:'ibs',th:.2,x:'ibs',xth:.8}),
};
for(const[gn,syms,from]of[['SPY',['SPY'],19940101],['QQQ',['QQQ'],20000101],['SPY+QQQ',['SPY','QQQ'],20000101],['US14',US14,20000101]]){const hbW=ewHold(syms),hb=Q.run(hbW,{from});console.log(`==== ${gn} from ${from} hold ${Q.fmt(Q.stats(hb))}`);
 console.log('rule'.padEnd(28)+'  CAGR   vol    Sh    dd   exp  trn |  2xSh  d1Sh  lagC |  alpha    t  beta | sub-period Sharpe');
 for(const k in F){const W={};for(const s of syms)W[s]=F[k](s).map(v=>v/syms.length);const r=Q.run(W,{from}),st=Q.stats(r),al=Q.alpha(r,hb),r2=Q.stats(Q.run(W,{from,costMult:2})),d1=Q.stats(Q.run(L.delay(W,1),{from})),lc=Q.stats(Q.run(W,{from,lag:'close'})),bp=Q.byPeriod(r,P);Q.logTrial('meanrev',`final ${gn} ${k}`,{},st);
  console.log(k.padEnd(28)+`${st.cagr.toFixed(2).padStart(6)} ${st.vol.toFixed(1).padStart(5)} ${st.sharpe.toFixed(2).padStart(5)} ${st.maxdd.toFixed(0).padStart(5)} ${r.exposure.toFixed(2).padStart(5)} ${r.turnover.toFixed(0).padStart(4)} | ${r2.sharpe.toFixed(2).padStart(5)} ${d1.sharpe.toFixed(2).padStart(5)} ${lc.sharpe.toFixed(2).padStart(5)} | ${al.alphaYr.toFixed(2).padStart(6)} ${al.t.toFixed(1).padStart(4)} ${al.beta.toFixed(2).padStart(5)} | ${bp.map(p=>p.sharpe===undefined?'  -  ':p.sharpe.toFixed(2)).join(' ')}`);}}
