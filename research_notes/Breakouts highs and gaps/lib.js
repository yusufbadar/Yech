// Shared code for the breakouts / highs / gaps study. Read PLAN.md first: this file implements sections 1 and 2 of it.
// Prices come through the shared engine's loader (read only). Bars after 2016-12-31 are hidden by yq.js unless YQ_SET=lock.
const path=require('path');
process.env.YQ_DATA=process.env.YQ_DATA||path.join(__dirname,'data');
const Q=require('../Quant ideas backtest/yq.js');
const U=Q.U;
const GROUPS={stock:U.stock,etf:U.etf.concat(U.sector)};
const COST={stock:.0005,etf:.0003};               // per side
const PA=[[19940101,20061231],[20070101,20161231]]; // Part A: discovery, confirmation
const PB=[[20000101,20071231],[20080101,20161231]]; // Part B
const WARM=250;                                    // bars of history before any signal may fire
const MINBASKET=5;                                 // a day needs this many group members for the basket yardstick
const C=Q.cal(),T=C.length;const CIDX=new Map();for(let t=0;t<T;t++)CIDX.set(C[t],t);
const ci=d=>{let lo=0,hi=T;while(lo<hi){const m=(lo+hi)>>1;if(C[m]<d)lo=m+1;else hi=m;}return lo;}; // first calendar index with date >= d (T if none)

// ---------- one symbol, on its own bars. cutDate: drop bars after that date (used by the peek test)
function sym(s,cutDate=99999999){const D=Q.load(s);if(!D)return null;let n=D.n;while(n>0&&D.d[n-1]>cutDate)n--;if(n<WARM+30)return null;
 const r={s,n,d:D.d.subarray(0,n),o:D.o.subarray(0,n),h:D.h.subarray(0,n),l:D.l.subarray(0,n),x:D.x.subarray(0,n),v:D.v.subarray(0,n),raw:D.raw.subarray(0,n)};
 r.pos=new Int32Array(n);for(let j=0;j<n;j++)r.pos[j]=CIDX.get(r.d[j])??-1;
 r.cc=new Float64Array(n).fill(NaN);r.oc=new Float64Array(n).fill(NaN);r.gap=new Float64Array(n).fill(NaN);
 // symbol-year open quality (PLAN section 1 and Addition 1). The flag is a data-quality mask, not part of any signal.
 // Same counts as quality.js, taken from the loaded bars so that it also works on whatever range the loader exposes.
 const eq=(a,b)=>Math.abs(a-b)<=1e-9*Math.abs(b),tie=new Uint8Array(n),Y={};
 for(let j=1;j<n;j++){const y=Math.floor(r.d[j]/10000),q=Y[y]||(Y[y]={n:0,oc:0,opc:0,hl:0,v0:0});const rawOpen=r.o[j]*r.raw[j]/r.x[j]; // undo the dividend adjustment to see the printed open
  tie[j]=eq(rawOpen,r.raw[j-1])?1:0;q.n++;if(eq(rawOpen,r.raw[j]))q.oc++;if(tie[j])q.opc++;if(r.h[j]===r.l[j])q.hl++;if(!(r.v[j]>0))q.v0++;}
 const bad={};for(const y in Y){const q=Y[y];bad[y]=q.oc/q.n>.20||q.opc/q.n>.30||q.hl/q.n>.20||q.v0/q.n>.20;}
 r.yearOK=new Uint8Array(n);r.openOK=new Uint8Array(n);
 for(let j=0;j<n;j++){const y=Math.floor(r.d[j]/10000);r.yearOK[j]=bad[y]?0:1;if(j===0||r.pos[j]<0)continue;
  r.cc[j]=r.x[j]/r.x[j-1]-1;
  // day rule: an open exactly equal to the previous close is treated as not observed
  if(r.yearOK[j]&&!tie[j]&&r.o[j]>0){r.openOK[j]=1;r.oc[j]=r.x[j]/r.o[j]-1;r.gap[j]=r.o[j]/r.x[j-1]-1;}}
 return r;}

