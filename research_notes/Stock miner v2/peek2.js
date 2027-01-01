// node peek2.js   PEEK TEST for every condition of the miner (not only the reported ones).
// Rebuilds all conditions on data cut short at 6 dates (everything after the cut replaced by garbage, prices and volume)
// and compares the flags up to the cut with the full build. Mismatches must be 0. A deliberately cheating flag must be caught.
'use strict';
const L=require('./lib2.js'),{T}=L,t0=L.idx(19940103);
const full=L.build({from:t0}),cuts=[.15,.3,.45,.6,.75,.9].map(f=>t0+Math.floor((T-t0)*f));let chk=0,bad=0;const by={};
const cheat=()=>{const a=L.A(full.P[0].s),f=new Uint8Array(T);for(let t=0;t<T-1;t++)f[t]=a.x[t+1]>a.x[t]?1:0;return f;},cf=cheat();let cbad=0;
for(const c of cuts){L.setCut(c);const part=L.build({from:t0});
 for(let k=0;k<full.K;k++){const seen=new Set();for(let i=0;i<full.N;i++){const a=full.CD[k][i],b=part.CD[k][i];if(seen.has(a))continue;seen.add(a);for(let t=t0-10;t<=c;t++){chk++;if(a[t]!==b[t]){bad++;by[full.CN[k]]=(by[full.CN[k]]||0)+1;}}}}
 const cp=cheat();for(let t=t0;t<=c;t++)if(cf[t]!==cp[t])cbad++;L.setCut(Infinity);}
console.log(`peek test: ${full.K} conditions x ${full.N} stocks x ${cuts.length} cuts (${cuts.map(c=>L.C[c]).join(', ')}): ${chk} flags compared, mismatches ${bad}`);
if(bad)console.log('  conditions that peek:',JSON.stringify(by));
console.log(`a deliberately cheating flag (tomorrow's close above today's) is caught: ${cbad} mismatches (must be above 0)`);
process.exit(bad||!cbad?1:0);
