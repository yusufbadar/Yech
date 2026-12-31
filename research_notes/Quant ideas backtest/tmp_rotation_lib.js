// scratch library for the rotation family (reads data through Q.aligned each call; no cache across calls)
const Q=require('./yq.js');
const FUND={SPY:'VFINX',IWM:'NAESX',EFA:'VGTSX',EEM:'VEIEX',VNQ:'VGSIX',TLT:'VUSTX',IEF:'VFITX',SHY:'VFISX',LQD:'VWESX',HYG:'VWEHX',AGG:'VFITX',DBC:'PCRIX',VGK:'VEURX',EWJ:'VPACX',BIL:'VFISX'};
const mapS=(s,fund)=>fund?(FUND[s]||s):s;
// rebalance flags: off=0 -> last trading day of month; off=k>0 -> k-th trading day of the month; off='d' -> every day; off='w' -> last day of week
function rebFlags(off){const C=Q.cal(),T=C.length,f=new Uint8Array(T);const mo=d=>Math.floor(d/100)%100;
 if(off==='d'){f.fill(1);return f;}
 if(off==='w'){const dow=d=>{const y=Math.floor(d/10000),m=mo(d),dd=d%100;return new Date(Date.UTC(y,m-1,dd)).getUTCDay();};for(let t=0;t<T-1;t++)if(dow(C[t+1])<dow(C[t]))f[t]=1;return f;}
 let k=0;for(let t=0;t<T;t++){if(t===0||mo(C[t])!==mo(C[t-1]))k=1;else k++;if(off===0){if(t<T-1&&mo(C[t+1])!==mo(C[t]))f[t]=1;}else if(k===off)f[t]=1;}
 return f;}
// momentum measures on adjusted closes. returns Float64Array
function mom(sym,kind){const a=Q.aligned(sym),x=a.x,T=x.length;const r=n=>Q.ret(x,n);
 if(typeof kind==='number')return r(kind);
 if(kind==='13612W'){const a1=r(21),a3=r(63),a6=r(126),a12=r(252),o=new Float64Array(T);for(let t=0;t<T;t++)o[t]=(12*a1[t]+4*a3[t]+2*a6[t]+a12[t])/4;return o;}
 if(kind==='avg'){const a1=r(21),a3=r(63),a6=r(126),a12=r(252),o=new Float64Array(T);for(let t=0;t<T;t++)o[t]=(a1[t]+a3[t]+a6[t]+a12[t])/4;return o;}
 if(kind==='avg3612'){const a3=r(63),a6=r(126),a12=r(252),o=new Float64Array(T);for(let t=0;t<T;t++)o[t]=(a3[t]+a6[t]+a12[t])/3;return o;}
 if(kind==='avg136'){const a1=r(21),a3=r(63),a6=r(126),o=new Float64Array(T);for(let t=0;t<T;t++)o[t]=(a1[t]+a3[t]+a6[t])/3;return o;}
 if(kind.startsWith('sma')){const n=+kind.slice(3),m=Q.sma(x,n),o=new Float64Array(T);for(let t=0;t<T;t++)o[t]=x[t]/m[t]-1;return o;}
 throw new Error('mom '+kind);}
// cash return over n days (for absolute momentum vs T-bills)
function cashRet(n){const cs=Q.cash(),T=cs.length,idx=new Float64Array(T);let e=1;for(let t=0;t<T;t++){e*=1+cs[t];idx[t]=e;}return Q.ret(idx,n);}
// hold weights decided on flagged days until the next flagged day. decide(t) -> {sym:w} or null (not ready)
function holdW(syms,flags,decide,delay=0){const T=Q.cal().length,W={};for(const s of syms)W[s]=new Float64Array(T);let cur=null;const sched=[];
 for(let t=0;t<T;t++){if(flags[t]){const d=decide(t);if(d)sched.push([t+delay,d]);}
  while(sched.length&&sched[0][0]<=t)cur=sched.shift()[1];
  if(cur)for(const s in cur)W[s][t]=cur[s];}
 return W;}
const topK=(arr,k)=>arr.filter(z=>z[1]===z[1]).sort((a,b)=>b[1]-a[1]).slice(0,k);
// equal-weight constant mix (benchmark)
function mixW(ws){const T=Q.cal().length,W={};const al={};for(const s in ws)al[s]=Q.aligned(s);for(const s in ws)W[s]=new Float64Array(T);for(let t=0;t<T;t++){let ok=true;for(const s in ws)if(!(al[s].x[t]>0))ok=false;if(ok)for(const s in ws)W[s][t]=ws[s];}return W;}
// first calendar date at which all syms have n bars of history
function readyDate(syms,n=260){const C=Q.cal();let best=0;for(const s of syms){const a=Q.aligned(s);let t=0;while(t<C.length&&!(a.x[t]>0))t++;best=Math.max(best,Math.min(C.length-1,t+n));}return C[best];}
function report(name,W,opts={}){const r=Q.run(W,opts),st=Q.stats(r);return{name,r,st,line:`${name.padEnd(34)} ${Q.fmt(st)} to ${r.turnover.toFixed(1)} ex ${r.exposure.toFixed(2)}`};}
module.exports={Q,FUND,mapS,rebFlags,mom,cashRet,holdW,topK,mixW,readyDate,report};
