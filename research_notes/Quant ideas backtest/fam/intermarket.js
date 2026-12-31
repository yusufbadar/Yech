// Family "intermarket": lead-lag and macro predictors. Frozen candidates, best first.
// Every build() reads its data through Q.aligned() each time it is called (no cache kept here), so Q.leak() can test it.
// Weights are decided at the close of day t and traded at the next open by the engine.
// DATA TRAP: in this Yahoo download the futures (=F), DX-Y.NYB and forex bars are stamped one day EARLY on roughly half of the days
// (a bar dated D often already holds day D+1). Every futures / dollar-index series is therefore read ONE DAY LATE here (lag1).
const Q=require('../yq.js');
const len=()=>Q.cal().length;
const px=s=>Q.aligned(s).x;
// yesterday's value of a series (used for futures and the dollar index)
function lag1(a){const T=a.length,o=new Float64Array(T).fill(NaN);for(let t=1;t<T;t++)o[t]=a[t-1];return o;}
// 1 if a[t] < a[t-k], 0 if not, NaN if either is missing
function lowerThanAgo(a,k){const T=a.length,o=new Float64Array(T).fill(NaN);for(let t=k;t<T;t++)if(a[t]===a[t]&&a[t-k]===a[t-k])o[t]=a[t]<a[t-k]?1:0;return o;}
function higherThanAgo(a,k){const T=a.length,o=new Float64Array(T).fill(NaN);for(let t=k;t<T;t++)if(a[t]===a[t]&&a[t-k]===a[t-k])o[t]=a[t]>a[t-k]?1:0;return o;}
function aboveAvg(a,n){const m=Q.sma(a,n),T=a.length,o=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++)if(a[t]===a[t]&&m[t]===m[t])o[t]=a[t]>m[t]?1:0;return o;}
function belowAvg(a,n){const m=Q.sma(a,n),T=a.length,o=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++)if(a[t]===a[t]&&m[t]===m[t])o[t]=a[t]<m[t]?1:0;return o;}

// The three stock-market votes (each 1 = good for stocks):
//  curve : the 10-year yield minus the 3-month T-bill yield (^TNX - ^IRX) is LOWER than it was 250 trading days ago (the curve has not steepened)
//  semis : the SMH/SPY price ratio is above its own 200-day simple average (chip stocks are leading)
//  metal : yesterday's copper/gold ratio (HG=F / GC=F front contracts) is HIGHER than it was 250 trading days earlier
function votes3(){const T=len(),tnx=px('^TNX'),irx=px('^IRX'),smh=px('SMH'),spy=px('SPY'),hg=lag1(px('HG=F')),gc=lag1(px('GC=F'));
 const slope=new Float64Array(T),rs=new Float64Array(T),cg=new Float64Array(T);for(let t=0;t<T;t++){slope[t]=tnx[t]-irx[t];rs[t]=smh[t]/spy[t];cg[t]=hg[t]/gc[t];}
 const v1=lowerThanAgo(slope,250),v2=aboveAvg(rs,200),v3=higherThanAgo(cg,250),n=new Float64Array(T).fill(NaN);
 for(let t=0;t<T;t++)if(v1[t]===v1[t]&&v2[t]===v2[t]&&v3[t]===v3[t])n[t]=v1[t]+v2[t]+v3[t];return n;}
// weight = votes/3 ; cash until all three votes exist
function w3(){const n=votes3(),T=n.length,w=new Float64Array(T);for(let t=0;t<T;t++)w[t]=n[t]===n[t]?n[t]/3:0;return w;}
// fully invested unless all three votes are bad
function wAny(){const n=votes3(),T=n.length,w=new Float64Array(T);for(let t=0;t<T;t++)w[t]=n[t]===n[t]&&n[t]>=1?1:0;return w;}
// gold: share of the 60, 120 and 180-day lookbacks over which the 10-year yield (^TNX) has fallen
function wGold(){const T=len(),tnx=px('^TNX'),a=lowerThanAgo(tnx,60),b=lowerThanAgo(tnx,120),c=lowerThanAgo(tnx,180),w=new Float64Array(T);
 for(let t=0;t<T;t++)if(a[t]===a[t]&&b[t]===b[t]&&c[t]===c[t])w[t]=(a[t]+b[t]+c[t])/3;return w;}
// commodities: yesterday's dollar index below its own 200-day simple average
function wDollar(){const T=len(),d=lag1(px('DX-Y.NYB')),s=belowAvg(d,200),w=new Float64Array(T);for(let t=0;t<T;t++)w[t]=s[t]===1?1:0;return w;}

const VOTES='Three yes/no votes at each daily close. (1) CURVE: the 10-year Treasury yield minus the 3-month T-bill yield is lower than it was 250 trading days ago. (2) SEMIS: the SMH/SPY price ratio is above its own 200-day simple average. (3) METALS: the copper/gold ratio (front futures HG/GC, using YESTERDAY\'s closes) is higher than it was 250 trading days earlier.';
const candidates=[
 {name:'intermarket_3vote_SPY',
  text:'Trade SPY. '+VOTES+' Hold votes/3 of the account in SPY (0, 33, 67 or 100%), the rest in cash. Cash until all three inputs have enough history. Re-size at the next open only when the vote count changes.',
  traded:['SPY'],build:()=>({SPY:w3()})},
 {name:'intermarket_gold_yield_GLD',
  text:'Trade GLD. At each daily close compare the 10-year Treasury yield (^TNX, TVC:US10Y) with its own value 60, 120 and 180 trading days ago. Hold in GLD the share of those three comparisons in which the yield is lower today (0, 33, 67 or 100%), the rest in cash. Trade at the next open when the count changes.',
  traded:['GLD'],build:()=>({GLD:wGold()})},
 {name:'intermarket_3vote_anyvote_SPY',
  text:'Trade SPY. '+VOTES+' Hold 100% SPY when at least one vote is yes; go to cash only when all three are no. Trade at the next open.',
  traded:['SPY'],build:()=>({SPY:wAny()})},
 {name:'intermarket_weakdollar_DBC',
  text:'Trade DBC (broad commodities). Hold 100% DBC when YESTERDAY\'s US dollar index (DXY) close is below its own 200-day simple average, otherwise cash. Trade at the next open. Short history (2006-2016), weakest of the four.',
  traded:['DBC'],build:()=>({DBC:wDollar()})}
];
module.exports={candidates,votes3,w3,wAny,wGold,wDollar,lag1};
