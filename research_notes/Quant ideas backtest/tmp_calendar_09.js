// FOMC window robustness: per-year, outliers, publication split, placebo; plus the FOMC-cycle (Cieslak, Morse, Vissing-Jorgensen) day profile
const L=require('./tmp_calendar_lib.js');const Q=L.Q;const {C,T,F}=L.dates();const fo=L.fomc();const a=Q.aligned('SPY');
const ev=[];for(let u=2;u<T-1;u++)if(fo.has(C[u])&&C[u]>=19940101)ev.push({d:C[u],r:a.o[u+1]/a.o[u-1]-1,r0:a.o[u+1]/a.o[u]-1,rm:a.o[u]/a.o[u-1]-1});
const st=x=>{const n=x.length,m=x.reduce((s,v)=>s+v,0)/n,sd=Math.sqrt(x.reduce((s,v)=>s+(v-m)**2,0)/n);const so=[...x].sort((p,q)=>p-q);return`n ${n} mean ${(m*100).toFixed(2)}% median ${(so[Math.floor(n/2)]*100).toFixed(2)}% t ${(m/sd*Math.sqrt(n)).toFixed(2)} hit ${(x.filter(v=>v>0).length/n*100).toFixed(0)}%`;};
console.log('all meetings 1994-2016:',st(ev.map(e=>e.r)));
const so=[...ev].sort((p,q)=>q.r-p.r);console.log('top 5:',so.slice(0,5).map(e=>e.d+' '+(e.r*100).toFixed(1)+'%').join(', '),'| bottom 5:',so.slice(-5).map(e=>e.d+' '+(e.r*100).toFixed(1)+'%').join(', '));
console.log('without the best 5:',st(so.slice(5).map(e=>e.r)),'| without best 5 and worst 5:',st(so.slice(5,-5).map(e=>e.r)));
console.log('Lucca-Moench sample (Sep 1994 - Mar 2011):',st(ev.filter(e=>e.d>=19940901&&e.d<=20110331).map(e=>e.r)));
console.log('after their sample (Apr 2011 - 2016):   ',st(ev.filter(e=>e.d>20110331).map(e=>e.r)));
console.log('2012-2016 only:',st(ev.filter(e=>e.d>20120101).map(e=>e.r)),'| 2014-2016:',st(ev.filter(e=>e.d>20140101).map(e=>e.r)));
let row='';for(let y=1994;y<=2016;y++){const x=ev.filter(e=>Math.floor(e.d/10000)===y).reduce((s,e)=>s+e.r,0);row+=`${y}:${(x*100).toFixed(1)} `;}console.log('sum of the 8 windows per year (%):',row);
// placebo: 8 random two-session windows a year, on Tue/Wed statement days (matching the real weekday mix), not overlapping real FOMC windows; 2000 repeats
let seed=12345;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const real=ev.map(e=>e.r);const realMean=real.reduce((s,v)=>s+v,0)/real.length;
const cand=[];for(let u=2;u<T-1;u++)if(C[u]>=19940101&&(F[u].dow===2||F[u].dow===3)&&!fo.has(C[u])&&a.ok[u])cand.push(a.o[u+1]/a.o[u-1]-1);
let ge=0;const N=5000,ms=[];for(let i=0;i<N;i++){let s=0;for(let k=0;k<real.length;k++)s+=cand[Math.floor(rnd()*cand.length)];const m=s/real.length;ms.push(m);if(m>=realMean)ge++;}
ms.sort((p,q)=>p-q);console.log(`placebo: real mean ${(realMean*100).toFixed(3)}% per window; random Tue/Wed two-session windows: median ${(ms[N/2]*100).toFixed(3)}%, 95th pct ${(ms[Math.floor(N*.95)]*100).toFixed(3)}%, 99th ${(ms[Math.floor(N*.99)]*100).toFixed(3)}%; share of ${N} placebos >= real: ${(ge/N*100).toFixed(2)}%`);
for(const[p,q]of [[20080101,20161231],[20110401,20161231]]){const re=ev.filter(e=>e.d>=p&&e.d<=q).map(e=>e.r),rm=re.reduce((s,v)=>s+v,0)/re.length;const cd=[];for(let u=2;u<T-1;u++)if(C[u]>=p&&C[u]<=q&&(F[u].dow===2||F[u].dow===3)&&!fo.has(C[u]))cd.push(a.o[u+1]/a.o[u-1]-1);let g=0;for(let i=0;i<N;i++){let s=0;for(let k=0;k<re.length;k++)s+=cd[Math.floor(rnd()*cd.length)];if(s/re.length>=rm)g++;}console.log(`placebo ${p}-${q}: real ${(rm*100).toFixed(3)}% n ${re.length}, placebo beats it ${(g/N*100).toFixed(1)}%`);}
// FOMC cycle: mean oo return of SPY by session offset from the last scheduled statement day (0 = FOMC day), in 5-session blocks
const off=new Int16Array(T).fill(-99);let last=-1;for(let u=0;u<T;u++){if(fo.has(C[u]))last=u;off[u]=last<0?-99:u-last;}
// also offset -1 belongs to next meeting
const nxt=new Int16Array(T).fill(99);let ne=-1;for(let u=T-1;u>=0;u--){if(fo.has(C[u]))ne=u;nxt[u]=ne<0?99:ne-u;}
console.log('\nFOMC cycle: SPY open-to-open bp/day by sessions since the last statement day; periods 1994-99 | 2000-07 | 2008-16 | all');
const blocks=[[-1,-1],[0,0],[1,3],[4,8],[9,13],[14,18],[19,23],[24,28],[29,33]];
for(const[b0,b1]of blocks){let row=`days ${b0}..${b1}`.padEnd(14);for(const[p,q]of [[19940101,19991231],[20000101,20071231],[20080101,20161231],[19940101,20161231]]){let s=0,ss=0,n=0;for(let u=2;u<T-1;u++){if(C[u]<p||C[u]>q)continue;const k=b0<0?(nxt[u]===1?-1:99):(nxt[u]===1?99:off[u]);if(k<b0||k>b1)continue;const r=a.o[u+1]/a.o[u]-1;s+=r;ss+=r*r;n++;}const m=s/n;row+=`${(m*1e4).toFixed(1).padStart(6)} t${(m/Math.sqrt((ss/n-m*m)/n)).toFixed(1).padStart(5)} n${String(n).padStart(4)} | `;}console.log(row);}
