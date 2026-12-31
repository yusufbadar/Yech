const M=require('./fam/xsec.js'),Q=require('./yq.js');const C=Q.cal(),T=C.length;
const B=M.benchmark();
const PER=[[19820101,19991231],[20000101,20071231],[20080101,20161231]];
const sub=(r,a,b)=>{const rr=[],dd=[];for(let i=0;i<r.r.length;i++)if(r.d[i]>=a&&r.d[i]<=b){rr.push(r.r[i]);dd.push(r.d[i]);}return{r:Float64Array.from(rr),d:Int32Array.from(dd)};};
const shift=(W,k)=>{const o={};for(const s in W){o[s]=new Float64Array(T);for(let t=k;t<T;t++)o[s][t]=W[s][t-k];}return o;};
function full(nm,W,from,log=true){const r=Q.run(W,{from}),b=Q.run(B,{from}),st=Q.stats(r),sb=Q.stats(b),al=Q.alpha(r,b);
 console.log(`${nm} [${from}-2016]: ${Q.fmt(st)} | EW same list: ${Q.fmt(sb)} | alpha ${al.alphaYr}%/yr t ${al.t} beta ${al.beta} | turnover ${r.turnover.toFixed(1)} exposure ${r.exposure.toFixed(2)}`);
 // same volatility as EW: scale strategy excess to EW vol
 console.log(`   at equal-weight's volatility the rule would make about ${(st.sharpe*sb.vol).toFixed(1)}%/yr over T-bills against ${(sb.sharpe*sb.vol).toFixed(1)} for equal weight`);
 if(log)Q.logTrial('xsec',nm,{from},st);return{r,b,st,sb,al};}
function periods(r,b){for(const [a,z] of PER){const x=sub(r,a,z),y=sub(b,a,z);if(x.r.length<250)continue;const s=Q.stats(x),e=Q.stats(y),al=Q.alpha(x,y);console.log(`   ${a}-${z}: ${s.cagr}%/yr Sh ${s.sharpe} DD ${s.maxdd} | EW ${e.cagr}%/yr Sh ${e.sharpe} DD ${e.maxdd} | alpha ${al.alphaYr} t ${al.t}`);}}
// ---------- candidate 1
{const W=M.candidates[0].build();const o=full('C1 top10',W,19820101);periods(o.r,o.b);
 const c2=Q.run(W,{from:19820101,costMult:2}),b2=Q.run(B,{from:19820101,costMult:2});console.log('   2x costs:',Q.fmt(Q.stats(c2)),'alpha',JSON.stringify(Q.alpha(c2,b2)));
 const d1=Q.run(shift(W,1),{from:19820101});console.log('   one more day of delay:',Q.fmt(Q.stats(d1)),'alpha',JSON.stringify(Q.alpha(d1,o.b)));
 const o2=full('C1 top10',W,20000101,false);
 let nb=[];for(const N of [5,8,10,12,15,20]){const w=M._topN(N),r=Q.run(w,{from:19820101}),a=Q.alpha(r,o.b),a2=Q.alpha(sub(r,20000101,20161231),o2.b);nb.push(`N${N}: ${a.alphaYr}(${a.t}) Sh ${Q.stats(r).sharpe} | 2000+ ${a2.alphaYr}(${a2.t})`);Q.logTrial('xsec','final-form topN first-of-month',{N},Q.stats(r));}console.log('   neighbours of N, alpha%/yr (t):\n     '+nb.join('\n     '));
 console.log('   leak',JSON.stringify(Q.leak(M.candidates[0].build)));}
// ---------- candidate 2
{const W=M.candidates[1].build();const o=full('C2 beats SPY by 30',W,19940301);periods(o.r,o.b);
 const c2=Q.run(W,{from:19940301,costMult:2}),b2=Q.run(B,{from:19940301,costMult:2});console.log('   2x costs:',Q.fmt(Q.stats(c2)),'alpha',JSON.stringify(Q.alpha(c2,b2)));
 const d1=Q.run(shift(W,1),{from:19940301});console.log('   one more day of delay:',Q.fmt(Q.stats(d1)),'alpha',JSON.stringify(Q.alpha(d1,o.b)));
 const o2=full('C2',W,20000101,false);const c1=Q.run(M.candidates[0].build(),{from:19940301});console.log('   C1 over the same 1994-2016 window: ',Q.fmt(Q.stats(c1)),'alpha',JSON.stringify(Q.alpha(c1,o.b)));
 let nb=[];for(const m of [0.1,0.2,0.25,0.3,0.35,0.4,0.5]){const w=M._beatsSpy(m,'SPY'),r=Q.run(w,{from:19940301}),a=Q.alpha(r,o.b),a2=Q.alpha(sub(r,20000101,20161231),o2.b);nb.push(`margin ${m}: ${a.alphaYr}(${a.t}) Sh ${Q.stats(r).sharpe} exp ${r.exposure.toFixed(2)} | 2000+ ${a2.alphaYr}(${a2.t})`);Q.logTrial('xsec','final-form beatsSPY',{m},Q.stats(r));}console.log('   neighbours of the margin, alpha%/yr (t):\n     '+nb.join('\n     '));
 const v=M._beatsSpy(0.30,'VFINX'),rv=Q.run(v,{from:19820101}),bv=Q.run(B,{from:19820101});console.log('   longer history with VFINX as the reference, 1982-2016:',Q.fmt(Q.stats(rv)),'alpha',JSON.stringify(Q.alpha(rv,bv)));Q.logTrial('xsec','final-form beatsVFINX 0.30 1982+',{},Q.stats(rv));
 // placebo: every stock gets another stock's on/off history (same number of holdings, same turnover)
 let seed=777;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};const syms=Object.keys(W);const real=o.al.t,real2=o2.al.t;let ge=0,ge2=0,ts=[];
 for(let k=0;k<300;k++){const p=syms.slice();for(let i=p.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[p[i],p[j]]=[p[j],p[i]];}const X={};syms.forEach((s,i)=>X[s]=W[p[i]]);const r=Q.run(X,{from:19940301});const a=Q.alpha(r,o.b).t,a2=Q.alpha(sub(r,20000101,20161231),o2.b).t;ts.push(a);if(a>=real)ge++;if(a2>=real2)ge2++;}
 ts.sort((a,b)=>a-b);console.log(`   placebo (300 label shuffles): t median ${ts[150]} 95th ${ts[285]} | real t ${real}: beaten by ${ge}/300 | 2000+ real t ${real2}: beaten by ${ge2}/300`);
 console.log('   leak',JSON.stringify(Q.leak(M.candidates[1].build)));}
