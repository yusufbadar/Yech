const L=require('./tmp_volreg_lib.js');const {Q,C,T,A}=L;
const ratio=(a,b)=>{const x=A(a).x,y=A(b).x,r=new Float64Array(T);for(let t=0;t<T;t++)r[t]=x[t]/y[t];return r;};
const comb=(f)=>{const w=new Float64Array(T);for(let t=0;t<T;t++)w[t]=f(t);return w;};
function sigs(sym){const vix=A('^VIX').x,v3=A('^VIX3M').x,rH=ratio('HYG','IEF'),mH=Q.sma(rH,200),rLq=ratio('LQD','IEF'),mL=Q.sma(rLq,200),x=A(sym).x,rv20=L.rv(x,20),m200=Q.sma(x,200);
 return{cr:L.bin(t=>rH[t]>mH[t]),crL:L.bin(t=>rLq[t]>mL[t]),ts:L.bin(t=>vix[t]<v3[t]),vrp:L.bin(t=>rv20[t]<vix[t]+5),tr:L.bin(t=>x[t]>m200[t])};}
const excl=(res,a,b)=>{const r=[],d=[];for(let i=0;i<res.r.length;i++){if(res.d[i]>=a&&res.d[i]<=b){r.push(res.r[i]);d.push(res.d[i]);}}return{r:Float64Array.from(r),d:Int32Array.from(d)};};
const F=20080201;
for(const sym of ['SPY','QQQ','IWM']){const s=sigs(sym);const R={
 'A cr':s.cr,'B avg(cr,crL)':comb(t=>(s.cr[t]+s.crL[t])/2),'C avg(cr,ts,vrp)':comb(t=>(s.cr[t]+s.ts[t]+s.vrp[t])/3),'C2 avg(cr,ts)':comb(t=>(s.cr[t]+s.ts[t])/2),'D cr OR ts':comb(t=>Math.max(s.cr[t],s.ts[t])),
 'E cr OR tr':comb(t=>Math.max(s.cr[t],s.tr[t])),'F tr (ref)':s.tr,'G avg(cr,crL,ts)':comb(t=>(s.cr[t]+s.crL[t]+s.ts[t])/3),'H avg(cr,crL,ts,vrp)':comb(t=>(s.cr[t]+s.crL[t]+s.ts[t]+s.vrp[t])/4)};
 console.log('=====',sym,'from',F);const h=Q.hold(sym,{from:F});
 for(const k in R){const W={[sym]:R[k]};const e=L.ev('volreg',k,{sym,final:1},W,sym,F,{quiet:true});const p1=excl(e.r,20090701,20161231),hp=excl(h,20090701,20161231),s1=Q.stats(p1),hs=Q.stats(hp),a1=Q.alpha(p1,hp);const d1=Q.stats(Q.run(L.delay(W,1),{from:F}));const pl=L.placebo(W,sym,F,200,3);
  console.log(k.padEnd(22),`Sh ${e.s.sharpe} cagr ${e.s.cagr} vol ${e.s.vol} dd ${e.s.maxdd} | hold Sh ${e.hs.sharpe} cagr ${e.hs.cagr} | a ${e.al.alphaYr} t ${e.al.t} | 2x ${e.r2.sharpe} d1 ${d1.sharpe} | exp ${e.r.exposure.toFixed(2)} to ${e.r.turnover.toFixed(1)} | 2009H2-2016: Sh ${s1.sharpe} vs ${hs.sharpe}, cagr ${s1.cagr} vs ${hs.cagr}, a ${a1.alphaYr} t ${a1.t} | placebo med ${pl.median} p95 ${pl.p95} beat ${pl.pctBeat}%`);}}
