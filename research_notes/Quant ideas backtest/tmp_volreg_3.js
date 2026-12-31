const L=require('./tmp_volreg_lib.js');const {Q,C,T,A}=L;
const run=(name,p,w,sym,from)=>L.ev('volreg',name,p,{[sym]:w},sym,from);
const ratio=(a,b)=>{const x=A(a).x,y=A(b).x,r=new Float64Array(T);for(let t=0;t<T;t++)r[t]=x[t]/y[t];return r;};
const vix=A('^VIX').x;
console.log('== credit: ratio above its SMA(n) -> long');
for(const [a,b,from] of [['HYG','IEF',20080401],['LQD','IEF',20030801],['VWEHX','VFITX',19930101]]){const r=ratio(a,b);
 for(const n of [20,50,100,200]){const m=Q.sma(r,n);for(const sym of ['SPY','QQQ','IWM']){const f=Math.max(from,sym==='QQQ'?20000101:sym==='IWM'?20010101:19940101);run(`${a}/${b}>SMA${n}`,{a,b,n},L.bin(t=>r[t]>m[t]),sym,f);}}}
console.log('== credit: HY fund alone above SMA(n) (VWEHX total return), long history via VFINX');
for(const n of [20,50,100,200]){const x=A('VWEHX').x,m=Q.sma(x,n);run(`VWEHX>SMA${n}`,{n},L.bin(t=>x[t]>m[t]),'VFINX',19810101);run(`VWEHX>SMA${n}`,{n},L.bin(t=>x[t]>m[t]),'SPY',19940101);}
console.log('== HYG alone above SMA');
for(const n of [20,50,100,200]){const x=A('HYG').x,m=Q.sma(x,n);run(`HYG>SMA${n}`,{n},L.bin(t=>x[t]>m[t]),'SPY',20080401);}
console.log('== benchmark: the index itself above SMA (trend, belongs to another family, for reference)');
for(const n of [50,100,200]){for(const [sym,from] of [['SPY',19940101],['VFINX',19810101]]){const x=A(sym).x,m=Q.sma(x,n);run(`self>SMA${n}`,{n},L.bin(t=>x[t]>m[t]),sym,from);}}
console.log('== VRP: VIX - RV(n) > k');
for(const n of [10,20]){const v=L.rv(A('^GSPC').x,n);for(const k of [-5,0,2,5]) run(`VIX-RV${n}>${k}`,{n,k},L.bin(t=>vix[t]-v[t]>k),'SPY',19940101);}
console.log('== VVIX (2007+) and VXN (2001+)');
const vv=A('^VVIX').x;for(const k of [80,90,100,110]) run(`VVIX<${k}`,{k},L.bin(t=>vv[t]<k),'SPY',20070201);
const vx=A('^VXN').x;for(const k of [20,25,30,35,40]) run(`VXN<${k}`,{k},L.bin(t=>vx[t]<k),'QQQ',20010201);
for(const tgt of [20,25]){const w=new Float64Array(T);for(let t=0;t<T;t++)w[t]=vx[t]>0?Math.min(1,tgt/vx[t]):0;run(`tgt${tgt}/VXN cap1`,{tgt},w,'QQQ',20010201);}
