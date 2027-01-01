// Stock miner v2: everything needed to look hard at ONE rule (used by families.js, eval2.js, run_locked.js).
'use strict';
const L=require('./lib2.js');const{T,Q}=L;

// ctx: the return variants a rule is measured on. periods = [[u,w],...] calendar index ranges.
function context(B,periods){let lo=T,hi=0;for(const[u,w]of periods){if(u<lo)lo=u;if(w>hi)hi=w;}
 const none=new Uint8Array(T),x20=L.bigDays(20,lo,hi),x20pp=new Uint8Array(T);for(const[u,w]of periods){const m=L.bigDays(20,u,w);for(let t=u;t<w;t++)if(m[t])x20pp[t]=1;}
 const V={base:{excl:none,R:L.returns(B,periods,none,false)},panel:{excl:none,R:L.returns(B,periods,none,true)},
  x20:{excl:x20,R:L.returns(B,periods,x20,false)},x20pp:{excl:x20pp,R:L.returns(B,periods,x20pp,false)},clean:{excl:none,R:L.returns(B,periods,none,false,.5)},rawlist:{excl:none,R:L.returns(B,periods,none,true,Infinity,true)}};
 return{periods,lo,hi,V};}

const kOf=(B,names)=>names.map(n=>{const k=B.CN.indexOf(n);if(k<0)throw new Error('unknown condition: '+n);return k;});

// daily-number result of a rule: per period {n days in a position, bp extra per day, t}
function measure(B,C,ks,h,o={}){const V=C.V[o.variant||'base'],E=L.engine(V.R,C.periods,V.excl,[h]),ev=L.ruleEvents(B,ks,C.lo,C.hi,o.late||0,o.dropBig?C.V.x20.excl:null);
 E.reset();for(let i=0;i<B.N;i++)if(ev[i].length)E.addStock(i,ev[i],0,ev[i].length,h);E.stats(1);
 return C.periods.map((_,p)=>({n:E.n[p][0],bp:E.m[p][0]*1e4,t:E.t[p][0]}));}

// per-trade view. A trade = one unbroken stay in one stock (entry at the open after a signal, exit at the close h days after
// the latest signal). Extra return of a trade = sum of its daily extra returns. Booked to the period of its entry day.
function trades(B,C,ks,h,o={}){const R=C.V[o.variant||'base'].R,ev=L.ruleEvents(B,ks,C.lo,C.hi,o.late||0,null),out=C.periods.map(()=>({trades:0,sum:0,days:0,wins:0}));
 const book=(e,s,d)=>{for(let p=0;p<C.periods.length;p++)if(e>=C.periods[p][0]&&e<C.periods[p][1]){const z=out[p];z.trades++;z.sum+=s;z.days+=d;if(s>0)z.wins++;}};
 for(let i=0;i<B.N;i++){const v=ev[i],oc=R.xo[i],cc=R.xc[i],ok=R.ok[i];let q=0;while(q<v.length){let e=v[q]+1,end=e+h;q++;while(q<v.length&&v[q]+1<end){end=v[q]+1+h;q++;}if(e>=C.hi||e<C.lo)continue;if(end>C.hi)end=C.hi;
   if(!ok[e])continue;let s=oc[e],d=1;for(let t=e+1;t<end;t++)if(ok[t]){s+=cc[t];d++;}book(e,s,d);}}
 return out.map(z=>({trades:z.trades,pct:z.trades?z.sum/z.trades*100:0,days:z.trades?z.days/z.trades:0,win:z.trades?z.wins/z.trades:0}));}

// label of a rule, as fixed in PLAN.md section 6
function label(tr){const g=tr.every(z=>z.pct>0),l=tr.every(z=>z.pct<0),mn=Math.min(...tr.map(z=>Math.abs(z.pct)));
 if(g)return mn>0.10?'BUY':'BUY TIMING ONLY';if(l)return mn>0.10?'SELL':'STAY OUT';return 'MIXED SIGN';}

