// Family "rotation": cross-asset momentum rotation / tactical allocation. Frozen candidates, best first.
// Every build() reads prices through Q.aligned() each time it is called (no cache of its own), so Q.leak() works.
const Q=require('../yq.js');
const LOOKS=[21,63,126,252];          // 1, 3, 6, 12 months in trading days (the standard published set)
// ---- core: breadth gate ----------------------------------------------------------------------------------
// For each lookback L: the gate is ON when EVERY canary has a positive L-day total return.
//   ON  -> that quarter of the account goes to the risky side (equal weight, or the single strongest if pick='top1')
//   OFF -> that quarter goes to the safe ETF if the safe ETF's own L-day return is positive, otherwise to cash
// The daily targets are then averaged over the last `tranche` days (= overlapping monthly tranches, removes rebalance-day luck).
function gate(p){const C=Q.cal(),T=C.length,looks=p.looks||LOOKS,n=p.tranche||21,delay=p.delay||0;
 const R=p.risky,CN=p.canary,S=p.safe||null,all=[...new Set([...R,...(S?[S]:[])])];
 const px=s=>Q.aligned(s).x,xr=R.map(px);
 let thr=looks.map(()=>null);if(p.excess){const cs=Q.cash(),idx=new Float64Array(T);let e=1;for(let t=0;t<T;t++){e*=1+cs[t];idx[t]=e;}thr=looks.map(L=>Q.ret(idx,L));}
 const rel=(s,k)=>{const r=Q.ret(px(s),looks[k]);if(thr[k])for(let t=0;t<T;t++)r[t]-=thr[k][t];return r;};
 const rc=CN.map(s=>looks.map((L,k)=>rel(s,k))),rr=R.map(s=>looks.map(L=>Q.ret(px(s),L))),rs=S?looks.map((L,k)=>rel(S,k)):null;
 const D={};for(const s of all)D[s]=new Float64Array(T);
 for(let t=0;t<T;t++){let ready=true;for(const a of rc)for(const v of a)if(v[t]!==v[t])ready=false;for(const x of xr)if(!(x[t]>0))ready=false;if(rs)for(const v of rs)if(v[t]!==v[t])ready=false;
  if(p.pick==='top1')for(const a of rr)for(const v of a)if(v[t]!==v[t])ready=false;
  if(!ready)continue;
  let best=0;if(p.pick==='top1'){let bm=-Infinity;R.forEach((s,i)=>{let m=0;for(const v of rr[i])m+=v[t];if(m>bm){bm=m;best=i;}});}
  for(let k=0;k<looks.length;k++){let on=true;for(const a of rc)if(!(a[k][t]>0))on=false;const sh=1/looks.length;
   if(on){if(p.pick==='top1')D[R[best]][t]+=sh;else for(const s of R)D[s][t]+=sh/R.length;}
   else if(S&&rs[k][t]>0)D[S][t]+=sh;}}
 const W={};for(const s of all){const m=Q.sma(D[s],n),w=new Float64Array(T);for(let t=0;t<T;t++){const v=m[t-delay];w[t]=v===v?v:0;}W[s]=w;}
 if(p.band){for(const s of all){const w=W[s];let held=0;for(let t=0;t<T;t++){if(Math.abs(w[t]-held)>=p.band||(w[t]===0&&held!==0)||(w[t]===1&&held!==1))held=w[t];w[t]=held;}}}
 return W;}
