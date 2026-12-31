// the key question: same volatility as holding, alpha t >= 2, in more than one sub-period? And vs the honest benchmarks (60/40, SPY+IEF, static same-average mix).
const S=require('./tmp_sk_rotation_lib.js'),{Q}=S,{samples,cands}=require('./tmp_sk_rotation_02.js');
const C=Q.cal(),T=C.length,cs=Q.cash();
// run with a custom borrowing spread (engine has 0.5%/yr): subtract extra*(borrowed share) per day
function runSpread(W,opts,extra){const r=Q.run(W,opts);if(!extra)return r;const idx=new Map();for(let t=0;t<T;t++)idx.set(C[t],t);const o=Float64Array.from(r.r);for(let i=0;i<o.length;i++){const t=idx.get(r.d[i]);let ex=0;for(const s in W)ex+=W[s][t-1]||0;if(ex>1)o[i]-=(ex-1)*extra/252;}return{r:o,d:r.d};}
const PER={ETF04:[[20041001,20071231],[20080101,20091231],[20100101,20131231],[20140101,20161231]],FUND96:[[19960701,19991231],[20000101,20031231],[20040101,20071231],[20080101,20091231],[20100101,20161231]],LONG87:[[19870601,19941231],[19950101,19991231],[20000101,20071231],[20080101,20161231]],LONG84:[[19840601,19891231],[19900101,19991231],[20000101,20071231],[20080101,20161231]]};
const f=st=>st&&st.sharpe!==undefined?`${st.sharpe.toFixed(2)}/${st.cagr.toFixed(1)}%`:'n/a';
for(const s of samples){const from=s.from,spy=s.m.SPY,ief=s.m.IEF,hs=Q.hold(spy,{from}),hb=Q.hold(ief,{from}),h64=Q.run(S.mixW({[spy]:.6,[ief]:.4}),{from});const hst=Q.stats(hs);
 console.log(`\n=== ${s.nm} | hold ${spy} ${f(hst)} vol ${hst.vol} dd ${hst.maxdd} | hold ${ief} ${f(Q.stats(hb))} | 60/40 ${f(Q.stats(h64))}`);
 const cc=cands(s);for(const k in cc){const p=cc[k],W=S.gateSk(p),r=Q.run(W,{from}),st=Q.stats(r);
  // static mix with the same average weights (no timing at all)
  let t0=0;while(C[t0]<from)t0++;const aw={};for(const x in W){let e=0;for(let t=t0;t<T;t++)e+=W[x][t];aw[x]=+(e/(T-t0)).toFixed(3);}const rm=Q.run(S.mixW(aw),{from}),sm=Q.stats(rm);
  const a1=Q.alpha(r,hs),a6=Q.alpha(r,h64),a2=S.alphaK(r,[hs,hb]),am=Q.alpha(r,rm);
  console.log(`\n${k}: ${f(st)} vol ${st.vol} dd ${st.maxdd} | alpha vs hold ${a1.alphaYr} t ${a1.t} (beta ${a1.beta}) | vs 60/40 ${a6.alphaYr} t ${a6.t} | vs SPY+bond ${a2.alphaYr} t ${a2.t} betas ${a2.betas} | static mix ${JSON.stringify(aw)} ${f(sm)}; alpha vs static mix ${am.alphaYr} t ${am.t}`);
  // same volatility as holding: leverage needed, capped at 2x; compare CAGR, and to 60/40 and the static mix levered to the same vol
  const lev=(Wx,target,cap)=>{const v=Q.stats(Q.run(Wx,{from})).vol;return Math.min(cap,target/v);};
  for(const cap of [2,99]){const kL=lev(W,hst.vol,cap),r2=Q.run(S.scaleW(W,kL),{from}),s2=Q.stats(r2);const r2b=Q.stats(runSpread(S.scaleW(W,kL),{from},.02)),r2c=Q.stats(runSpread(S.scaleW(W,kL),{from},.045));
   const W6=S.mixW({[spy]:.6,[ief]:.4}),k6=lev(W6,s2.vol,99),s6=Q.stats(Q.run(S.scaleW(W6,k6),{from}));const Wm=S.mixW(aw),km=lev(Wm,s2.vol,99),smx=Q.stats(Q.run(S.scaleW(Wm,km),{from}));
   console.log(`   scaled x${kL.toFixed(2)} (cap ${cap}): ${f(s2)} vol ${s2.vol} dd ${s2.maxdd} [borrow at T-bill+2.5%: ${r2b.cagr}%, +5%: ${r2c.cagr}%] vs hold ${hst.cagr}% dd ${hst.maxdd} | 60/40 at the same vol (x${k6.toFixed(2)}) ${f(s6)} dd ${s6.maxdd} | static mix at the same vol (x${km.toFixed(2)}) ${f(smx)} dd ${smx.maxdd}`);}
  // sub-periods
  for(const [a,b] of PER[s.nm]){const rr=S.sl(r,a,b),hh=S.sl(hs,a,b),bb=S.sl(hb,a,b),mm=S.sl(h64,a,b),xx=S.sl(rm,a,b);const x1=Q.alpha(rr,hh),x6=Q.alpha(rr,mm),x2=S.alphaK(rr,[hh,bb]),xm=Q.alpha(rr,xx);
   console.log(`   ${a}-${b}: gate ${f(Q.stats(rr))} | hold ${f(Q.stats(hh))} | 60/40 ${f(Q.stats(mm))} | static ${f(Q.stats(xx))} | alpha t vs hold ${x1.t}, vs 60/40 ${x6.t}, vs SPY+bond ${x2.t}, vs static ${xm.t}`);}
 }}
