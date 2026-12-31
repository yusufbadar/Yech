const L=require('./tmp_volreg_lib.js');const {Q,C,T,A}=L;
const run=(name,p,w,sym,from,opt)=>L.ev('volreg',name,p,{[sym]:w},sym,from,opt);
const vix=A('^VIX').x;
console.log('== buy fear: long when VIX > SMA(n)*(1+k)');
for(const n of [5,10,20]){const m=Q.sma(vix,n);for(const k of [0,.05,.1,.2]) run(`VIX>SMA${n}*${1+k}`,{n,k},L.bin(t=>vix[t]>m[t]*(1+k)),'SPY',19940101);}
console.log('== sub-periods of VIX>SMA10');
{const m=Q.sma(vix,10),w=L.bin(t=>vix[t]>m[t]);for(const [a,b] of [[19940101,19991231],[20000101,20071231],[20080101,20161231],[20100101,20161231]]){L.ev('volreg','VIX>SMA10 '+a,{a,b},{SPY:w},'SPY',a,{to:b});}
 for(const sym of ['QQQ','IWM']) run('VIX>SMA10',{},w,sym,sym==='QQQ'?20000101:20010101);
 console.log('delay1',Q.fmt(Q.stats(Q.run(L.delay({SPY:w},1),{from:19940101}))));}
console.log('== overlay: 1 + 0.5*(VIX>SMA10), and 0.5+0.5*');
{const m=Q.sma(vix,10);const w=new Float64Array(T),w2=new Float64Array(T);for(let t=0;t<T;t++){const f=vix[t]>m[t]?1:0;w[t]=1+.5*f;w2[t]=.5+.5*f;}run('1+0.5*fear',{},w,'SPY',19940101);run('0.5+0.5*fear',{},w2,'SPY',19940101);}
console.log('== realised-vol binary: long when RV(n) < k');
for(const n of [20,60]){const v=L.rv(A('SPY').x,n);for(const k of [15,20,25,30]) run(`RV${n}<${k}`,{n,k},L.bin(t=>v[t]<k),'SPY',19940101);}
console.log('== RV short vs long: RV20 < RV250*k');
{const a=L.rv(A('SPY').x,20),b=L.rv(A('SPY').x,250);for(const k of [1,1.25,1.5,2]) run(`RV20<RV250*${k}`,{k},L.bin(t=>a[t]<b[t]*k),'SPY',19950101);}
console.log('== VT sub-periods (15/RV20 cap1.5) on VFINX');
{const v=L.rv(A('VFINX').x,20),w=Float64Array.from(v,x=>x>0?Math.min(1.5,15/x):0);for(const [a,b] of [[19810101,19891231],[19900101,19991231],[20000101,20071231],[20080101,20161231],[20100101,20161231]])L.ev('volreg','VT20 cap1.5 '+a,{a,b},{VFINX:w},'VFINX',a,{to:b});}
