// Families E (a swing rule that refuses to hold a report) and F (index in earnings season).
const L=require('./lib.js'),{Q,C,T,idx,per,nan,tstat}=L;
// ---- E
// base rules: w[t] = 1 if the rule wants to hold the stock, decided at the close of day t (trade at the next open)
function baseSignal(s,rule){const w=new Uint8Array(T),x=s.x;
 if(rule==='E1'){for(let t=0;t<T;t++)w[t]=x[t]===x[t]?1:0;}
 else if(rule==='E2'){const m=Q.sma(x,50);for(let t=0;t<T;t++)w[t]=x[t]>m[t]?1:0;}
 else{const m200=Q.sma(x,200),m5=Q.sma(x,5),rs=Q.rsi(x,2);let inpos=false,age=0;
  for(let t=0;t<T;t++){if(x[t]!==x[t]){w[t]=inpos?1:0;continue;}
   if(inpos){age++;if(x[t]>m5[t]||age>=10)inpos=false;}else if(rs[t]<10&&x[t]>m200[t]){inpos=true;age=0;}w[t]=inpos?1:0;}}
 return w;}
// pieces held: hId[t] = hold open->close of t, hOn[t] = hold close of t-1 -> open of t
function holdings(s,w,evR,mode){const hOn=new Uint8Array(T+2),hId=new Uint8Array(T+2);for(let t=0;t<T-1;t++){hId[t+1]=w[t];if(t+2<T)hOn[t+2]=w[t];}
 if(mode)for(const r of evR){if(r<1||r>=T)continue;hOn[r]=0;hId[r]=0;if(mode!=='cc'&&r+1<T)hOn[r+1]=0;if(mode==='openm1')hId[r-1]=0;}
 return{hOn,hId};}
// daily return of one rule on a panel, equal weight across stocks that traded that day. Costs at every change of holding; idle money earns T-bills.
function simulate(P,rule,evByStock,mode,costMult=1,cost=.0005){const cs=Q.cash(),R=nan(),EX=nan(),sum=new Float64Array(T),ex=new Float64Array(T),cnt=new Int32Array(T),H=[];
 P.S.forEach((s,i)=>{const w=baseSignal(s,rule),{hOn,hId}=holdings(s,w,evByStock[i]||[],mode);H.push({hOn,hId});
  for(let t=1;t<T;t++){if(s.cc[t]!==s.cc[t])continue;const a=hOn[t],b=hId[t],c=t+1<T?hOn[t+1]:b;
   const r=(1+a*s.on[t])*(1+b*s.id[t])-1-cost*costMult*(Math.abs(b-a)+Math.abs(c-b))+cs[t]*(1-(a+b)/2);sum[t]+=r;ex[t]+=(a+b)/2;cnt[t]++;}});
 for(let t=0;t<T;t++)if(cnt[t]){R[t]=sum[t]/cnt[t];EX[t]=ex[t]/cnt[t];}return{R,EX,H};}
const series=(R,from,to)=>{const r=[],d=[];for(let t=0;t<T;t++)if(C[t]>=from&&C[t]<=to&&R[t]===R[t]){r.push(R[t]);d.push(C[t]);}return{r:Float64Array.from(r),d:Int32Array.from(d)};};
function byStock(P,E){const o={};for(const e of E)(o[e.i]=o[e.i]||[]).push(e.r);return o;}
// the three E tests: daily difference (skip the report minus hold through it)
function testsE(P,E,mode='main',costMult=1){const ev=byStock(P,E),out={};
 for(const rule of['E1','E2','E3']){const a=simulate(P,rule,ev,null,costMult),b=simulate(P,rule,ev,mode,costMult),D=nan();for(let t=0;t<T;t++)D[t]=b.R[t]-a.R[t];
  out[rule]={id:rule,fam:'E',name:{E1:'always hold',E2:'above 50-day average',E3:'RSI(2) dip above 200-day average'}[rule]+': skip the report minus hold through',...L.summarize(D),base:a,skip:b};}
 return out;}
// ---- F
const inWin=(d,W)=>{const md=d%10000;return W.some(([a,b])=>md>=a&&md<=b);};
const PEAK=[[115,210],[415,510],[715,810],[1015,1110]],PRE=[[101,114],[401,414],[701,714],[1001,1014]];
function welch(a,b){const A=tstat(a),B=tstat(b);if(a.length<20||b.length<20)return{n:a.length,m:0,t:0};const va=a.reduce((s,x)=>s+(x-A.m)**2,0)/(a.length-1),vb=b.reduce((s,x)=>s+(x-B.m)**2,0)/(b.length-1);
 return{n:a.length,m:A.m-B.m,t:(A.m-B.m)/Math.sqrt(va/a.length+vb/b.length),inMean:A.m,outMean:B.m};}
// flag[t] in/out; periods given as [from,to] pairs; shift slides the flags in time (luck check)
function inOut(sym,flag,periods,shift=0,abs=false){const a=Q.aligned(sym),lo=idx(periods[0][0]),hi=Math.min(T,idx(periods[periods.length-1][1]+1)),n=hi-lo,res=[],all=[[],[]];
 for(const[f,t]of periods){const g=[[],[]];for(let k=idx(f);k<Math.min(T,idx(t+1));k++){if(!a.ok[k]||!(a.x[k-1]>0))continue;let r=a.x[k]/a.x[k-1]-1;if(abs)r=Math.abs(r);const j=lo+(((k-lo-shift)%n)+n)%n;const w=flag[j]?0:1;g[w].push(r);all[w].push(r);}res.push(welch(g[0],g[1]));}
 return{p:[null,res[0],res[1]],pool:welch(all[0],all[1])};}
function testsF(Eall,shift=0){const out={},P1=[[19940101,20061231],[20070101,20161231]],P2=[[20030401,20091231],[20100101,20161231]];
 const pk=new Uint8Array(T),pr=new Uint8Array(T);for(let t=0;t<T;t++){pk[t]=inWin(C[t],PEAK)?1:0;pr[t]=inWin(C[t],PRE)?1:0;}
 out.F1={id:'F1',fam:'F',name:'SPY in peak weeks minus other days',...inOut('SPY',pk,P1,shift)};
 out.F2={id:'F2',fam:'F',name:'SPY in the two weeks before the season minus other days',...inOut('SPY',pr,P1,shift)};
 out.F3={id:'F3',fam:'F',name:'QQQ in peak weeks minus other days',...inOut('QQQ',pk,[[19990401,20061231],[20070101,20161231]],shift)};
 const cnt=new Int32Array(T);for(const e of Eall)cnt[e.r]++;const d=[];for(let t=idx(20030401);t<Math.min(T,idx(20100101));t++)d.push(cnt[t]);d.sort((a,b)=>a-b);const thr=Math.max(1,d[Math.floor(d.length*.9)]||1);
 const busy=new Uint8Array(T);for(let t=0;t<T;t++)busy[t]=cnt[t]>=thr?1:0;
 out.F4={id:'F4',fam:'F',name:`SPY on the busiest report days (>= ${thr} companies) minus other days`,...inOut('SPY',busy,P2,0),thr};   // events are already slid when shift is on
 out.desc={peakAbs:inOut('SPY',pk,P1,0,true),busyAbs:inOut('SPY',busy,P2,0,true)};
 return out;}
module.exports={baseSignal,holdings,simulate,series,byStock,testsE,testsF,PEAK,PRE};
