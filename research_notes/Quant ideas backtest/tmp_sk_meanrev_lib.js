// Skeptic's own rebuild of the meanrev rules, written from the plain-word rule only. Does NOT import fam/meanrev.js or tmp_meanrev_lib.js.
const Q=require('./yq.js');const C=Q.cal(),T=C.length;
// Pine-style ta.rsi (Wilder, SMA seed) computed on a compact series (only real bars), my own code
function rsiCompact(c,n){const r=new Float64Array(c.length).fill(NaN);let u=0,d=0;for(let i=1;i<c.length;i++){const ch=c[i]-c[i-1],g=ch>0?ch:0,l=ch<0?-ch:0;
  if(i<=n){u+=g;d+=l;if(i===n){u/=n;d/=n;}}else{u=(u*(n-1)+g)/n;d=(d*(n-1)+l)/n;}
  if(i>=n)r[i]=d===0?100:100-100/(1+u/d);}return r;}
function smaC(c,n){const r=new Float64Array(c.length).fill(NaN);let s=0;for(let i=0;i<c.length;i++){s+=c[i];if(i>=n)s-=c[i-n];if(i>=n-1)r[i]=s/n;}return r;}
// bars(sym, upto, useRaw): compact own bars read through Q.aligned (so engine cut applies), only days that really traded, up to calendar index upto
function bars(sym,upto=T-1,useRaw=false){const a=Q.aligned(sym);const idx=[],o=[],h=[],l=[],c=[];
 for(let t=0;t<=upto;t++)if(a.ok[t]&&a.x[t]>0){idx.push(t);o.push(a.o[t]);h.push(a.h[t]);l.push(a.l[t]);c.push(a.x[t]);}
 return{idx,o,h,l,c,n:c.length};}
// raw (not dividend adjusted) bars straight from Q.load, mapped to calendar
function rawBars(sym){const D=Q.load(sym);const pos=new Map();for(let t=0;t<T;t++)pos.set(C[t],t);const idx=[],o=[],h=[],l=[],c=[];
 for(let i=0;i<D.n;i++){const t=pos.get(D.d[i]);if(t===undefined)continue;const k=D.x[i]/D.raw[i];idx.push(t);o.push(D.o[i]/k);h.push(D.h[i]/k);l.push(D.l[i]/k);c.push(D.raw[i]);}
 return{idx,o,h,l,c,n:c.length};}
// generic in/out machine on compact bars. enter(i), leave(i) are functions of the compact index. Returns 0/1 on the calendar (forward filled across non-traded days)
function machine(B,enter,leave,upto=T-1){const w=new Float64Array(T);let inT=0,j=0,last=0;const st=new Uint8Array(B.n);
 for(let i=0;i<B.n;i++){if(i>=1){if(inT){if(leave(i))inT=0;}else if(enter(i)&&!leave(i))inT=1;}st[i]=inT;}
 let k=-1;for(let t=0;t<=upto;t++){while(k+1<B.n&&B.idx[k+1]<=t)k++;w[t]=k>=0?st[k]:0;}return w;}
function ibsOf(B){const r=new Float64Array(B.n);for(let i=0;i<B.n;i++){const rg=B.h[i]-B.l[i];r[i]=rg>0?(B.c[i]-B.l[i])/rg:.5;}return r;}
// rule 1: two-check dip
function twoCheck(sym,o={}){const B=o.raw?rawBars(sym):bars(sym,o.upto);const ibs=ibsOf(B),r2=rsiCompact(B.c,o.rsiN||2);const it=o.ibs??.2,rt=o.rsi??20;
 return machine(B,i=>ibs[i]<it&&r2[i]<rt,i=>B.c[i]>B.h[i-1],o.upto);}
function oneCheck(sym,o={}){const B=o.raw?rawBars(sym):bars(sym,o.upto);const ibs=ibsOf(B);const it=o.ibs??.2;return machine(B,i=>ibs[i]<it,i=>B.c[i]>B.h[i-1],o.upto);}
function connors(sym,o={}){const B=bars(sym,o.upto);const r2=rsiCompact(B.c,2),s5=smaC(B.c,5),s200=smaC(B.c,200);return machine(B,i=>r2[i]<10&&B.c[i]>s200[i],i=>B.c[i]>s5[i],o.upto);}
function trendOrDip(sym,o={}){const B=bars(sym,o.upto);const d=twoCheck(sym,o);const s200=smaC(B.c,200);const up=new Float64Array(T);let k=-1;for(let t=0;t<=(o.upto??T-1);t++){while(k+1<B.n&&B.idx[k+1]<=t)k++;up[t]=k>=0&&B.c[k]>s200[k]?1:0;}
 for(let t=0;t<T;t++)d[t]=Math.max(d[t],up[t]);return d;}
function book(fn,syms=['SPY','QQQ'],o={}){const W={};for(const s of syms){const w=fn(s,o);for(let t=0;t<T;t++)w[t]/=syms.length;W[s]=w;}return W;}
function holdBook(syms,opts){const W={};for(const s of syms){const a=Q.aligned(s),w=new Float64Array(T);for(let t=0;t<T;t++)w[t]=a.x[t]>0?1/syms.length:0;W[s]=w;}return Q.run(W,opts);}
function delay(W,k){const o={};for(const s in W){const w=new Float64Array(T);for(let t=k;t<T;t++)w[t]=W[s][t-k];o[s]=w;}return o;}
function scaleW(W,f){const o={};for(const s in W){o[s]=W[s].map(v=>v*f);}return o;}
function rng(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function slice(res,a,b){const r=[],d=[];for(let i=0;i<res.r.length;i++)if(res.d[i]>=a&&res.d[i]<=b){r.push(res.r[i]);d.push(res.d[i]);}return{r:Float64Array.from(r),d:Int32Array.from(d)};}
const f=(v,n=2)=>(v===undefined||v===null||v!==v)?'  na':v.toFixed(n);
module.exports={Q,C,T,bars,rawBars,machine,ibsOf,rsiCompact,smaC,twoCheck,oneCheck,connors,trendOrDip,book,holdBook,delay,scaleW,rng,slice,f};
