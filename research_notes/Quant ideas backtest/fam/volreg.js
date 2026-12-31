// Family "volreg": volatility and risk regime switches. Frozen candidates, best first.
// Every build() reads its data through Q.aligned() each time it is called (no cache kept here), so Q.leak() can test it.
// Weights are decided at the close of day t and traded at the next open by the engine.
const Q=require('../yq.js');

// annualised realised volatility in percent: square root of the mean of the last n squared daily close-to-close returns, times sqrt(252)
function realVol(x,n){const T=x.length,o=new Float64Array(T).fill(NaN);let s=0,k=0;const r=new Float64Array(T).fill(NaN);
 for(let t=1;t<T;t++)r[t]=x[t]/x[t-1]-1;
 for(let t=0;t<T;t++){if(r[t]===r[t]){s+=r[t]*r[t];k++;}if(t>=n&&r[t-n]===r[t-n]){s-=r[t-n]*r[t-n];k--;}if(k===n)o[t]=Math.sqrt(Math.max(s,0)/n*252)*100;}
 return o;}
// ratio of two total-return (dividend-adjusted) closes and its simple average
function creditUp(a,b,n){const x=Q.aligned(a).x,y=Q.aligned(b).x,T=x.length,r=new Float64Array(T);for(let t=0;t<T;t++)r[t]=x[t]/y[t];const m=Q.sma(r,n);return{r,m};}

// score4: four yes/no votes, weight = votes/4 (0, 0.25, 0.5, 0.75 or 1). Cash until all four inputs exist.
function score4(sym){const T=Q.cal().length,w=new Float64Array(T),h=creditUp('HYG','IEF',200),l=creditUp('LQD','IEF',200),vix=Q.aligned('^VIX').x,v3=Q.aligned('^VIX3M').x,rv=realVol(Q.aligned(sym).x,20);
 for(let t=0;t<T;t++){if(!(h.m[t]===h.m[t]&&l.m[t]===l.m[t]&&vix[t]===vix[t]&&v3[t]===v3[t]&&rv[t]===rv[t]))continue;
  w[t]=((h.r[t]>h.m[t]?1:0)+(l.r[t]>l.m[t]?1:0)+(vix[t]<v3[t]?1:0)+(rv[t]<vix[t]+5?1:0))/4;}
 return w;}
// credit2: two credit votes only, weight = votes/2
function credit2(){const T=Q.cal().length,w=new Float64Array(T),h=creditUp('HYG','IEF',200),l=creditUp('LQD','IEF',200);
 for(let t=0;t<T;t++){if(!(h.m[t]===h.m[t]&&l.m[t]===l.m[t]))continue;w[t]=((h.r[t]>h.m[t]?1:0)+(l.r[t]>l.m[t]?1:0))/2;}
 return w;}
// volTarget: wanted weight = min(1.5, 15 / realised vol 20d); the held weight only moves when it is more than 0.10 away from the wanted one
function volTarget(sym){const T=Q.cal().length,w=new Float64Array(T),rv=realVol(Q.aligned(sym).x,20);let held=0;
 for(let t=0;t<T;t++){if(rv[t]>0){const want=Math.min(1.5,15/rv[t]);if(Math.abs(want-held)>0.10)held=want;}w[t]=held;}
 return w;}

const candidates=[
 {name:'volreg_score4_SPY',
  text:'Trade SPY. Each day at the close count four yes/no votes: (1) HYG/IEF ratio (dividend-adjusted closes) is above its own 200-day simple average; (2) LQD/IEF ratio is above its own 200-day simple average; (3) VIX is below VIX3M; (4) SPY 20-day realised volatility (annualised, percent) is less than VIX + 5. Hold votes/4 of the account in SPY (0, 25, 50, 75 or 100%), rest in cash. Change the position at the next open only when the vote count changes.',
  traded:['SPY'],build:()=>({SPY:score4('SPY')})},
 {name:'volreg_credit2_SPY',
  text:'Trade SPY. Two votes at the close: HYG/IEF ratio above its 200-day simple average, and LQD/IEF ratio above its 200-day simple average (dividend-adjusted closes). Hold votes/2 of the account in SPY (0, 50 or 100%), rest in cash. Trade at the next open when the count changes.',
  traded:['SPY'],build:()=>({SPY:credit2()})},
 {name:'volreg_score4_QQQ',
  text:'Same four-vote rule as volreg_score4_SPY but trading QQQ: HYG/IEF above its 200-day average, LQD/IEF above its 200-day average, VIX below VIX3M, and QQQ 20-day realised volatility less than VIX + 5. Hold votes/4 of the account in QQQ.',
  traded:['QQQ'],build:()=>({QQQ:score4('QQQ')})},
 {name:'volreg_voltarget_SPY',
  text:'BASELINE, did not pass on its own. Trade SPY. Wanted weight = 15 divided by SPY 20-day realised volatility (annualised, percent), capped at 1.5 (so up to 50% borrowed in calm markets). Re-size at the next open only when the wanted weight is more than 0.10 away from the held weight.',
  traded:['SPY'],build:()=>({SPY:volTarget('SPY')})}
];
module.exports={candidates,realVol,score4,credit2,volTarget};
