// month-end rebalancing: is it the calendar, or just short-term reversal?
const L=require('./tmp_calendar_lib.js');const Q=L.Q;const {C,T,F}=L.dates();
const st=x=>{const n=x.length;if(n<3)return'n<3';const m=x.reduce((a,v)=>a+v,0)/n,sd=Math.sqrt(x.reduce((a,v)=>a+(v-m)**2,0)/n);return`${(m*100).toFixed(2)}% t ${(m/sd*Math.sqrt(n)).toFixed(1)} n ${n} hit ${(x.filter(v=>v>0).length/n*100).toFixed(0)}%`;};
function test(stk,bnd,from,to,k,cond){const s=Q.aligned(stk),b=bnd?Q.aligned(bnd):null;const yes=[],no=[];
 for(let u=30;u<T-1;u++){if(C[u]<from||C[u]>to||F[u].tdr!==k)continue;let m0=u;while(m0>0&&F[m0].m===F[u].m)m0--;if(!(s.x[m0]>0)||(b&&!(b.x[m0]>0)))continue;const ms=s.x[u]/s.x[m0]-1,mb=b?b.x[u]/b.x[m0]-1:0;let e=u;while(e+1<T&&F[e+1].m===F[u].m)e++;if(e===u||e+1>=T)continue;
  const r=s.c==='fund'?s.x[e]/s.x[u]-1:s.o[e+1]/s.o[u+1]-1;(cond(ms,mb)?yes:no).push(r);}return`yes: ${st(yes)} | no: ${st(no)}`;}
const per=[[19930201,20011231],[20020801,20071231],[20080101,20161231]];
for(const k of [3,5,7]){console.log(`\n--- decision with k=${k} sessions left; return = open next session -> open of first session of new month`);
 for(const[p,q]of per){console.log(`${p}-${q} SPY, cond SPY MTD < 0:        `,test('SPY',null,p,q,k,(ms)=>ms<0));if(p>=20020801)console.log(`${p}-${q} SPY, cond SPY MTD < IEF MTD:  `,test('SPY','IEF',p,q,k,(ms,mb)=>ms<mb));}
 console.log('VFINX 1980-1992 (cc), SPY... cond MTD<0:',test('VFINX',null,19800201,19921231,k,(ms)=>ms<0));}
// control: same 15-session-loser condition at other times of the month -> next 5 sessions
console.log('\n--- control: SPY trailing return since ~15 sessions < 0 at a session with tdm = j (not month end), next 5 sessions open-to-open');
{const s=Q.aligned('SPY');for(const j of [5,8,10,12,15]){let row='tdm='+j+': ';for(const[p,q]of per){const yes=[],no=[];for(let u=30;u<T-7;u++){if(C[u]<p||C[u]>q||F[u].tdm!==j)continue;const tr=s.x[u]/s.x[u-15]-1;const r=s.o[u+6]/s.o[u+1]-1;(tr<0?yes:no).push(r);}row+=`[${p}] yes ${st(yes)} | no ${st(no)}  `;}console.log(row);}}
