// halves and regimes: at the SAME volatility as holding (leverage capped at 2x and uncapped), does c1/c2 make more, with alpha t>=2, in each half? Plus calendar years won, and what each leg earns.
const S=require('./tmp_sk_rotation_lib.js'),{Q}=S,{samples,cands}=require('./tmp_sk_rotation_02.js');const C=Q.cal(),T=C.length;
const WIN={ETF04:[[20041001,20101231],[20110101,20161231],[20100101,20161231],[20041001,20071231]],FUND96:[[19960701,20061231],[20070101,20161231]],LONG87:[[19870601,19991231],[20000101,20161231]],LONG84:[[19840601,19991231],[20000101,20161231],[19840601,19950101]]};
const f=st=>`${st.sharpe.toFixed(2)}/${st.cagr.toFixed(1)}%`;
for(const s of samples){const from=s.from,spy=s.m.SPY,ief=s.m.IEF,hs=Q.hold(spy,{from}),hb=Q.hold(ief,{from}),h64=Q.run(S.mixW({[spy]:.6,[ief]:.4}),{from});const cc=cands(s);
 console.log(`\n=== ${s.nm}`);
 for(const k of ['c1','c2']){const W=S.gateSk(cc[k]),r=Q.run(W,{from});
  for(const [a,b] of WIN[s.nm]){const rr=S.sl(r,a,b),hh=S.sl(hs,a,b),bb=S.sl(hb,a,b),mm=S.sl(h64,a,b),st=Q.stats(rr),sh=Q.stats(hh),sm=Q.stats(mm);
   // same vol inside the window (in-sample scaling, which flatters the rule): leverage = hold vol / rule vol
   const out=[];for(const cap of [2,99]){const kL=Math.min(cap,sh.vol/st.vol),r2=S.sl(Q.run(S.scaleW(W,kL),{from}),a,b),s2=Q.stats(r2);const k6=s2.vol/sm.vol,r6=Q.stats(S.sl(Q.run(S.scaleW(S.mixW({[spy]:.6,[ief]:.4}),k6),{from}),a,b));out.push(`x${kL.toFixed(2)}: ${s2.cagr.toFixed(1)}%/yr vol ${s2.vol} dd ${s2.maxdd} (60/40 at that vol, x${k6.toFixed(2)}: ${r6.cagr.toFixed(1)}% dd ${r6.maxdd})`);}
   const a1=Q.alpha(rr,hh),a6=Q.alpha(rr,mm),a2=S.alphaK(rr,[hh,bb]);
   console.log(`${k} ${a}-${b}: rule ${f(st)} vol ${st.vol} | hold ${f(sh)} vol ${sh.vol} dd ${sh.maxdd} | 60/40 ${f(sm)} | ${out.join(' ; ')} | alpha t vs hold ${a1.t}, vs 60/40 ${a6.t}, vs SPY+bond ${a2.t}`);}
  // calendar years: rule at 1x and 2x against holding
  const r2=Q.run(S.scaleW(W,2),{from});const yr=res=>{const o={};for(let i=0;i<res.r.length;i++){const y=Math.floor(res.d[i]/10000);o[y]=(o[y]||1)*(1+res.r[i]);}return o;};const y1=yr(r),y2=yr(r2),yh=yr(hs),y6=yr(h64);
  let w1=0,w2=0,w6=0,n=0;const big=[];for(const y in yh){n++;if(y1[y]>yh[y])w1++;if(y2[y]>yh[y])w2++;if(y1[y]>y6[y])w6++;big.push([y,(y2[y]-yh[y])*100]);}
  big.sort((a,b)=>b[1]-a[1]);const tot=big.reduce((x,z)=>x+z[1],0);
  console.log(`   years: 1x beats hold in ${w1}/${n}, 1x beats 60/40 in ${w6}/${n}, 2x beats hold in ${w2}/${n}. Sum of yearly (2x minus hold) = ${tot.toFixed(0)} points; top 3 years give ${big.slice(0,3).map(z=>z[0]+' +'+z[1].toFixed(0)).join(', ')}; worst 3 ${big.slice(-3).map(z=>z[0]+' '+z[1].toFixed(0)).join(', ')}`);
  if(k==='c1'){ // legs
   const cs=Q.cash();const leg=(sym)=>Q.run({[sym]:W[sym]},{from,financing:false});const ls=leg(spy),lb=leg(ief);
   const ann=(res,a,b)=>{let x=0,n=0;const idx=new Map();for(let t=0;t<T;t++)idx.set(C[t],t);let ex=0;for(let i=0;i<res.r.length;i++)if(res.d[i]>=a&&res.d[i]<=b){const t=idx.get(res.d[i]);x+=res.r[i];n++;}return x/n*252*100;};
   const exc=(sym,a,b)=>{let x=0,n=0,w=0;const al=Q.aligned(sym);for(let t=2;t<T;t++)if(C[t]>=a&&C[t]<=b){x+=W[sym][t-1]*(al.x[t]/al.x[t-1]-1-cs[t]);w+=W[sym][t-1];n++;}return[x/n*252*100,w/n];};
   const hx=(sym,a,b)=>{let x=0,n=0;const al=Q.aligned(sym);for(let t=2;t<T;t++)if(C[t]>=a&&C[t]<=b){x+=al.x[t]/al.x[t-1]-1-cs[t];n++;}return x/n*252*100;};
   for(const [a,b] of [[from,20161231],...WIN[s.nm]]){const [es,ws]=exc(spy,a,b),[eb,wb]=exc(ief,a,b);console.log(`   legs ${a}-${b}: stock leg earns ${es.toFixed(2)}%/yr over cash at average weight ${ws.toFixed(2)} (= ${(es/ws).toFixed(1)}% per unit held; always holding earns ${hx(spy,a,b).toFixed(1)}%) | bond leg ${eb.toFixed(2)}%/yr at weight ${wb.toFixed(2)} (= ${(eb/wb).toFixed(1)}% per unit; always holding ${hx(ief,a,b).toFixed(1)}%)`);}}
 }}
