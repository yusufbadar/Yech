// node run_locked.js <from yyyymmdd> <to yyyymmdd>
// Prints exactly the frozen rules of RESULTS.md on the given date range. No settings to edit.
// Open years:   node run_locked.js 19940103 20061231     Locked years (coordinator only, after fetching without YQ_END):  YQ_SET=lock node run_locked.js 20170101 20261231
const from=+process.argv[2],to=+process.argv[3];if(!(from>19000000)||!(to>=from)){console.error('usage: node run_locked.js <from yyyymmdd> <to yyyymmdd>');process.exit(1);}
const N=require('./nd.js');const{Q,C,T,PANELS,states,gapTest,eventSplit,washout,down3,runHalf,positions,holdPos,summary,ts,bp,f2}=N;
if(to>Q.LOCK&&Q.SET!=='lock'){console.error('This range reaches the locked years. Only the coordinator may run it, with YQ_SET=lock.');process.exit(1);}
N.setStages([[from,to,from+'-'+to]]);const have=s=>!!Q.load(s),EQ=PANELS.EQETF.filter(have),ST=PANELS.STOCK.filter(have);const p=console.log;
const holds=x=>x.n>=30&&x.t>=2?'HOLDS (same sign, t >= 2)':x.n<30?'too few days to say':x.m>0?'same sign, weak':'WRONG SIGN';
p(`Night and day: frozen rules on ${from} to ${to}   (data set: ${Q.SET}, calendar ends ${C[T-1]})`);
p('\nFROZEN RULE 1 (BUY timing). Three lower closes in a row with the close above the 200-day average, on the chart symbol itself.');
p('  Claim: the first night after the signal (close of signal day -> next open) is clearly positive, so the entry belongs AT THE CLOSE, not at the next open.');
p('  market        signal days   first night raw bp (t)   excess over a normal night bp (t)   first daytime raw bp (t) | verdict on the claim');
for(const[cn,P]of[['SPY',['SPY']],['QQQ',['QQQ']],['IWM',['IWM']],['EQETF panel',EQ]]){const E=eventSplit(P,P.map(s=>down3(s)),2),n=E[0][0],d=E[1][0];
 p('  '+cn.padEnd(13),String(n.raw.n).padStart(11),bp(n.raw.m,16)+' ('+f2(n.raw.t,4)+')',bp(n.ex.m,22)+' ('+f2(n.ex.t,4)+')',bp(d.raw.m,20)+' ('+f2(d.raw.t,4)+')','|',holds(n.raw));}
p('  The same thing as a trade (exit at the close 3 days after the signal, 3 bp a side; 2x = 6 bp): net per trade in bp');
for(const s of['SPY','QQQ','IWM']){const sig=down3(s),H=runHalf(s,holdPos().pn,holdPos().pd),pc=positions(sig,'C0','C',3),po=positions(sig,'O1','C',3);let row='  '+s.padEnd(5);
 for(const cm of[1,2]){const rc=runHalf(s,pc.pn,pc.pd,{costMult:cm}),ro=runHalf(s,po.pn,po.pd,{costMult:cm});const d=[];for(let i=0;i<rc.r.length;i++)d.push(rc.r[i]-ro.r[i]);const dt=ts(d),sc=summary(rc,H),so=summary(ro,H);
  row+=` | ${cm}x: close entry ${bp(rc.net/rc.trades,6)} (${rc.trades} trades, ${f2(sc.cagr,5,2)}%/yr, alpha t ${f2(sc.alphaT,5,2)})  open entry ${bp(ro.net/ro.trades,6)} (${f2(so.cagr,5,2)}%/yr)  difference ${f2(dt.m*25200,5,2)}%/yr t ${f2(dt.t,5,2)}`;}p(row);}
p('\nFROZEN RULE 2 (STAY OUT of the open). A stock whose 20-day return minus SPY\'s is in the bottom 20% of its own last 250 days AND whose day return / 60-day volatility is in the top 20% of its own last 250 days.');
p('  Claim: against the stock\'s own normal, the next night is higher and the next daytime is lower, so night minus day ("gap") is positive: do not buy such a stock at the next open.');
{const c=states(ST).find(z=>z.name==='laggard AND pop'),r=gapTest(ST,c.arrs)[0];
 p(`  days ${r.gap.n} | gap ${bp(r.gap.m,6)} bp (t ${f2(r.gap.t,5)}) | next night ${bp(r.night.m,6)} bp (t ${f2(r.night.t,5)}) | next daytime ${bp(r.day.m,6)} bp (t ${f2(r.day.t,5)}) | verdict on the claim: ${holds(r.gap)}`);}
p('\nNOT FROZEN, printed for reference only');
{const w=washout(),E=eventSplit(['SPY'],[w],2);p(`  Washout -> SPY: days ${E[0][0].raw.n} | first night raw ${bp(E[0][0].raw.m,6)} bp (t ${f2(E[0][0].raw.t,5)}) | first daytime raw ${bp(E[1][0].raw.m,6)} bp (t ${f2(E[1][0].raw.t,5)})   (found: the night is about zero, so close and next open are equal)`);}
for(const[pn,P]of[['EQETF',EQ],['STOCK',ST]]){const st=states(P);for(const nm of['close near low','close near high']){const r=gapTest(P,st.find(z=>z.name===nm).arrs)[0];p(`  ${pn} "${nm}" -> next night against normal: ${bp(r.night.m,6)} bp (t ${f2(r.night.t,5)}, days ${r.night.n})`);}}
function solve(f){let lo=-.01,hi=.01;if(!(f(lo)>0)||!(f(hi)<0))return NaN;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(f(m)>0)lo=m;else hi=m;}return(lo+hi)/2;}
p('  Overnight only / daytime only against holding (3 bp a side; found: both lose badly after costs)');
for(const s of['SPY','QQQ','IWM']){const hp=holdPos(),H=runHalf(s,hp.pn,hp.pd),hs=summary(H);if(!hs)continue;const z=new Float64Array(T),o=new Float64Array(T).fill(1);
 const on=summary(runHalf(s,o,z),H),on0=summary(runHalf(s,o,z,{cost:0}),H),dy=summary(runHalf(s,z,o),H),dy0=summary(runHalf(s,z,o,{cost:0}),H),be=solve(c=>summary(runHalf(s,o,z,{cost:c})).cagr-hs.cagr)*1e4;
 p(`  ${s.padEnd(4)} hold ${f2(hs.cagr,6,2)}%/yr Sharpe ${f2(hs.sharpe,5,2)} | overnight only: free ${f2(on0.cagr,6,2)}%/yr, after cost ${f2(on.cagr,6,2)}%/yr, break-even ${f2(be,5,2)} bp a side | daytime only: free ${f2(dy0.cagr,6,2)}%/yr, after cost ${f2(dy.cagr,6,2)}%/yr`);}