// ---------- against holding: the rule as a small portfolio, through the shared engine yq.run (next-open trades, costs, T-bill on idle cash).
// side 'buy': each stock in a position gets 1/max(number of positions, 10) of the account (never more than 10% in one stock).
// side 'avoid': hold the whole list equally, but SELL a stock while the rule flags it and keep that slice in cash (T-bills) until the flag
// is off, then buy it back. Every sale and re-purchase pays costs. Benchmarks: the same list held equally, and SPY.
function portfolio(B,ks,h,from,to,side,costMult=1){const lo=L.idx(from),hi=Math.min(T,L.idx(to+1)),ev=L.ruleEvents(B,ks,Math.max(B.F0-8,lo-h),hi+1,0,null),inpos=B.P.map(()=>new Uint8Array(T));
 for(let i=0;i<B.N;i++)for(const s of ev[i])for(let t=s;t<s+h&&t<T;t++)inpos[i][t]=1;       // wanted at the close of t (bought next open)
 const W={},EW={};for(const p of B.P){W[p.s]=new Float64Array(T);EW[p.s]=new Float64Array(T);}
 for(let t=Math.max(lo-h-2,1);t<hi;t++){let av=0,k=0;for(let i=0;i<B.N;i++){const a=B.own[i].a;if(a.ok[t]&&a.x[t]>0){av++;if(inpos[i][t])k++;}}if(!av)continue;
  for(let i=0;i<B.N;i++){const a=B.own[i].a;if(!(a.ok[t]&&a.x[t]>0))continue;EW[B.P[i].s][t]=1/av;
   if(side==='buy'){if(inpos[i][t])W[B.P[i].s][t]=1/Math.max(k,10);}else if(!inpos[i][t])W[B.P[i].s][t]=1/av;}}
 const o={from,to,costMult},r=Q.run(W,o),e=Q.run(EW,o),s=Q.hold('SPY',o);
 return{rule:Q.stats(r),exposure:r.exposure,turnover:r.turnover,list:Q.stats(e),spy:Q.stats(s),alphaList:Q.alpha(r,e),alphaSpy:Q.alpha(r,s)};}

// ---------- plain words
const own={ibs:['closed near the bottom of its day range','closed near the top of its day range'],r1:['had an unusually bad day','had an unusually good day'],
 m60:['has an unusually low 60-day return','has an unusually high 60-day return'],m250:['has an unusually low 250-day return','has an unusually high 250-day return'],
 rsi2:['has an unusually low 2-day RSI','has an unusually high 2-day RSI'],range:['had an unusually narrow high-low range today','had an unusually wide high-low range today'],
 volume:['traded unusually light volume today','traded unusually heavy volume today'],gap:['gapped down unusually hard at the open','gapped up unusually hard at the open'],
 intraday:['fell unusually hard from open to close','rose unusually hard from open to close'],streak:['is on an unusually long losing streak','is on an unusually long winning streak'],
 pos20:['sits unusually low in its 20-day range','sits unusually high in its 20-day range'],pos250:['sits unusually low in its 250-day range','sits unusually high in its 250-day range'],
 rvol:['has unusually low 20-day volatility','has unusually high 20-day volatility'],volburst:['was unusually calm over the last 5 days (against its 60-day volatility)','was unusually jumpy over the last 5 days (against its 60-day volatility)'],
 upvolume:['had an unusually small share of its 20-day volume on up days','had an unusually large share of its 20-day volume on up days'],
 nightday:['has had unusually weak overnight moves against its day-session moves (20 days)','has had unusually strong overnight moves against its day-session moves (20 days)'],
 'vs-market 5d':['has lagged SPY unusually badly over 5 days','has beaten SPY by unusually much over 5 days'],'vs-market 20d':['has lagged SPY unusually badly over 20 days','has beaten SPY by unusually much over 20 days'],
 'close-position vs group':['closed unusually low in its day range compared with the other stocks','closed unusually high in its day range compared with the other stocks'],
 hi52age:['made its 52-week high unusually recently','made its 52-week high unusually long ago'],gapabs:['had an unusually small opening gap today','had an unusually large opening gap today (up or down)'],
 gapfollow:['moved unusually hard against its opening gap during the day','moved unusually hard with its opening gap during the day'],
 voldry:['has seen volume dry up (5-day against 60-day average unusually low)','has seen volume swell (5-day against 60-day average unusually high)'],
 'vs-sector 5d':['has lagged its sector fund unusually badly over 5 days','has beaten its sector fund by unusually much over 5 days'],'vs-sector 20d':['has lagged its sector fund unusually badly over 20 days','has beaten its sector fund by unusually much over 20 days'],
 'sector 20d':['is in a sector whose fund has an unusually low 20-day return','is in a sector whose fund has an unusually high 20-day return'],
 'sector vs-market 20d':['is in a sector that has lagged SPY unusually badly over 20 days','is in a sector that has beaten SPY by unusually much over 20 days'],
 samemonth:['is in one of its worst calendar months of the previous 5 years','is in one of its best calendar months of the previous 5 years'],
 updays20:['had unusually few up days in the last 20','had unusually many up days in the last 20'],maxret20:['had an unusually small best day in the last 20','had an unusually big best day in the last 20'],
 'xs r20':['is in the bottom 20% of the list by 20-day return','is in the top 20% of the list by 20-day return'],'xs mom':['is in the bottom 20% of the list by 12-month return (skipping the last month)','is in the top 20% of the list by 12-month return (skipping the last month)'],
 'xs hi52':['is among the 20% of the list furthest below their 52-week high','is among the 20% of the list closest to their 52-week high'],'xs vol':['is among the calmest 20% of the list (60-day volatility)','is among the most volatile 20% of the list (60-day volatility)'],
 'shock UP':'had a big up day on heavy volume within the last 10 days','shock DOWN':'had a big down day on heavy volume within the last 10 days','new52 HIGH':'closed at a new 250-day high today','new52 LOW':'closed at a new 250-day low today'};
