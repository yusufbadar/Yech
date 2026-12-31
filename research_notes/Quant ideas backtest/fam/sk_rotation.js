// Skeptic's module for family "rotation". Written from the rule text alone, without importing fam/rotation.js.
// Every build() reads prices through Q.aligned() each time it is called (no cache of its own), so Q.leak() works.
// Skeptic's verdict (dev data to 2016-12-31): none of the three rotation candidates passes the strict test
// ("more than holding at the same volatility, alpha t >= 2, in more than one sub-period"). Candidate 1 is kept here only
// as a defensive, lower-risk sleeve, together with the two plain benchmarks it must beat on the locked years.
const Q=require('../yq.js');
const LOOKS=[21,63,126,252];
function retN(x,n){const r=new Float64Array(x.length).fill(NaN);for(let i=n;i<x.length;i++)if(x[i]>0&&x[i-n]>0)r[i]=x[i]/x[i-n]-1;return r;}
// p: {risky:[...], canary:[...], safe: symbol or null, pick:'top1' or undefined}
function gate(p){const T=Q.cal().length,need=[...new Set([...p.risky,...p.canary,...(p.safe?[p.safe]:[])])],R={};
 for(const s of need){const x=Q.aligned(s).x;R[s]=LOOKS.map(L=>retN(x,L));}
 const traded=[...new Set([...p.risky,...(p.safe?[p.safe]:[])])],tgt={};for(const s of traded)tgt[s]=new Float64Array(T);
 for(let t=0;t<T;t++){let ok=true;for(const s of need)for(let k=0;k<4;k++)if(!(R[s][k][t]===R[s][k][t]))ok=false;if(!ok)continue;
  let pick=p.risky[0];if(p.pick==='top1'){let b=-Infinity;for(const s of p.risky){const sc=R[s][0][t]+R[s][1][t]+R[s][2][t]+R[s][3][t];if(sc>b){b=sc;pick=s;}}}
  for(let k=0;k<4;k++){let on=true;for(const s of p.canary)if(!(R[s][k][t]>0))on=false;
   if(on)tgt[pick][t]+=.25;else if(p.safe&&R[p.safe][k][t]>0)tgt[p.safe][t]+=.25;}}
 const W={};for(const s of traded){const w=new Float64Array(T);let sum=0;for(let t=0;t<T;t++){sum+=tgt[s][t];if(t>=21)sum-=tgt[s][t-21];w[t]=t>=20?sum/21:0;}W[s]=w;}
 return W;}
// constant mix, held whenever every member has a price
function mix(ws){const T=Q.cal().length,W={},al={};for(const s in ws){al[s]=Q.aligned(s);W[s]=new Float64Array(T);}for(let t=0;t<T;t++){let ok=true;for(const s in ws)if(!(al[s].x[t]>0))ok=false;if(ok)for(const s in ws)W[s][t]=ws[s];}return W;}
const CAN=['SPY','EFA','EEM','AGG'];
const candidates=[
 {name:'sk_breadth_gate_SPY_IEF',verdict:'risk reducer only: does not pass the strict test',
  text:'Independent rebuild of rotation candidate 1. Each day, for each of four lookbacks (21, 63, 126, 252 trading days): ON if SPY, EFA, EEM and AGG all have a positive dividend-adjusted return over that lookback. Each lookback steers a quarter of the account: ON -> SPY; OFF -> IEF if IEF\'s own return over that lookback is positive, otherwise cash. Held weights = plain 21-day average of the daily targets. No leverage. Decide at the close, trade at the next open.',
  traded:['SPY','IEF'],build:()=>gate({risky:['SPY'],canary:CAN,safe:'IEF'})},
];
// The comparisons that decide whether the timing added anything on the locked years (frozen, no settings):
const benchmarks=[
 {name:'static_SPY42_IEF37',text:'No timing at all: always 42% SPY and 37.3% IEF, the rest in cash. These are candidate 1\'s average weights over 2004-10 to 2016-12. If candidate 1 does not beat this, its gate added nothing.',traded:['SPY','IEF'],build:()=>mix({SPY:.42,IEF:.373})},
 {name:'static_60_40_SPY_IEF',text:'Always 60% SPY and 40% IEF.',traded:['SPY','IEF'],build:()=>mix({SPY:.6,IEF:.4})},
];
// independent rebuilds of the other two rotation candidates, for a day-by-day cross-check only (both refuted)
const rebuilds=[
 {name:'sk_rebuild_top1',traded:['SPY','EFA','EEM','IEF'],build:()=>gate({risky:['SPY','EFA','EEM'],canary:CAN,safe:'IEF',pick:'top1'})},
 {name:'sk_rebuild_SPY_cash',traded:['SPY'],build:()=>gate({risky:['SPY'],canary:CAN,safe:null})},
];
module.exports={candidates,benchmarks,rebuilds,_gate:gate,_mix:mix,LOOKS,CAN};
