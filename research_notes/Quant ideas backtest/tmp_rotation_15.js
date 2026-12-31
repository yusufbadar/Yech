// final report for the frozen candidates (ETFs, dev years)
const F=require('./fam/rotation.js'),L=require('./tmp_rotation_lib.js'),{alphaK}=require('./tmp_rotation_08.js'),{Q}=L;
const from=20041001,hs=Q.hold('SPY',{from}),hi=Q.hold('IEF',{from}),h64=Q.run(L.mixW({SPY:.6,IEF:.4}),{from});
console.log('hold SPY',Q.fmt(Q.stats(hs)));console.log('60/40   ',Q.fmt(Q.stats(h64)));
const PER=[[20041001,20071231],[20080101,20091231],[20100101,20131231],[20140101,20161231]];
console.log('sub SPY',Q.byPeriod(hs,PER).map(z=>`${z.sharpe}/${z.cagr}%`).join('  '),' 60/40',Q.byPeriod(h64,PER).map(z=>`${z.sharpe}/${z.cagr}%`).join('  '));
for(const c of F.candidates){const W=c.build(),r=Q.run(W,{from}),st=Q.stats(r),r2=Q.run(W,{from,costMult:2}),s2=Q.stats(r2),rc=Q.stats(Q.run(W,{from,lag:'close'})),a=Q.alpha(r,hs),a6=Q.alpha(r,h64),a2=alphaK(r,[hs,hi]);
 const ew=c.traded.filter(s=>s!=='IEF');const hew=Q.run(L.mixW(Object.fromEntries(ew.map(s=>[s,1/ew.length]))),{from}),ae=Q.alpha(r,hew);
 Q.logTrial('rotation','FINAL '+c.name,{from},st);
 console.log('\n'+c.name);console.log(' ',Q.fmt(st),'turnover',r.turnover.toFixed(1),'exposure',r.exposure.toFixed(2));console.log('  2x costs:',Q.fmt(s2),'| trade at next close:',rc.sharpe,rc.cagr+'%');
 console.log('  alpha vs SPY',JSON.stringify(a),'| vs 60/40',JSON.stringify(a6),'| vs SPY+IEF',JSON.stringify(a2),'| vs EW hold of its risky ETFs ('+Q.stats(hew).sharpe+')',JSON.stringify(ae));
 console.log('  sub-periods 04-07, 08-09, 10-13, 14-16:',Q.byPeriod(r,PER).map(z=>`${z.sharpe}/${z.cagr}%/dd${z.maxdd}`).join('  '));
 console.log('  leak',JSON.stringify(Q.leak(c.build)));
 for(const s in W){let e=0,n=0;const C=Q.cal();for(let t=0;t<C.length;t++)if(C[t]>=from){e+=W[s][t];n++;}process.stdout.write(`  avg ${s} ${(e/n).toFixed(2)}`);}console.log();}
