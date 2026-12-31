// Published forms: Gayed utilities rotation; cross-asset time-series momentum (Pitkajarvi et al.); credit trend with one-day-late fund NAV.
const L=require('./tmp_intermarket_lib.js');const {Q,X,ratio,diff,above,below,up,down,not,ev,bin,delay,T,C,per,z0}=L;
const show=(name,W,from,bench,log=true)=>{const r=Q.run(W,{from}),s=Q.stats(r),r2=Q.stats(Q.run(W,{from,costMult:2}));let o=`${name.padEnd(30)} ${from} ${Q.fmt(s)} 2x ${r2.sharpe} to ${r.turnover.toFixed(1)}`;for(const b of bench){const h=Q.hold(b,{from}),al=Q.alpha(r,h);o+=` | vs ${b} Sh ${Q.stats(h).sharpe} a ${al.alphaYr} t ${al.t}`;}console.log(o);if(log)Q.logTrial('intermarket',name,{from},s);return r;};
// 1. Gayed: utilities beat the market over the last k days -> hold utilities, else market
for(const k of [10,20,40,60]){const s=up(ratio('XLU','SPY'),k);const W={XLU:z0(s),SPY:z0(not(s))};show('gayed_XLU_else_SPY_k'+k,W,19990401,['SPY','XLU']);}
for(const k of [20,60]){const s=up(ratio('XLU','SPY'),k);show('gayed_SPY_off_when_XLU_leads_k'+k,{SPY:z0(not(s))},19990401,['SPY']);show('gayed_TLT_when_XLU_leads_k'+k,{TLT:z0(s),SPY:z0(not(s))},20021101,['SPY','TLT']);}
// 2. cross-asset momentum, 250-day lookback, excess of T-bills approximated by price change of total-return series vs 0
console.log('--- cross-asset time-series momentum (stocks get a vote from bond momentum)');
for(const [st,bd,from] of [['VFINX','VUSTX',19870601],['SPY','TLT',20030801],['VFINX','VFITX',19921101]])for(const k of [120,250]){
 const su=up(X(st),k),bu=up(X(bd),k);const ws=new Float64Array(T),wb=new Float64Array(T),wown=new Float64Array(T),wbown=new Float64Array(T);
 for(let t=0;t<T;t++){if(!(su[t]===su[t]&&bu[t]===bu[t]))continue;ws[t]=(su[t]+bu[t])/2;wb[t]=(bu[t]+(1-su[t]))/2;wown[t]=su[t];wbown[t]=bu[t];}
 show(`xmom_${st}_k${k}`,{[st]:ws},from,[st]);show(`  own-momentum only ${st}_k${k}`,{[st]:wown},from,[st],false);
 show(`xmom_${bd}_k${k}`,{[bd]:wb},from,[bd]);show(`  own-momentum only ${bd}_k${k}`,{[bd]:wbown},from,[bd],false);}
// 3. credit: junk-bond fund above its average, NAV known a day late
console.log('--- junk-bond fund trend -> S&P 500 (NAV used one day late)');
for(const k of [50,100,200]){for(const d of [0,1]){const s=delay(above(X('VWEHX'),k),d);const e=ev(`hy_above${k}_lag${d}`,{},s,'VFINX',{from:19810601,quiet:true});console.log(`hy_above${k}_lag${d}`,e.s.sharpe,'/',e.hs.sharpe,'a',e.al.alphaYr,'t',e.al.t,'||',per(e.r));}}
{const s=delay(above(ratio('VWEHX','VFITX'),200),1);const e=ev('hyVsTsy_above200_lag1',{},s,'SPY',{quiet:true});console.log('hy/treasury fund ratio >200d, SPY',e.from,e.s.sharpe,'/',e.hs.sharpe,'a',e.al.alphaYr,'t',e.al.t,'||',per(e.r));}
