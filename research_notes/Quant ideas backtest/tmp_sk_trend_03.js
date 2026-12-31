// Candidate 3 (SPY 200-day with 2% band) stress, and start-date sensitivity of the basket's long history
const L=require('./tmp_sk_trend_lib.js'),Q=L.Q,{f1,lever,sub,delay}=L;const C=Q.cal(),T=C.length;
function yearly(res){const y={};for(let i=0;i<res.r.length;i++){const k=Math.floor(res.d[i]/10000);y[k]=(y[k]||1)*(1+res.r[i]);}return y;}
for(const [s,from] of [['SPY',19940201],['VFINX',19810101],['^GSPC',19810101]]){console.log('\n=========== '+s+' from '+from+(s==='^GSPC'?' (price index, no dividends: signal check only)':''));
 const W=L.build([s],{}),r=Q.run(W,{from}),h=Q.hold(s,{from}),st=Q.stats(r),hs=Q.stats(h),a=Q.alpha(r,h);Q.logTrial('trend_skeptic','spy200 base '+s,{from},st);
 console.log('trend',f1(st),'t',st.t,'turnover',r.turnover.toFixed(2),'in market',r.exposure.toFixed(2));console.log('hold ',f1(hs),'| alpha',JSON.stringify(a));
 const k=Math.min(2,hs.vol/st.vol),lv=Q.stats(lever(r,k));console.log(`at hold's vol: lever x${k.toFixed(2)} -> ${f1(lv)} vs hold ${hs.cagr}%/yr dd ${hs.maxdd}`);
 console.log('costs:',[2,3,5].map(c=>{const z=Q.stats(Q.run(W,{from,costMult:c}));return `x${c} Sh ${z.sharpe}`;}).join(' '),'| delay:',[1,2,5].map(d=>{const rr=Q.run(delay(W,d),{from});return `${d}d Sh ${Q.stats(rr).sharpe} alpha t ${Q.alpha(rr,h).t}`;}).join('; '));
 for(const [a0,b0] of [[19810101,19891231],[19900101,19991231],[19810101,19991231],[20000101,20071231],[20080101,20161231],[20000101,20021231],[20030101,20071231],[20080101,20091231],[20100101,20161231]]){const x=sub(r,a0,b0);if(x.r.length<200)continue;const y=sub(h,a0,b0),sx=Q.stats(x),sy=Q.stats(y),kk=Math.min(2,sy.vol/sx.vol);
  console.log(` ${a0}-${b0}: trend ${f1(sx)} | hold ${f1(sy)} | alpha ${Q.alpha(x,y).alphaYr}% t ${Q.alpha(x,y).t} | at hold vol x${kk.toFixed(2)}: ${Q.stats(lever(x,kk)).cagr}% vs ${sy.cagr}%`);}
 const ys=yearly(r),yh=yearly(h),yrs=Object.keys(ys).map(Number),act=yrs.map(y=>[y,ys[y]-yh[y]]).sort((p,q)=>q[1]-p[1]);
 console.log('years trend beat hold:',act.filter(z=>z[1]>0.0005).length,'tied (always in):',act.filter(z=>Math.abs(z[1])<=0.0005).length,'lost:',act.filter(z=>z[1]<-0.0005).length,'| best:',act.slice(0,4).map(z=>z[0]+' +'+(z[1]*100).toFixed(0)+'%').join(', '),'| worst:',act.slice(-4).map(z=>z[0]+' '+(z[1]*100).toFixed(0)+'%').join(', '));
 for(const n of [1,2,3]){const set=new Set(act.slice(0,n).map(z=>z[0])),dr=d=>set.has(Math.floor(d/10000)),x=sub(r,0,99999999,dr),y=sub(h,0,99999999,dr);console.log(` drop best ${n} year(s) [${[...set]}]: trend Sh ${Q.stats(x).sharpe} ${Q.stats(x).cagr}% | hold Sh ${Q.stats(y).sharpe} ${Q.stats(y).cagr}% | alpha ${Q.alpha(x,y).alphaYr}% t ${Q.alpha(x,y).t}`);}
 {const hm=new Map();for(let i=0;i<h.r.length;i++)hm.set(h.d[i],h.r[i]);const df=Array.from(r.r).map((v,i)=>v-hm.get(r.d[i])).sort((p,q)=>q-p),dc=df[Math.floor(df.length*.01)];const keepx=sub(r,0,99999999,(d,v)=>v-hm.get(d)>=dc),ks=new Set(keepx.d),y=sub(h,0,99999999,d=>!ks.has(d));
  const sr=Array.from(r.r).sort((p,q)=>q-p),sc=sr[Math.floor(sr.length*.01)],x2=sub(r,0,99999999,(d,v)=>v>=sc);
  console.log(` drop strategy's best 1% of days: Sh ${Q.stats(x2).sharpe}. Drop the 1% of days where trend most beat hold (${df.length-keepx.r.length} days): alpha ${Q.alpha(keepx,y).alphaYr}% t ${Q.alpha(keepx,y).t}`);}
 // neighbours (my own count)
 let out=[];for(const len of [100,150,200,250,300])for(const band of [0,.01,.02,.03,.05]){const rr=Q.run(L.build([s],{len,band}),{from}),z=Q.stats(rr);Q.logTrial('trend_skeptic','spy200 nb '+s,{len,band},z);out.push([len,band,z.sharpe,Q.alpha(rr,h).t]);}
 console.log('neighbours len/band: Sharpe (alpha t):',out.map(z=>`${z[0]}/${z[1]}: ${z[2]} (${z[3]})`).join(' | '));console.log(' alpha t>=2 in',out.filter(z=>z[3]>=2).length,'of',out.length,'neighbours; Sharpe above hold in',out.filter(z=>z[2]>hs.sharpe).length);}
