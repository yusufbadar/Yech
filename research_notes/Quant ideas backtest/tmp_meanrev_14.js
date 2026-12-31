// final validation of the frozen module: stats, hold, alpha, 2x, delay, sub-periods, same-vol scaling, leak
const L=require('./tmp_meanrev_lib.js'),{Q,T,C}=L;const M=require('./fam/meanrev.js');
const P=[[20000101,20071231],[20080101,20121231],[20130101,20161231]];
function ewHold(syms){const W={};for(const s of syms){const a=Q.aligned(s);W[s]=Float64Array.from(a.x,v=>v>0?1/syms.length:0);}return W;}
const from=20000101;const hbW=ewHold(['SPY','QQQ']),hb=Q.run(hbW,{from}),hs=Q.stats(hb),spy=Q.hold('SPY',{from}),ss=Q.stats(spy);
console.log('hold SPY+QQQ 50/50:',Q.fmt(hs),'| per Sh',Q.byPeriod(hb,P).map(p=>p.sharpe.toFixed(2)).join(' '),'cagr',Q.byPeriod(hb,P).map(p=>p.cagr).join(' '));
console.log('hold SPY          :',Q.fmt(ss),'| per Sh',Q.byPeriod(spy,P).map(p=>p.sharpe.toFixed(2)).join(' '));
for(const c of M.candidates){const W=c.build();const r=Q.run(W,{from}),st=Q.stats(r),al=Q.alpha(r,hb),alS=Q.alpha(r,spy),r2=Q.stats(Q.run(W,{from,costMult:2})),d1=Q.stats(Q.run(L.delay(W,1),{from})),lc=Q.stats(Q.run(W,{from,lag:'close'})),bp=Q.byPeriod(r,P);
 Q.logTrial('meanrev',`MODULE ${c.name}`,{},st);
 console.log(`\n### ${c.name}`);console.log(' net   :',Q.fmt(st),`exposure ${r.exposure.toFixed(2)} turnover ${r.turnover.toFixed(0)}x/yr`);
 console.log(' 2x cost:',Q.fmt(r2));console.log(' delay 1 day:',Q.fmt(d1),'| trade at next close:',lc.sharpe);
 console.log(' alpha vs hold same (SPY+QQQ):',JSON.stringify(al),'| vs SPY:',JSON.stringify(alS));
 console.log(' sub-periods Sharpe',bp.map(p=>p.sharpe.toFixed(2)).join(' '),'| cagr',bp.map(p=>p.cagr).join(' '),'| maxdd',bp.map(p=>p.maxdd).join(' '));
 console.log(' sub-period alpha t vs hold',P.map(([a,b])=>{const x=Q.alpha(Q.run(W,{from:a,to:b}),Q.run(hbW,{from:a,to:b}));return `${x.alphaYr}%(t ${x.t})`;}).join(' '));
 // same volatility as the hold: lever (max 2x)
 const lev=Math.min(2,hs.vol/st.vol);const WL={};for(const s in W)WL[s]=W[s].map(v=>v*lev);const rl=Q.stats(Q.run(WL,{from}));console.log(` scaled x${lev.toFixed(2)} to hold's vol:`,Q.fmt(rl));
 const lk=Q.leak(c.build);console.log(' leak',JSON.stringify(lk));
 // SPY-only 1994+ version of the same rule for longer history
}
