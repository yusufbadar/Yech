// exit neighbours for F5 (ibs<.2 & rsi2<20) and F1 (ibs<.2). cells Sharpe/alpha-t/2x/delay1
const L=require('./tmp_meanrev_lib.js'),{Q,T,C}=L;
const US14=['SPY','QQQ','IWM','DIA','MDY','XLF','XLK','XLE','XLV','XLI','XLP','XLY','XLU','XLB'];
function ewHold(syms){const W={};for(const s of syms){const a=Q.aligned(s);W[s]=Float64Array.from(a.x,v=>v>0?1/syms.length:0);}return W;}
const EX={'c>prevHigh':(I,t)=>I.x[t]>I.h[t-1],'c>prevClose':(I,t)=>I.x[t]>I.x[t-1],'c>sma5':(I,t)=>I.x[t]>I.s5[t],'c>sma10':(I,t)=>I.x[t]>I.s10[t],'rsi2>50':(I,t)=>I.rsi2[t]>50,'rsi2>70':(I,t)=>I.rsi2[t]>70,'ibs>.5':(I,t)=>I.ibs[t]>.5,'ibs>.8':(I,t)=>I.ibs[t]>.8,'c>high2':(I,t)=>I.x[t]>Math.max(I.h[t-1],I.h[t-2]),'prevHi|10d':(I,t)=>I.x[t]>I.h[t-1],'prevHi|5d':(I,t)=>I.x[t]>I.h[t-1],'2d':()=>false,'3d':()=>false,'5d':()=>false};
const MH={'prevHi|10d':10,'prevHi|5d':5,'2d':2,'3d':3,'5d':5};
for(const[en,ef]of[['F5',(I,t)=>I.ibs[t]<.2&&I.rsi2[t]<20],['F1',(I,t)=>I.ibs[t]<.2]]){console.log(`==== entry ${en}: Sharpe/alpha-t/2xSharpe/delay1Sharpe/exposure`);console.log('exit'.padEnd(13)+['SPY 1994+','QQQ 2000+','US14 2000+'].map(s=>s.padStart(26)).join(''));
 for(const xn in EX){let row=xn.padEnd(13);for(const[gn,syms,from]of[['SPY',['SPY'],19940101],['QQQ',['QQQ'],20000101],['US14',US14,20000101]]){const hb=Q.run(ewHold(syms),{from});const W={};for(const s of syms){const I=L.ind(s);W[s]=L.pos(t=>I.ok[t]&&ef(I,t),t=>EX[xn](I,t),MH[xn]||0).map(v=>v/syms.length);}
  const r=Q.run(W,{from}),st=Q.stats(r),al=Q.alpha(r,hb),r2=Q.stats(Q.run(W,{from,costMult:2})),d1=Q.stats(Q.run(L.delay(W,1),{from}));Q.logTrial('meanrev',`exit ${en} ${gn} ${xn}`,{},st);row+=`${st.sharpe.toFixed(2)}/${al.t.toFixed(1)}/${r2.sharpe.toFixed(2)}/${d1.sharpe.toFixed(2)}/${r.exposure.toFixed(2)}`.padStart(26);}console.log(row);}}
