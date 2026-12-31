// stocks (today's survivors: flattered). each stock its own 1/N slot. vs EW hold of same names. Also per-stock distribution of alpha t.
const L=require('./tmp_meanrev_lib.js'),{Q,T,C}=L;
const all=Q.U.stock.filter(s=>{const d=Q.load(s);return d&&d.d[0]<19950101;});console.log('stocks with data before 1995:',all.length);
function ewHold(syms){const W={};for(const s of syms){const a=Q.aligned(s);W[s]=Float64Array.from(a.x,v=>v>0?1/syms.length:0);}return W;}
const P=[[19960101,19991231],[20000101,20071231],[20080101,20121231],[20130101,20161231]];
const F={'F1 ibs<.2 x>prevHi':(I,t)=>[I.ibs[t]<.2,I.x[t]>I.h[t-1]],'F2 rsi2<10 x>sma5':(I,t)=>[I.rsi2[t]<10,I.x[t]>I.s5[t]],'F3 rsi2<10 x>sma5 >200':(I,t)=>[I.rsi2[t]<10&&I.x[t]>I.s200[t],I.x[t]>I.s5[t]],'F5 ibs<.2&rsi2<20 x>prevHi':(I,t)=>[I.ibs[t]<.2&&I.rsi2[t]<20,I.x[t]>I.h[t-1]],'F5 >200':(I,t)=>[I.ibs[t]<.2&&I.rsi2[t]<20&&I.x[t]>I.s200[t],I.x[t]>I.h[t-1]]};
const from=19960101,hb=Q.run(ewHold(all),{from});console.log('EW hold',Q.fmt(Q.stats(hb)),'per',Q.byPeriod(hb,P).map(p=>p.sharpe.toFixed(2)).join(' '));
for(const k in F){const W={};const ts=[];for(const s of all){const I=L.ind(s);const w=L.pos(t=>I.ok[t]&&F[k](I,t)[0],t=>F[k](I,t)[1]);W[s]=w.map(v=>v/all.length);const r1=Q.run({[s]:w},{from});ts.push(Q.alpha(r1,Q.hold(s,{from})).t);}
 const r=Q.run(W,{from}),st=Q.stats(r),al=Q.alpha(r,hb),r2=Q.stats(Q.run(W,{from,costMult:2})),d1=Q.stats(Q.run(L.delay(W,1),{from})),bp=Q.byPeriod(r,P);Q.logTrial('meanrev',`stocks ${k}`,{},st);ts.sort((a,b)=>a-b);
 console.log(`${k.padEnd(28)} ${st.cagr}% vol ${st.vol} Sh ${st.sharpe} dd ${st.maxdd} exp ${r.exposure.toFixed(2)} | 2x ${r2.sharpe} d1 ${d1.sharpe} | a ${al.alphaYr} t ${al.t} b ${al.beta} | per ${bp.map(p=>p.sharpe.toFixed(2)).join(' ')} | per-stock alpha-t: median ${ts[ts.length>>1].toFixed(1)}, share>0 ${(ts.filter(v=>v>0).length/ts.length).toFixed(2)}, share>2 ${(ts.filter(v=>v>2).length/ts.length).toFixed(2)}`);}
