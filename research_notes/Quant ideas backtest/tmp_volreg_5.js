const L=require('./tmp_volreg_lib.js');const {Q,C,T,A}=L;
const run=(name,p,w,sym,from,opt)=>L.ev('volreg',name,p,{[sym]:w},sym,from,opt);
const ratio=(a,b)=>{const x=A(a).x,y=A(b).x,r=new Float64Array(T);for(let t=0;t<T;t++)r[t]=x[t]/y[t];return r;};
const vix=A('^VIX').x;
console.log('== VRP sweep on SPY own RV: long unless RV(n) > VIX + k');
for(const n of [15,20,25,30,40]){const v=L.rv(A('SPY').x,n);for(const k of [10,7.5,5,2.5,0]) run(`RV${n}<VIX+${k}`,{n,k},L.bin(t=>v[t]<vix[t]+k),'SPY',19940101);}
console.log('== same on QQQ (own RV vs VXN) and IWM (own RV vs VIX)');
{const vx=A('^VXN').x;for(const n of [20,30]){const v=L.rv(A('QQQ').x,n);for(const k of [5,0]) run(`RV${n}<VXN+${k}`,{n,k},L.bin(t=>v[t]<vx[t]+k),'QQQ',20010301);}
 for(const n of [20,30]){const v=L.rv(A('IWM').x,n);for(const k of [10,5,0]) run(`RV${n}<VIX+${k}`,{n,k},L.bin(t=>v[t]<vix[t]+k),'IWM',20010101);}}
console.log('== Moreira-Muir monthly: w=min(cap,(tgt/RV22)^2) held one month; and vol version monthly');
for(const [sym,from,tgt] of [['VFINX',19810101,15],['SPY',19940101,15],['QQQ',20000101,22]]){const v=L.rv(A(sym).x,22);
 for(const cap of [1,1.5,2]){const a=new Float64Array(T),b=new Float64Array(T);for(let t=0;t<T;t++){a[t]=v[t]>0?Math.min(cap,(tgt/v[t])**2):NaN;b[t]=v[t]>0?Math.min(cap,tgt/v[t]):NaN;}
  run(`MM var monthly tgt${tgt} cap${cap}`,{tgt,cap},L.monthlyC(a),sym,from);run(`MM vol monthly tgt${tgt} cap${cap}`,{tgt,cap},L.monthlyC(b),sym,from);}}
console.log('== downside vol targeting (only negative returns), n=60, cap 1');
for(const [sym,from,tgt] of [['VFINX',19810101,15],['SPY',19940101,15],['QQQ',20000101,22]]){const x=A(sym).x,r=L.lr(x);for(const n of [20,60]){const w=new Float64Array(T);for(let t=n;t<T;t++){let s=0;for(let j=t-n+1;j<=t;j++)if(r[j]<0)s+=r[j]*r[j];const dv=Math.sqrt(s/n*2*252)*100;w[t]=dv>0?Math.min(1,tgt/dv):1;}run(`downVT n${n} tgt${tgt}`,{n,tgt},w,sym,from);}}
console.log('== credit momentum form: HY minus Treasury return over n days > 0');
for(const [a,b,from] of [['VWEHX','VFITX',19940101],['HYG','IEF',20080601],['LQD','IEF',20031001]]){const r=ratio(a,b);for(const n of [60,120,250]){run(`${a}/${b} ROC${n}>0`,{n},L.bin(t=>r[t]>r[t-n]),'SPY',from);}}
