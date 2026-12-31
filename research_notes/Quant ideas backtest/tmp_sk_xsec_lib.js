// skeptic library for family xsec. Written from the rule text only; does not import fam/xsec.js.
const Q=require('./yq.js');
const LIST=Q.U.stock;
// independent rebuild of candidate 1.  opts: N (10), L (252), skip (21), minQual (2N), list, cutT (use only bars <= cutT), own (compute momentum on the stock's own bars, as Pine's request.security would), delay
function mom1(opts={}){const C=Q.cal(),T=C.length,N=opts.N||10,L=opts.L||252,sk=opts.skip??21,list=(opts.list||LIST).filter(s=>Q.load(s)&&Q.load(s).n>0),cutT=opts.cutT??T-1;
 // price matrix built straight from load() (own forward fill), not from Q.aligned
 const P=list.map(s=>{const D=Q.load(s),x=new Float64Array(T).fill(NaN);let j=0;for(let t=0;t<=cutT;t++){while(j<D.n&&D.d[j]<=C[t])j++;if(j>0)x[t]=D.x[j-1];}return x;});
 // own-bar momentum: value known at calendar day t = x_own[k-sk]/x_own[k-L]-1 where k = index of the stock's latest bar <= C[t]
 const MO=opts.own?list.map(s=>{const D=Q.load(s),m=new Float64Array(T).fill(NaN);let j=0;for(let t=0;t<=cutT;t++){while(j<D.n&&D.d[j]<=C[t])j++;const k=j-1;if(k>=L)m[t]=D.x[k-sk]/D.x[k-L]-1;}return m;}):null;
 const W={};list.forEach(s=>W[s]=new Float64Array(T));let cur=[];const picks=[];
 for(let t=0;t<=cutT;t++){
  const ym=Math.floor(C[t]/100),first=t>0&&ym!==Math.floor(C[t-1]/100);
  if(first){const q=[];for(let i=0;i<list.length;i++){let m=NaN;if(MO)m=MO[i][t];else if(t>=L&&P[i][t-L]>0&&P[i][t-sk]>0&&P[i][t]>0)m=P[i][t-sk]/P[i][t-L]-1;if(m===m)q.push([m,i]);}
   cur=[];if(q.length>=(opts.minQual??2*N)){q.sort((a,b)=>b[0]-a[0]);cur=q.slice(0,N).map(z=>z[1]);}picks.push({t,d:C[t],names:cur.map(i=>list[i]),nq:q.length});}
  for(const i of cur)W[list[i]][t]=1/N;}
 if(opts.delay){const k=opts.delay;for(const s in W){const w=W[s],o=new Float64Array(T);for(let t=k;t<T;t++)o[t]=w[t-k];W[s]=o;}}
 W._picks=picks;return W;}
const clean=W=>{const o={};for(const s in W)if(s[0]!=='_')o[s]=W[s];return o;};
// equal weight of the same list (252 days of history needed)
function ew(list=LIST){const T=Q.cal().length,ls=list.filter(s=>Q.aligned(s)),X=ls.map(s=>Q.aligned(s).x),W={};ls.forEach(s=>W[s]=new Float64Array(T));
 for(let t=252;t<T;t++){let k=0;for(let i=0;i<ls.length;i++)if(X[i][t]>0&&X[i][t-252]>0)k++;if(k<2)continue;for(let i=0;i<ls.length;i++)if(X[i][t]>0&&X[i][t-252]>0)W[ls[i]][t]=1/k;}return W;}
const sub=(r,a,b)=>{const rr=[],dd=[];for(let i=0;i<r.r.length;i++)if(r.d[i]>=a&&r.d[i]<=b){rr.push(r.r[i]);dd.push(r.d[i]);}return{r:Float64Array.from(rr),d:Int32Array.from(dd)};};
const PER=[[19820101,19991231],[20000101,20071231],[20080101,20161231],[20000101,20161231]];
function line(nm,r,b){const s=Q.stats(r),e=Q.stats(b),a=Q.alpha(r,b);return `${nm.padEnd(30)} ${String(s.cagr).padStart(6)}%/yr vol ${String(s.vol).padStart(5)} Sh ${s.sharpe.toFixed(2)} DD ${s.maxdd} | EW ${e.cagr}% Sh ${e.sharpe.toFixed(2)} | alpha ${a.alphaYr} t ${a.t} beta ${a.beta} | sameVol ${(s.sharpe*e.vol).toFixed(1)} vs ${(e.sharpe*e.vol).toFixed(1)}`;}
function perLines(r,b,P=PER){return P.map(([a,z])=>{const x=sub(r,a,z),y=sub(b,a,z);if(x.r.length<250)return'';return '   '+line(`${String(a).slice(0,4)}-${String(z).slice(0,4)}`,x,y);}).filter(Boolean).join('\n');}
// multi-factor regression of strategy excess on several benchmark excess series -> alpha %/yr, t, betas
function mreg(res,bens){const cs=Q.cash(),C=Q.cal(),idx=new Map();for(let t=0;t<C.length;t++)idx.set(C[t],t);const maps=bens.map(b=>{const m=new Map();for(let i=0;i<b.r.length;i++)m.set(b.d[i],b.r[i]);return m;});
 const Y=[],X=[];for(let i=0;i<res.r.length;i++){const c=cs[idx.get(res.d[i])],row=[1];let ok=true;for(const m of maps){const v=m.get(res.d[i]);if(v===undefined){ok=false;break;}row.push(v-c);}if(!ok)continue;X.push(row);Y.push(res.r[i]-c);}
 const n=Y.length,k=bens.length+1,A=Array.from({length:k},()=>new Float64Array(k)),B=new Float64Array(k);for(let i=0;i<n;i++)for(let a=0;a<k;a++){B[a]+=X[i][a]*Y[i];for(let b=0;b<k;b++)A[a][b]+=X[i][a]*X[i][b];}
 // invert A (Gauss-Jordan)
 const M=A.map((r,i)=>[...r,...Array.from({length:k},(_,j)=>i===j?1:0)]);for(let i=0;i<k;i++){let p=i;for(let j=i+1;j<k;j++)if(Math.abs(M[j][i])>Math.abs(M[p][i]))p=j;[M[i],M[p]]=[M[p],M[i]];const d=M[i][i];for(let j=0;j<2*k;j++)M[i][j]/=d;for(let j=0;j<k;j++)if(j!==i){const f=M[j][i];for(let c=0;c<2*k;c++)M[j][c]-=f*M[i][c];}}
 const inv=M.map(r=>r.slice(k)),be=new Float64Array(k);for(let a=0;a<k;a++)for(let b=0;b<k;b++)be[a]+=inv[a][b]*B[b];let se=0;for(let i=0;i<n;i++){let p=0;for(let a=0;a<k;a++)p+=be[a]*X[i][a];se+=(Y[i]-p)**2;}const s2=se/(n-k);
 return{alphaYr:+(be[0]*252*100).toFixed(2),t:+(be[0]/Math.sqrt(s2*inv[0][0])).toFixed(2),betas:Array.from(be.slice(1)).map(v=>+v.toFixed(2)),n};}
let seed=12345;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};const setSeed=s=>{seed=s;};
module.exports={Q,LIST,mom1,clean,ew,sub,PER,line,perLines,mreg,rnd,setSeed};
