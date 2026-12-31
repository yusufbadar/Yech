// rough emulation of a "k of 7 checks" dip score (my approximation of the user's list; exit = close > yesterday's high for all, so only the ENTRY logic is compared)
const L=require('./tmp_meanrev_lib.js'),{Q,T,C}=L;
const US14=['SPY','QQQ','IWM','DIA','MDY','XLF','XLK','XLE','XLV','XLI','XLP','XLY','XLU','XLB'];
function ewHold(syms){const W={};for(const s of syms){const a=Q.aligned(s);W[s]=Float64Array.from(a.x,v=>v>0?1/syms.length:0);}return W;}
function checks(sym){const I=L.ind(sym),S=L.ind('SPY'),V=Q.aligned('^VIX').x;const lo10=Q.lo(I.l,10),slo10=Q.lo(S.l,10);
 return[t=>I.l[t]<lo10[t-1],t=>I.x[t]<I.x[t-5]*(1-V[t-5]/100*Math.sqrt(5/252)),t=>I.x[t]<I.x[t-1]*(1-V[t-1]/100*Math.sqrt(1/252)),t=>I.rsi2[t]<10,t=>I.ibs[t]<.2,t=>S.l[t]<slo10[t-1],t=>I.x[t]>I.s200[t]].map(f=>t=>t>10&&f(t)?1:0);}
const names=['10-bar low broken','below 5-day VIX range','below 1-day VIX range','RSI2<10','IBS<.2','SPY 10-bar low broken','above 200d'];
console.log('entry'.padEnd(30)+['SPY 1994+','QQQ 2000+','US14 2000+'].map(s=>s.padStart(24)).join('')+'   (Sharpe/alpha-t/2x Sharpe/exposure)');
const rows=[];for(let i=0;i<6;i++)rows.push([`only: ${names[i]}`,(ck,t)=>ck[i](t)]);
for(const k of[2,3,4,5])rows.push([`score>=${k} of 7`,(ck,t)=>ck.reduce((s,f)=>s+f(t),0)>=k]);
for(const k of[1,2,3,4])rows.push([`score>=${k} of 6 (no 200d check)`,(ck,t)=>ck.slice(0,6).reduce((s,f)=>s+f(t),0)>=k]);
for(const k of[2,3,4])rows.push([`>200d AND >=${k} of the other 6`,(ck,t)=>ck[6](t)&&ck.slice(0,6).reduce((s,f)=>s+f(t),0)>=k]);
rows.push(['two-check (IBS<.2 & RSI2<20)',null]);
for(const[n,f]of rows){let row=n.padEnd(30);for(const[gn,syms,from]of[['SPY',['SPY'],19940101],['QQQ',['QQQ'],20000101],['US14',US14,20000101]]){const hb=Q.run(ewHold(syms),{from});const W={};for(const s of syms){const I=L.ind(s),ck=checks(s);W[s]=L.pos(f?t=>I.ok[t]&&f(ck,t):t=>I.ok[t]&&I.ibs[t]<.2&&I.rsi2[t]<20,t=>I.x[t]>I.h[t-1]).map(v=>v/syms.length);}
  const r=Q.run(W,{from}),st=Q.stats(r),al=Q.alpha(r,hb),r2=Q.stats(Q.run(W,{from,costMult:2}));Q.logTrial('meanrev',`score ${gn} ${n}`,{},st);row+=`${st.sharpe.toFixed(2)}/${al.t.toFixed(1)}/${r2.sharpe.toFixed(2)}/${r.exposure.toFixed(2)}`.padStart(24);}console.log(row);}