for(const n of[3,5,10,20])own['r'+n]=[`has an unusually low ${n}-day return`,`has an unusually high ${n}-day return`];
for(const n of[10,50,200])own['d'+n]=[`is unusually far below its ${n}-day average`,`is unusually far above its ${n}-day average`];
const mkt={vix:['the VIX is unusually low','the VIX is unusually high'],vix1:['the VIX fell unusually hard today','the VIX jumped unusually hard today'],vix5:['the VIX fell unusually hard over 5 days','the VIX rose unusually hard over 5 days'],
 vixstretch:['the VIX is unusually far below its 10-day average','the VIX is unusually far above its 10-day average'],fearpremium:['the VIX is unusually low against SPY\'s actual 20-day volatility','the VIX is unusually high against SPY\'s actual 20-day volatility'],
 techfear:['Nasdaq fear (VXN) is unusually low against the VIX','Nasdaq fear (VXN) is unusually high against the VIX'],spy_r1:['SPY had an unusually bad day','SPY had an unusually good day'],spy_r5:['SPY has an unusually low 5-day return','SPY has an unusually high 5-day return'],
 spy_r20:['SPY has an unusually low 20-day return','SPY has an unusually high 20-day return'],spy_d200:['SPY is unusually low against its 200-day average','SPY is unusually high against its 200-day average'],
 spy_ibs:['SPY closed near the bottom of its day range','SPY closed near the top of its day range'],spy_volume:['SPY volume was unusually light','SPY volume was unusually heavy'],
 yield5:['the 10-year yield fell unusually much over 5 days','the 10-year yield rose unusually much over 5 days'],yield20:['the 10-year yield fell unusually much over 20 days','the 10-year yield rose unusually much over 20 days'],
 curve:['the 10-year yield is unusually close to (or below) the 3-month yield','the 10-year yield is unusually far above the 3-month yield'],curve20:['the yield curve flattened unusually much over 20 days','the yield curve steepened unusually much over 20 days'],
 dollar5:['the dollar index fell unusually hard over 5 days','the dollar index rose unusually hard over 5 days'],dollar20:['the dollar index fell unusually hard over 20 days','the dollar index rose unusually hard over 20 days'],
 credit5:['junk bonds lagged Treasuries unusually badly over 5 days','junk bonds beat Treasuries by unusually much over 5 days'],credit20:['junk bonds lagged Treasuries unusually badly over 20 days','junk bonds beat Treasuries by unusually much over 20 days'],
 small20:['small caps lagged the S&P 500 unusually badly over 20 days','small caps beat the S&P 500 by unusually much over 20 days'],japan1:['Japan (Nikkei) had an unusually bad day','Japan (Nikkei) had an unusually good day'],
 europe1:['Germany (DAX) had an unusually bad day','Germany (DAX) had an unusually good day'],sect_above10:['unusually few sector funds are above their 10-day average','unusually many sector funds are above their 10-day average'],
 sect_above200:['unusually few sector funds are above their 200-day average','unusually many sector funds are above their 200-day average'],sect_spread:['the sector funds moved unusually alike today','the sector funds moved unusually far apart today'],
 washout:'at least 7 of the 9 sector funds closed in the bottom 20% of their day range',meltup:'at least 7 of the 9 sector funds closed in the top 20% of their day range',monday:'it is a Monday',friday:'it is a Friday',
 monthend:'it is one of the last 4 trading days of the month',monthstart:'it is one of the first 3 trading days of the month',midmonth:'it is trading day 8 to 13 of the month',winter:'the month is November to April',expiryweek:'it is the week of the third Friday'};
function words(name){let m=name.match(/^own (.+) (LOW|HIGH)$/);if(m&&Array.isArray(own[m[1]]))return'the stock '+own[m[1]][m[2]==='LOW'?0:1];
 m=name.match(/^own (.+)$/);if(m&&typeof own[m[1]]==='string')return'the stock '+own[m[1]];
 m=name.match(/^mkt (.+) (LOW|HIGH)$/);if(m&&Array.isArray(mkt[m[1]]))return mkt[m[1]][m[2]==='LOW'?0:1];
 m=name.match(/^mkt (.+)$/);if(m&&typeof mkt[m[1]]==='string')return mkt[m[1]];return name;}
const plain=names=>names.map(words).join('; AND ');

module.exports={context,kOf,measure,trades,label,portfolio,words,plain};
