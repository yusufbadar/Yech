// Final battery straight from the frozen module: stats, hold, alpha, 2x costs, sub-periods, delay, placebo, leak.
const Q=require('./yq.js');const M=require('./fam/intermarket.js');const L=require('./tmp_intermarket_lib.js');const C=Q.cal(),T=C.length;
const FROM={intermarket_3vote_SPY:20010901,intermarket_3vote_anyvote_SPY:20010901,intermarket_gold_yield_GLD:20041122,intermarket_weakdollar_DBC:20060208};
const PER={SPY:[[20010901,20071231],[20080101,20121231],[20130101,20161231]],GLD:[[20041122,20081231],[20090101,20121231],[20130101,20161231]],DBC:[[20060208,20091231],[20100101,20131231],[20140101,20161231]]};
for(const c of M.candidates){const sym=c.traded[0],from=FROM[c.name],W=c.build();const r=Q.run(W,{from}),h=Q.hold(sym,{from}),s=Q.stats(r),hs=Q.stats(h),al=Q.alpha(r,h),r2=Q.stats(Q.run(W,{from,costMult:2})),h2=Q.stats(Q.hold(sym,{from,costMult:2}));
 Q.logTrial('intermarket','FINAL '+c.name,{from},s);
 console.log(`\n### ${c.name} (${sym}, ${from}-2016)`);console.log(' rule : '+Q.fmt(s)+` | exposure ${r.exposure.toFixed(2)} turnover ${r.turnover.toFixed(1)}x/yr`);console.log(' hold : '+Q.fmt(hs));console.log(' alpha: '+JSON.stringify(al)+' | 2x costs: rule Sh '+r2.sharpe+' cagr '+r2.cagr+' (hold Sh '+h2.sharpe+')');
 console.log(' at hold volatility: rule excess '+(s.sharpe*hs.vol).toFixed(1)+'%/yr vs hold excess '+(hs.sharpe*hs.vol).toFixed(1)+'%/yr (leverage needed '+(hs.vol/s.vol).toFixed(2)+'x)');
 const rp=Q.byPeriod(r,PER[sym]),hp=Q.byPeriod(h,PER[sym]);console.log(' periods rule|hold: '+rp.map((p,i)=>`${String(p.from).slice(0,4)}-${String(p.to).slice(0,4)}: ${p.cagr}% Sh ${p.sharpe} dd ${p.maxdd} | ${hp[i].cagr}% Sh ${hp[i].sharpe} dd ${hp[i].maxdd}`).join('  ;  '));
 const D={};for(const k in W)D[k]=L.z0(L.delay(W[k],1));const d1=Q.run(D,{from});console.log(' one-day delay: '+Q.fmt(Q.stats(d1))+' alpha t '+Q.alpha(d1,h).t);
 console.log(' placebo (500 circular shifts): '+JSON.stringify(L.placebo(W,from,500,5)));
 console.log(' leak: '+JSON.stringify(Q.leak(c.build)));}
