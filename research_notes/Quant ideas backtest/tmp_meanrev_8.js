// VIX filters on the dip-buy. base entries: rsi2<10 (exit sma5), ibs<.2 (exit prevHigh). cells: Sharpe / alpha-t / exposure / CAGR
const L=require('./tmp_meanrev_lib.js'),{Q,T,C}=L;
const ALL=['SPY','QQQ','IWM','DIA','MDY','XLF','XLK','XLE','XLV','XLI','XLP','XLY','XLU','XLB'];
function ewHold(syms){const W={};for(const s of syms){const a=Q.aligned(s);W[s]=Float64Array.from(a.x,v=>v>0?1/syms.length:0);}return W;}
function one(sym,base,vf){const I=L.ind(sym),V=Q.aligned('^VIX').x,v10=Q.sma(V,10),v50=Q.sma(V,50);
 const be=base==='rsi'?t=>I.rsi2[t]<10:base==='ibs'?t=>I.ibs[t]<.2:base==='none'?t=>true:t=>I.dn[t]>=3;
 const bx=base==='ibs'?t=>I.x[t]>I.h[t-1]:t=>I.x[t]>I.s5[t];
 const f=vf.k==='none'?t=>true:vf.k==='gt'?t=>V[t]>vf.v:vf.k==='lt'?t=>V[t]<vf.v:vf.k==='rel10'?t=>V[t]>v10[t]*vf.v:vf.k==='rel50'?t=>V[t]>v50[t]*vf.v:vf.k==='up200'?t=>I.x[t]>I.s200[t]:vf.k==='dn200'?t=>I.x[t]<I.s200[t]:null;
 return L.pos(t=>I.ok[t]&&be(t)&&f(t),bx,0);}
const filters=[['none',{k:'none'}],['VIX>15',{k:'gt',v:15}],['VIX>20',{k:'gt',v:20}],['VIX>25',{k:'gt',v:25}],['VIX<20',{k:'lt',v:20}],['VIX<25',{k:'lt',v:25}],['VIX>1.0*ma10',{k:'rel10',v:1}],['VIX>1.05*ma10',{k:'rel10',v:1.05}],['VIX>1.10*ma10',{k:'rel10',v:1.1}],['VIX>1.0*ma50',{k:'rel50',v:1}],['VIX>1.1*ma50',{k:'rel50',v:1.1}],['above200',{k:'up200'}],['below200',{k:'dn200'}]];
const P=[[19940101,19991231],[20000101,20071231],[20080101,20121231],[20130101,20161231]];
for(const[gn,syms,from]of[['SPY',['SPY'],19940101],['QQQ',['QQQ'],20000101],['US14',ALL,20000101]]){const hb=Q.run(ewHold(syms),{from});console.log(`==== ${gn} hold Sh ${Q.stats(hb).sharpe}`);
 for(const base of['rsi','ibs','none']){console.log(' base',base);for(const[fn,vf]of filters){if(base==='none'&&vf.k==='none')continue;const W={};for(const s of syms)W[s]=one(s,base,vf).map(v=>v/syms.length);const r=Q.run(W,{from}),st=Q.stats(r),al=Q.alpha(r,hb),bp=Q.byPeriod(r,P);Q.logTrial('meanrev',`vix ${gn} ${base} ${fn}`,vf,st);
  console.log(`  ${fn.padEnd(15)} ${String(st.cagr).padStart(5)}% vol ${String(st.vol).padStart(5)} Sh ${st.sharpe.toFixed(2)} dd ${String(st.maxdd).padStart(5)} exp ${r.exposure.toFixed(2)} a ${String(al.alphaYr).padStart(5)} t ${al.t.toFixed(1)} | per Sh ${bp.map(p=>p.sharpe===undefined?'-':p.sharpe.toFixed(2)).join(' ')}`);}}}