// ---- published references, with the same 21-day tranching -------------------------------------------------
const m13612=x=>{const a=Q.ret(x,21),b=Q.ret(x,63),c=Q.ret(x,126),d=Q.ret(x,252),o=new Float64Array(x.length);for(let t=0;t<x.length;t++)o[t]=12*a[t]+4*b[t]+2*c[t]+d[t];return o;};
function tranche(D,n,delay=0){const W={};for(const s in D){const m=Q.sma(D[s],n),w=new Float64Array(m.length);for(let t=0;t<m.length;t++){const v=m[t-delay];w[t]=v===v?v:0;}W[s]=w;}return W;}
// Keller & Keuning "Vigilant Asset Allocation" VAA-G4: offensive SPY EFA EEM AGG, cash LQD IEF SHY, 13612W momentum, breadth 1, top 1
function vaa(p={}){const T=Q.cal().length,O=p.off||['SPY','EFA','EEM','AGG'],Df=p.def||['LQD','IEF','SHY'],all=[...new Set([...O,...Df])],mo=O.map(s=>m13612(Q.aligned(s).x)),md=Df.map(s=>m13612(Q.aligned(s).x));
 const D={};for(const s of all)D[s]=new Float64Array(T);
 for(let t=0;t<T;t++){if(mo.some(m=>m[t]!==m[t])||md.some(m=>m[t]!==m[t]))continue;let bad=false,bo=0,bd=0;mo.forEach((m,i)=>{if(!(m[t]>0))bad=true;if(m[t]>mo[bo][t])bo=i;});md.forEach((m,i)=>{if(m[t]>md[bd][t])bd=i;});
  if(bad)D[Df[bd]][t]=1;else D[O[bo]][t]=1;}
 return tranche(D,p.tranche||21,p.delay||0);}
// Antonacci "Global Equities Momentum": if SPY's 12-month return beats T-bills hold the stronger of SPY and EFA, otherwise AGG
function gem(p={}){const T=Q.cal().length,L=p.L||252,us=p.us||'SPY',it=p.intl||'EFA',bd=p.bond||'AGG',mu=Q.ret(Q.aligned(us).x,L),mi=Q.ret(Q.aligned(it).x,L),xb=Q.aligned(bd).x,cs=Q.cash();
 const idx=new Float64Array(T);let e=1;for(let t=0;t<T;t++){e*=1+cs[t];idx[t]=e;}const cr=Q.ret(idx,L);
 const D={[us]:new Float64Array(T),[it]:new Float64Array(T),[bd]:new Float64Array(T)};
 for(let t=0;t<T;t++){if(mu[t]!==mu[t]||mi[t]!==mi[t]||!(xb[t]>0))continue;if(mu[t]>cr[t]){if(mu[t]>=mi[t])D[us][t]=1;else D[it][t]=1;}else D[bd][t]=1;}
 return tranche(D,p.tranche||21,p.delay||0);}
const CAN=['SPY','EFA','EEM','AGG'];
const candidates=[
 {name:'breadth_gate_SPY_IEF',
  text:'Each day, for each of four lookbacks (21, 63, 126, 252 trading days): the gate is ON if SPY, EFA, EEM and AGG ALL have a positive dividend-adjusted return over that lookback. Each lookback steers a quarter of the account: ON -> SPY; OFF -> IEF if IEF\'s own return over that lookback is positive, otherwise cash. The weights actually held are the 21-day average of those daily targets (21 overlapping monthly tranches, so no rebalance-day luck). No leverage. Decide at the close, trade at the next open.',
  traded:['SPY','IEF'],build:()=>gate({risky:['SPY'],canary:CAN,safe:'IEF'})},
 {name:'breadth_gate_top1_SPY_EFA_EEM_IEF',
  text:'Same gate as candidate 1 (SPY, EFA, EEM, AGG all positive over 21/63/126/252 days, a quarter of the account per lookback, 21-day average of the daily targets). The only change: when a lookback is ON its quarter goes to whichever of SPY, EFA, EEM has the highest sum of its 21-, 63-, 126- and 252-day returns that day (one pick for all lookbacks), instead of always SPY. OFF -> IEF if IEF\'s return over that lookback is positive, otherwise cash.',
  traded:['SPY','EFA','EEM','IEF'],build:()=>gate({risky:['SPY','EFA','EEM'],canary:CAN,safe:'IEF',pick:'top1'})},
 {name:'breadth_gate_SPY_cash',
  text:'Candidate 1 without the bond leg: this is what one Pine strategy on the SPY chart can trade by itself. SPY weight = 21-day average of (number of the four lookbacks 21/63/126/252 on which SPY, EFA, EEM and AGG are all positive) / 4. The rest sits in cash.',
  traded:['SPY'],build:()=>gate({risky:['SPY'],canary:CAN,safe:null})},
];
module.exports={candidates,_gate:gate,_vaa:vaa,_gem:gem,LOOKS,CAN};
