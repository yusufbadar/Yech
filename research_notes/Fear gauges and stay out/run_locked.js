// The frozen statements, run on any date range:  node run_locked.js FROM TO   (yyyymmdd, e.g. 20170101 20261231)
// Dev check:        node run_locked.js 19940101 20161231
// Locked years (coordinator only; needs the full price files in YQ_DATA):  YQ_SET=lock node run_locked.js 20170101 20261231
// Nothing here is tuned to the range: thresholds, windows and the "bad day" line (worst 5% of 20-day returns up to 2016) are fixed.
const L=require('./lib.js'),{Q,C,T,N,A,f2}=L,PA=require('./partA.js'),PB=require('./partB.js');
const from=+process.argv[2],to=+process.argv[3];if(!(from>19000000&&to>=from)){console.error('usage: node run_locked.js FROM TO (yyyymmdd)');process.exit(1);}
if(to>20161231&&Q.SET!=='lock'){console.error('Range reaches the locked years. Only the coordinator opens them: set YQ_SET=lock.');process.exit(1);}
console.log(`Frozen statements, ${from} to ${to} (data mode: ${Q.SET}, last bar loaded ${C[T-1]})\n`);
// ---- stay-out alarms on SPY
const ctx=PA.target('SPY',{from,to}),R=L.alarms('SPY',{mainOnly:true});ctx.trend=R.by.TREND;
console.log(`SPY bad-day line (frozen on data to 2016): forward 20-day return of ${f2(ctx.thr*100)}% or worse. In this range: ${ctx.nBad} bad days in ${ctx.eps.length} separate episodes.\n`);
const show=(label,name,expect)=>{const r=PA.evalAlarm(name,R.by[name],ctx,'main');console.log(`${label}: ${name}`);if(r.status!=='ok'){console.log(`  not scored: ${r.status} (history in range ${r.years} years, alarm days ${r.daysOn??'n/a'})\n`);return;}
 console.log(`  scored from ${r.from}, ${r.years} years. Alarm ON ${f2(r.onPct,1)}% of days. Mean next-day return over T-bills: alarm days ${f2(r.mOnBp,1)} bp, other days ${f2(r.mOffBp,1)} bp. Welch t ${f2(r.tAll)} (first half ${f2(r.tDisc)}, second half ${f2(r.tConf)}), slide p ${f2(r.slideP,3)}.`);
 console.log(`  Episodes warned ${r.epiWarned} of ${r.epi} (by luck ${f2(r.epiWarnedLuck,1)}). Bad days caught ${f2(r.hitRate,0)}%. Spells ${r.spells}: ${r.spellHits} hits, ${r.spellFalse} false alarms. False-alarm cost ${f2(r.falseCostYr)}%/yr, hit benefit ${f2(r.hitBenefitYr)}%/yr.`);
 console.log(`  Cash rule ${f2(r.ruleCagr)}%/yr (Sharpe ${f2(r.ruleSharpe)}, worst drop ${f2(r.ruleDD,1)}%, invested ${f2(r.exposure*100,0)}%) | same-exposure hold ${f2(r.sameExpCagr)}%/yr | full hold ${f2(r.holdCagr)}%/yr (Sharpe ${f2(r.holdSharpe)}, worst drop ${f2(r.holdDD,1)}%).`);
 console.log(`  Rule minus same-exposure hold: ${f2(r.edgeAll)}%/yr, at double cost ${f2(r.edge2xAll)}, one bar late ${f2(r.edgeLateAll)}. Alpha against holding ${f2(r.alphaYr)}%/yr, t ${f2(r.alphaT)} (TREND on the same dates: t ${f2(r.trendAlphaT)}).`);
 console.log(`  Expected from the dev years: ${expect}\n`);};
