// intermarket scratch library. Reads only through Q.aligned each call.
const Q=require('./yq.js');const C=Q.cal(),T=C.length;
const A=s=>Q.aligned(s);const X=s=>A(s).x;
const ratio=(a,b)=>{const x=X(a),y=X(b),r=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++)r[t]=x[t]/y[t];return r;};
const diff=(a,b)=>{const x=X(a),y=X(b),r=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++)r[t]=x[t]-y[t];return r;};
const chg=(a,n)=>{const r=new Float64Array(T).fill(NaN);for(let t=n;t<T;t++)r[t]=a[t]-a[t-n];return r;};
// binary: 1 if f(t) true, 0 if false, NaN if not computable
const bin=f=>{const w=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++){const v=f(t);if(v===null||v!==v)continue;w[t]=v?1:0;}return w;};
const above=(a,n)=>{const m=Q.sma(a,n);return bin(t=>(a[t]===a[t]&&m[t]===m[t])?a[t]>m[t]:NaN);};
const below=(a,n)=>{const m=Q.sma(a,n);return bin(t=>(a[t]===a[t]&&m[t]===m[t])?a[t]<m[t]:NaN);};
const up=(a,n)=>bin(t=>(t>=n&&a[t]===a[t]&&a[t-n]===a[t-n])?a[t]>a[t-n]:NaN);
const down=(a,n)=>bin(t=>(t>=n&&a[t]===a[t]&&a[t-n]===a[t-n])?a[t]<a[t-n]:NaN);
const not=s=>{const w=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++)if(s[t]===s[t])w[t]=1-s[t];return w;};
const firstOK=a=>{let t=0;while(t<T&&!(a[t]===a[t]))t++;return t;};
const z0=s=>{const w=new Float64Array(T);for(let t=0;t<T;t++)w[t]=s[t]===s[t]?s[t]:0;return w;};
const delay=(w,k=1)=>{const v=new Float64Array(T).fill(NaN);for(let t=k;t<T;t++)v[t]=w[t-k];return v;};
// start date: later of signal's first value and target's first bar (+ a day)
function startOf(sig,sym){const a=X(sym);let t=Math.max(firstOK(sig),firstOK(a))+2;return C[Math.min(t,T-1)];}
// evaluate an on/off (or scaled) signal on a traded symbol against holding it
function ev(name,params,sig,sym,opt={}){const from=Math.max(opt.from||0,startOf(sig,sym)),o={from,to:opt.to};const W={[sym]:z0(sig)};
 const r=Q.run(W,o),h=Q.hold(sym,o),s=Q.stats(r),hs=Q.stats(h),al=Q.alpha(r,h),r2=Q.stats(Q.run(W,{...o,costMult:2}));
 if(!opt.nolog)Q.logTrial('intermarket',name,{sym,from,...params},s);
 const line=`${name.padEnd(30)} ${sym.padEnd(5)} ${from} | ${String(s.cagr).padStart(6)}% vol ${String(s.vol).padStart(5)} Sh ${s.sharpe.toFixed(3)} dd ${String(s.maxdd).padStart(6)} | hold ${String(hs.cagr).padStart(6)}% Sh ${hs.sharpe.toFixed(3)} dd ${String(hs.maxdd).padStart(6)} | a ${String(al.alphaYr).padStart(6)} t ${String(al.t).padStart(5)} b ${al.beta} | 2x ${r2.sharpe.toFixed(3)} | exp ${r.exposure.toFixed(2)} to ${r.turnover.toFixed(1)}`;
 if(!opt.quiet)console.log(line);return{r,h,s,hs,al,r2,line,from,W};}
// placebo: circular shift of the weight series inside the scored window (keeps time in market and persistence)
function placebo(W,from,reps=300,seed=1,to){let z=seed;const rnd=()=>{z=(z*1664525+1013904223)%4294967296;return z/4294967296;};
 let t0=0;while(t0<T&&C[t0]<from)t0++;const L=T-t0;const real=Q.stats(Q.run(W,{from,to})).sharpe;const sh=[];
 for(let i=0;i<reps;i++){const k=60+Math.floor(rnd()*(L-120));const V={};for(const s in W){const v=new Float64Array(T);for(let t=t0;t<T;t++)v[t]=W[s][t0+((t-t0+k)%L)];V[s]=v;}sh.push(Q.stats(Q.run(V,{from,to})).sharpe);}
 sh.sort((a,b)=>a-b);const beat=sh.filter(x=>x>=real).length;return{real,median:sh[Math.floor(reps/2)],p95:sh[Math.floor(reps*.95)],pctBeat:+(beat/reps*100).toFixed(1)};}
const P3=[[19800101,19991231],[20000101,20071231],[20080101,20161231]];
const per=(res,P=P3)=>Q.byPeriod(res,P).map(p=>p.sharpe!==undefined?`${String(p.from).slice(0,4)}-${String(p.to).slice(0,4)}: ${p.cagr}% Sh ${p.sharpe} dd ${p.maxdd}`:`${String(p.from).slice(0,4)}: n/a`).join(' | ');
module.exports={Q,C,T,A,X,ratio,diff,chg,bin,above,below,up,down,not,firstOK,z0,delay,startOf,ev,placebo,P3,per};
