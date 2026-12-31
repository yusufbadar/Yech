// meanrev family helpers (scratch). Reads data only through Q.aligned().
const Q=require('./yq.js');
const C=Q.cal(),T=C.length;
// indicators for one symbol (recomputed each call so leak() works)
function ind(sym){const a=Q.aligned(sym);if(!a)throw new Error('no '+sym);const x=a.x;
 const ibs=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++){const r=a.h[t]-a.l[t];ibs[t]=x[t]===x[t]?(r>0?(x[t]-a.l[t])/r:.5):NaN;}
 const dn=new Int16Array(T);for(let t=1;t<T;t++)dn[t]=x[t]<x[t-1]?dn[t-1]+1:0;
 return{a,x,o:a.o,h:a.h,l:a.l,ok:a.ok,ibs,dn,rsi2:Q.rsi(x,2),rsi3:Q.rsi(x,3),rsi4:Q.rsi(x,4),s5:Q.sma(x,5),s10:Q.sma(x,10),s200:Q.sma(x,200),s100:Q.sma(x,100),r1:Q.ret(x,1),r5:Q.ret(x,5)};}
// state machine: enter when en(t), leave when ex(t) or after maxHold bars. returns 0/1 array
function pos(en,ex,maxHold=0,valid){const w=new Float64Array(T);let in_=0,held=0;for(let t=0;t<T;t++){if(valid&&!valid(t)){in_=0;w[t]=0;continue;}
  if(in_){held++;if(ex(t)||(maxHold&&held>=maxHold))in_=0;}
  if(!in_&&en(t)&&!ex(t)){in_=1;held=0;}
  w[t]=in_;}return w;}
// spec -> 0/1 position array for one symbol
// spec: {sym, e:'rsi2'|'rsi3'|'ibs'|'streak'|'dist'|'lowN'|'ret5', th, trend:0|200|100, vix:null|{max}|{min}, x:'sma5'|'rsi'|'prevHigh'|'days'|'ibs'|'up', xth, maxHold}
function sig(spec){const I=ind(spec.sym),{x,h}=I;const V=spec.vix?Q.aligned('^VIX').x:null;const trendSym=spec.trendSym?ind(spec.trendSym):I;const sN=spec.trend?Q.sma(trendSym.x,spec.trend):null;
 const lowN=spec.e==='lowN'?Q.lo(x,spec.th):null;
 const en=t=>{if(!(x[t]>0)||!I.ok[t])return false;if(sN&&!(trendSym.x[t]>sN[t]))return false;if(spec.trend===-200){}
  if(V){if(spec.vix.max&&!(V[t]<spec.vix.max))return false;if(spec.vix.min&&!(V[t]>spec.vix.min))return false;}
  switch(spec.e){case'rsi2':return I.rsi2[t]<spec.th;case'rsi3':return I.rsi3[t]<spec.th;case'rsi4':return I.rsi4[t]<spec.th;case'ibs':return I.ibs[t]<spec.th;case'streak':return I.dn[t]>=spec.th;
   case'dist':return x[t]<I.s5[t]*(1-spec.th/100);case'lowN':return x[t]<=lowN[t];case'ret5':return I.r5[t]<-spec.th/100;
   case'ibsrsi':return I.ibs[t]<spec.th&&I.rsi2[t]<spec.th2;case'always':return true;}return false;};
 const ex=t=>{switch(spec.x){case'sma5':return x[t]>I.s5[t];case'rsi':return I.rsi2[t]>spec.xth;case'prevHigh':return x[t]>h[t-1];case'ibs':return I.ibs[t]>spec.xth;case'up':return x[t]>x[t-1];case'days':return false;case'never':return false;}return false;};
 const w=pos(en,ex,spec.maxHold||0);
 if(spec.exitTrend&&sN){for(let t=0;t<T;t++)if(!(trendSym.x[t]>sN[t]))w[t]=0;}
 return w;}
const START={};function firstDay(sym){const a=Q.aligned(sym);for(let t=0;t<T;t++)if(a.ok[t])return C[t];return 99999999;}
const PER=[[19930201,19991231],[20000101,20071231],[20080101,20161231]];
// evaluate W over [from,..]; bench symbol for alpha
function ev(W,o={}){const from=o.from||19940101,bench=o.bench||'SPY';const r=Q.run(W,{from,to:o.to}),st=Q.stats(r);const hb=Q.hold(bench,{from,to:o.to}),al=Q.alpha(r,hb);
 const r2=Q.stats(Q.run(W,{from,to:o.to,costMult:2}));
 return{r,st,al,r2,hb:Q.stats(hb),exp:r.exposure,to:r.turnover};}
function line(name,e){return `${name.padEnd(38)} ${String(e.st.cagr).padStart(6)}%/yr vol ${String(e.st.vol).padStart(5)} Sh ${String(e.st.sharpe).padStart(6)} dd ${String(e.st.maxdd).padStart(6)} | 2x Sh ${String(e.r2.sharpe).padStart(6)} | exp ${e.exp.toFixed(2)} to ${e.to.toFixed(0).padStart(3)} | a ${String(e.al.alphaYr).padStart(5)} t ${String(e.al.t).padStart(5)} b ${e.al.beta} | hold Sh ${e.hb.sharpe} ${e.hb.cagr}%`;}
function delay(W,k=1){const o={};for(const s in W){const w=new Float64Array(T);for(let t=k;t<T;t++)w[t]=W[s][t-k];o[s]=w;}return o;}
// tiny seeded rng
function rng(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
// placebo for a single-symbol 0/1 (or scaled) position: same spells (lengths), placed at random among days where allow(t) is true
function placebo(sym,w,allow,from,n=300,seed=1,scale=1){const R=rng(seed);const spells=[];let t0=-1;let iFrom=0;while(C[iFrom]<from)iFrom++;
 for(let t=iFrom;t<T;t++){if(w[t]>0&&t0<0)t0=t;if((!(w[t]>0)||t===T-1)&&t0>=0){spells.push(t-t0);t0=-1;}}
 const ok=[];for(let t=iFrom;t<T-1;t++)if(!allow||allow(t))ok.push(t);const out=[];
 for(let k=0;k<n;k++){const p=new Float64Array(T);for(const L of spells){for(let tries=0;tries<50;tries++){const s=ok[Math.floor(R()*ok.length)];let free=true;for(let j=s-1;j<=s+L&&j<T;j++)if(p[j]){free=false;break;}if(free){for(let j=s;j<s+L&&j<T;j++)p[j]=scale;break;}}}
  out.push(Q.stats(Q.run({[sym]:p},{from})));}
 return out;}
function pct(arr,v){let k=0;for(const a of arr)if(a<v)k++;return k/arr.length;}
module.exports={Q,C,T,ind,pos,sig,ev,line,delay,placebo,pct,rng,PER,firstDay};