show('F1 STAY OUT, control (dev: costs money)','VIX_HI','alarm days are NOT worse than other days (t above -2); the rule loses to same-exposure holding.');
show('F2 STAY OUT, best of a weak lot (dev: suggestive on 6 episodes, an anecdote)','VIX9D_LO','unknown. It counts as confirmed only if t <= -2 AND the rule beats same-exposure holding at double cost.');
show('Benchmark (known rule, not one of mine)','TREND','alpha t around 1; alarm days about as good as other days.');
// ---- buy event on SPY: VIX stretch, 10-day window, 2 deviations, hold 5 days, with washout known
{const a=A('SPY'),W=L.washout(),E=L.stretch(L.gauges().VIX,10,2),h=5,c={i0:Math.max(L.idxOf(L.FROM.SPY),L.idxOf(from)),W,y:{[h]:PB.fwd(a,h)}};let tEnd=T-1;while(tEnd>0&&C[tEnd]>to)tEnd--;c.tEnd=tEnd-h;
 const r=PB.evalEvent({name:'VIX stretch n=10 k=2',kind:'main',parent:'x',a:E},'SPY',c,h,{minLen:252});
 console.log('F3 BUY, best cell of Part B (dev: NOT above luck once the picking is counted; 11 of 30 slid searches had a best cell as good): VIX closes above its 10-day average by more than 2 of its 10-day standard deviations -> buy SPY at the next open and hold 5 trading days (a new signal while holding restarts the 5 days)');
 if(r.status!=='ok')console.log(`  not scored: ${r.status}\n`);else{
  console.log(`  ${r.n} event days in ${r.episodes} separate episodes. Mean 5-day return after the event ${f2(r.meanEvent)}%, normal ${f2(r.meanNormal)}%, excess ${f2(r.excess)}% (t ${f2(r.tSimple)}).`);
  console.log(`  With washout known (event on a non-washout day, ${r.nEonly} days): extra ${f2(r.bE)}%, t ${f2(r.tE)} (first half ${f2(r.tEDisc)}, second half ${f2(r.tEConf)}); one bar late t ${f2(r.tELate)}; slide p ${f2(r.slideP,3)}. Washout day itself: extra ${f2(r.bW)}%, t ${f2(r.tW)}.`);
  // traded version: in SPY for the 5 days after a signal, otherwise T-bills
  const w=new Float64Array(T);for(let t=0;t<T;t++)if(E[t]===1)for(let j=0;j<h&&t+j<T;j++)w[t+j]=1;const o={from:Math.max(from,C[c.i0]),to},rr=Q.run({SPY:w},o),hh=Q.hold('SPY',o),s=Q.stats(rr),hs=Q.stats(hh),al=Q.alpha(rr,hh),s2=Q.stats(Q.run({SPY:w},{...o,costMult:2}));
  console.log(`  Traded (in SPY 5 days after each signal, else T-bills): ${f2(s.cagr)}%/yr, Sharpe ${f2(s.sharpe)}, worst drop ${f2(s.maxdd,1)}%, invested ${f2(rr.exposure*100,0)}% | hold ${f2(hs.cagr)}%/yr, Sharpe ${f2(hs.sharpe)} | alpha ${f2(al.alphaYr)}%/yr, t ${f2(al.t)} | at double cost ${f2(s2.cagr)}%/yr.`);
  const w0=new Float64Array(T);for(let t=0;t<T;t++)if(E[t]===1&&W[t]===0)for(let j=0;j<h&&t+j<T;j++)w0[t+j]=1;const o0={from:Math.max(o.from,19990101),to},r0=Q.run({SPY:w0},o0),h0=Q.hold('SPY',o0),a0=Q.alpha(r0,h0),z0=Q.stats(r0);
  if(z0)console.log(`  Same, signals on NON-washout days only (from ${o0.from}): ${f2(z0.cagr)}%/yr, Sharpe ${f2(z0.sharpe)}, invested ${f2(r0.exposure*100,0)}% | alpha ${f2(a0.alphaYr)}%/yr, t ${f2(a0.t)}.`);
  console.log('  Expected from the dev years: fades. It counts as confirmed only if the "washout known" t is 2 or more AND one bar late is 2 or more.\n');}}
