const L=require('./tmp_volreg_lib.js');const {Q,C,T,A}=L;
const run=(name,p,w,sym,from)=>L.ev('volreg',name,p,{[sym]:w},sym,from);
const vix=A('^VIX').x;
console.log('== VIX level threshold: long when VIX < k');
for(const [sym,from] of [['SPY',19940101],['QQQ',20000101],['IWM',20010101]]) for(const k of [15,20,25,30,35,40]) run(`VIX<${k}`,{k},L.bin(t=>vix[t]<k),sym,from);
console.log('== VIX below its own average (falling fear): VIX < SMA(n)');
for(const [sym,from] of [['SPY',19940101],['QQQ',20000101]]) for(const n of [10,20,50,100,200]){const m=Q.sma(vix,n);run(`VIX<SMA${n}`,{n},L.bin(t=>vix[t]<m[t]),sym,from);}
console.log('== VIX above its average (buy fear): VIX > SMA(n)');
for(const n of [10,20,50,100,200]){const m=Q.sma(vix,n);run(`VIX>SMA${n}`,{n},L.bin(t=>vix[t]>m[t]),'SPY',19940101);}
console.log('== VIX-scaled: w=min(cap,tgt/VIX)');
for(const tgt of [15,20]) for(const cap of [1,1.5,2]){const w=new Float64Array(T);for(let t=0;t<T;t++)w[t]=vix[t]>0?Math.min(cap,tgt/vix[t]):0;run(`tgt${tgt}/VIX cap${cap}`,{tgt,cap},w,'SPY',19940101);}
console.log('== term structure VIX/VIX3M < k (from 2007)');
const v3=A('^VIX3M').x;
for(const [sym] of [['SPY'],['QQQ'],['IWM']]) for(const k of [0.9,0.95,1.0,1.05,1.1]) run(`VIX/VIX3M<${k}`,{k},L.bin(t=>vix[t]/v3[t]<k),sym,20070101);
console.log('== same period, VIX level and VT for comparison');
for(const k of [20,25,30]) run(`VIX<${k}`,{k},L.bin(t=>vix[t]<k),'SPY',20070101);
