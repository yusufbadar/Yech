// node byyear.js   the frozen rules year by year (extra basis points per day in a position, and t), to show where the result comes from
'use strict';
const fs=require('fs'),path=require('path'),L=require('./lib2.js'),D=require('./detail.js'),{T}=L;
const FZ=JSON.parse(fs.readFileSync(path.join(__dirname,'frozen.json'))).rules,t0=L.idx(19940103),B=L.build({from:t0});
const yrs=[];for(let y=1994;y<=2016;y++){const u=L.idx(y*10000+101),w=L.idx((y+1)*10000+101);if(w>u)yrs.push([y,u,w]);}
// "normal" stays the stock's average over its whole period (A or B), exactly as in the search; only the reporting is split by year
const tA=L.idx(20070101),C=D.context(B,[[t0,tA],[tA,T]]),f=x=>(x>=0?'+':'')+x.toFixed(1);
for(const r of FZ){const ks=D.kOf(B,r.conditions),V=C.V.base,E=L.engine(V.R,C.periods,V.excl,[r.hold]),ev=L.ruleEvents(B,ks,C.lo,C.hi);E.reset();for(let i=0;i<B.N;i++)if(ev[i].length)E.addStock(i,ev[i],0,ev[i].length,r.hold);
 const s=E.series(0);let neg=0;console.log(`\n${r.name}: ${r.conditions.join(' + ')}, hold ${r.hold}`);
 for(const[y,u,w]of yrs){let a=0,q=0,n=0,k=0;for(let t=u;t<w;t++)if(s.c[t-s.lo]>0){const z=s.v[t-s.lo];a+=z;q+=z*z;n++;k+=s.c[t-s.lo];}if(n<2){console.log(`  ${y}: ${n} days with a signal`);continue;}const m=a/n,sd=Math.sqrt(q/n-m*m);if(m<0)neg++;
  console.log(`  ${y}: ${f(m*1e4).padStart(6)} bp/day, t ${f(m/sd*Math.sqrt(n)).padStart(5)}, ${n} days, ${(k/n).toFixed(0)} stocks flagged on an average day`);}
 console.log(`  years below normal: ${neg} of ${yrs.length}`);}
