// candidate 2 rebuilt from the text + stress; one-chart forms of both candidates; other markets
const K=require('./tmp_sk_xsec_lib.js'),Q=K.Q,M=require('./fam/xsec.js');const C=Q.cal(),T=C.length;
const have=K.LIST.filter(s=>Q.load(s)&&Q.load(s).n>0);
const momv=(x,t)=>(t>=252&&x[t-252]>0&&x[t-21]>0&&x[t]>0)?x[t-21]/x[t-252]-1:NaN;
function c2(opts={}){const margin=opts.margin??0.30,ref=opts.ref||'SPY',list=opts.list||have,cap=opts.cap??0.2,R=Q.aligned(ref).x,X=list.map(s=>Q.aligned(s).x),W={};list.forEach(s=>W[s]=new Float64Array(T));let on=[];
 for(let t=1;t<T;t++){if(Math.floor(C[t]/100)!==Math.floor(C[t-1]/100)){on=[];const m0=momv(R,t);if(m0===m0)for(let i=0;i<list.length;i++){const m=momv(X[i],t);if(m===m&&m-m0>=margin)on.push(i);}}
  const w=on.length?Math.min(cap,1/on.length):0;for(const i of on)W[list[i]][t]=w;}
 if(opts.delay){const k=opts.delay;for(const s in W){const w=W[s],o=new Float64Array(T);for(let t=k;t<T;t++)o[t]=w[t-k];W[s]=o;}}return W;}
const th=M.candidates[1].build(),mi=c2();let diff=0,cells=0;for(const s of new Set([...Object.keys(th),...Object.keys(mi)]))for(let t=0;t<T;t++){cells++;if(Math.abs(((th[s]||[])[t]||0)-((mi[s]||[])[t]||0))>1e-12)diff++;}
console.log('C2 rebuild vs theirs: cells',cells,'different',diff);
const from=19940301,B=K.ew(),b=Q.run(B,{from}),r=Q.run(mi,{from});console.log(K.line('C2 1994-2016',r,b));console.log(K.perLines(r,b,[[19940301,19991231],[20000101,20071231],[20080101,20161231],[20000101,20161231]]));console.log('  turnover',r.turnover.toFixed(1),'exposure',r.exposure.toFixed(2));
const al=(x,y,a=from,z=20161231)=>{const A=Q.alpha(K.sub(x,a,z),K.sub(y,a,z));return `${A.alphaYr}(${A.t})`;};
for(const cm of [2,3]){const x=Q.run(mi,{from,costMult:cm}),y=Q.run(B,{from,costMult:cm});console.log(`  cost x${cm}: alpha full ${al(x,y)} | 00-16 ${al(x,y,20000101)}`);}
for(const d of [1,2]){const x=Q.run(c2({delay:d}),{from});console.log(`  delay +${d}: alpha full ${al(x,b)} | 00-16 ${al(x,b,20000101)}`);Q.logTrial('sk_xsec','C2 delay',{d},Q.stats(x));}
{const yrs={};for(let i=0;i<r.r.length;i++){const y=Math.floor(r.d[i]/10000);(yrs[y]=yrs[y]||{s:1,e:1});yrs[y].s*=1+r.r[i];yrs[y].e*=1+b.r[i];}const yl=Object.entries(yrs).map(([y,v])=>[+y,v.s-v.e]).sort((a,b)=>b[1]-a[1]);const by=yl[0][0];
 const keep=i=>Math.floor(r.d[i]/10000)!==by;const rr=[],dd=[],br=[];for(let i=0;i<r.r.length;i++)if(keep(i)){rr.push(r.r[i]);dd.push(r.d[i]);br.push(b.r[i]);}const A=Q.alpha({r:rr,d:dd},{r:br,d:dd});console.log(`  drop best year ${by}: alpha ${A.alphaYr}(${A.t})`);
 const act=Array.from(r.r,(v,i)=>[v-b.r[i],i]).sort((a,b)=>b[0]-a[0]),n1=Math.round(r.r.length*.01),S=new Set(act.slice(0,n1).map(z=>z[1]));const r2=[],d2=[],b2=[];for(let i=0;i<r.r.length;i++)if(!S.has(i)){r2.push(r.r[i]);d2.push(r.d[i]);b2.push(b.r[i]);}const A2=Q.alpha({r:r2,d:d2},{r:b2,d:d2});console.log(`  drop best 1% active days: alpha ${A2.alphaYr}(${A2.t})`);}