// ---------- rolling helpers on plain arrays (value at j uses bars <= j)
const rmax=(a,n)=>{const r=new Float64Array(a.length).fill(NaN);for(let i=n-1;i<a.length;i++){let m=-Infinity;for(let j=i-n+1;j<=i;j++)if(a[j]>m)m=a[j];r[i]=m;}return r;};
const rmin=(a,n)=>{const r=new Float64Array(a.length).fill(NaN);for(let i=n-1;i<a.length;i++){let m=Infinity;for(let j=i-n+1;j<=i;j++)if(a[j]<m)m=a[j];r[i]=m;}return r;};
const rmean=(a,n)=>{const r=new Float64Array(a.length).fill(NaN);let s=0;for(let i=0;i<a.length;i++){s+=a[i];if(i>=n)s-=a[i-n];if(i>=n-1)r[i]=s/n;}return r;};
const rstd=(a,n)=>{const r=new Float64Array(a.length).fill(NaN);for(let i=n;i<a.length;i++){let s=0,q=0,k=0;for(let j=i-n+1;j<=i;j++)if(a[j]===a[j]){s+=a[j];q+=a[j]*a[j];k++;}if(k===n){const m=s/n;r[i]=Math.sqrt(Math.max(0,q/n-m*m));}}return r;};

// ---------- the market (SPY) on the calendar: uptrend flag and 63/126-day returns, known at the close of each day
function market(cutDate=99999999){const D=Q.load('SPY');const x=new Float64Array(T).fill(NaN);for(let j=0;j<D.n;j++){if(D.d[j]>cutDate)break;const p=CIDX.get(D.d[j]);if(p!==undefined)x[p]=D.x[j];}
 for(let t=1;t<T;t++)if(!(x[t]>0)&&x[t-1]>0&&C[t]<=cutDate)x[t]=x[t-1];
 let f=0;while(f<T&&!(x[f]>0))f++;const m=new Float64Array(T).fill(NaN);{let q=0;for(let t=f;t<T&&x[t]>0;t++){q+=x[t];if(t-f>=200)q-=x[t-200];if(t-f>=199)m[t]=q/200;}}
 const up=new Int8Array(T).fill(-1),r63=new Float64Array(T).fill(NaN),r126=new Float64Array(T).fill(NaN);
 for(let t=0;t<T;t++){if(m[t]===m[t])up[t]=x[t]>m[t]?1:0;if(t>=63)r63[t]=x[t]/x[t-63]-1;if(t>=126)r126[t]=x[t]/x[t-126]-1;}
 return{x,up,r63,r126};}

