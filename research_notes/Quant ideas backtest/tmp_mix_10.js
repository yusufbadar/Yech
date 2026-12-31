// how correlated is the base mix with simple trend rules? and leak test of the mix builders
const {Q,mix,strip,go,S,line,corr}=require('./tmp_mix_lib.js');
const TR=require('./fam/trend.js');const C=Q.cal(),T=C.length;
const E=S(['SPY',2],['TLT',2],['GLD',1],['DBC',1]);
const ro={from:20070101};const m1=go({slots:E,mode:'invvol',volN:60},ro),mt=go({slots:E,mode:'invvol',volN:60,tv:.10,cap:2},ro),spy=Q.hold('SPY',ro);
const b6040=go({slots:S(['SPY',.6],['IEF',.4]),mode:'fixed'},ro);
// own simple trend on the same four ETFs: hold the mix weight only while close > 200-day average
function trendMix(){const W=strip(mix({slots:E,mode:'invvol',volN:60}));for(const s in W){const a=Q.aligned(s),m=Q.sma(a.x,200);for(let t=0;t<T;t++)if(!(a.x[t]>m[t]))W[s][t]=0;}return W;}
const tm=Q.run(trendMix(),ro);
const others={'hold SPY':spy,'60/40 SPY/IEF':b6040,'same mix, each ETF only above its 200d avg':tm};
for(const c of TR.candidates)others['trend.js '+c.name]=Q.run(c.build(),ro);
console.log(line('mix 1x',m1,spy));console.log(line('mix tv10',mt,spy));
for(const n in others){const o=others[n];console.log(n.padEnd(44),Q.fmt(Q.stats(o)),'| corr with mix 1x: daily',corr(m1,o),'monthly',corr(m1,o,true),'| alpha of mix over it',JSON.stringify(Q.alpha(m1,o)),'| alpha of it over mix',JSON.stringify(Q.alpha(o,m1)));}
// 50/50 of mix and trend10_volsized (daily blended) just to see whether they diversify
const t10=others['trend.js trend10_volsized'];const mm=new Map();for(let i=0;i<t10.r.length;i++)mm.set(t10.d[i],t10.r[i]);const br=[],bd=[];for(let i=0;i<m1.r.length;i++){const v=mm.get(m1.d[i]);if(v!==undefined){br.push(.5*m1.r[i]+.5*v);bd.push(m1.d[i]);}}
console.log('50/50 mix 1x + trend10_volsized',Q.fmt(Q.stats(Float64Array.from(br),Int32Array.from(bd))));
// long sample: stocks+bonds mix vs the long-history trend research book and the SPY 200d rule
const roL={from:19920101};const mL=go({slots:S(['SPY|VFINX',2],['TLT|VUSTX',2],['GLD',1],['DBC|PCRIX',1]),mode:'invvol',volN:60},roL);
for(const [n,f] of [['trend research trendSized',TR.research.trendSized],['trend research trendEqual',TR.research.trendEqual],['trend research usTrend',TR.research.usTrend],['trend research holdSized (always long)',TR.research.holdSized]]){const o=Q.run(f(),roL);console.log('1992-2016',n.padEnd(40),Q.fmt(Q.stats(o)),'| corr with long mix: daily',corr(mL,o),'monthly',corr(mL,o,true),'| alpha of it over mix',JSON.stringify(Q.alpha(o,mL)),'| alpha of mix over it',JSON.stringify(Q.alpha(mL,o)));}
console.log('1992-2016 long mix',Q.fmt(Q.stats(mL)));
// worst 12 months of the mix: what did trend do in them?
{const o=others['trend.js trend10_volsized'];const mo=(r)=>{const m=new Map();for(let i=0;i<r.r.length;i++){const k=Math.floor(r.d[i]/100);m.set(k,(m.get(k)??1)*(1+r.r[i]));}return m;};const a=mo(m1),b=mo(o),s=mo(spy);const w=[...a.entries()].sort((x,y)=>x[1]-y[1]).slice(0,8);console.log('worst months of mix 1x: month, mix, trend10, SPY');for(const [k,v] of w)console.log('  ',k,((v-1)*100).toFixed(1),((b.get(k)-1)*100).toFixed(1),((s.get(k)-1)*100).toFixed(1));}
// leak
console.log('leak 1x',JSON.stringify(Q.leak(()=>strip(mix({slots:E,mode:'invvol',volN:60})))));
console.log('leak tv10',JSON.stringify(Q.leak(()=>strip(mix({slots:E,mode:'invvol',volN:60,tv:.10,cap:2})))));
