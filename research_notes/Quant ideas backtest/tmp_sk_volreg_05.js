const L=require('./tmp_sk_volreg_lib.js');const {Q,C,T}=L;const FROM=20080201,o={from:FROM};
const w=L.score4('SPY'),r=Q.run({SPY:w},o),h=Q.hold('SPY',o);
const tot=(res,a,b)=>{let e=1;for(let i=0;i<res.r.length;i++)if(res.d[i]>=a&&res.d[i]<=b)e*=1+res.r[i];return((e-1)*100).toFixed(1);};
const avgW=(a,b)=>{let s=0,n=0;for(let t=0;t<T;t++)if(C[t]>=a&&C[t]<=b){s+=w[t];n++;}return(s/n).toFixed(2);};
console.log('Episodes (hold % / rule % / average weight), sell-off then the rebound that followed');
for(const [nm,a,b,c] of [['2008 H1',20080201,20080630,20080829],['2008 crash',20080901,20090309,20090630],['2010 flash/euro',20100423,20100702,20101029],['2011 debt/euro',20110429,20111003,20120330],['2012 spring',20120402,20120601,20120914],['2015 Aug',20150720,20150825,20151103],['2016 Jan-Feb',20151103,20160211,20160531],['2016 Brexit',20160608,20160627,20160815]])
 console.log(`  ${nm.padEnd(16)} drop ${a}-${b}: ${tot(h,a,b)} / ${tot(r,a,b)} / w ${avgW(a,b)}   rebound to ${c}: ${tot(h,b+1,c)} / ${tot(r,b+1,c)} / w ${avgW(b+1,c)}   round trip: ${tot(h,a,c)} / ${tot(r,a,c)}`);
// paired block bootstrap of the Sharpe difference (rule minus hold), 20-day blocks
function boot(a,b,reps=4000,blk=20,seed=5){const rs=L.slice(r,a,b),hs=L.slice(h,a,b),n=rs.r.length,cs=Q.cash(),idx=new Map();for(let t=0;t<T;t++)idx.set(C[t],t);
 const x=new Float64Array(n),y=new Float64Array(n);for(let i=0;i<n;i++){const c=cs[idx.get(rs.d[i])];x[i]=rs.r[i]-c;y[i]=hs.r[i]-c;}
 const sh=v=>{let s=0,q=0;for(const z of v){s+=z;q+=z*z;}const m=s/v.length;return m/Math.sqrt(q/v.length-m*m)*Math.sqrt(252);};
 const rnd=L.rng(seed),d=[];const bx=new Float64Array(n),by=new Float64Array(n);for(let k=0;k<reps;k++){let i=0;while(i<n){const s=Math.floor(rnd()*n);for(let j=0;j<blk&&i<n;j++,i++){bx[i]=x[(s+j)%n];by[i]=y[(s+j)%n];}}d.push(sh(bx)-sh(by));}
 d.sort((p,q)=>p-q);const real=sh(x)-sh(y);return{real:+real.toFixed(3),lo:+d[Math.floor(reps*.025)].toFixed(3),hi:+d[Math.floor(reps*.975)].toFixed(3),pNeg:+(d.filter(z=>z<=0).length/reps).toFixed(3)};}
console.log('\nSharpe(rule)-Sharpe(hold), block bootstrap 95% interval, share of draws <= 0');
for(const [a,b] of [[20080201,20161231],[20090101,20161231],[20090701,20161231],[20100101,20161231],[20130101,20161231]])console.log(' ',a,b,JSON.stringify(boot(a,b)));
// vol-matched after the crash: scale so the rule has the same volatility as SPY in that window, with financing
for(const [a,b] of [[20090701,20161231],[20100101,20161231]]){const sr=Q.stats(L.slice(r,a,b)),sh=Q.stats(L.slice(h,a,b)),k=sh.vol/sr.vol;const x=Q.run({SPY:Float64Array.from(w,v=>v*k)},{from:a,to:b});const sx=Q.stats(x);console.log(`vol-matched ${a}-${b}: x${k.toFixed(2)} rule ${sx.cagr}% vol ${sx.vol} dd ${sx.maxdd} | hold ${sh.cagr}% vol ${sh.vol} dd ${sh.maxdd}`);}
// ---- voltarget baseline, rebuilt
{const wv=L.volTarget('SPY'),f=19940101,rv=Q.run({SPY:wv},{from:f}),hv=Q.hold('SPY',{from:f}),s=Q.stats(rv);Q.logTrial('volreg_skeptic','SK voltarget rebuild',{from:f},s);
 console.log('\nvoltarget SPY 1994-2016:',Q.fmt(s),'| hold',Q.fmt(Q.stats(hv)),'| alpha',JSON.stringify(Q.alpha(rv,hv)),'exp',rv.exposure.toFixed(2));
 for(const [a,b] of [[19940101,19991231],[20000101,20071231],[20080101,20161231],[20090701,20161231]]){const x=L.slice(rv,a,b),y=L.slice(hv,a,b);console.log(`   ${a}-${b}: Sh ${Q.stats(x).sharpe} v ${Q.stats(y).sharpe} alpha ${JSON.stringify(Q.alpha(x,y))}`);}
 const kr=[],kd=[],kh=[];for(let i=0;i<rv.r.length;i++)if(Math.floor(rv.d[i]/10000)!==2008){kr.push(rv.r[i]);kd.push(rv.d[i]);kh.push(hv.r[i]);}console.log('   without 2008: alpha',JSON.stringify(Q.alpha({r:Float64Array.from(kr),d:Int32Array.from(kd)},{r:Float64Array.from(kh),d:Int32Array.from(kd)})));
 console.log('   costs x2',Q.fmt(Q.stats(Q.run({SPY:wv},{from:f,costMult:2}))),'| delay1',Q.stats(Q.run({SPY:L.delay(wv,1)},{from:f})).sharpe);}
// ---- expected best-of-N under the null: with N independent tries of a zero-alpha rule, how big is the largest alpha t?
{const rnd=L.rng(3);const g=()=>{let u=0;for(let i=0;i<12;i++)u+=rnd();return u-6;};for(const N of [20,50,100,528]){const m=[];for(let k=0;k<3000;k++){let b=-9;for(let i=0;i<N;i++){const z=g();if(z>b)b=z;}m.push(b);}m.sort((a,b)=>a-b);console.log(`best alpha t of ${N} independent zero-alpha tries: median ${m[1500].toFixed(2)} p95 ${m[2850].toFixed(2)}`);}}
