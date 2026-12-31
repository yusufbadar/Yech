// Family "meanrev": short-term reversal on daily bars (buy weak closes in US equity index ETFs, sell the bounce).
// Frozen candidates, chosen on bars up to 2016-12-31 only. No free settings. Long only. No shorts.
// Each build() reads prices through Q.aligned() every time it is called (so Q.leak works) and returns W[symbol][t].
// Decision at the close of day t, the engine trades at the open of day t+1.
const Q=require('../yq.js');
const TRADED=['SPY','QQQ'];           // half of the account for each; each symbol runs its own copy of the rule
// --- pieces (all causal)
function pieces(sym){const a=Q.aligned(sym),T=Q.cal().length,x=a.x;
 const ibs=new Float64Array(T).fill(NaN);                       // internal bar strength = (close-low)/(high-low)
 for(let t=0;t<T;t++){const r=a.h[t]-a.l[t];ibs[t]=x[t]===x[t]?(r>0?(x[t]-a.l[t])/r:.5):NaN;}
 return{a,T,x,h:a.h,ok:a.ok,ibs,rsi2:Q.rsi(x,2),s5:Q.sma(x,5),s200:Q.sma(x,200)};}
// in/out state: go in when enter(t) is true (and leave(t) is not), stay in until leave(t) is true
function state(T,enter,leave){const w=new Float64Array(T);let in_=0;for(let t=1;t<T;t++){if(in_&&leave(t))in_=0;if(!in_&&enter(t)&&!leave(t))in_=1;w[t]=in_;}return w;}
function book(perSymbol){const W={};for(const s of TRADED){const w=perSymbol(s);for(let t=0;t<w.length;t++)w[t]/=TRADED.length;W[s]=w;}return W;}
// --- the four rules
// 1. two checks: weak close (IBS<0.2) after a short fall (RSI(2)<20); out on the first close above yesterday's high
const twoCheck=s=>{const p=pieces(s);return state(p.T,t=>p.ok[t]===1&&p.ibs[t]<.2&&p.rsi2[t]<20,t=>p.x[t]>p.h[t-1]);};
// 2. one check: weak close only (IBS<0.2); same exit
const oneCheck=s=>{const p=pieces(s);return state(p.T,t=>p.ok[t]===1&&p.ibs[t]<.2,t=>p.x[t]>p.h[t-1]);};
// 3. always-invested version: hold while close is above its 200-day average; below it hold only during a rule-1 dip trade
const trendOrDip=s=>{const p=pieces(s),d=twoCheck(s);for(let t=0;t<p.T;t++)d[t]=Math.max(d[t],p.x[t]>p.s200[t]?1:0);return d;};
// 4. published standard (Connors): close above the 200-day average and RSI(2)<10; out on the first close above the 5-day average
const connors=s=>{const p=pieces(s);return state(p.T,t=>p.ok[t]===1&&p.rsi2[t]<10&&p.x[t]>p.s200[t],t=>p.x[t]>p.s5[t]);};
module.exports={candidates:[
 {name:'meanrev_two_check_dip',traded:TRADED,
  text:'On SPY and on QQQ separately, half the account each. At the daily close: if not in a trade and IBS = (close-low)/(high-low) is below 0.2 and RSI(2) of the close is below 20, buy at the next open. If in a trade and the close is above yesterday\'s high, sell at the next open. No trend filter, no VIX filter, no stop, no shorts. Cash earns T-bills while flat.',
  build:()=>book(twoCheck)},
 {name:'meanrev_trend_or_dip',traded:TRADED,
  text:'On SPY and on QQQ separately, half the account each. Be long whenever the close is above its 200-day simple average. When the close is below it, be long only during a dip trade: enter when IBS<0.2 and RSI(2)<20, leave on the first close above yesterday\'s high. Orders at the next open.',
  build:()=>book(trendOrDip)},
 {name:'meanrev_one_check_dip',traded:TRADED,
  text:'Simplest version. On SPY and on QQQ separately, half the account each. Buy at the next open after a close with IBS = (close-low)/(high-low) below 0.2; sell at the next open after a close above yesterday\'s high. Nothing else.',
  build:()=>book(oneCheck)},
 {name:'meanrev_connors_rsi2_200',traded:TRADED,
  text:'Published standard values (Connors). On SPY and on QQQ separately, half the account each. Buy at the next open when the close is above its 200-day average and RSI(2)<10; sell at the next open after a close above the 5-day average.',
  build:()=>book(connors)},
]};