// ---------- a group: symbols, baskets, and the yardstick pieces for a pair of periods
function group(g,cutDate){const S=[];for(const s of GROUPS[g]){const r=sym(s,cutDate);if(r)S.push(r);}return{g,S,cost:COST[g],mkt:market(cutDate)};}
// pieces(G,P): for every symbol, abnormal daily pieces under each yardstick, valid inside the two periods of P.
// N: minus own period mean. B: minus the group's equal-weight mean that day. D: both. R: minus own mean in the same market regime. X: raw.
function pieces(G,P){const key=JSON.stringify(P);G._pc=G._pc||{};if(G._pc[key])return G._pc[key];
 const per=new Int8Array(T).fill(-1);for(let p=0;p<2;p++)for(let t=ci(P[p][0]);t<T&&C[t]<=P[p][1];t++)per[t]=p;
 const bcc=new Float64Array(T),ncc=new Float64Array(T),boc=new Float64Array(T),noc=new Float64Array(T);
 for(const r of G.S)for(let j=1;j<r.n;j++){const t=r.pos[j];if(t<0)continue;if(r.cc[j]===r.cc[j]){bcc[t]+=r.cc[j];ncc[t]++;}if(r.oc[j]===r.oc[j]){boc[t]+=r.oc[j];noc[t]++;}}
 for(let t=0;t<T;t++){bcc[t]=ncc[t]>=MINBASKET?bcc[t]/ncc[t]:NaN;boc[t]=noc[t]>=MINBASKET?boc[t]/noc[t]:NaN;}
 const up=G.mkt.up,out=[];
 for(const r of G.S){const n=r.n,mk=()=>new Float64Array(n);const o={cc:{N:mk(),B:mk(),D:mk(),R:mk(),X:mk()},oc:{N:mk(),B:mk(),D:mk(),R:mk(),X:mk()},per:new Int8Array(n).fill(-1),basketOK:new Uint8Array(n)};
  // sums per period: own mean, own-minus-basket mean, own mean by regime (regime of the previous calendar day)
  const acc=()=>[0,1].map(()=>({s:0,k:0,sb:0,kb:0,rs:[0,0],rk:[0,0]}));const A={cc:acc(),oc:acc()};
  for(let j=1;j<n;j++){const t=r.pos[j];if(t<0)continue;const p=per[t];o.per[j]=p;o.basketOK[j]=bcc[t]===bcc[t]&&boc[t]===boc[t]?1:0;if(p<0)continue;const rg=t>0?up[t-1]:-1;
   for(const kind of ['cc','oc']){const v=r[kind][j],b=kind==='cc'?bcc[t]:boc[t];if(v!==v)continue;const a=A[kind][p];a.s+=v;a.k++;if(b===b){a.sb+=v-b;a.kb++;}if(rg>=0){a.rs[rg]+=v;a.rk[rg]++;}}}
  for(let j=1;j<n;j++){const t=r.pos[j],p=o.per[j];if(p<0)continue;const rg=t>0?up[t-1]:-1;
   for(const kind of ['cc','oc']){const v=r[kind][j],b=kind==='cc'?bcc[t]:boc[t],a=A[kind][p],Y=o[kind];if(v!==v)continue;
    Y.X[j]=v;Y.N[j]=v-a.s/a.k;if(b===b){Y.B[j]=v-b;Y.D[j]=v-b-a.sb/a.kb;}Y.R[j]=rg>=0&&a.rk[rg]>0?v-a.rs[rg]/a.rk[rg]:v-a.s/a.k;}}
  out.push(o);}
 return G._pc[key]={per,out,P};}