// number of round trips and what a whipsaw year costs
{const W=L.build(['SPY'],{}).SPY;let sw=0;for(let t=1;t<T;t++)if(C[t]>=19940201&&W[t]!==W[t-1])sw++;console.log('\nSPY switches 1994-2016:',sw,'(',(sw/2).toFixed(0),'round trips in 23 years )');}
// start-date sensitivity of the long-history basket (their headline starts 1987-06, four months before the 1987 crash)
console.log('\n== basket long history by start date: sized Sharpe / twin Sharpe / alpha vs twin t / alpha vs 60-40 t');
{const Ws=L.build(L.SLOTS,{sized:true,avail:true}),Wh=L.build(L.SLOTS,{sized:true,avail:true,always:true}),We=L.build(L.SLOTS,{avail:true}),Whe=L.build(L.SLOTS,{avail:true,always:true});
 const m=(from)=>{const W={VFINX:new Float64Array(T),VUSTX:new Float64Array(T)};const a=Q.aligned('VFINX'),b=Q.aligned('VUSTX');for(let t=0;t<T;t++){W.VFINX[t]=a.x[t]>0?.6:0;W.VUSTX[t]=b.x[t]>0?.4:0;}return Q.run(W,{from});};
 for(const from of [19810101,19850101,19870601,19880101,19900101,19950101,20000101,20030101,20100101]){const r=Q.run(Ws,{from}),h=Q.run(Wh,{from}),e=Q.run(We,{from}),he=Q.run(Whe,{from}),b=m(from);
  console.log(` from ${from}: sized ${Q.stats(r).sharpe} twin ${Q.stats(h).sharpe} a t ${Q.alpha(r,h).t} | equal ${Q.stats(e).sharpe} twin ${Q.stats(he).sharpe} a t ${Q.alpha(e,he).t} | 60/40 ${Q.stats(b).sharpe} (sized a t ${Q.alpha(r,b).t}) | VFINX ${Q.stats(Q.hold('VFINX',{from})).sharpe}`);}}
