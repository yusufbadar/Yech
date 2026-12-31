// Family "trend": trend following (time-series momentum), long or flat, on liquid ETFs.
// Frozen on dev data (bars up to 2016-12-31). No free settings. Uses only ../yq.js.
// Every build reads prices through Q.aligned() each time it is called (needed by Q.leak).
const Q=require('../yq.js');
const LEN=200,BAND=0.02;            // 200-day average, 2% band either side
const TV=0.10,VN=20,CAP=2,RESIZE=0.20; // 10% target volatility per market, 20-day volatility, at most 2 shares, resize when 20% off
const ETF10=['SPY','IWM','EFA','EEM','VNQ','TLT','IEF','LQD','GLD','DBC'];
// 1 = uptrend, 0 = not. Turns on when close > average*(1+band), off when close < average*(1-band), otherwise keeps its last state.
function trendState(x){const m=Q.sma(x,LEN),n=x.length,s=new Float64Array(n).fill(NaN);let st=NaN;
 for(let t=0;t<n;t++){if(m[t]!==m[t])continue;if(st!==st)st=x[t]>m[t]?1:0;if(x[t]>m[t]*(1+BAND))st=1;else if(x[t]<m[t]*(1-BAND))st=0;s[t]=st;}return s;}
// units of one market's share to hold: 0 when flat; 1 (equal) or min(CAP, TV/vol20) (sized) in an uptrend
function units(sym,sized,alwaysLong){const a=Q.aligned(sym),x=a.x,n=x.length,s=trendState(x),w=new Float64Array(n);
 const sd=sized?Q.std(Q.ret(x,1),VN):null;let cur=0;
 for(let t=0;t<n;t++){if(s[t]!==s[t]||!(x[t]>0)){cur=0;continue;}
  let v=alwaysLong?1:s[t];
  if(sd){const an=sd[t]*Math.sqrt(252);v=an>0?v*Math.min(CAP,TV/an):0;}
  if(sized&&v!==0&&cur!==0&&Math.abs(v/cur-1)<RESIZE)v=cur; // leave small size changes alone
  cur=v;w[t]=v;}
 return{w,s};}
// slots: each slot is one symbol or [ETF, older fund]; the first one whose 200-day average exists is used.
// share per slot = 1/N. N = number of slots (fixed) or, with avail, the number of slots that exist that day (research on old data only).
function basket(slots,{sized=false,avail=false,alwaysLong=false}={}){const T=Q.cal().length,W={};
 const L=slots.map(z=>Array.isArray(z)?z:[z]),U=L.map(l=>l.map(s=>units(s,sized,alwaysLong)));
 for(const l of L)for(const s of l)W[s]=W[s]||new Float64Array(T);
 for(let t=0;t<T;t++){const pick=U.map(u=>{for(let j=0;j<u.length;j++)if(u[j].s[t]===u[j].s[t])return j;return -1;});
  let alive=0;for(const j of pick)if(j>=0)alive++;if(!alive)continue;const N=avail?alive:L.length;
  for(let i=0;i<L.length;i++)if(pick[i]>=0)W[L[i][pick[i]]][t]+=U[i][pick[i]].w[t]/N;}
 return W;}
const candidates=[
 {name:'trend10_volsized',
  text:'Ten ETFs (SPY IWM EFA EEM VNQ TLT IEF LQD GLD DBC), each given one tenth of the account and judged on its own daily chart. '+
   'Uptrend starts when the dividend-adjusted close is more than 2% above its 200-day simple average and ends when it is more than 2% below; in between keep the last state. '+
   'In an uptrend hold (one tenth of the account) x min(2, 10% / volatility), where volatility = standard deviation of the last 20 daily returns x sqrt(252). '+
   'Change the size only when the wanted size is more than 20% away from the size held. Out of an uptrend hold cash. Decide at the close, trade at the next open.',
  traded:ETF10,build:()=>basket(ETF10,{sized:true})},
 {name:'trend10_equal',
  text:'Same ten ETFs and the same uptrend test (close against the 200-day average with a 2% band), but a plain one tenth of the account in each ETF that is in an uptrend and cash for the rest. No volatility sizing.',
  traded:ETF10,build:()=>basket(ETF10,{sized:false})},
 {name:'trend_spy_200',
  text:'One market: hold SPY with the whole account while its uptrend is on (close more than 2% above the 200-day average turns it on, more than 2% below turns it off), otherwise cash.',
  traded:['SPY'],build:()=>basket(['SPY'],{sized:false})},
];
// Long-history twins used in the research (old mutual funds stand in before each ETF existed). Not candidates.
const SLOTS=[['SPY','VFINX'],['IWM','NAESX'],['EFA','VTRIX'],['EEM','VEIEX'],['VNQ','VGSIX'],['TLT','VUSTX'],['IEF','VFITX'],['LQD','VWESX'],['GLD'],['DBC','PCRIX']];
const research={SLOTS,ETF10,basket,units,trendState,
 trendSized:()=>basket(SLOTS,{sized:true,avail:true}),trendEqual:()=>basket(SLOTS,{sized:false,avail:true}),
 holdSized:()=>basket(SLOTS,{sized:true,avail:true,alwaysLong:true}),holdEqual:()=>basket(SLOTS,{sized:false,avail:true,alwaysLong:true}),
 usTrend:()=>basket([['SPY','VFINX']],{avail:true})};
module.exports={candidates,research};
