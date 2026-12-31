// node selftest.js : builds FAKE prices with known answers in a temp folder and checks that the code finds them.
// Planted: night drift 4 bp, day drift 0 bp, quarterly dividends, stale opens (open = previous close) for stocks before 1996,
// missing opens (open = close) for one stock in 1997. Nothing here is a research result.
const fs=require('fs'),os=require('os'),path=require('path');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nd-selftest-'));process.env.YQ_DATA=dir;process.env.ND_OUT=path.join(os.tmpdir(),'nd-selftest-out');
const U=require(path.join(__dirname,'..','Quant ideas backtest','universe.js'));
let seed=12345;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;},gauss=()=>{let u=0;for(let i=0;i<12;i++)u+=rnd();return u-6;};
const days=[];for(let d=new Date(Date.UTC(1988,0,4));d<new Date(Date.UTC(2017,0,1));d=new Date(+d+864e5)){const w=d.getUTCDay();if(w>0&&w<6)days.push(d.getUTCFullYear()*10000+(d.getUTCMonth()+1)*100+d.getUTCDate());}
function make(c,s){const b=[];let close=50,cumDiv=[];const stock=c==='stock';let prev=close;const rows=[];
 for(let i=0;i<days.length;i++){const d=days[i],y=Math.floor(d/10000);let div=0;if((stock||c==='etf'||c==='sector')&&i%63===62)div=prev*.005;
  let open=(prev-div)*(1+.0004+.006*gauss()),cl=open*(1+.011*gauss());
  if(stock&&y<1996)open=prev;                              // stale open
  if(s==='AAPL'&&y===1997)open=cl;                          // missing open
  const hi=Math.max(open,cl)*(1+.003*rnd()),lo=Math.min(open,cl)*(1-.003*rnd());rows.push({d,open,hi,lo,cl,div});prev=cl;}
 let f=1;for(let i=rows.length-1;i>=0;i--){const r=rows[i];b.unshift([r.d,r.open,r.hi,r.lo,r.cl,r.cl*f,1e6*(1+rnd())]);if(r.div>0&&i>0)f*=1-r.div/rows[i-1].cl;}
 if(s==='^IRX'||s==='^VIX')for(const z of b){z[1]=z[2]=z[3]=z[4]=z[5]=s==='^IRX'?3:15+10*rnd();}
 fs.writeFileSync(path.join(dir,s.replace(/[^\w-]/g,'_')+'.json'),JSON.stringify({c,s,b}));}
for(const c of['etf','sector','stock'])for(const s of U[c])make(c,s);for(const s of['^GSPC','^IRX','^VIX'])make('index',s);
const N=require('./nd.js');let fail=0;const chk=(nm,ok,info)=>{console.log((ok?'ok   ':'FAIL ')+nm,info||'');if(!ok)fail++;};
const m=N.market('MSFT'),a=N.market('AAPL'),spy=N.market('SPY');
chk('stale years 1989-1995 dropped for a stock',[1989,1992,1995].every(y=>m.years[y].bad===2),JSON.stringify(m.years[1992]));
chk('good years kept',m.years[2005].bad===0&&spy.years[1992].bad===0);
chk('missing-open year dropped',a.years[1997].bad===3,JSON.stringify(a.years[1997]));
let e=0;for(let t=1;t<N.T;t++)if(spy.use[t])e=Math.max(e,Math.abs((1+spy.night[t])*(1+spy.day[t])-(1+spy.cc[t])));chk('identity night x day = close-to-close',e<1e-9,e.toExponential(1));
{let nd=0,sd=0,sr=0,sa=0;for(let t=1;t<N.T;t++)if(spy.use[t]&&spy.divy[t]>0){nd++;sd+=spy.divy[t];sr+=spy.rawNight[t];sa+=spy.night[t];}
 chk('dividends found (quarterly, 0.5%)',Math.abs(nd-Math.floor(days.length/63))<=1&&Math.abs(sd/nd-.005)<1e-6,`${nd} days, avg ${(sd/nd*1e4).toFixed(1)} bp`);
 chk('raw night on ex-days is lower by the dividend, adjusted is not',Math.abs((sa-sr)/nd-.005)<2e-4&&Math.abs(sa/nd-.0004)<.002,`raw ${(sr/nd*1e4).toFixed(1)} adj ${(sa/nd*1e4).toFixed(1)}`);}
{const n=[],d=[];for(let t=1;t<N.T;t++)if(spy.use[t]){n.push(spy.night[t]);d.push(spy.day[t]);}const x=N.ts(n),y=N.ts(d);chk('night drift near the planted 4 bp, day near 0',Math.abs(x.m-.0004)<.0003&&Math.abs(y.m)<.0005,`night ${(x.m*1e4).toFixed(1)} day ${(y.m*1e4).toFixed(1)}`);}
// engine: hold = night+day compounding; overnight-only + daytime-only (free trading, no cash) add up to holding
{const h=N.holdPos(),H=N.runHalf('SPY',h.pn,h.pd,{from:19940103,to:20161231});const on=N.runHalf('SPY',h.pn,new Float64Array(N.T),{from:19940103,to:20161231,cost:0}),dy=N.runHalf('SPY',new Float64Array(N.T),h.pd,{from:19940103,to:20161231,cost:0});
 let lh=0,lo=0,ld=0,lc=0;const cs=N.Q.cash();for(let i=0;i<H.r.length;i++){lh+=Math.log(1+H.r[i]);lo+=Math.log(1+on.r[i]);ld+=Math.log(1+dy.r[i]-cs[N.IDX.get(dy.d[i])]);}
 chk('overnight-only x daytime-only = holding (no cost, no cash)',Math.abs(lh-lo-ld)<1e-6,(lh-lo-ld).toExponential(1));
 const c1=N.runHalf('SPY',h.pn,new Float64Array(N.T),{from:19940103,to:20161231});chk('overnight-only pays 2 sides a day',Math.abs(c1.sides/c1.r.length-2)<.01&&Math.abs((on.gross-c1.net)/c1.r.length-.0006)<1e-6);}
// positions: entry/exit half-days
{const sig=new Uint8Array(N.T);sig[5000]=1;const q=(en,ex,k)=>{const{pn,pd}=N.positions(sig,en,ex,k);let s='';for(let t=5000;t<5008;t++)s+=pn[t]+''+pd[t]+' ';return s.trim();};
 chk('C0 entry, close exit k=1',q('C0','C',1)==='00 11 00 00 00 00 00 00',q('C0','C',1));chk('O1 entry, open exit k=1',q('O1','O',1)==='00 01 10 00 00 00 00 00',q('O1','O',1));chk('C1 entry, close exit k=3',q('C1','C',3)==='00 00 11 11 00 00 00 00',q('C1','C',3));}
// peek test bites
{const good=()=>{N.reset();return{w:Float64Array.from(N.washout())};},cheat=()=>{N.reset();const a=N.Q.aligned('SPY'),w=new Float64Array(N.T);for(let t=0;t<N.T-1;t++)w[t]=a.x[t+1]>a.x[t]?1:0;return{w};};
 const g=N.Q.leak(good),c=N.Q.leak(cheat);chk('peek test: honest signal has 0 mismatches',g.mismatches===0,JSON.stringify(g));chk('peek test: cheating signal is caught',c.mismatches>0,JSON.stringify(c));N.reset();}
fs.rmSync(dir,{recursive:true,force:true});console.log(fail?`SELFTEST FAILED (${fail})`:'SELFTEST PASSED');process.exit(fail?1:0);
