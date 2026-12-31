// xsec family scratch library. Reads prices through Q.aligned() on every call (no cache) so Q.leak works.
const Q=require('./yq.js');
const SPDR='XLF XLK XLE XLV XLI XLP XLY XLU XLB'.split(' ');
const STOCKS=Q.U.stock.filter(s=>{const d=Q.load(s);return d&&d.n>0;});
// score(kind,x,p) -> Float64Array, higher = better. All causal.
function score(kind,x,p={}){const T=x.length,r=new Float64Array(T).fill(NaN);
 if(kind==='mom'){const L=p.L||252,sk=p.skip??21;for(let t=L;t<T;t++)r[t]=x[t-sk]/x[t-L]-1;}
 else if(kind==='rev'){const L=p.L||21;for(let t=L;t<T;t++)r[t]=-(x[t]/x[t-L]-1);}
 else if(kind==='lowvol'){const L=p.L||252,s=Q.std(Q.ret(x,1),L);for(let t=L;t<T;t++)r[t]=-s[t];}
 else if(kind==='hi52'){const L=p.L||252,h=Q.hi(x,L);for(let t=L;t<T;t++)r[t]=x[t]/h[t];}
 else if(kind==='momvol'){const L=p.L||252,sk=p.skip??21,s=Q.std(Q.ret(x,1),L);for(let t=L;t<T;t++)r[t]=(x[t-sk]/x[t-L]-1)/s[t];}
 else throw new Error(kind);
 return r;}
// rank01(S,t,elig) helper: fills out[i] with rank in [0,1] among eligible (1 = best), NaN otherwise
function ranks(S,minHist,X){const n=S.length,T=S[0].length,R=S.map(()=>new Float64Array(T).fill(NaN));const idx=[];
 for(let t=0;t<T;t++){idx.length=0;for(let i=0;i<n;i++){const v=S[i][t];if(v===v&&X[i][t]>0&&t>=minHist&&X[i][t-minHist]>0)idx.push(i);}
  const k=idx.length;if(k<2)continue;idx.sort((a,b)=>S[a][t]-S[b][t]);for(let j=0;j<k;j++)R[idx[j]][t]=j/(k-1);}
 return R;}
// build(p): p.syms, p.scores=[{kind,...,w}], p.N (count) or p.frac, p.mode 'tranche'|'month'|'every'|'hyst', p.n (21), p.off, p.buf, p.delay, p.abs (require own L-day return>cash), p.perm (placebo permutation), p.bottom
function sel(p){const C=Q.cal(),T=C.length,syms=p.syms,n=syms.length,X=syms.map(s=>Q.aligned(s).x),mh=p.minHist??252;
 let R=null;for(const sc of p.scores){const S=X.map(x=>score(sc.kind,x,sc)),r=ranks(S,mh,X),w=sc.w??1;if(!R)R=r.map(a=>a.map(v=>v*w));else for(let i=0;i<n;i++)for(let t=0;t<T;t++)R[i][t]+=r[i][t]*w;}
 if(p.perm){const P=p.perm;R=R.map((_,i)=>R[P[i]]);}
 let absOK=null;if(p.abs){const cs=Q.cash(),ci=new Float64Array(T);let e=1;for(let t=0;t<T;t++){e*=1+cs[t];ci[t]=e;}const cr=Q.ret(ci,p.abs);absOK=X.map(x=>{const r=Q.ret(x,p.abs),o=new Uint8Array(T);for(let t=0;t<T;t++)o[t]=r[t]>cr[t]?1:0;return o;});}
 const D=syms.map(()=>new Float64Array(T)),ord=[],held=new Uint8Array(n);
 for(let t=0;t<T;t++){ord.length=0;for(let i=0;i<n;i++)if(R[i][t]===R[i][t])ord.push(i);const k=ord.length;if(k<2)continue;
  ord.sort((a,b)=>p.bottom?R[a][t]-R[b][t]:R[b][t]-R[a][t]);const N=p.N||Math.max(1,Math.round(k*p.frac));
  if(p.mode==='hyst'){const pos=new Map();ord.forEach((i,j)=>pos.set(i,j));let cnt=0;for(let i=0;i<n;i++){const j=pos.get(i);if(j===undefined){held[i]=0;continue;}if(j<N)held[i]=1;else if(j>=N+p.buf)held[i]=0;if(held[i])cnt++;}
   const w=1/Math.max(N,cnt);for(let i=0;i<n;i++)if(held[i]&&(!absOK||absOK[i][t]))D[i][t]=w;}
  else for(let j=0;j<Math.min(N,k);j++){const i=ord[j];if(!absOK||absOK[i][t])D[i][t]=1/N;}}
 return{D,syms,T,C};}
