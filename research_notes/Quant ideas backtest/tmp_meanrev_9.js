// (A) shorts: mirror rules. (B) hybrid: hold above 200d, below it only dip trades. compact.
const L=require('./tmp_meanrev_lib.js'),{Q,T,C}=L;
const P=[[19940101,19991231],[20000101,20071231],[20080101,20121231],[20130101,20161231]];
function rep(name,W,sym,from){const hb=Q.hold(sym,{from});const r=Q.run(W,{from}),st=Q.stats(r),al=Q.alpha(r,hb),r2=Q.stats(Q.run(W,{from,costMult:2})),bp=Q.byPeriod(r,P);Q.logTrial('meanrev',name,{},st);
 console.log(`${name.padEnd(34)} ${String(st.cagr).padStart(6)}% vol ${String(st.vol).padStart(5)} Sh ${st.sharpe.toFixed(2)} dd ${String(st.maxdd).padStart(5)} exp ${r.exposure.toFixed(2)} | 2x ${r2.sharpe.toFixed(2)} | a ${String(al.alphaYr).padStart(5)} t ${al.t.toFixed(1)} b ${al.beta} | per Sh ${bp.map(p=>p.sharpe===undefined?'-':p.sharpe.toFixed(2)).join(' ')}`);}
console.log('=== (A) SHORT side only (weights negative). borrow fee not charged beyond engine financing');
for(const sym of['SPY','QQQ','IWM','XLF','XLE']){const from=sym==='SPY'?19940101:20010601,I=L.ind(sym);
 const mk=(en,ex,flt)=>({[sym]:L.pos(t=>I.ok[t]&&en(t)&&(!flt||flt(t)),ex,0).map(v=>-v)});
 rep(`${sym} short rsi2>90 x<sma5`,mk(t=>I.rsi2[t]>90,t=>I.x[t]<I.s5[t]),sym,from);
 rep(`${sym} short rsi2>90 x<sma5 <200d`,mk(t=>I.rsi2[t]>90,t=>I.x[t]<I.s5[t],t=>I.x[t]<I.s200[t]),sym,from);
 rep(`${sym} short ibs>.8 x<prevLow`,mk(t=>I.ibs[t]>.8,t=>I.x[t]<I.l[t-1]),sym,from);
 rep(`${sym} short ibs>.8 x<prevLow <200d`,mk(t=>I.ibs[t]>.8,t=>I.x[t]<I.l[t-1],t=>I.x[t]<I.s200[t]),sym,from);
 rep(`${sym} short 3up x<sma5 <200d`,(()=>{const up=new Int16Array(T);for(let t=1;t<T;t++)up[t]=I.x[t]>I.x[t-1]?up[t-1]+1:0;return mk(t=>up[t]>=3,t=>I.x[t]<I.s5[t],t=>I.x[t]<I.s200[t]);})(),sym,from);}
console.log('=== (B) hybrid: long when close>SMA200; when below, long only in a dip trade');
for(const sym of['SPY','QQQ','IWM','MDY','XLF','XLK','XLE','XLV']){const from=Math.max(19940101,L.firstDay(sym)+10000),I=L.ind(sym);const hb=Q.hold(sym,{from});console.log(`-- ${sym} hold ${Q.fmt(Q.stats(hb))} per ${Q.byPeriod(hb,P).map(p=>p.sharpe===undefined?'-':p.sharpe.toFixed(2)).join(' ')}`);
 const tr=new Float64Array(T);for(let t=0;t<T;t++)tr[t]=I.x[t]>I.s200[t]?1:0;rep(`${sym} trend200 only`,{[sym]:tr},sym,from);
 for(const[dn,spec]of[['rsi2<10 xsma5',{e:'rsi2',th:10,x:'sma5'}],['ibs<.2 xprevHi',{e:'ibs',th:.2,x:'prevHigh'}],['rsi2<15 x5d',{e:'rsi2',th:15,x:'days',maxHold:5}]]){const d=L.sig({sym,...spec});const w=new Float64Array(T);for(let t=0;t<T;t++)w[t]=Math.max(tr[t],d[t]);rep(`${sym} trend OR ${dn}`,{[sym]:w},sym,from);}}
