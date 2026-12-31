// candidate 1 and its relatives on the four samples; cash-only leg; rotation inside the gate
const F=require('./fam/rotation.js'),L=require('./tmp_rotation_lib.js'),{alphaK}=require('./tmp_rotation_08.js'),{Q}=L;
const samples=[
 {nm:'LONG84',from:19840601,m:{SPY:'VFINX',EFA:'VTRIX',EEM:null,AGG:'VWESX',IEF:'VWESX'}},
 {nm:'LONG87',from:19870601,m:{SPY:'VFINX',EFA:'VTRIX',EEM:null,AGG:'VUSTX',IEF:'VUSTX'}},
 {nm:'FUND96',from:19960701,m:{SPY:'VFINX',EFA:'VGTSX',EEM:'VEIEX',AGG:'VFITX',IEF:'VFITX',LQD:'VWESX',SHY:'VFISX'}},
 {nm:'ETF04',from:20041001,m:{SPY:'SPY',EFA:'EFA',EEM:'EEM',AGG:'AGG',IEF:'IEF',LQD:'LQD',SHY:'SHY'}}];
module.exports={samples};
if(require.main===module){
for(const s of samples){const M=a=>[...new Set(a.map(x=>s.m[x]).filter(Boolean))];const from=s.from,spy=s.m.SPY,ief=s.m.IEF;
 const hs=Q.hold(spy,{from}),hb=Q.hold(ief,{from}),h64=Q.run(L.mixW({[spy]:.6,[ief]:.4}),{from});console.log(`\n=== ${s.nm} from ${from}: hold ${Q.fmt(Q.stats(hs))} | 60/40 ${Q.fmt(Q.stats(h64))}`);
 const show=(name,W)=>{const r=Q.run(W,{from}),st=Q.stats(r),s2=Q.stats(Q.run(W,{from,costMult:2})),a=Q.alpha(r,hs),a6=Q.alpha(r,h64),a2=alphaK(r,[hs,hb]);Q.logTrial('rotation','cand '+name+' | '+s.nm,{from},st);
  console.log(name.padEnd(30),`${st.sharpe.toFixed(2)} 2x ${s2.sharpe.toFixed(2)} (${st.cagr.toFixed(1)}%, vol ${st.vol.toFixed(1)}, dd ${st.maxdd}, ex ${r.exposure.toFixed(2)}, to ${r.turnover.toFixed(0)}) aSPY ${a.alphaYr} t ${a.t} | a6040 ${a6.alphaYr} t ${a6.t} | a2f ${a2.alphaYr} t ${a2.t}`);};
 const can=M(['SPY','EFA','EEM','AGG']);
 show('gate SPY/IEF',F._gate({risky:[spy],canary:can,safe:ief}));
 show('gate SPY/cash (SPY leg only)',F._gate({risky:[spy],canary:can,safe:null}));
 show('own-trend SPY/IEF',F._gate({risky:[spy],canary:[spy],safe:ief}));
 show('own-trend SPY/cash',F._gate({risky:[spy],canary:[spy],safe:null}));
 const eq=M(['SPY','EFA','EEM']);
 if(eq.length>1){show('gate EW '+eq.join(',')+'/IEF',F._gate({risky:eq,canary:can,safe:ief}));show('gate top1 '+eq.join(',')+'/IEF',F._gate({risky:eq,canary:can,safe:ief,pick:'top1'}));}
 if(s.nm==='ETF04'){show('gate top1 SPY,QQQ,EFA,EEM',F._gate({risky:['SPY','QQQ','EFA','EEM'],canary:can,safe:ief,pick:'top1'}));show('gate QQQ/IEF',F._gate({risky:['QQQ'],canary:can,safe:ief}));show('gate top1 SPY,QQQ',F._gate({risky:['SPY','QQQ'],canary:can,safe:ief,pick:'top1'}));}
 if(s.m.LQD){show('VAA-G4 tranched',F._vaa({off:M(['SPY','EFA','EEM','AGG']),def:M(['LQD','IEF','SHY'])}));}
 if(s.m.EFA)show('GEM tranched',F._gem({us:spy,intl:s.m.EFA,bond:s.m.AGG}));
}}