function build(p){const{D,syms,T,C}=sel(p),W={},nn=p.n||21,dl=p.delay||0,mode=p.mode||'tranche';
 syms.forEach((s,i)=>{let w;
  if(mode==='tranche'){const m=Q.sma(D[i],nn);w=new Float64Array(T);for(let t=0;t<T;t++){const v=m[t-dl];w[t]=v===v?v:0;}}
  else if(mode==='month'){w=new Float64Array(T);let h=0;for(let t=0;t<T;t++){const u=t-dl;if(u>=0&&u+1<T&&Math.floor(C[u+1]/100)!==Math.floor(C[u]/100))h=D[i][u];w[t]=h;}}
  else if(mode==='every'){w=new Float64Array(T);let h=0;const off=p.off||0;for(let t=0;t<T;t++){const u=t-dl;if(u>=0&&u%nn===off)h=D[i][u];w[t]=h;}}
  else{w=new Float64Array(T);for(let t=0;t<T;t++)w[t]=t-dl>=0?D[i][t-dl]:0;}
  W[s]=w;});return W;}
// equal weight of everything eligible (same history rule)
function ew(syms,minHist=252){const T=Q.cal().length,X=syms.map(s=>Q.aligned(s).x),W={};syms.forEach(s=>W[s]=new Float64Array(T));
 for(let t=minHist;t<T;t++){let k=0;for(let i=0;i<syms.length;i++)if(X[i][t]>0&&X[i][t-minHist]>0)k++;if(k<2)continue;for(let i=0;i<syms.length;i++)if(X[i][t]>0&&X[i][t-minHist]>0)W[syms[i]][t]=1/k;}return W;}
const PER=[[19820101,19991231],[20000101,20071231],[20080101,20161231]];
function rep(name,W,B,o={}){const from=o.from||20000101,r=Q.run(W,{from,costMult:o.cm||1}),b=Q.run(B,{from,costMult:o.cm||1}),st=Q.stats(r),sb=Q.stats(b),al=Q.alpha(r,b);
 return{name,st,sb,al,r,b,line:`${name.padEnd(34)} ${String(st.cagr).padStart(6)}%/yr vol ${String(st.vol).padStart(5)} Sh ${st.sharpe.toFixed(2)} DD ${st.maxdd} | EW ${sb.cagr}% Sh ${sb.sharpe.toFixed(2)} | alpha ${al.alphaYr}%/yr t ${al.t} beta ${al.beta} | turn ${r.turnover.toFixed(1)} exp ${r.exposure.toFixed(2)}`};}
function perLine(r,b,P=PER){return Q.byPeriod(r,P).map((s,i)=>{const bb=Q.byPeriod(b,[P[i]])[0];if(!s.sharpe&&s.sharpe!==0)return'';const rr=[],dd=[],br=[],bd=[];for(let j=0;j<r.r.length;j++)if(r.d[j]>=P[i][0]&&r.d[j]<=P[i][1]){rr.push(r.r[j]);dd.push(r.d[j]);}for(let j=0;j<b.r.length;j++)if(b.d[j]>=P[i][0]&&b.d[j]<=P[i][1]){br.push(b.r[j]);bd.push(b.d[j]);}
  const al=Q.alpha({r:rr,d:dd},{r:br,d:bd});return `${String(P[i][0]).slice(0,4)}-${String(P[i][1]).slice(0,4)}: ${s.cagr}% Sh ${s.sharpe} (EW ${bb.cagr}% Sh ${bb.sharpe}) a ${al.alphaYr} t ${al.t}`;}).filter(Boolean).join(' | ');}
module.exports={Q,SPDR,STOCKS,score,ranks,sel,build,ew,rep,perLine,PER};
