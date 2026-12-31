// plateau for the two-check rule (IBS<a AND RSI2<b, exit close>prev high). cells Sharpe/alpha-t ; then 2x-cost Sharpe ; then delay-1 Sharpe
const L=require('./tmp_meanrev_lib.js'),{Q,T,C}=L;
const US14=['SPY','QQQ','IWM','DIA','MDY','XLF','XLK','XLE','XLV','XLI','XLP','XLY','XLU','XLB'];
function ewHold(syms){const W={};for(const s of syms){const a=Q.aligned(s);W[s]=Float64Array.from(a.x,v=>v>0?1/syms.length:0);}return W;}
const As=[.1,.15,.2,.25,.3,.5,1.01],Bs=[5,10,15,20,25,30,40,101];
for(const[gn,syms,from]of[['SPY',['SPY'],19940101],['QQQ',['QQQ'],20000101],['US14',US14,20000101]]){const hb=Q.run(ewHold(syms),{from});
 for(const mode of['Sharpe/alpha-t','2x-cost Sharpe / delay-1 Sharpe']){console.log(`== ${gn} ${mode}   rows IBS<a, cols RSI2<b (1.01 / 101 = check off)`);console.log('a\\b'.padEnd(6)+Bs.map(b=>String(b).padStart(11)).join(''));
 for(const a of As){let row=String(a).padEnd(6);for(const b of Bs){if(a>1&&b>100){row+='-'.padStart(11);continue;}const W={};for(const s of syms){const I=L.ind(s);W[s]=L.pos(t=>I.ok[t]&&I.ibs[t]<a&&I.rsi2[t]<b,t=>I.x[t]>I.h[t-1]).map(v=>v/syms.length);}
   if(mode[0]==='S'){const r=Q.run(W,{from}),st=Q.stats(r),al=Q.alpha(r,hb);Q.logTrial('meanrev',`two-check ${gn} ibs${a} rsi${b}`,{a,b},st);row+=`${st.sharpe.toFixed(2)}/${al.t.toFixed(1)}`.padStart(11);}
   else{const r2=Q.stats(Q.run(W,{from,costMult:2})),d1=Q.stats(Q.run(L.delay(W,1),{from}));row+=`${r2.sharpe.toFixed(2)}/${d1.sharpe.toFixed(2)}`.padStart(11);}}console.log(row);}}}
