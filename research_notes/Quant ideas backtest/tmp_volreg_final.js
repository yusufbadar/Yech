const L=require('./tmp_volreg_lib.js');const {Q,C,T}=L;const F=require('./fam/volreg.js');
const cut=(res,a,b)=>{const r=[],d=[];for(let i=0;i<res.r.length;i++)if(res.d[i]>=a&&res.d[i]<=b){r.push(res.r[i]);d.push(res.d[i]);}return{r:Float64Array.from(r),d:Int32Array.from(d)};};
for(const c of F.candidates){const sym=c.traded[0];const from=c.name.includes('voltarget')?19940101:20080201;const W=c.build();
 const e=L.ev('volreg','FINAL '+c.name,{final:true},W,sym,from,{quiet:true});console.log('\n#####',c.name,'from',from);
 console.log(' rule ',Q.fmt(e.s),'| exposure',e.r.exposure.toFixed(2),'turnover/yr',e.r.turnover.toFixed(1));console.log(' hold ',Q.fmt(e.hs));console.log(' alpha',JSON.stringify(e.al),'| 2x costs',Q.fmt(e.r2));
 const d1=Q.stats(Q.run(L.delay(W,1),{from})),d2=Q.stats(Q.run(L.delay(W,2),{from}));console.log(' delay1 Sh',d1.sharpe,'cagr',d1.cagr,'| delay2 Sh',d2.sharpe);
 const pl=L.placebo(W,sym,from,500,11);console.log(' placebo(500 circular shifts): real',pl.real,'median',pl.median,'p95',pl.p95,'% of placebos >= real',pl.pctBeat);
 const P=from===19940101?[[19940101,19991231],[20000101,20071231],[20080101,20161231],[20100101,20161231]]:[[20080201,20090630],[20090701,20121231],[20130101,20161231],[20100101,20161231]];
 for(const [a,b] of P){const x=cut(e.r,a,b),h=cut(e.h,a,b),sx=Q.stats(x),sh=Q.stats(h),al=Q.alpha(x,h);console.log(`  ${a}-${b}: rule ${sx.cagr}% Sh ${sx.sharpe} dd ${sx.maxdd} | hold ${sh.cagr}% Sh ${sh.sharpe} dd ${sh.maxdd} | alpha ${al.alphaYr} t ${al.t}`);}
 // same volatility as holding, leverage capped at 2
 const k=Math.min(2,e.hs.vol/e.s.vol);const Ws={[sym]:Float64Array.from(W[sym],v=>v*k)};const sc=Q.stats(Q.run(Ws,{from}));console.log(` scaled x${k.toFixed(2)}:`,Q.fmt(sc));
 const lk=Q.leak(c.build);console.log(' leak',JSON.stringify(lk));}
const n=require('fs').readFileSync('./trials.log','utf8').split('\n').filter(l=>l.includes('"family":"volreg"')).length;console.log('\nvolreg trials logged',n);
