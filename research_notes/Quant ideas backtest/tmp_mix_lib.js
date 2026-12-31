// scratch library for family "mix" (risk parity / vol weighting / modest leverage). Reads data via Q.aligned each call.
const Q=require('./yq.js');
function rets(x){const T=x.length,r=new Float64Array(T).fill(NaN);for(let t=1;t<T;t++)if(x[t]>0&&x[t-1]>0)r[t]=x[t]/x[t-1]-1;return r;}
// opts: slots [{syms:[..], w}] ; mode 'fixed' | 'invvol' ; volN ; rebal 'month' | 'daily' | N days ; tv (annual, e.g. .10) ; pvN ; cap ; lev (fixed gross when no tv)
// drift: true = let weights drift between rebalance days ; delay: extra days of delay ; resize: leverage band
function mix(o){const C=Q.cal(),T=C.length,mode=o.mode||'fixed',volN=o.volN||60,pvN=o.pvN||volN,cap=o.cap??2,lev=o.lev??1,rebal=o.rebal||'month';
 const S=o.slots.map(z=>({w:z.w,syms:z.syms.map(s=>{const a=Q.aligned(s),r=rets(a.x);return{s,x:a.x,r,sd:Q.std(r,volN)};})}));
 const W={};for(const z of S)for(const y of z.syms)W[y.s]=new Float64Array(T);
 let cur=null,curSyms=null,since=1e9,L=NaN;const levs=new Float64Array(T).fill(NaN);
 for(let t=0;t<T;t++){
  // which symbol stands for each slot today
  const pick=S.map(z=>{for(const y of z.syms)if(y.sd[t]===y.sd[t]&&y.sd[t]>0)return y;return null;});
  const key=pick.map(p=>p?p.s:'-').join(',');
  let due=rebal==='daily'?true:rebal==='month'?(t>0&&Math.floor(C[t]/100)!==Math.floor(C[t-1]/100)):(since>=rebal);
  if(curSyms!==key)due=true;
  if(due){since=0;curSyms=key;let b=pick.map((p,i)=>p?(mode==='invvol'?S[i].w/p.sd[t]:S[i].w):0),sum=0;for(const v of b)sum+=v;
   if(!(sum>0)){cur=null;}else{b=b.map(v=>v/sum);let l=lev;
    if(o.tv){let s=0,q=0,k=0;for(let j=t-pvN+1;j<=t;j++){if(j<1)continue;let pr=0,ok=true;for(let i=0;i<b.length;i++)if(b[i]>0){const rr=pick[i].r[j];if(rr!==rr){ok=false;break;}pr+=b[i]*rr;}if(ok){s+=pr;q+=pr*pr;k++;}}
     if(k>=pvN*.8){const m=s/k,v=Math.sqrt(Math.max(0,q/k-m*m))*Math.sqrt(252);l=v>0?Math.min(cap,o.tv/v):0;}else l=Math.min(cap,1);
     if(o.resize&&L===L&&l>0&&L>0&&Math.abs(l/L-1)<o.resize&&false)l=L;}
    L=l;cur=pick.map((p,i)=>p?{y:p,w:b[i]*l}:null);}
  }else since++;
  if(cur){ if(!due&&o.drift){let rp=0;for(const c of cur)if(c){const rr=c.y.r[t];rp+=c.w*(rr===rr?rr:0);}for(const c of cur)if(c){const rr=c.y.r[t];c.w=c.w*(1+(rr===rr?rr:0))/(1+rp);}}
   for(const c of cur)if(c)W[c.y.s][t]=c.w;levs[t]=cur.reduce((a,c)=>a+(c?c.w:0),0);}
 }
 if(o.delay){for(const s in W){const w=W[s],n=new Float64Array(T);for(let t=o.delay;t<T;t++)n[t]=w[t-o.delay];W[s]=n;}}
 W.__lev=levs;return W;}
function strip(W){const o={};for(const s in W)if(s!=='__lev')o[s]=W[s];return o;}
function go(o,ro={}){const W=mix(o);const lv=W.__lev;const r=Q.run(strip(W),ro);r.lev=lv;return r;}
const S=(...a)=>a.map(z=>Array.isArray(z)?{syms:z[0].split('|'),w:z[1]}:{syms:z.split('|'),w:1});
function line(name,r,ben){const st=Q.stats(r);let s=name.padEnd(34)+Q.fmt(st)+' to '+r.turnover.toFixed(2)+' ex '+r.exposure.toFixed(2);if(ben){const a=Q.alpha(r,ben);s+=` | beta ${a.beta} alpha ${a.alphaYr}%/yr t ${a.t}`;}return s;}
// correlation of two result series on common days (daily) and monthly
function corr(a,b,monthly){const m=new Map();for(let i=0;i<b.r.length;i++)m.set(b.d[i],b.r[i]);let X=[],Y=[];for(let i=0;i<a.r.length;i++){const v=m.get(a.d[i]);if(v!==undefined){X.push(a.r[i]);Y.push(v);}}
 if(monthly){const D=[];for(let i=0;i<a.r.length;i++)if(m.has(a.d[i]))D.push(a.d[i]);const mx=[],my=[];let cx=1,cy=1,cm=-1;for(let i=0;i<X.length;i++){const mo=Math.floor(D[i]/100);if(mo!==cm&&cm!==-1){mx.push(cx-1);my.push(cy-1);cx=1;cy=1;}cm=mo;cx*=1+X[i];cy*=1+Y[i];}X=mx;Y=my;}
 const n=X.length;let ax=0,ay=0;for(let i=0;i<n;i++){ax+=X[i];ay+=Y[i];}ax/=n;ay/=n;let sxx=0,syy=0,sxy=0;for(let i=0;i<n;i++){sxx+=(X[i]-ax)**2;syy+=(Y[i]-ay)**2;sxy+=(X[i]-ax)*(Y[i]-ay);}return +(sxy/Math.sqrt(sxx*syy)).toFixed(3);}
module.exports={Q,mix,strip,go,S,line,corr,rets};
