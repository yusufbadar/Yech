const L=require('./tmp_xsec_lib.js'),Q=L.Q;
const syms=L.STOCKS,B=L.ew(syms);const F=19820101;const C=Q.cal(),T=C.length;
let seed=12345;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
// placebo: give every stock another stock's momentum rank (same holding pattern, same turnover, wrong names)
{const base={syms,scores:[{kind:'mom'}],N:10,mode:'month'};const real=L.rep('real',L.build(base),B,{from:F});const real2=L.rep('real',L.build(base),B,{from:20000101});
 // faster placebo: precompute D once then permute columns
 const {D}=L.sel(base);const mk=P=>{const W={};syms.forEach((s,i)=>{const d=D[P[i]],w=new Float64Array(T);let h=0;for(let t=0;t<T;t++){if(t+1<T&&Math.floor(C[t+1]/100)!==Math.floor(C[t]/100))h=d[t];w[t]=h;}W[s]=w;});return W;};
 const idn=syms.map((_,i)=>i);const chk=Q.alpha(Q.run(mk(idn),{from:F}),Q.run(B,{from:F}));
 const bF=Q.run(B,{from:F}),b2=Q.run(B,{from:20000101});let ts=[],as=[],ts2=[],sh=[];for(let k=0;k<300;k++){const W=mk(shuf(idn));const r=Q.run(W,{from:F});const a=Q.alpha(r,bF);ts.push(a.t);as.push(a.alphaYr);sh.push(Q.stats(r).sharpe);const r2=[],d2=[];for(let i=0;i<r.r.length;i++)if(r.d[i]>=20000101){r2.push(r.r[i]);d2.push(r.d[i]);}ts2.push(Q.alpha({r:r2,d:d2},b2).t);}
 const q=(a,p)=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length*p)];
 console.log('REAL month-end top10: alpha',real.al.alphaYr,'t',real.al.t,'Sharpe',real.st.sharpe,'| 2000+: alpha',real2.al.alphaYr,'t',real2.al.t,' (identity check t',chk.t,')');
 console.log('PLACEBO 300 label shuffles: alpha median',q(as,.5),'95th',q(as,.95),'max',q(as,.999),'| t median',q(ts,.5),'95th',q(ts,.95),'| Sharpe median',q(sh,.5),'95th',q(sh,.95),'| share with t>=real:',ts.filter(v=>v>=real.al.t).length/300,'| 2000+ share >= real:',ts2.filter(v=>v>=real2.al.t).length/300);
 Q.logTrial('xsec','stocks mom12-1 N10 month placebo x300',{},real.st);}
// random 40-name subsets, top 15% (=6)
{let tf=[],t2=[],af=[],a2=[];for(let k=0;k<60;k++){const sub=shuf(syms).slice(0,40),Bs=L.ew(sub),W=L.build({syms:sub,scores:[{kind:'mom'}],N:6,mode:'month'});const o=L.rep('s',W,Bs,{from:F}),o2=L.rep('s',W,Bs,{from:20000101});tf.push(o.al.t);af.push(o.al.alphaYr);t2.push(o2.al.t);a2.push(o2.al.alphaYr);}
 const q=(a,p)=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length*p)];console.log('60 random 40-name sublists, top 6 month-end: full alpha 5th/50th/95th',q(af,.05),q(af,.5),q(af,.95),'t',q(tf,.05),q(tf,.5),q(tf,.95),'| 2000+: alpha',q(a2,.05),q(a2,.5),q(a2,.95),'t',q(t2,.05),q(t2,.5),q(t2,.95),'share alpha>0:',a2.filter(v=>v>0).length/60);
 Q.logTrial('xsec','stocks mom12-1 random 40 sublists N6 x60',{},null);}
