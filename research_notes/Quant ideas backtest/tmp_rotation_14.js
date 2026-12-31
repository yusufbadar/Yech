// extra neighbours: threshold = T-bill return instead of zero; no-trade band; scaled to SPY volatility (max 2x)
const F=require('./fam/rotation.js'),L=require('./tmp_rotation_lib.js'),{samples}=require('./tmp_rotation_10.js'),{Q}=L;
const scale=(W,k)=>{const o={};for(const s in W)o[s]=W[s].map(v=>v*k);return o;};
for(const s of samples){const M=a=>[...new Set(a.map(x=>s.m[x]).filter(Boolean))];const from=s.from,spy=s.m.SPY,ief=s.m.IEF,can=M(['SPY','EFA','EEM','AGG']),eq=M(['SPY','EFA','EEM']);const hs=Q.hold(spy,{from}),hst=Q.stats(hs);
 console.log(`\n=== ${s.nm}: hold SPY ${Q.fmt(hst)}`);
 for(const [nm,base] of [['gateSPY/IEF',{risky:[spy],canary:can,safe:ief}],['gateTop1/IEF',{risky:eq,canary:can,safe:ief,pick:'top1'}],['gateSPY/cash',{risky:[spy],canary:can,safe:null}]]){
  const f=(p)=>{const W=F._gate({...base,...p}),r=Q.run(W,{from}),st=Q.stats(r);return `${st.sharpe.toFixed(2)} (${st.cagr}%, to ${r.turnover.toFixed(1)})`;};
  console.log(nm.padEnd(13),'base',f({}),'| >T-bill',f({excess:true}),'| band .05',f({band:.05}),'| band .10',f({band:.1}),'| band .25',f({band:.25}));
  const W=F._gate(base),st=Q.stats(Q.run(W,{from}));const k=Math.min(2,hst.vol/st.vol);const rs=Q.run(scale(W,k),{from}),ss=Q.stats(rs),ss2=Q.stats(Q.run(scale(W,k),{from,costMult:2}));
  console.log('   scaled x'+k.toFixed(2),Q.fmt(ss),'| 2x costs CAGR',ss2.cagr,'Sharpe',ss2.sharpe);}}
