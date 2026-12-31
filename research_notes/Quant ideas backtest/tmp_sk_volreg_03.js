const L=require('./tmp_sk_volreg_lib.js');const {Q,C,T}=L;const FROM=20080201,t0=L.idxOf(FROM);
const o={from:FROM},hS=Q.hold('SPY',o),hs=Q.stats(hS);
const ev=(w,sym='SPY',h=hS)=>{const r=Q.run({[sym]:w},o);return{s:Q.stats(r),a:Q.alpha(r,h),r};};
const pct=(arr,x)=>(arr.filter(v=>v>=x).length/arr.length*100).toFixed(1);
const q=(arr,p)=>{const s=[...arr].sort((a,b)=>a-b);return s[Math.min(s.length-1,Math.floor(s.length*p))];};
// ---- null A: shuffle the order of the rule's own constant-weight runs (exact same days at each weight, same number of changes)
function runShuffle(w,reps,seed){const rnd=L.rng(seed),runs=[];let s=t0;for(let t=t0+1;t<=T;t++)if(t===T||w[t]!==w[s]){runs.push([w[s],t-s]);s=t;}
 const sh=[],at=[];for(let i=0;i<reps;i++){const p=runs.slice();for(let j=p.length-1;j>0;j--){const k=Math.floor(rnd()*(j+1));[p[j],p[k]]=[p[k],p[j]];}const v=new Float64Array(T);let t=t0;for(const [x,n] of p){for(let j=0;j<n;j++)v[t++]=x;}const e=ev(v);sh.push(e.s.sharpe);at.push(e.a.t);}return{sh,at,runs:runs.length};}
// ---- null B: circular shift
function circ(w,reps,seed){const rnd=L.rng(seed),Lw=T-t0,sh=[],at=[];for(let i=0;i<reps;i++){const k=20+Math.floor(rnd()*(Lw-40)),v=new Float64Array(T);for(let t=t0;t<T;t++)v[t]=w[t0+((t-t0+k)%Lw)];const e=ev(v);sh.push(e.s.sharpe);at.push(e.a.t);}return{sh,at};}
for(const [name,w] of [['score4_SPY',L.score4('SPY')],['credit2_SPY',L.credit2()]]){const real=ev(w);
 const A=runShuffle(w,2000,7),B=circ(w,1000,9);
 console.log(`\n${name}: real Sharpe ${real.s.sharpe} alpha t ${real.a.t} | runs ${A.runs}`);
 console.log(`  run-shuffle null (2000): Sharpe median ${q(A.sh,.5)} p95 ${q(A.sh,.95)} p99 ${q(A.sh,.99)} max ${q(A.sh,.9999)} | % >= real ${pct(A.sh,real.s.sharpe)} | alpha t median ${q(A.at,.5)} p95 ${q(A.at,.95)} % >= real ${pct(A.at,real.a.t)}`);
 console.log(`  circular-shift null (1000): Sharpe median ${q(B.sh,.5)} p95 ${q(B.sh,.95)} % >= real ${pct(B.sh,real.s.sharpe)} | alpha t p95 ${q(B.at,.95)} % >= real ${pct(B.at,real.a.t)}`);
 Q.logTrial('volreg_skeptic_null','runshuffle+circ '+name,{reps:3000},real.s);}
// ---- trivial benchmarks on the same window (the things anyone would try first)
const A=s=>L.asof(s,'x');const spy=A('SPY'),ief=A('IEF');
const above=(x,n)=>{const m=L.smaStrict(x,n),w=new Float64Array(T);for(let t=0;t<T;t++)w[t]=m[t]===m[t]&&x[t]>m[t]?1:0;return w;};
const ratio=(a,b)=>{const r=new Float64Array(T);for(let t=0;t<T;t++)r[t]=a[t]/b[t];return r;};
const show=(name,w)=>{const e=ev(w);Q.logTrial('volreg_skeptic',name,{from:FROM},e.s);console.log(`  ${name.padEnd(34)} ${Q.fmt(e.s)} | alpha ${e.a.alphaYr} t ${e.a.t} beta ${e.a.beta} exp ${e.r.exposure.toFixed(2)} turn ${e.r.turnover.toFixed(1)}`);return e;};
console.log('\nBenchmarks 2008-02..2016 on SPY. hold:',Q.fmt(hs));
const s4=show('score4',L.score4('SPY')),c2=show('credit2',L.credit2());
const t200=show('SPY > SMA200',above(spy,200));show('SPY > SMA150',above(spy,150));show('SPY > SMA250',above(spy,250));
show('SPY/IEF > SMA200',above(ratio(spy,ief),200));
const half=new Float64Array(T);for(let t=0;t<T;t++)half[t]=0.5+0.5*above(spy,200)[t];show('0.5 + 0.5*(SPY>SMA200)',half);
const c42=new Float64Array(T).fill(0.42);show('constant 42% SPY',c42);
{const W={SPY:new Float64Array(T).fill(.6),IEF:new Float64Array(T).fill(.4)};const r=Q.run(W,o);console.log('  60/40 SPY/IEF',Q.fmt(Q.stats(r)),JSON.stringify(Q.alpha(r,hS)));}
// does score4 add to the plain 200-day rule? regress on it
{const r200=Q.run({SPY:above(spy,200)},o),rh=Q.run({SPY:half},o);console.log('  score4 alpha v SPY>SMA200 rule:',JSON.stringify(Q.alpha(s4.r,r200)),'| v 0.5+0.5*trend:',JSON.stringify(Q.alpha(s4.r,rh)),'| credit2 v SPY>SMA200:',JSON.stringify(Q.alpha(c2.r,r200)));
 for(const [a,b] of [[20080201,20090630],[20090701,20161231]]){console.log(`   ${a}-${b} score4 v trend200: ${JSON.stringify(Q.alpha(L.slice(s4.r,a,b),L.slice(r200,a,b)))} | Sharpe score4 ${Q.stats(L.slice(s4.r,a,b)).sharpe} trend200 ${Q.stats(L.slice(r200,a,b)).sharpe} half-trend ${Q.stats(L.slice(rh,a,b)).sharpe}`);}}
