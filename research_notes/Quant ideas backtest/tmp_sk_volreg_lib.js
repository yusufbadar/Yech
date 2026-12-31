// SKEPTIC independent rebuild of volreg rules, from the written rule only. Does NOT import fam/volreg.js or tmp_volreg_lib.js.
// Reads raw bars with Q.load and does its own date matching (not Q.aligned), so alignment mistakes in their code would show up.
const Q=require('./yq.js');const C=Q.cal(),T=C.length;
// asof(sym, field, cutDate): value on each calendar day = last bar with date <= that day (and <= cutDate). field 'x' adjusted close, 'raw' unadjusted close
function asof(sym,field='x',cutDate=99999999){const D=Q.load(sym),o=new Float64Array(T).fill(NaN);let j=0,last=NaN;for(let t=0;t<T;t++){if(C[t]>cutDate)break;while(j<D.n&&D.d[j]<=C[t]){last=D[field][j];j++;}o[t]=last;}return o;}
function smaStrict(a,n){const o=new Float64Array(a.length).fill(NaN);for(let t=n-1;t<a.length;t++){let s=0,ok=true;for(let j=t-n+1;j<=t;j++){if(!(a[j]===a[j])){ok=false;break;}s+=a[j];}if(ok)o[t]=s/n;}return o;}
function rvol(x,n){const o=new Float64Array(x.length).fill(NaN);for(let t=n;t<x.length;t++){let s=0,ok=true;for(let j=t-n+1;j<=t;j++){const r=x[j]/x[j-1]-1;if(!(r===r)){ok=false;break;}s+=r*r;}if(ok)o[t]=Math.sqrt(s/n*252)*100;}return o;}
// votes(sym, opts) -> {v1,v2,v3,v4,ready}
function votes(sym,o={}){const f=o.field||'x',cd=o.cutDate||99999999,n=o.n||200,rvn=o.rvn||20,add=o.add??5,tsCut=o.tsCut??1,hy=o.hy||'HYG',ig=o.ig||'LQD',saf=o.safe||'IEF';
 const H=asof(hy,f,cd),I=asof(saf,f,cd),L=asof(ig,f,cd),V=asof('^VIX','x',cd),V3=asof('^VIX3M','x',cd),S=asof(sym,o.symField||'x',cd);
 const r1=new Float64Array(T),r2=new Float64Array(T);for(let t=0;t<T;t++){r1[t]=H[t]/I[t];r2[t]=L[t]/I[t];}
 const m1=smaStrict(r1,n),m2=smaStrict(r2,n),rv=rvol(S,rvn);
 const v1=new Float64Array(T).fill(NaN),v2=new Float64Array(T).fill(NaN),v3=new Float64Array(T).fill(NaN),v4=new Float64Array(T).fill(NaN);
 for(let t=0;t<T;t++){if(m1[t]===m1[t])v1[t]=r1[t]>m1[t]?1:0;if(m2[t]===m2[t])v2[t]=r2[t]>m2[t]?1:0;if(V[t]===V[t]&&V3[t]===V3[t])v3[t]=V[t]<tsCut*V3[t]?1:0;if(rv[t]===rv[t]&&V[t]===V[t])v4[t]=rv[t]<V[t]+add?1:0;}
 return{v1,v2,v3,v4,rv,V,V3,r1,m1,r2,m2};}
function score4(sym,o={}){const v=votes(sym,o),w=new Float64Array(T);for(let t=0;t<T;t++){const a=[v.v1[t],v.v2[t],v.v3[t],v.v4[t]];if(a.some(x=>!(x===x)))continue;w[t]=(a[0]+a[1]+a[2]+a[3])/4;}return w;}
function credit2(o={}){const v=votes('SPY',o),w=new Float64Array(T);for(let t=0;t<T;t++){if(!(v.v1[t]===v.v1[t]&&v.v2[t]===v.v2[t]))continue;w[t]=(v.v1[t]+v.v2[t])/2;}return w;}
function volTarget(sym,o={}){const S=asof(sym,'x',o.cutDate||99999999),rv=rvol(S,20),w=new Float64Array(T);let held=0;for(let t=0;t<T;t++){if(rv[t]>0){const want=Math.min(1.5,15/rv[t]);if(Math.abs(want-held)>0.10)held=want;}w[t]=held;}return w;}
const slice=(res,a,b)=>{const r=[],d=[];for(let i=0;i<res.r.length;i++)if(res.d[i]>=a&&res.d[i]<=b){r.push(res.r[i]);d.push(res.d[i]);}return{r:Float64Array.from(r),d:Int32Array.from(d)};};
const delay=(w,k)=>{const v=new Float64Array(T);for(let t=k;t<T;t++)v[t]=w[t-k];return v;};
const idxOf=d=>{let t=0;while(t<T&&C[t]<d)t++;return t;};
function rng(seed){let z=seed>>>0;return()=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return z/4294967296;};}
module.exports={Q,C,T,asof,smaStrict,rvol,votes,score4,credit2,volTarget,slice,delay,idxOf,rng};