// ---------- entry modes: which daily pieces make up a trade signalled on bar s with hold h
// oc: offset of the open-to-close piece (or -1). cc: [from,to] offsets of close-to-close pieces. needYear: signal day must be in a reliable symbol-year.
const MODES={
 open:  h=>({oc:1,cc:[2,h],needYear:1}),      // Part A: decide at close s, buy open s+1, sell close s+h
 late:  h=>({oc:2,cc:[3,h+1],needYear:1}),    // one bar late
 same:  h=>({oc:0,cc:[1,0],needYear:1}),      // gap: buy the open of s, sell the close of s
 close: h=>({oc:-1,cc:[1,h],needYear:1}),     // gap: buy the close of s, sell the close of s+h
 closeLate:h=>({oc:1,cc:[2,h+1],needYear:1}), // gap, one bar late: buy the open of s+1, sell the close of s+h+1
 close1:h=>({oc:-1,cc:[2,h+1],needYear:0}),   // check S1: buy the close of s+1 (no open needed), sell the close of s+h+1
};
const YS=['N','B','D','R','X'];
// measure(G, sig, mode, h, P, opt) -> per yardstick {th:[disc,conf,pooled] effect per trade-day-average, t:[..]}, ne (signal days), nt (trades)
// sig: array (one per symbol in G.S) of Uint8Array on own bars. One number per signal day; standard error by calendar day (PLAN section 2).
// opt.regime: 0/1 keep only signals fired when the market was out of / in its uptrend. opt.keepZ: also return the calendar series.
function measure(G,sig,mode,h,P,opt={}){const pc=pieces(G,P),M=MODES[mode](h),S=G.S,last=Math.max(M.oc,M.cc[1]),up=G.mkt.up;
 const nday=new Float64Array(T),valid=S.map(r=>new Uint8Array(r.n));let nt=[0,0];
 for(let i=0;i<S.length;i++){const r=S[i],sg=sig[i],o=pc.out[i],v=valid[i];for(let s=WARM;s+last<r.n;s++){if(!sg[s])continue;const t=r.pos[s];if(t<0)continue;
   const p=pc.per[t];if(p<0||o.per[s+last]!==p)continue;                                   // whole trade inside one period
   if(M.needYear&&!r.yearOK[s])continue;if(M.oc>=0&&!r.openOK[s+M.oc])continue;           // open must be a real, observed open
   if(!o.basketOK[s])continue;                                                            // enough group members for the basket that day
   if(opt.regime!==undefined&&up[t]!==opt.regime)continue;
   v[s]=1;nday[t]++;nt[p]++;}}
 const z={};for(const y of YS)z[y]=new Float64Array(T);
 for(let i=0;i<S.length;i++){const r=S[i],v=valid[i],o=pc.out[i],n=r.n;const g=new Float64Array(n+1);let any=false;for(let s=0;s<n;s++){const w=v[s]?1/nday[r.pos[s]]:0;if(w)any=true;g[s+1]=g[s]+w;}if(!any)continue;
  for(let j=WARM;j<n;j++){const t=r.pos[j];if(t<0)continue;
   if(M.oc>=0&&j-M.oc>=0&&v[j-M.oc]){const w=g[j-M.oc+1]-g[j-M.oc];for(const y of YS)z[y][t]+=w*o.oc[y][j];}
   if(M.cc[1]>=M.cc[0]){const a=Math.max(0,j-M.cc[1]),b=j-M.cc[0];if(b>=0){const w=g[b+1]-g[a];if(w>0)for(const y of YS)z[y][t]+=w*o.cc[y][j];}}}}
 const ne=[0,0];for(let t=0;t<T;t++)if(nday[t]>0)ne[pc.per[t]]++;
 const res={ne,nt};for(const y of YS){const s=[0,0],q=[0,0];for(let t=0;t<T;t++){const p=pc.per[t];if(p<0)continue;s[p]+=z[y][t];q[p]+=z[y][t]*z[y][t];}
  const th=[s[0]/ne[0],s[1]/ne[1],(s[0]+s[1])/(ne[0]+ne[1])],t=[s[0]/Math.sqrt(q[0]),s[1]/Math.sqrt(q[1]),(s[0]+s[1])/Math.sqrt(q[0]+q[1])];
  res[y]={th:th.map(v=>isFinite(v)?v:NaN),t:t.map(v=>isFinite(v)?v:NaN)};}
 if(opt.keepZ){res.z=z;res.per=pc.per;}return res;}
// t of (effect A minus effect B) for two measures taken with keepZ, by calendar day
function diffT(a,b,y='N'){const s=[0,0],q=[0,0];for(let t=0;t<T;t++){const p=a.per[t];if(p<0)continue;const d=a.z[y][t]/a.ne[p]-b.z[y][t]/b.ne[p];if(d===d){s[p]+=d;q[p]+=d*d;}}
 return{th:[s[0],s[1]],t:[s[0]/Math.sqrt(q[0]),s[1]/Math.sqrt(q[1]),(s[0]+s[1])/Math.sqrt(q[0]+q[1])]};}

// ---------- luck check: slide every signal forward by K calendar days, wrapping inside [from,to]
function slide(G,sig,K,from=19940101,to=20161231){const a=ci(from);let b=T-1;while(C[b]>to)b--;const R=b-a+1;
 return G.S.map((r,i)=>{const out=new Uint8Array(r.n),sg=sig[i];const inv=new Int32Array(T).fill(-1);for(let j=0;j<r.n;j++)if(r.pos[j]>=0)inv[r.pos[j]]=j;
  for(let j=0;j<r.n;j++){const t=r.pos[j];if(t<a||t>b)continue;const src=a+(((t-a-K)%R)+R)%R,js=inv[src];if(js>=0&&sg[js])out[j]=1;}return out;});}

module.exports={Q,C,T,ci,GROUPS,COST,PA,PB,WARM,sym,group,market,pieces,measure,diffT,slide,MODES,YS,rmax,rmin,rmean,rstd};