// ---- null C: "comparable rules": every ETF pair ratio above its own 200-day average, traded on SPY, same window
{const U=Q.U,syms=[...U.etf,...U.sector].filter(s=>{const d=Q.load(s);return d&&d.d[0]<=20070411;});const X={};for(const s of syms)X[s]=A(s);
 const res=[];for(const a of syms)for(const b of syms){if(a===b)continue;const w=above(ratio(X[a],X[b]),200);let on=0;for(let t=t0;t<T;t++)on+=w[t];on/=(T-t0);if(on<.2||on>.9)continue;const e=ev(w);res.push({p:a+'/'+b,sh:e.s.sharpe,t:e.a.t,on});}
 const hy=ev(above(ratio(A('HYG'),ief),200)),lq=ev(above(ratio(A('LQD'),ief),200));
 const shs=res.map(r=>r.sh),ts=res.map(r=>r.t);
 console.log(`\nPair-ratio null: ${syms.length} ETFs, ${res.length} ordered pairs (time in market 20-90%). Sharpe median ${q(shs,.5)} p75 ${q(shs,.75)} p90 ${q(shs,.9)} p95 ${q(shs,.95)} max ${q(shs,.9999)}`);
 console.log(`  HYG/IEF vote alone: Sharpe ${hy.s.sharpe} alpha t ${hy.a.t} -> ${pct(shs,hy.s.sharpe)}% of pairs do as well, alpha-t ${pct(ts,hy.a.t)}%`);
 console.log(`  LQD/IEF vote alone: Sharpe ${lq.s.sharpe} alpha t ${lq.a.t} -> ${pct(shs,lq.s.sharpe)}% of pairs do as well, alpha-t ${pct(ts,lq.a.t)}%`);
 console.log(`  credit2: Sharpe ${c2.s.sharpe} -> ${pct(shs,c2.s.sharpe)}% | score4 Sharpe ${s4.s.sharpe} -> ${pct(shs,s4.s.sharpe)}% ; alpha t: credit2 ${pct(ts,c2.a.t)}% score4 ${pct(ts,s4.a.t)}%`);
 console.log(`  share of pairs beating hold Sharpe ${hs.sharpe}: ${pct(shs,hs.sharpe)}% ; share with alpha t>=2: ${pct(ts,2)}%`);
 // restrict to risky/safe pairs (any ETF over a Treasury ETF): the same idea with a different risky asset
 const safe=['IEF','TLT','SHY','AGG','TIP'];const rs=res.filter(r=>safe.includes(r.p.split('/')[1])&&!safe.includes(r.p.split('/')[0]));const s2=rs.map(r=>r.sh);
 console.log(`  risky/safe pairs only (${rs.length}): Sharpe median ${q(s2,.5)} p75 ${q(s2,.75)} p90 ${q(s2,.9)} max ${q(s2,.9999)} | HYG/IEF ranks: ${pct(s2,hy.s.sharpe)}% as good | alpha t>=2: ${pct(rs.map(r=>r.t),2)}%`);
 res.sort((a,b)=>b.sh-a.sh);console.log('  top 12:',res.slice(0,12).map(r=>`${r.p} ${r.sh}(t ${r.t})`).join(', '));
 Q.logTrial('volreg_skeptic_null','pair ratio SMA200 on SPY',{pairs:res.length,medianSharpe:q(shs,.5),p95:q(shs,.95)},{sharpe:q(shs,.5),t:null,n:res.length});}
