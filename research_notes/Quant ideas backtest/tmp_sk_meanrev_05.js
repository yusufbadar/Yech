// 5. Where inside the trade does the money come from? Per-trade split for the two-check rule: missed overnight (signal close -> entry open), first session (entry open -> that close), the rest (that close -> exit open).
const L=require('./tmp_sk_meanrev_lib.js'),{Q,C,T,f}=L;
function trades(sym,fn=L.twoCheck){const a=Q.aligned(sym),w=fn(sym);const out=[];for(let t=1;t<T-1;t++){if(w[t]>0&&!(w[t-1]>0)){let e=t;while(e<T-1&&w[e]>0)e++; // signal at close t, in from open t+1 to open e+1 (w[e]=0 decided at close e)
   if(e+1>=T)break;out.push({d:C[t],on:a.o[t+1]/a.x[t]-1,first:a.x[t+1]/a.o[t+1]-1,rest:a.o[e+1]/a.x[t+1]-1,tot:a.o[e+1]/a.o[t+1]-1,bars:e-t});}}return out;}
const mean=a=>a.reduce((p,v)=>p+v,0)/a.length,sd=a=>{const m=mean(a);return Math.sqrt(a.reduce((p,v)=>p+(v-m)**2,0)/(a.length-1));},tt=a=>a.length>2?mean(a)/sd(a)*Math.sqrt(a.length):NaN;
const PER=[[19930201,19991231],[20000101,20031231],[20040101,20071231],[20080101,20111231],[20120101,20161231],[20000101,20161231],[20090401,20161231]];
for(const s of ['SPY','QQQ','IWM','DIA','MDY']){const tr=trades(s);console.log('\n'+s,'two-check trades (bps per trade, t in brackets)');
 for(const [a,b] of PER){const x=tr.filter(z=>z.d>=a&&z.d<=b);if(x.length<10)continue;const g=k=>`${f(mean(x.map(z=>z[k]))*1e4,0).padStart(4)} (${f(tt(x.map(z=>z[k])),1)})`;
  // unconditional per-session numbers in the same window
  const A=Q.aligned(s);let io=[],ic=[];for(let t=1;t<T;t++)if(C[t]>=a&&C[t]<=b&&A.ok[t]&&A.ok[t-1]){io.push(A.o[t]/A.x[t-1]-1);ic.push(A.x[t]/A.o[t]-1);}
  console.log(`${a/10000|0}-${b/10000|0} n ${String(x.length).padStart(3)} | missed overnight ${g('on')} | first session ${g('first')} | rest of trade ${g('rest')} | total captured ${g('tot')} | avg bars ${f(mean(x.map(z=>z.bars)),1)} | win ${f(x.filter(z=>z.tot>0).length/x.length*100,0)}% | any day: overnight ${f(mean(io)*1e4,1)} session ${f(mean(ic)*1e4,1)}`);}}
// SPY+QQQ: how many of the 17 years is the first session positive on average, and what if we skip the first session (enter at first close)?
for(const s of ['SPY','QQQ']){const tr=trades(s);const ys=[];for(let y=2000;y<=2016;y++){const x=tr.filter(z=>(z.d/10000|0)===y);ys.push(y%100+':'+f(mean(x.map(z=>z.first))*1e4,0)+'/'+f(mean(x.map(z=>z.rest))*1e4,0)+'('+x.length+')');}console.log(s,'year: first-session bps / rest bps (n):',ys.join(' '));}
