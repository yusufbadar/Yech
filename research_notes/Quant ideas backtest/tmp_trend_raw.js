// does it matter if the 200-day test uses the unadjusted close (TradingView default chart) instead of the dividend-adjusted one?
const Q=require('./yq.js'),M=require('./fam/trend.js'),{line}=require('./tmp_trend_lib.js');const R=M.research,C=Q.cal(),T=C.length;
function rawAligned(sym){const D=Q.load(sym),x=new Float64Array(T).fill(NaN);let j=0;for(let t=0;t<T;t++){while(j<D.n&&D.d[j]<=C[t])j++;if(j>0)x[t]=D.raw[j-1];}return x;}
function build(syms,sized){const W={};for(const s of syms){const a=Q.aligned(s),st=R.trendState(rawAligned(s)),w=new Float64Array(T),sd=Q.std(Q.ret(a.x,1),20);let cur=0;
 for(let t=0;t<T;t++){if(st[t]!==st[t]){cur=0;continue;}let v=st[t];if(sized){const an=sd[t]*Math.sqrt(252);v=an>0?v*Math.min(2,.10/an):0;if(v!==0&&cur!==0&&Math.abs(v/cur-1)<.2)v=cur;}cur=v;w[t]=v/syms.length;}W[s]=w;}return W;}
let diff=0,n=0;const A=M.candidates[1].build(),B=build(R.ETF10,false);for(const s of R.ETF10)for(let t=0;t<T;t++)if(C[t]>=20080101){n++;if((A[s][t]>0)!==(B[s][t]>0))diff++;}
console.log('days where raw-price and adjusted-price trend state differ:',(diff/n*100).toFixed(1)+'%');
for(const [nm,W,f] of [['sized adj',M.candidates[0].build(),20080101],['sized raw',build(R.ETF10,true),20080101],['equal adj',A,20080101],['equal raw',B,20080101],['SPY adj',M.candidates[2].build(),19940201],['SPY raw',build(['SPY'],false),19940201]]){const r=Q.run(W,{from:f});Q.logTrial('trend','rawcheck_'+nm,{},Q.stats(r));console.log(line(nm,r));}
