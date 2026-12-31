// volreg scratch library (reads only through Q.aligned each call)
const Q=require('./yq.js');const C=Q.cal(),T=C.length;
const A=s=>Q.aligned(s);
const lr=x=>{const r=new Float64Array(T).fill(NaN);for(let t=1;t<T;t++)r[t]=x[t]/x[t-1]-1;return r;};
// annualised realised vol (percent) over n days from close-to-close returns, mean assumed zero
function rv(x,n){const r=lr(x),o=new Float64Array(T).fill(NaN);let s=0,k=0;for(let t=0;t<T;t++){if(r[t]===r[t]){s+=r[t]*r[t];k++;}if(t>=n&&r[t-n]===r[t-n]){s-=r[t-n]*r[t-n];k--;}if(k===n)o[t]=Math.sqrt(Math.max(s,0)/n*252)*100;}return o;}
// EWMA vol with half-life-ish span n
function ewv(x,n){const r=lr(x),o=new Float64Array(T).fill(NaN),k=2/(n+1);let e=NaN,c=0;for(let t=0;t<T;t++){if(r[t]!==r[t])continue;e=e===e?e+k*(r[t]*r[t]-e):r[t]*r[t];c++;if(c>=n)o[t]=Math.sqrt(e*252)*100;}return o;}
// band: only move the held weight when the wanted weight differs by more than b (absolute)
function band(want,b){const w=new Float64Array(T);let h=0;for(let t=0;t<T;t++){const x=want[t];if(x===x){if(Math.abs(x-h)>b||(x===0&&h!==0))h=x;}w[t]=h;}return w;}
// monthly: weight updated only on the last trading day of a month
function monthly(want){const w=new Float64Array(T);let h=0;for(let t=0;t<T;t++){const last=t===T-1?false:Math.floor(C[t]/100)!==Math.floor(C[t+1]/100);if(last&&want[t]===want[t])h=want[t];w[t]=h;}return w;}
// monthly that does not peek at the next date: update on first day of new month using previous close data
function monthlyC(want){const w=new Float64Array(T);let h=0;for(let t=1;t<T;t++){const nm=Math.floor(C[t]/100)!==Math.floor(C[t-1]/100);if(nm&&want[t-1]===want[t-1])h=want[t-1];w[t]=h;}return w;}
const bin=(f)=>{const w=new Float64Array(T);for(let t=0;t<T;t++){const v=f(t);w[t]=v===v?(v?1:0):0;}return w;};
const first=(arrs)=>{let m=0;for(const a of arrs){let t=0;while(t<T&&!(a[t]===a[t]))t++;if(t>m)m=t;}return m;};
function scaleTo(res,volTarget){// excess return scaled to a volatility (no extra financing spread): returns cagr-ish %/yr of excess
 const st=Q.stats(res);return +(st.sharpe*volTarget).toFixed(2);}
// evaluate
function ev(fam,name,params,W,sym,from,opt={}){const o={from,to:opt.to};const r=Q.run(W,o),h=Q.hold(sym,o),s=Q.stats(r),hs=Q.stats(h),al=Q.alpha(r,h),r2=Q.stats(Q.run(W,{...o,costMult:2}));
 if(!opt.nolog)Q.logTrial('volreg',name,{sym,from,...params},s);
 const line=`${name.padEnd(34)} ${sym.padEnd(5)} ${from} | ${String(s.cagr).padStart(6)}% vol ${String(s.vol).padStart(5)} Sh ${s.sharpe.toFixed(3)} dd ${String(s.maxdd).padStart(6)} | hold ${String(hs.cagr).padStart(6)}% Sh ${hs.sharpe.toFixed(3)} dd ${hs.maxdd} | a ${String(al.alphaYr).padStart(6)} t ${String(al.t).padStart(5)} b ${al.beta} | 2x Sh ${r2.sharpe.toFixed(3)} | exp ${r.exposure.toFixed(2)} to ${r.turnover.toFixed(1)}`;
 if(!opt.quiet)console.log(line);return{r,h,s,hs,al,r2,line};}
// placebo: circularly shift the weight series by a random offset (keeps time in market, turnover and persistence)
function placebo(W,sym,from,reps=300,seed=1){let z=seed;const rnd=()=>{z=(z*1664525+1013904223)%4294967296;return z/4294967296;};
 const w=W[sym];let t0=0;while(t0<T&&C[t0]<from)t0++;const L=T-t0;const real=Q.stats(Q.run(W,{from})).sharpe;const sh=[];
 for(let i=0;i<reps;i++){const k=60+Math.floor(rnd()*(L-120));const v=new Float64Array(T);for(let t=t0;t<T;t++)v[t]=w[t0+((t-t0+k)%L)];sh.push(Q.stats(Q.run({[sym]:v},{from})).sharpe);}
 sh.sort((a,b)=>a-b);const beat=sh.filter(x=>x>=real).length;return{real,median:sh[Math.floor(reps/2)],p95:sh[Math.floor(reps*.95)],pctBeat:+(beat/reps*100).toFixed(1)};}
const delay=(W,k=1)=>{const o={};for(const s in W){const v=new Float64Array(T);for(let t=k;t<T;t++)v[t]=W[s][t-k];o[s]=v;}return o;};
module.exports={Q,C,T,A,lr,rv,ewv,band,monthly,monthlyC,bin,first,ev,placebo,delay,scaleTo};
