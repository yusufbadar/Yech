// Skeptic's independent rebuild of the rotation candidates, written from the rule text only (does not import fam/rotation.js).
const Q=require('./yq.js');
// own n-bar return computed with a plain loop on a price array
function retN(x,n){const r=new Float64Array(x.length).fill(NaN);for(let i=n;i<x.length;i++)if(x[i]>0&&x[i-n]>0)r[i]=x[i]/x[i-n]-1;return r;}
// priceOf(sym) -> Float64Array on the calendar. src='aligned' reads through Q.aligned (needed for Q.leak); src='own' rebuilds from Q.load bars itself; cutAt truncates (values after cutAt are NaN)
function priceOf(sym,src='aligned',cutAt=Infinity){const C=Q.cal(),T=C.length;let x;
 if(src==='aligned'){x=Float64Array.from(Q.aligned(sym).x);}
 else{const D=Q.load(sym);x=new Float64Array(T).fill(NaN);let j=0,last=NaN;for(let t=0;t<T;t++){while(j<D.n&&D.d[j]<=C[t]){last=D.x[j];j++;}x[t]=last;}}
 if(cutAt<Infinity)for(let t=cutAt+1;t<T;t++)x[t]=NaN;return x;}
const LOOKS=[21,63,126,252];
// p: {risky:[..], canary:[..], safe:sym|null, pick:'top1'|undefined, looks, tranche, delay, src, cutAt}
function gateSk(p){const C=Q.cal(),T=C.length,looks=p.looks||LOOKS,n=p.tranche||21,src=p.src||'aligned',cutAt=p.cutAt??Infinity;
 const P={};const need=[...new Set([...p.risky,...p.canary,...(p.safe?[p.safe]:[])])];for(const s of need)P[s]=priceOf(s,src,cutAt);
 const Rt={};for(const s of need)Rt[s]=looks.map(L=>retN(P[s],L));
 const tgt={};const traded=[...new Set([...p.risky,...(p.safe?[p.safe]:[])])];for(const s of traded)tgt[s]=new Float64Array(T);
 for(let t=0;t<T;t++){
  // need every input to exist
  let ok=true;for(const s of need)for(let k=0;k<looks.length;k++)if(!(Rt[s][k][t]===Rt[s][k][t]))ok=false;if(!ok)continue;
  let pick=p.risky[0];if(p.pick==='top1'){let b=-Infinity;for(const s of p.risky){let sc=0;for(let k=0;k<looks.length;k++)sc+=Rt[s][k][t];if(sc>b){b=sc;pick=s;}}}
  for(let k=0;k<looks.length;k++){let on=true;for(const s of p.canary)if(!(Rt[s][k][t]>0))on=false;
   if(on)tgt[pick][t]+=1/looks.length;else if(p.safe&&Rt[p.safe][k][t]>0)tgt[p.safe][t]+=1/looks.length;}}
 // held weight = plain mean of the last n daily targets (targets before data exists count as 0)
 const W={};for(const s of traded){const w=new Float64Array(T);let sum=0;for(let t=0;t<T;t++){sum+=tgt[s][t];if(t>=n)sum-=tgt[s][t-n];w[t]=t>=n-1?sum/n:0;}
  if(p.delay){const d=p.delay,w2=new Float64Array(T);for(let t=d;t<T;t++)w2[t]=w[t-d];W[s]=w2;}else W[s]=w;}
 return W;}
// two-factor (or k-factor) alpha with t-stat, plain OLS on excess returns
function alphaK(res,bens){const cs=Q.cash(),C=Q.cal(),idx=new Map();for(let t=0;t<C.length;t++)idx.set(C[t],t);const maps=bens.map(b=>{const m=new Map();for(let i=0;i<b.r.length;i++)m.set(b.d[i],b.r[i]);return m;});
 const X=[],Y=[];for(let i=0;i<res.r.length;i++){const row=[1];let ok=true;const c=cs[idx.get(res.d[i])];for(const m of maps){const v=m.get(res.d[i]);if(v===undefined){ok=false;break;}row.push(v-c);}if(!ok)continue;X.push(row);Y.push(res.r[i]-c);}
 const k=bens.length+1,n=X.length,A=Array.from({length:k},()=>new Float64Array(k)),b=new Float64Array(k);for(let i=0;i<n;i++)for(let a=0;a<k;a++){b[a]+=X[i][a]*Y[i];for(let c=0;c<k;c++)A[a][c]+=X[i][a]*X[i][c];}
 // invert A (Gauss-Jordan)
 const M=A.map((r,i)=>[...r,...Array.from({length:k},(_,j)=>i===j?1:0)]);for(let i=0;i<k;i++){let p=i;for(let j=i+1;j<k;j++)if(Math.abs(M[j][i])>Math.abs(M[p][i]))p=j;[M[i],M[p]]=[M[p],M[i]];const d=M[i][i];for(let j=0;j<2*k;j++)M[i][j]/=d;for(let r=0;r<k;r++)if(r!==i){const f=M[r][i];for(let j=0;j<2*k;j++)M[r][j]-=f*M[i][j];}}
 const inv=M.map(r=>r.slice(k)),beta=new Float64Array(k);for(let a=0;a<k;a++)for(let c=0;c<k;c++)beta[a]+=inv[a][c]*b[c];let se=0;for(let i=0;i<n;i++){let f=0;for(let a=0;a<k;a++)f+=X[i][a]*beta[a];se+=(Y[i]-f)**2;}
 const s2=se/(n-k);return{alphaYr:+(beta[0]*252*100).toFixed(2),t:+(beta[0]/Math.sqrt(s2*inv[0][0])).toFixed(2),betas:[...beta].slice(1).map(v=>+v.toFixed(2)),n};}
// slice a result to a date window
function sl(res,a,b){const r=[],d=[];for(let i=0;i<res.r.length;i++)if(res.d[i]>=a&&res.d[i]<=b){r.push(res.r[i]);d.push(res.d[i]);}return{r:Float64Array.from(r),d:Int32Array.from(d)};}
// scale all weights by k (engine charges T-bill+0.5% on borrowed money, pays T-bill on idle cash)
function scaleW(W,k){const o={};for(const s in W){o[s]=W[s].map(v=>v*k);}return o;}
function mixW(ws){const T=Q.cal().length,W={},al={};for(const s in ws)al[s]=Q.aligned(s);for(const s in ws)W[s]=new Float64Array(T);for(let t=0;t<T;t++){let ok=true;for(const s in ws)if(!(al[s].x[t]>0))ok=false;if(ok)for(const s in ws)W[s][t]=ws[s];}return W;}
let seed=987654321;const rnd=()=>{seed^=seed<<13;seed>>>=0;seed^=seed>>>17;seed^=seed<<5;seed>>>=0;return seed/4294967296;};
module.exports={Q,retN,priceOf,gateSk,alphaK,sl,scaleW,mixW,rnd,LOOKS};
