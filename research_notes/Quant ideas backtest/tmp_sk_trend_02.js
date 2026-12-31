// Stress + the key question for the two basket candidates (long history with fund stand-ins, and the frozen ETF-only module)
const L=require('./tmp_sk_trend_lib.js'),Q=L.Q,{f1,lever,sub,alphaN,delay}=L;const C=Q.cal(),T=C.length;
const mixW=(ws)=>{const W={};for(const [s,w] of ws){W[s]=new Float64Array(T);const a=Q.aligned(s);for(let t=0;t<T;t++)W[s][t]=a.x[t]>0?w:0;}return W;};
const al=(r,b)=>{const a=Q.alpha(r,b);return `a ${a.alphaYr}% t ${a.t} b ${a.beta}`;};
function yearly(res){const y={};for(let i=0;i<res.r.length;i++){const k=Math.floor(res.d[i]/10000);y[k]=(y[k]||1)*(1+res.r[i]);}return y;}
function report(tag,slots,sized,from,stock,bond){console.log('\n================ '+tag+' from '+from);
 const o={sized,avail:slots!==L.ETF10},W=L.build(slots,o),Wh=L.build(slots,{...o,always:true}),Whe=L.build(slots,{avail:o.avail,always:true});
 const r=Q.run(W,{from}),twin=Q.run(Wh,{from}),twinE=Q.run(Whe,{from}),hs=Q.hold(stock,{from}),b64=Q.run(mixW([[stock,.6],[bond,.4]]),{from}),hb=Q.hold(bond,{from});
 const st=Q.stats(r);Q.logTrial('trend_skeptic',tag+' base',{from},st);
 console.log('strategy      ',f1(st),'t',st.t,'turnover',r.turnover.toFixed(1),'exposure',r.exposure.toFixed(2));
 console.log('twin (same sizing, always long)',f1(Q.stats(twin)),'|',al(r,twin));
 console.log('twin equal 1/N hold           ',f1(Q.stats(twinE)),'|',al(r,twinE));
 console.log('hold '+stock+'  ',f1(Q.stats(hs)),'|',al(r,hs));
 console.log('60/40 '+stock+'/'+bond,f1(Q.stats(b64)),'|',al(r,b64));
 console.log('2-factor alpha (stock + bond, free betas):',JSON.stringify(alphaN(r,[hs,hb])),' twin same test:',JSON.stringify(alphaN(twin,[hs,hb])));
 // same volatility comparisons (lever capped at 2x)
 for(const [nm,b] of [['twin',twin],['twin equal',twinE],['60/40',b64],[stock,hs]]){const bv=Q.stats(b).vol,k=Math.min(2,bv/st.vol),ls=Q.stats(lever(r,k));console.log(`  at ${nm} vol (${bv}): lever x${k.toFixed(2)}${bv/st.vol>2?' (CAPPED, wanted x'+(bv/st.vol).toFixed(2)+')':''} -> ${f1(ls)}  vs ${nm} ${Q.stats(b).cagr}%/yr dd ${Q.stats(b).maxdd}`);}
 // costs and delays
 console.log('costs x2/x3 Sharpe:',[2,3,5].map(c=>{const s=Q.stats(Q.run(W,{from,costMult:c}));Q.logTrial('trend_skeptic',tag+' cost',{c},s);return `x${c} ${s.sharpe} (${s.cagr}%)`;}).join('  '),'| delay 1/2/5 days:',[1,2,5].map(k=>{const rr=Q.run(delay(W,k),{from}),s=Q.stats(rr);Q.logTrial('trend_skeptic',tag+' delay',{k},s);return `${s.sharpe} (a vs twin t ${Q.alpha(rr,Q.run(delay(Wh,k),{from})).t})`;}).join('  '));
 // sub-periods
 const PP=[[19870101,19991231],[20000101,20071231],[20080101,20161231],[19870101,19931231],[19940101,19991231],[20000101,20021231],[20030101,20071231],[20080101,20091231],[20100101,20161231]];
 for(const [a,b] of PP){const x=sub(r,a,b);if(x.r.length<200)continue;const tw=sub(twin,a,b),s6=sub(b64,a,b),sk=sub(hs,a,b),sx=Q.stats(x),stw=Q.stats(tw);const k=Math.min(2,stw.vol/sx.vol);
  console.log(` ${a}-${b}: strat ${f1(sx)} | twin Sh ${stw.sharpe} ${stw.cagr}% | 60/40 Sh ${Q.stats(s6).sharpe} | ${stock} Sh ${Q.stats(sk).sharpe} | alpha vs twin t ${Q.alpha(x,tw).t}, vs 60/40 t ${Q.alpha(x,s6).t}, vs ${stock} t ${Q.alpha(x,sk).t} | at twin vol x${k.toFixed(2)}: ${Q.stats(lever(x,k)).cagr}% vs ${stw.cagr}%`);}
 // drop best year (by active return vs twin) and best 1% of days
 const ys=yearly(r),yt=yearly(twin);const yrs=Object.keys(ys).map(Number),act=yrs.map(y=>[y,ys[y]-yt[y]]).sort((a,b)=>b[1]-a[1]);const byRet=yrs.map(y=>[y,ys[y]-1]).sort((a,b)=>b[1]-a[1]);
 console.log('best years by active return vs twin:',act.slice(0,4).map(z=>z[0]+' '+(z[1]*100).toFixed(1)+'%').join(', '),'| worst:',act.slice(-4).map(z=>z[0]+' '+(z[1]*100).toFixed(1)+'%').join(', '));
 console.log('years strategy beat twin:',act.filter(z=>z[1]>0).length,'of',act.length,'| beat',stock+':',yrs.filter(y=>ys[y]>yearly(hs)[y]).length);
 for(const nDrop of [1,2,3]){const set=new Set(act.slice(0,nDrop).map(z=>z[0])),dr=d=>set.has(Math.floor(d/10000));const x=sub(r,0,99999999,dr),tw=sub(twin,0,99999999,dr),k6=sub(b64,0,99999999,dr),sk=sub(hs,0,99999999,dr);
  console.log(` drop best ${nDrop} active year(s) [${[...set]}]: Sharpe ${Q.stats(x).sharpe} twin ${Q.stats(tw).sharpe}; alpha vs twin t ${Q.alpha(x,tw).t}, vs 60/40 t ${Q.alpha(x,k6).t}, vs ${stock} t ${Q.alpha(x,sk).t}`);}
 {const set=new Set([byRet[0][0]]),dr=d=>set.has(Math.floor(d/10000));console.log(` drop strategy's best return year [${byRet[0][0]}]: Sharpe ${Q.stats(sub(r,0,99999999,dr)).sharpe}`);}
 {const srt=Array.from(r.r).sort((a,b)=>b-a),cutv=srt[Math.floor(r.r.length*.01)];const x=sub(r,0,99999999,(d,v)=>v>=cutv);const hsrt=Array.from(twin.r).sort((a,b)=>b-a),hc=hsrt[Math.floor(twin.r.length*.01)],hx=sub(twin,0,99999999,(d,v)=>v>=hc);
  // active days: strategy minus twin
  const tm=new Map();for(let i=0;i<twin.r.length;i++)tm.set(twin.d[i],twin.r[i]);const diffs=Array.from(r.r).map((v,i)=>v-tm.get(r.d[i])).sort((a,b)=>b-a),dc=diffs[Math.floor(diffs.length*.01)];const xa=sub(r,0,99999999,(d,v)=>v-tm.get(d)>=dc),ta=sub(twin,0,99999999,(d,v)=>false);const keep=new Set(xa.d);const tb=sub(twin,0,99999999,(d)=>!keep.has(d));
  console.log(` drop best 1% of days: strategy Sharpe ${Q.stats(x).sharpe} (${Q.stats(x).cagr}%); twin dropping ITS best 1%: ${Q.stats(hx).sharpe}. Drop the 1% of days where strategy most beat twin: alpha vs twin ${Q.alpha(xa,tb).alphaYr}% t ${Q.alpha(xa,tb).t}`);}
 return{r,twin,W};}
report('sized long-history',L.SLOTS,true,19870601,'VFINX','VUSTX');
report('equal long-history',L.SLOTS,false,19870601,'VFINX','VUSTX');
report('sized ETF-only frozen',L.ETF10,true,20070101,'SPY','IEF');
report('equal ETF-only frozen',L.ETF10,false,20070101,'SPY','IEF');
