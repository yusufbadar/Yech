// overnight vs intraday (cannot be traded by the next-open engine; measured directly), SPY/QQQ/IWM, with the cost of two trades a day
const L=require('./tmp_calendar_lib.js');const Q=L.Q;const C=Q.cal(),T=C.length;const cs=Q.cash();
const PP=[[19930201,19991231],[20000101,20071231],[20080101,20161231],[19930201,20161231]];
for(const sym of ['SPY','QQQ','IWM','EFA','TLT']){const a=Q.aligned(sym);console.log('\n'+sym+'  period: overnight bp/day (t) | intraday bp/day (t) | overnight-only strategy after 0.06%/day round trip: ann % | gross ann %');
 for(const[p,q]of PP){let so=0,qo=0,si=0,qi=0,n=0,eqN=0,eqG=0;for(let t=1;t<T;t++){if(C[t]<p||C[t]>q||!a.ok[t]||!a.ok[t-1])continue;const on=a.o[t]/a.x[t-1]-1,id=a.x[t]/a.o[t]-1;so+=on;qo+=on*on;si+=id;qi+=id*id;n++;eqN+=Math.log(1+on-2*a.cost);eqG+=Math.log(1+on);}
  if(n<100)continue;const mo=so/n,mi=si/n,to=mo/Math.sqrt((qo/n-mo*mo)/n),ti=mi/Math.sqrt((qi/n-mi*mi)/n);
  console.log(`${p}-${q}: on ${(mo*1e4).toFixed(1)} (t ${to.toFixed(1)}) | id ${(mi*1e4).toFixed(1)} (t ${ti.toFixed(1)}) | net ${((Math.exp(eqN/n*252)-1)*100).toFixed(1)}% | gross ${((Math.exp(eqG/n*252)-1)*100).toFixed(1)}%  volON ${(Math.sqrt(qo/n-mo*mo)*Math.sqrt(252)*100).toFixed(1)} volID ${(Math.sqrt(qi/n-mi*mi)*Math.sqrt(252)*100).toFixed(1)}`);}}
