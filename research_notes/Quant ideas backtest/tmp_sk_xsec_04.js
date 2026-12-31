// luck: three nulls for candidate 1, each with the same number of holdings and about the same turnover
const K=require('./tmp_sk_xsec_lib.js'),Q=K.Q;const C=Q.cal(),T=C.length,from=19820101;
const Wf=K.mom1(),W=K.clean(Wf),B=K.ew();const syms=Object.keys(W);const b=Q.run(B,{from}),r=Q.run(W,{from});
const A=(x,a,z)=>Q.alpha(K.sub(x,a,z),K.sub(b,a,z));
const real={full:A(r,from,20161231),p1:A(r,19820101,19991231),p2:A(r,20000101,20161231),sh:Q.stats(r).sharpe};
console.log('real: full',real.full.alphaYr,real.full.t,'| 82-99',real.p1.alphaYr,real.p1.t,'| 00-16',real.p2.alphaYr,real.p2.t,'Sharpe',real.sh,'turnover',r.turnover.toFixed(2));
function summarize(nm,list){const f=k=>{const v=list.map(z=>z[k]).sort((a,b)=>a-b),n=v.length;return{med:v[n>>1],p95:v[Math.floor(n*.95)],max:v[n-1]};};
 const ge=(k,x)=>list.filter(z=>z[k]>=x).length;const a=f('t'),a1=f('t1'),a2=f('t2'),s=f('sh');
 console.log(`${nm}: n=${list.length} | full t med ${a.med} 95th ${a.p95} max ${a.max}; beat real ${ge('t',real.full.t)} | 82-99 med ${a1.med} 95th ${a1.p95}; beat real ${ge('t1',real.p1.t)} | 00-16 med ${a2.med} 95th ${a2.p95}; beat real ${ge('t2',real.p2.t)} (${(ge('t2',real.p2.t)/list.length*100).toFixed(0)}%) | Sharpe med ${s.med} 95th ${s.p95}; beat real ${ge('sh',real.sh)} | mean turnover ${(list.reduce((q,z)=>q+z.to,0)/list.length).toFixed(1)}`);}
const score=X=>{const x=Q.run(X,{from});return{t:A(x,from,20161231).t,t1:A(x,19820101,19991231).t,t2:A(x,20000101,20161231).t,sh:Q.stats(x).sharpe,to:x.turnover};};
// null 1: label shuffle (their placebo), 400 draws
K.setSeed(2024);{const out=[];for(let k=0;k<400;k++){const p=syms.slice();for(let i=p.length-1;i>0;i--){const j=Math.floor(K.rnd()*(i+1));[p[i],p[j]]=[p[j],p[i]];}const X={};syms.forEach((s,i)=>X[s]=W[p[i]]);out.push(score(X));}summarize('null 1 label shuffle',out);}
// null 2: random 10 from the eligible names, each month each holding kept with prob 0.755 (matches 5.9x turnover), 400 draws
K.setSeed(99);{const out=[];const firsts=[];for(let t=1;t<T;t++)if(Math.floor(C[t]/100)!==Math.floor(C[t-1]/100))firsts.push(t);
 for(let k=0;k<400;k++){const X={};syms.forEach(s=>X[s]=new Float64Array(T));let cur=[];let fi=0;
  for(let t=0;t<T;t++){if(fi<firsts.length&&firsts[fi]===t){fi++;const el=syms.filter(s=>B[s][t]>0);if(el.length>=20){cur=cur.filter(s=>B[s][t]>0&&K.rnd()<0.755);const pool=el.filter(s=>!cur.includes(s));while(cur.length<10){const j=Math.floor(K.rnd()*pool.length);cur.push(pool.splice(j,1)[0]);}}else cur=[];}
   for(const s of cur)X[s][t]=0.1;}
  out.push(score(X));}summarize('null 2 random persistent top10',out);}
// null 3 (timing only): every name keeps how often it is held, but its in/out history is rolled by a random number of months inside its own eligible life; weights renormalised to sum to 1
K.setSeed(7);{const out=[];const elig={};for(const s of syms){let a=-1,z=-1;for(let t=0;t<T;t++)if(B[s][t]>0){if(a<0)a=t;z=t;}elig[s]=[a,z];}
 for(let k=0;k<400;k++){const X={};const tot=new Float64Array(T);for(const s of syms){const[a,z]=elig[s],w=new Float64Array(T);if(a>=0){const L=z-a+1,sh=Math.floor(K.rnd()*L);for(let t=a;t<=z;t++){w[t]=W[s][a+((t-a+sh)%L)];tot[t]+=w[t];}}X[s]=w;}
  for(const s of syms){const w=X[s];for(let t=0;t<T;t++)if(tot[t]>0)w[t]/=tot[t];}
  out.push(score(X));}summarize('null 3 same names, timing rolled',out);}
