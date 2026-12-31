// GEM and VAA references: sub-periods and neighbours (tranched)
const F=require('./fam/rotation.js'),L=require('./tmp_rotation_lib.js'),{alphaK}=require('./tmp_rotation_08.js'),{samples}=require('./tmp_rotation_10.js'),{Q}=L;
const PER=[[19840601,19891231],[19900101,19941231],[19950101,19991231],[20000101,20041231],[20050101,20091231],[20100101,20131231],[20140101,20161231]];
const sp=r=>Q.byPeriod(r,PER).map(z=>z.sharpe===undefined?'  -  ':z.sharpe.toFixed(2).padStart(5)).join(' ');
for(const s of samples){const from=s.from,spy=s.m.SPY,ief=s.m.IEF;const hs=Q.hold(spy,{from}),h64=Q.run(L.mixW({[spy]:.6,[ief]:.4}),{from});console.log(`\n=== ${s.nm} hold ${Q.stats(hs).sharpe} 60/40 ${Q.stats(h64).sharpe}`);console.log('hold SPY'.padEnd(28),sp(hs));
 for(const Lk of [126,189,252,315]){const W=F._gem({us:spy,intl:s.m.EFA,bond:s.m.AGG,L:Lk}),r=Q.run(W,{from}),st=Q.stats(r),a=Q.alpha(r,hs),a6=Q.alpha(r,h64);Q.logTrial('rotation','GEM tranched L'+Lk+' | '+s.nm,{L:Lk},st);console.log(('GEM L='+Lk).padEnd(28),sp(r),`| ${st.sharpe.toFixed(2)} (${st.cagr}%, vol ${st.vol}, dd ${st.maxdd}) aSPY t ${a.t} a6040 t ${a6.t}`);}
 {const W=F._gem({us:spy,intl:s.m.EFA,bond:ief}),r=Q.run(W,{from}),st=Q.stats(r);console.log('GEM bond=IEF'.padEnd(28),sp(r),`| ${st.sharpe.toFixed(2)} (${st.cagr}%)`);}
 {const W=F._gem({us:spy,intl:spy,bond:s.m.AGG}),r=Q.run(W,{from}),st=Q.stats(r);console.log('abs-only SPY 12m ->AGG'.padEnd(28),sp(r),`| ${st.sharpe.toFixed(2)} (${st.cagr}%)`);}
 if(s.m.LQD){const W=F._vaa({off:[spy,s.m.EFA,s.m.EEM,s.m.AGG],def:[...new Set([s.m.LQD,s.m.IEF,s.m.SHY])]}),r=Q.run(W,{from}),st=Q.stats(r);console.log('VAA-G4'.padEnd(28),sp(r),`| ${st.sharpe.toFixed(2)} (${st.cagr}%)`);}
}
