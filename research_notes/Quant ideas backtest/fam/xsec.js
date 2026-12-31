// Family "xsec": cross-sectional selection among sectors and stocks. Frozen candidates, best first.
// Verdict on dev data (to 2016): only 12-minus-1-month momentum on the stock list shows anything, and almost all of it is before 2000.
// Sector ETFs (9 SPDRs, 2000-2016): no variant of momentum, reversal, low volatility or 52-week-high has alpha t above 1.3 against equal weight.
// THE STOCK LIST IS TODAY'S SURVIVORS: judge these candidates ONLY against benchmark() below (equal weight of the same list), never against SPY.
// Every build() reads prices through Q.aligned() each time it is called (no cache of its own), so Q.leak() works.
const Q=require('../yq.js');
const LIST=Q.U.stock;                                   // the whole stock list; names with no bars yet simply never qualify
const have=()=>LIST.filter(s=>Q.aligned(s));
// 12-minus-1 month momentum: price 21 trading days ago divided by price 252 trading days ago, minus 1 (dividend-adjusted closes)
function mom(x){const T=x.length,r=new Float64Array(T).fill(NaN);for(let t=252;t<T;t++)if(x[t-252]>0&&x[t-21]>0&&x[t]>0)r[t]=x[t-21]/x[t-252]-1;return r;}
// decision day = the first trading day of a calendar month (known at its close: month differs from the previous bar's month)
const firstOfMonth=(C,t)=>t>0&&Math.floor(C[t]/100)!==Math.floor(C[t-1]/100);
// Candidate 1: rank the list on 12-1 momentum, hold the top N equally (1/N each), re-decide once a month
function topN(N=10){const C=Q.cal(),T=C.length,syms=have(),M=syms.map(s=>mom(Q.aligned(s).x)),W={};syms.forEach(s=>W[s]=new Float64Array(T));
 let h=new Float64Array(syms.length);const ord=[];
 for(let t=0;t<T;t++){if(firstOfMonth(C,t)){ord.length=0;for(let i=0;i<syms.length;i++)if(M[i][t]===M[i][t])ord.push(i);h=new Float64Array(syms.length);
   if(ord.length>=2*N){ord.sort((a,b)=>M[b][t]-M[a][t]);for(let j=0;j<N;j++)h[ord[j]]=1/N;}}
  for(let i=0;i<syms.length;i++)W[syms[i]][t]=h[i];}
 return W;}
// Candidate 2 (needs only SPY besides the chart symbol): a stock is ON when its 12-1 return beats SPY's 12-1 return by `margin` or more.
// Portfolio form: equal split over the ON names, never more than 20% in one name; the rest stays in cash.
function beatsSpy(margin=0.30,ref='SPY'){const C=Q.cal(),T=C.length,syms=have(),M=syms.map(s=>mom(Q.aligned(s).x)),R=mom(Q.aligned(ref).x),W={};syms.forEach(s=>W[s]=new Float64Array(T));
 let h=new Float64Array(syms.length);
 for(let t=0;t<T;t++){if(firstOfMonth(C,t)){h=new Float64Array(syms.length);if(R[t]===R[t]){let k=0;for(let i=0;i<syms.length;i++)if(M[i][t]===M[i][t]&&M[i][t]-R[t]>=margin){h[i]=1;k++;}const w=1/Math.max(k,5);for(let i=0;i<syms.length;i++)h[i]*=w;}}
  for(let i=0;i<syms.length;i++)W[syms[i]][t]=h[i];}
 return W;}
// The only fair benchmark: equal weight of every listed stock that has at least 252 trading days of history
function benchmark(){const T=Q.cal().length,syms=have(),X=syms.map(s=>Q.aligned(s).x),W={};syms.forEach(s=>W[s]=new Float64Array(T));
 for(let t=252;t<T;t++){let k=0;for(let i=0;i<syms.length;i++)if(X[i][t]>0&&X[i][t-252]>0)k++;if(k<2)continue;for(let i=0;i<syms.length;i++)if(X[i][t]>0&&X[i][t-252]>0)W[syms[i]][t]=1/k;}
 return W;}
const candidates=[
 {name:'stocks_mom12_1_top10',
  text:'Universe: the stock list in universe.js (today\'s big names; a stock joins once it has 252 trading days of history). At the close of the first trading day of each month, compute for every stock its 12-minus-1 momentum = close 21 trading days ago / close 252 trading days ago - 1 (dividend-adjusted). Hold the 10 highest, 10% of the account each, until the next monthly decision; trade at the next open. On one chart: be in the chart symbol only while it is one of the 10 highest. Compare ONLY with equal-weighting the same list (benchmark()).',
  traded:LIST,build:()=>topN(10),benchmark},
 {name:'stocks_mom12_1_beats_SPY_by_30',
  text:'Same list. At the close of the first trading day of each month: a stock is ON when its 12-minus-1 momentum (close 21 days ago / close 252 days ago - 1) is at least 30 percentage points above SPY\'s 12-minus-1 momentum. Hold the ON stocks in equal parts, at most 20% of the account in one name, rest in cash; trade at the next open. On one chart this needs only SPY through request.security. Compare ONLY with equal-weighting the same list (benchmark()).',
  traded:LIST,build:()=>beatsSpy(0.30,'SPY'),benchmark},
];
module.exports={candidates,benchmark,_topN:topN,_beatsSpy:beatsSpy,_mom:mom,LIST};