// C2 against C1's diagnostics: without the 9 mega-winners
{const giants='AAPL MSFT NVDA AMZN GOOGL META TSLA NFLX AVGO'.split(' '),list=have.filter(s=>!giants.includes(s)),x=Q.run(c2({list}),{from}),y=Q.run(K.ew(list),{from});console.log(`  without 9 mega-winners: alpha full ${al(x,y)} | 94-99 ${al(x,y,from,19991231)} | 00-16 ${al(x,y,20000101)} Sh ${Q.stats(x).sharpe} vs ${Q.stats(y).sharpe}`);}
// ---- one-chart forms: in the chart stock while the signal is on, else cash; against holding that stock
function oneChart(nm,Wsig,from){const res=[];for(const s of have){const w=new Float64Array(T);let onDays=0,el=0;for(let t=0;t<T;t++){if(B[s][t]>0)el++;if(Wsig[s]&&Wsig[s][t]>0){w[t]=1;onDays++;}}const a=Q.aligned(s);let t0=0;while(t0<T&&!(B[s][t0]>0))t0++;if(T-t0<756)continue;const f=Math.max(from,C[t0]);
  const x=Q.run({[s]:w},{from:f}),h=Q.hold(s,{from:f}),sx=Q.stats(x),sh=Q.stats(h),A=Q.alpha(x,h);
  const post=(()=>{const f2=Math.max(f,20000101);const x2=K.sub(x,f2,20161231),h2=K.sub(h,f2,20161231);if(x2.r.length<756)return null;return{a:Q.alpha(x2,h2),sx:Q.stats(x2),sh:Q.stats(h2)};})();
  res.push({s,exp:x.exposure,sx,sh,A,post});}
 const n=res.length,med=v=>{v=v.slice().sort((a,b)=>a-b);return v[v.length>>1];},mean=v=>v.reduce((a,b)=>a+b,0)/v.length;
 console.log(`${nm}: ${n} stocks | time in market mean ${(mean(res.map(z=>z.exp))*100).toFixed(0)}% | Sharpe above holding ${res.filter(z=>z.sx.sharpe>z.sh.sharpe).length} | more money than holding ${res.filter(z=>z.sx.cagr>z.sh.cagr).length} | alpha vs own stock mean ${mean(res.map(z=>z.A.alphaYr)).toFixed(2)}%/yr median t ${med(res.map(z=>z.A.t))} | t>=2: ${res.filter(z=>z.A.t>=2).length}, t<=-2: ${res.filter(z=>z.A.t<=-2).length} | mean Sharpe ${mean(res.map(z=>z.sx.sharpe)).toFixed(2)} vs hold ${mean(res.map(z=>z.sh.sharpe)).toFixed(2)}`);
 const p=res.filter(z=>z.post);console.log(`   2000-2016 only: ${p.length} stocks | Sharpe above holding ${p.filter(z=>z.post.sx.sharpe>z.post.sh.sharpe).length} | more money ${p.filter(z=>z.post.sx.cagr>z.post.sh.cagr).length} | alpha mean ${mean(p.map(z=>z.post.a.alphaYr)).toFixed(2)}%/yr median t ${med(p.map(z=>z.post.a.t))} | t>=2: ${p.filter(z=>z.post.a.t>=2).length}`);
 console.log('   t>=2 names:',res.filter(z=>z.A.t>=2).map(z=>`${z.s}(${z.A.t})`).join(' ')||'none');}
oneChart('one-chart C1 (in while top 10)',K.clean(K.mom1()),19820101);
oneChart('one-chart C2 (in while beating SPY by 30 points)',mi,19940301);
// ---- other markets: the ranking rule (top third, same 12-1 rule, first of month) against equal weight of the group
const groups={'9 SPDR sectors':'XLF XLK XLE XLV XLI XLP XLY XLU XLB','15 sector/industry ETFs':Q.U.sector.join(' '),'countries':'SPY EFA EEM EWJ VGK FXI EWZ','equity index ETFs':'SPY QQQ IWM DIA MDY EFA EEM','asset classes':'SPY EFA EEM TLT IEF LQD GLD DBC VNQ','old equity funds':'VFINX NAESX VGTSX VEIEX VGSIX VTRIX VEURX VPACX FSAGX'};
for(const g in groups){const list=groups[g].split(' '),N=Math.round(list.length/3),w=K.clean(K.mom1({list,N,minQual:N+1})),e=K.ew(list);let t0=0;const any=Object.values(w);while(t0<T&&!any.some(v=>v[t0]>0))t0++;const f=C[Math.min(T-1,t0+2)];const x=Q.run(w,{from:f}),y=Q.run(e,{from:f}),A=Q.alpha(x,y);const A2=Q.alpha(K.sub(x,20080101,20161231),K.sub(y,20080101,20161231));
 console.log(`${g.padEnd(24)} from ${f} top ${N}: ${Q.stats(x).cagr}%/yr Sh ${Q.stats(x).sharpe} | EW ${Q.stats(y).cagr}%/yr Sh ${Q.stats(y).sharpe} | alpha ${A.alphaYr}(${A.t}) | 2008-16 ${A2.alphaYr}(${A2.t})`);Q.logTrial('sk_xsec','other '+g,{N},Q.stats(x));}
