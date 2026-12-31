// (1) month-end stock/bond rebalancing: last-k-session returns split by which asset led month-to-date  (2) pre-FOMC window split by VIX level
const L=require('./tmp_calendar_lib.js');const Q=L.Q;const {C,T,F}=L.dates();const fo=L.fomc();
function reb(stk,bnd,from,to,k,useOpen){const s=Q.aligned(stk),b=Q.aligned(bnd);const out={lead:[[],[]],lag:[[],[]]};
 for(let u=30;u<T-1;u++){if(C[u]<from||C[u]>to)continue;if(F[u].tdr!==k)continue;// decision at close of the session with k sessions left
  let m0=u;while(m0>0&&F[m0].m===F[u].m)m0--; // m0 = last session of previous month
  if(!(s.x[m0]>0&&b.x[m0]>0))continue;const ms=s.x[u]/s.x[m0]-1,mb=b.x[u]/b.x[m0]-1;let e=u;while(e+1<T&&F[e+1].m===F[u].m)e++; // e = last session of month
  if(e===u)continue;const rs=useOpen?s.x[e]/s.o[u+1]-1:s.x[e]/s.x[u]-1,rb=useOpen?b.x[e]/b.o[u+1]-1:b.x[e]/b.x[u]-1;
  (ms>mb?out.lead:out.lag)[0].push(rs);(ms>mb?out.lead:out.lag)[1].push(rb);}
 const st=x=>{const n=x.length,m=x.reduce((a,v)=>a+v,0)/n,sd=Math.sqrt(x.reduce((a,v)=>a+(v-m)**2,0)/n);return`${(m*100).toFixed(2)}% (t ${(m/sd*Math.sqrt(n)).toFixed(1)}, n ${n})`;};
 const diff=(A,B)=>{const d1=A[0].map((v,i)=>v-A[1][i]),d2=B[0].map((v,i)=>v-B[1][i]);const m=x=>x.reduce((a,v)=>a+v,0)/x.length,va=x=>{const mm=m(x);return x.reduce((a,v)=>a+(v-mm)**2,0)/x.length;};return((m(d1)-m(d2))/Math.sqrt(va(d1)/d1.length+va(d2)/d2.length)).toFixed(2);};
 return`stocks led MTD: stock ${st(out.lead[0])} bond ${st(out.lead[1])} | bonds led MTD: stock ${st(out.lag[0])} bond ${st(out.lag[1])} | t of (stock-bond) difference between the two cases ${diff(out.lead,out.lag)}`;}
console.log('(1) return over the last k sessions of the month');
for(const k of [3,5]){console.log(`k=${k} SPY/TLT 2002-2007 (open-to-close):`,reb('SPY','TLT',20020801,20071231,k,true));console.log(`k=${k} SPY/TLT 2008-2016:`,reb('SPY','TLT',20080101,20161231,k,true));console.log(`k=${k} SPY/IEF 2002-2016:`,reb('SPY','IEF',20020801,20161231,k,true));
 console.log(`k=${k} VFINX/VFITX 1991-2001 (cc):`,reb('VFINX','VFITX',19911101,20011231,k,false));console.log(`k=${k} VFINX/VFITX 2002-2016 (cc):`,reb('VFINX','VFITX',20020101,20161231,k,false));}
// (2) pre-FOMC window by VIX at the decision close (close of F-2) relative to its own 250-day median
const a=Q.aligned('SPY'),v=Q.aligned('^VIX');
for(const[p,q]of [[19940101,20071231],[20080101,20161231],[19940101,20161231]]){const hi=[],lo=[];for(let u=260;u<T-1;u++){if(!fo.has(C[u])||C[u]<p||C[u]>q)continue;const w=[];for(let j=u-2-249;j<=u-2;j++)w.push(v.x[j]);w.sort((x,y)=>x-y);const med=w[125];const r=a.o[u+1]/a.o[u-1]-1;(v.x[u-2]>med?hi:lo).push(r);}
 const st=x=>{const n=x.length,m=x.reduce((s,z)=>s+z,0)/n,sd=Math.sqrt(x.reduce((s,z)=>s+(z-m)**2,0)/n);return`${(m*100).toFixed(2)}% t ${(m/sd*Math.sqrt(n)).toFixed(1)} n ${n}`;};console.log(`(2) ${p}-${q}: VIX above its 250d median: ${st(hi)} | below: ${st(lo)}`);}
