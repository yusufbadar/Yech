// long history on VFINX (1980+, one price a day -> engine trades at NEXT CLOSE = a one-day-late test) and ^GSPC-like checks. Also SPY at lag close for comparison.
const L=require('./tmp_meanrev_lib.js'),{Q,T,C}=L;
const P=[[19810101,19891231],[19900101,19991231],[20000101,20071231],[20080101,20161231]];
const rules={'rsi2<10 x sma5':{e:'rsi2',th:10,x:'sma5'},'rsi2<10 x sma5 +200':{e:'rsi2',th:10,x:'sma5',trend:200},'rsi2<15 x 5d':{e:'rsi2',th:15,x:'days',maxHold:5},'streak3 x sma5':{e:'streak',th:3,x:'sma5'},'rsi4<25 x sma5':{e:'rsi4',th:25,x:'sma5'},'dist2 x sma5':{e:'dist',th:2,x:'sma5'}};
for(const sym of['VFINX','NAESX']){const from=19810101,hb=Q.hold(sym,{from});console.log(`== ${sym} hold ${Q.fmt(Q.stats(hb))} per Sh ${Q.byPeriod(hb,P).map(p=>p.sharpe).join(' ')}`);
 for(const k in rules){const W={[sym]:L.sig({sym,...rules[k]})};const r=Q.run(W,{from}),st=Q.stats(r),al=Q.alpha(r,hb),bp=Q.byPeriod(r,P);Q.logTrial('meanrev',`${sym} ${k}`,rules[k],st);
  const ap=P.map(([a,b])=>Q.alpha(Q.run(W,{from:a,to:b}),Q.hold(sym,{from:a,to:b})).t);
  console.log(`${k.padEnd(22)} ${st.cagr}% vol ${st.vol} Sh ${st.sharpe} exp ${r.exposure.toFixed(2)} a ${al.alphaYr} t ${al.t} | per Sh ${bp.map(p=>p.sharpe).join(' ')} | per alpha-t ${ap.join(' ')}`);}}
// daily autocorrelation of S&P by decade (context)
{const a=Q.aligned('^GSPC'),r=Q.ret(a.x,1);for(const[x,y]of[[19800101,19891231],[19900101,19991231],[20000101,20071231],[20080101,20161231]]){let n=0,sx=0,sy=0,sxx=0,syy=0,sxy=0;for(let t=2;t<T;t++)if(C[t]>=x&&C[t]<=y){const u=r[t-1],v=r[t];n++;sx+=u;sy+=v;sxx+=u*u;syy+=v*v;sxy+=u*v;}console.log('S&P lag-1 autocorr',x,((sxy/n-sx/n*sy/n)/Math.sqrt((sxx/n-(sx/n)**2)*(syy/n-(sy/n)**2))).toFixed(3));}}
