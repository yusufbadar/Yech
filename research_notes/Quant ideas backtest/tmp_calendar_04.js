// pre-FOMC through the engine: which sessions around the scheduled statement day to hold
const L=require('./tmp_calendar_lib.js');const Q=L.Q;const {C,T,F}=L.dates();const fo=L.fomc();
const isF=new Int8Array(T+4);for(let u=0;u<=T;u++)if(fo.has(F[u].d))isF[u]=1;
// the last bar: next session is F[T]; sessions beyond need rule dates
function maskOff(offs){const H=new Uint8Array(T+1);for(let u=0;u<=T;u++){for(const k of offs){// session u is at offset k from an FOMC day at u-k
   const j=u-k;if(j>=0&&j<=T&&isF[j])H[u]=1;if(j>T){let d=F[T].d;for(let q=T;q<j;q++)d=L.nextTD(d);if(fo.has(d))H[u]=1;}}}return H;}
const V={'F0 (FOMC day)':[0],'F-1,0':[-1,0],'F-1 only':[-1],'F-2,-1,0':[-2,-1,0],'F0,+1':[0,1],'F-1,0,+1':[-1,0,1],'F+1 only':[1],'F-3..0':[-3,-2,-1,0]};
const PF=[[19940101,19991231],[20000101,20071231],[20080101,20161231]];
console.log('SPY, next-open execution, from 1994');for(const k in V)L.ev('fomc SPY '+k,{SPY:L.sessW(maskOff(V[k]),T)},{from:19940101,periods:PF,params:{offs:V[k]}});
console.log('\nother markets, hold sessions F-1 and F (open of day before to open of day after)');
for(const s of ['QQQ','IWM','DIA','MDY','EFA','EEM','XLF','XLK','TLT','GLD','VFINX','NAESX']){const a=Q.load(s);const from=Math.max(19940101,a.d[0]);L.ev('fomc '+s+' F-1,0',{[s]:L.sessW(maskOff([-1,0]),T)},{from,periods:PF,params:{offs:[-1,0]}});}
console.log('\nSPY traded at the close instead (close F-1 -> close F = the Lucca-Moench day), engine lag=close');
{const H=maskOff([0]);const w=new Float64Array(T);for(let t=0;t<T-1;t++)w[t]=H[t+2]?1:0;// lag close: w[t] earns close(t+1)->close(t+2)
 for(const[nm,cm]of [['cost1',1],['cost2',2]]){const r=Q.run({SPY:w},{from:19940101,lag:'close',costMult:cm});const s=Q.stats(r);Q.logTrial('calendar','fomc SPY closeF-1->closeF '+nm,{},s);console.log(nm,Q.fmt(s),'exp',r.exposure.toFixed(3),JSON.stringify(Q.alpha(r,Q.hold('SPY',{from:19940101}))),Q.byPeriod(r,PF).map(p=>p.sharpe+' '+p.cagr+'%').join(' | '));}
 const w2=new Float64Array(T);const H2=maskOff([-1,0]);for(let t=0;t<T-1;t++)w2[t]=H2[t+2]?1:0;const r=Q.run({SPY:w2},{from:19940101,lag:'close'});console.log('close F-2 -> close F',Q.fmt(Q.stats(r)),Q.byPeriod(r,PF).map(p=>p.sharpe+' '+p.cagr+'%').join(' | '));}
// per-meeting return for the F-1,0 window: mean, t, hit rate by period
{const a=Q.aligned('SPY');for(const[p,q]of [...PF,[19940101,20161231]]){let s=0,ss=0,n=0,pos=0;for(let u=2;u<T-1;u++){if(!isF[u]||C[u]<p||C[u]>q)continue;const r=a.o[u+1]/a.o[u-1]-1;s+=r;ss+=r*r;n++;if(r>0)pos++;}const m=s/n,sd=Math.sqrt(ss/n-m*m);console.log(`window open(F-1)->open(F+1) ${p}-${q}: n ${n} mean ${(m*100).toFixed(2)}% t ${(m/sd*Math.sqrt(n)).toFixed(2)} hit ${(pos/n*100).toFixed(0)}%`);}}
