// node checks.js : peek test on every signal used in parts 2 and 3, plus a cheating signal that must be caught.
const N=require('./nd.js');const{Q,PANELS,states,washout,down3}=N;const p=N.writer('checks.txt');
p('=== Peek test (signals rebuilt on shortened data; mismatches must be 0) ===');
const pack=(o,name,arrs,P)=>arrs.forEach((a,i)=>{o[name+'|'+P[i]]=Float64Array.from(a);});
let total=0;
p('washout signal            ',JSON.stringify(Q.leak(()=>{N.reset();return{w:Float64Array.from(washout())};})));
for(const s of['SPY','QQQ','IWM'])p(('3 down days, uptrend '+s).padEnd(26),JSON.stringify(Q.leak(()=>{N.reset();return{w:Float64Array.from(down3(s))};})));
for(const pn in PANELS){const P=PANELS[pn].filter(s=>Q.load(s));
 const r=Q.leak(()=>{N.reset();const o={};for(const c of states(P))pack(o,c.name,c.arrs,P);return o;},4);total+=r.mismatches;p(('23 states, panel '+pn).padEnd(26),JSON.stringify(r));
 if(pn!=='OTHER'){const r2=Q.leak(()=>{N.reset();const o={};pack(o,'d3',P.map(s=>down3(s)),P);return o;},4);total+=r2.mismatches;p(('3 down days, panel '+pn).padEnd(26),JSON.stringify(r2));}}
const cheat=Q.leak(()=>{N.reset();const a=Q.aligned('SPY'),w=new Float64Array(N.T);for(let t=0;t<N.T-1;t++)w[t]=a.x[t+1]>a.x[t]?1:0;return{w};});
p('cheating signal (must be >0)',JSON.stringify(cheat));N.reset();
p(total===0&&cheat.mismatches>0?'PEEK TEST PASSED':'PEEK TEST FAILED');p.save();
