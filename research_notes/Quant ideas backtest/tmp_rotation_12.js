// placebo (circular shift of the weights), other markets, leak
const F=require('./fam/rotation.js'),L=require('./tmp_rotation_lib.js'),{alphaK}=require('./tmp_rotation_08.js'),{samples}=require('./tmp_rotation_10.js'),{Q}=L;
const C=Q.cal(),T=C.length;
function shiftW(W,t0,k){const o={},n=T-t0;for(const s in W){const w=new Float64Array(T);for(let t=t0;t<T;t++)w[t]=W[s][t0+((t-t0-k)%n+n)%n];o[s]=w;}return o;}
let seed=12345;const rnd=()=>{seed^=seed<<13;seed>>>=0;seed^=seed>>>17;seed^=seed<<5;seed>>>=0;return seed/4294967296;};
const mode=process.argv[2];
if(mode==='placebo'){for(const s of samples){const M=a=>[...new Set(a.map(x=>s.m[x]).filter(Boolean))];const from=s.from,spy=s.m.SPY,ief=s.m.IEF,can=M(['SPY','EFA','EEM','AGG']),eq=M(['SPY','EFA','EEM']);let t0=0;while(C[t0]<from)t0++;
 for(const [nm,W] of [['gate SPY/IEF',F._gate({risky:[spy],canary:can,safe:ief})],['gate SPY/cash',F._gate({risky:[spy],canary:can,safe:null})],['gate top1/IEF',F._gate({risky:eq,canary:can,safe:ief,pick:'top1'})]]){
  const real=Q.stats(Q.run(W,{from}));const sh=[],cg=[];const n=T-t0;for(let i=0;i<300;i++){const k=252+Math.floor(rnd()*(n-504));const st=Q.stats(Q.run(shiftW(W,t0,k),{from}));sh.push(st.sharpe);cg.push(st.cagr);}
  sh.sort((a,b)=>a-b);const mean=sh.reduce((a,b)=>a+b,0)/sh.length,p=sh.filter(x=>x>=real.sharpe).length/sh.length;const mc=cg.reduce((a,b)=>a+b,0)/cg.length;
  // static mix with the same average weights
  let aw={};for(const x in W){let e=0;for(let t=t0;t<T;t++)e+=W[x][t];aw[x]=e/n;}const stat=Q.stats(Q.run(L.mixW(aw),{from}));
  console.log(`${s.nm} ${nm.padEnd(14)} real Sharpe ${real.sharpe.toFixed(2)} CAGR ${real.cagr}% | shifted: mean ${mean.toFixed(2)} (CAGR ${mc.toFixed(1)}%), 95th ${sh[Math.floor(.95*sh.length)].toFixed(2)}, max ${sh[sh.length-1].toFixed(2)}, share>=real ${(p*100).toFixed(1)}% | static same-average mix Sharpe ${stat.sharpe.toFixed(2)} CAGR ${stat.cagr}% (${Object.entries(aw).map(([a,b])=>a+' '+b.toFixed(2)).join(', ')})`);}}}
if(mode==='other'){const can=['SPY','EFA','EEM','AGG'];console.log('gate applied to other risk assets (ETFs, IEF as safe), from 2004-10 or first data; Sharpe gate vs hold; alpha vs holding the SAME asset');
 for(const s of ['SPY','QQQ','IWM','MDY','DIA','EFA','EEM','EWJ','VGK','FXI','EWZ','VNQ','HYG','LQD','GLD','DBC','XLF','XLK','XLE','XLV','XLI','XLP','XLY','XLU','XLB','SMH','IBB','GDX','AAPL','MSFT','JPM','XOM','WMT']){
  const W=F._gate({risky:[s],canary:can,safe:'IEF'}),Wc=F._gate({risky:[s],canary:can,safe:null});const from=Math.max(20041001,L.readyDate([s],5));const h=Q.hold(s,{from}),r=Q.run(W,{from}),rc=Q.run(Wc,{from}),st=Q.stats(r),sc=Q.stats(rc),hh=Q.stats(h),a=Q.alpha(r,h),ac=Q.alpha(rc,h);Q.logTrial('rotation','other gate '+s,{from},st);
  console.log(s.padEnd(5),from,`hold ${hh.sharpe.toFixed(2)} (${hh.cagr}%, dd ${hh.maxdd}) | gate/IEF ${st.sharpe.toFixed(2)} (${st.cagr}%, dd ${st.maxdd}) alpha ${a.alphaYr} t ${a.t} | gate/cash ${sc.sharpe.toFixed(2)} (${sc.cagr}%) alpha ${ac.alphaYr} t ${ac.t}`);}
 // longer: fund proxies with 3/4 canaries from 1996
 console.log('fund proxies from 1996-07 (canaries VFINX VGTSX VEIEX VFITX, safe VFITX)');const canF=['VFINX','VGTSX','VEIEX','VFITX'];
 for(const s of ['VFINX','NAESX','VGTSX','VEIEX','VEURX','VPACX','VGSIX','VWEHX','FSAGX']){const from=Math.max(19960701,L.readyDate([s],5));const W=F._gate({risky:[s],canary:canF,safe:'VFITX'}),Wc=F._gate({risky:[s],canary:canF,safe:null});const h=Q.hold(s,{from}),r=Q.run(W,{from}),rc=Q.run(Wc,{from}),st=Q.stats(r),sc=Q.stats(rc),hh=Q.stats(h),a=Q.alpha(r,h),ac=Q.alpha(rc,h);Q.logTrial('rotation','other gate fund '+s,{from},st);
  console.log(s.padEnd(5),from,`hold ${hh.sharpe.toFixed(2)} (${hh.cagr}%, dd ${hh.maxdd}) | gate/IEF ${st.sharpe.toFixed(2)} (${st.cagr}%, dd ${st.maxdd}) alpha ${a.alphaYr} t ${a.t} | gate/cash ${sc.sharpe.toFixed(2)} (${sc.cagr}%) alpha ${ac.alphaYr} t ${ac.t}`);}}
if(mode==='leak'){for(const c of F.candidates)console.log(c.name,JSON.stringify(Q.leak(c.build)),Q.fmt(Q.stats(Q.run(c.build(),{from:20041001}))));}
