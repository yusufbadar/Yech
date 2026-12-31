const L=require('./tmp_sk_volreg_lib.js');const {Q,C,T}=L;
const FROM=20080201;
const log=(name,params,st)=>Q.logTrial('volreg_skeptic',name,params,st);
function report(name,sym,w,from=FROM){
 console.log('\n=====',name,sym,'from',from);
 const W={[sym]:w},o={from},r=Q.run(W,o),h=Q.hold(sym,o),s=Q.stats(r),hs=Q.stats(h),al=Q.alpha(r,h);log(name,{sym,from},s);
 console.log(' rule',Q.fmt(s),'exp',r.exposure.toFixed(2),'turn',r.turnover.toFixed(1));console.log(' hold',Q.fmt(hs));console.log(' alpha',JSON.stringify(al));
 for(const cm of [2,3,5]){const x=Q.run(W,{from,costMult:cm});console.log('  costs x'+cm,Q.fmt(Q.stats(x)),'alpha',JSON.stringify(Q.alpha(x,h)));}
 for(const k of [1,2,3,5]){const x=Q.run({[sym]:L.delay(w,k)},o);console.log('  delay',k,Q.fmt(Q.stats(x)),'alpha',JSON.stringify(Q.alpha(x,h)));}
 // trade at next close instead of next open
 {const x=Q.run(W,{from,lag:'close'});console.log('  next-close fill',Q.fmt(Q.stats(x)),'alpha',JSON.stringify(Q.alpha(x,h)));}
 // sub-periods
 const P=from<20000101?[[19940101,19991231],[20000101,20071231],[20080101,20161231],[20090701,20161231],[20100101,20161231]]:[[20080201,20090630],[20090701,20121231],[20130101,20161231],[20090101,20161231],[20090701,20161231],[20100101,20161231],[20080201,20120630],[20120701,20161231]];
 for(const [a,b] of P){const x=L.slice(r,a,b),y=L.slice(h,a,b),sx=Q.stats(x),sy=Q.stats(y),a2=Q.alpha(x,y);console.log(`  ${a}-${b}: rule ${sx.cagr}% vol ${sx.vol} Sh ${sx.sharpe} dd ${sx.maxdd} | hold ${sy.cagr}% vol ${sy.vol} Sh ${sy.sharpe} dd ${sy.maxdd} | alpha ${a2.alphaYr} t ${a2.t} beta ${a2.beta} | at hold vol: rule ${(sx.sharpe*sy.vol).toFixed(1)} v hold ${(sy.sharpe*sy.vol).toFixed(1)} excess %/yr`);}
 // by year, and drop each year
 const yrs=[...new Set(Array.from(r.d,d=>Math.floor(d/10000)))];let line='  by year (hold/rule/alpha-t-without-that-year): ';
 for(const y of yrs){const x=L.slice(r,y*10000,y*10000+1231),z=L.slice(h,y*10000,y*10000+1231);const tot=a=>{let e=1;for(const v of a.r)e*=1+v;return((e-1)*100).toFixed(1);};
  const keep={r:[],d:[]},keeph={r:[],d:[]};for(let i=0;i<r.r.length;i++)if(Math.floor(r.d[i]/10000)!==y){keep.r.push(r.r[i]);keep.d.push(r.d[i]);keeph.r.push(h.r[i]);keeph.d.push(h.d[i]);}
  const a3=Q.alpha({r:Float64Array.from(keep.r),d:Int32Array.from(keep.d)},{r:Float64Array.from(keeph.r),d:Int32Array.from(keeph.d)});const s3=Q.stats(Float64Array.from(keep.r),Int32Array.from(keep.d)),h3=Q.stats(Float64Array.from(keeph.r),Int32Array.from(keeph.d));
  line+=`${y} ${tot(z)}/${tot(x)}/a ${a3.alphaYr} t ${a3.t} Sh ${s3.sharpe}v${h3.sharpe}; `;}
 console.log(line);
 // drop best 1% of days: (a) of the rule's own return, (b) of the rule-minus-beta*hold active return
 {const n=r.r.length,k=Math.ceil(n*.01);const order=Array.from(r.r.keys()).sort((a,b)=>r.r[b]-r.r[a]);const drop=new Set(order.slice(0,k));const rr=[],dd=[],hh=[];for(let i=0;i<n;i++)if(!drop.has(i)){rr.push(r.r[i]);dd.push(r.d[i]);hh.push(h.r[i]);}
  const x={r:Float64Array.from(rr),d:Int32Array.from(dd)},y={r:Float64Array.from(hh),d:Int32Array.from(dd)};console.log('  drop best 1% rule days ('+k+'):',Q.fmt(Q.stats(x)),'| hold same days',Q.fmt(Q.stats(y)),'alpha',JSON.stringify(Q.alpha(x,y)));
  const act=Array.from(r.r,(v,i)=>v-al.beta*h.r[i]);const o2=Array.from(act.keys()).sort((a,b)=>act[b]-act[a]);const d2=new Set(o2.slice(0,k));const r2=[],dd2=[],h2=[];for(let i=0;i<n;i++)if(!d2.has(i)){r2.push(r.r[i]);dd2.push(r.d[i]);h2.push(h.r[i]);}
  const x2={r:Float64Array.from(r2),d:Int32Array.from(dd2)},y2={r:Float64Array.from(h2),d:Int32Array.from(dd2)};console.log('  drop best 1% active days:',Q.fmt(Q.stats(x2)),'alpha',JSON.stringify(Q.alpha(x2,y2)),'| dropped days by year',JSON.stringify(o2.slice(0,k).reduce((m,i)=>{const y=Math.floor(r.d[i]/10000);m[y]=(m[y]||0)+1;return m;},{})));
  // where does the alpha come from: sum of daily active return by year
  const by={};for(let i=0;i<n;i++){const y=Math.floor(r.d[i]/10000);by[y]=(by[y]||0)+act[i]*100;}console.log('  active return (rule - beta*hold) by year, %:',Object.entries(by).map(([y,v])=>y+' '+v.toFixed(1)).join(', '));}
 // same volatility as holding
 {const k=Math.min(2,hs.vol/s.vol),x=Q.run({[sym]:Float64Array.from(w,v=>v*k)},o);console.log('  scaled x'+k.toFixed(2),Q.fmt(Q.stats(x)));for(const [a,b] of [[20090701,20161231],[20100101,20161231]]){if(from>20000101){const xs=Q.stats(L.slice(x,a,b)),ys=Q.stats(L.slice(h,a,b));console.log(`   scaled ${a}-${b}: rule ${xs.cagr}% vol ${xs.vol} dd ${xs.maxdd} | hold ${ys.cagr}% vol ${ys.vol} dd ${ys.maxdd}`);}}}
 return{r,h,s,hs,al};}
const A=report('SK score4 rebuild','SPY',L.score4('SPY'));
const B=report('SK credit2 rebuild','SPY',L.credit2());
const Cq=report('SK score4 rebuild','QQQ',L.score4('QQQ'));
