// sub-periods and neighbours for gate-SPY and gate-top1
const F=require('./fam/rotation.js'),L=require('./tmp_rotation_lib.js'),{alphaK}=require('./tmp_rotation_08.js'),{samples}=require('./tmp_rotation_10.js'),{Q}=L;
const PER=[[19840601,19891231],[19900101,19941231],[19950101,19991231],[20000101,20041231],[20050101,20091231],[20100101,20131231],[20140101,20161231]];
const which=process.argv[2]||'sub';
for(const s of samples){const M=a=>[...new Set(a.map(x=>s.m[x]).filter(Boolean))];const from=s.from,spy=s.m.SPY,ief=s.m.IEF,can=M(['SPY','EFA','EEM','AGG']),eq=M(['SPY','EFA','EEM']);
 const hs=Q.hold(spy,{from}),h64=Q.run(L.mixW({[spy]:.6,[ief]:.4}),{from});
 const sp=r=>Q.byPeriod(r,PER).map(z=>z.sharpe===undefined?'  -  ':z.sharpe.toFixed(2).padStart(5)).join(' ');const cg=r=>Q.byPeriod(r,PER).map(z=>z.cagr===undefined?'  -  ':z.cagr.toFixed(1).padStart(5)).join(' ');
 if(which==='sub'){console.log(`\n=== ${s.nm}  sub-period Sharpe | CAGR   (84-89 90-94 95-99 00-04 05-09 10-13 14-16)`);
  const g1=Q.run(F._gate({risky:[spy],canary:can,safe:ief}),{from}),g2=Q.run(F._gate({risky:eq,canary:can,safe:ief,pick:'top1'}),{from}),g0=Q.run(F._gate({risky:[spy],canary:can,safe:null}),{from});
  for(const [n,r] of [['hold SPY',hs],['60/40',h64],['gate SPY/IEF',g1],['gate SPY/cash',g0],['gate top1/IEF',g2]])console.log(n.padEnd(16),sp(r),'|',cg(r));
  // yearly returns, worst years
  const yr=r=>{const m={};for(let i=0;i<r.r.length;i++){const y=Math.floor(r.d[i]/10000);m[y]=(m[y]||1)*(1+r.r[i]);}return m;};const y0=yr(hs),y1=yr(g1),y2=yr(g2);
  if(s.nm==='ETF04'||s.nm==='LONG84')console.log('year: SPY / gateSPY / top1  ',Object.keys(y0).map(y=>`${y}: ${((y0[y]-1)*100).toFixed(0)}/${((y1[y]-1)*100).toFixed(0)}/${((y2[y]-1)*100).toFixed(0)}`).join('  '));
 }else{console.log(`\n=== ${s.nm} neighbours (Sharpe gateSPY | gate top1)`);
  const two=(name,p)=>{const a=Q.stats(Q.run(F._gate({risky:[spy],canary:can,safe:ief,...p}),{from})),b=eq.length>1?Q.stats(Q.run(F._gate({risky:eq,canary:can,safe:ief,pick:'top1',...p}),{from})):null;Q.logTrial('rotation','nb gateSPY '+name+' | '+s.nm,p,a);if(b)Q.logTrial('rotation','nb gateTop1 '+name+' | '+s.nm,p,b);
   console.log(name.padEnd(34),a.sharpe.toFixed(2),`(${a.cagr}%, dd ${a.maxdd})`,'|',b?b.sharpe.toFixed(2)+` (${b.cagr}%, dd ${b.maxdd})`:'');};
  two('base 21/63/126/252 tr21',{});
  for(const lk of [[16,47,95,189],[26,79,158,315],[21,63,126],[63,126,252],[42,84,168,252],[21,42,63,126,189,252],[10,21,63,126,252],[126,252],[21,63],[63],[126],[252]])two('looks '+lk.join('/'),{looks:lk});
  for(const n of [1,5,10,15,30,42,63])two('tranche '+n,{tranche:n});
  for(const d of [1,2,5])two('delay '+d+' day',{delay:d});
  // canary sets
  for(const drop of can)two('canary without '+drop,{canary:can.filter(x=>x!==drop)});
  if(s.nm==='ETF04'){two('canary + LQD',{canary:[...can,'LQD']});two('canary + VNQ',{canary:[...can,'VNQ']});two('canary + IWM',{canary:[...can,'IWM']});two('canary AGG->IEF',{canary:['SPY','EFA','EEM','IEF']});two('canary + HYG (2008+)',{canary:[...can,'HYG']});two('safe TLT',{safe:'TLT'});two('safe SHY',{safe:'SHY'});two('safe AGG',{safe:'AGG'});two('safe LQD',{safe:'LQD'});}
  two('safe none (cash)',{safe:null});
 }}
