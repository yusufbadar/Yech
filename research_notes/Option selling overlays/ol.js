// Shared helpers for the option-overlay study. Data files have the format written by fetch.js / fetch_opt.js.
// LOCK: rows after OL_END (default 20161231) are hidden by the loader. Only run_locked.sh sets OL_END later.
'use strict';
const fs=require('fs'),path=require('path');
const DD=process.env.YQ_DATA||path.join(__dirname,'data');
const END=+(process.env.OL_END||20161231),START=19850101;
const file=s=>`${DD}/${s.replace(/[^\w-]/g,'_')}.json`;
// raw(sym) -> {s,n,d[],o[],h[],l[],x[]} (x = dividend-adjusted close; o,h,l scaled the same way). despike drops one-day bad prints (same rule as yq.js).
function raw(s,despike=true){const f=file(s);if(!fs.existsSync(f))return null;const b=JSON.parse(fs.readFileSync(f)).b.filter(z=>z[0]<=END&&z[4]>0),q=[];
 for(let i=0;i<b.length;i++){const p=q[q.length-1],n=b[i+1];if(p&&b[i][0]<=p[0])continue;
  if(despike&&p&&n){const u=b[i][5]/p[5],v=n[5]/b[i][5];if((u>1.6||u<.625)&&Math.abs(Math.log(u*v))<.15)continue;}q.push(b[i]);}
 if(!q.length)return null;const k=z=>z[5]/z[4];
 return{s,n:q.length,d:q.map(z=>z[0]),o:q.map(z=>z[1]*k(z)),h:q.map(z=>z[2]*k(z)),l:q.map(z=>z[3]*k(z)),x:q.map(z=>z[5])};}
let CAL=null;function cal(){if(CAL)return CAL;const g=raw('^GSPC');if(!g)throw new Error('no ^GSPC in '+DD);CAL=Int32Array.from(g.d.filter(d=>d>=START));return CAL;}
// align(raw) -> arrays on the calendar, forward-filled. ok[t]=1 on a real observation. last[t]=calendar index of the latest real observation (-1 none).
function align(r){if(!r)return null;const C=cal(),T=C.length,nan=()=>new Float64Array(T).fill(NaN),a={s:r.s,x:nan(),o:nan(),h:nan(),l:nan(),ok:new Uint8Array(T),last:new Int32Array(T).fill(-1),first:-1,src:r.s};
 let j=0,lt=-1;for(let t=0;t<T;t++){let hit=false;while(j<r.n&&r.d[j]<=C[t]){if(r.d[j]===C[t])hit=true;j++;}const k=j-1;if(k<0)continue;if(a.first<0)a.first=t;
  if(hit){a.x[t]=r.x[k];a.o[t]=r.o[k];a.h[t]=r.h[k];a.l[t]=r.l[k];a.ok[t]=1;lt=t;}else{a.x[t]=a.o[t]=a.h[t]=a.l[t]=r.x[k];if(lt<0)lt=t;}a.last[t]=lt;}
 // dailyFrom: calendar index after the last gap of more than 10 trading days (before it the series is monthly or patchy)
 let df=a.first,prev=-1;for(let t=0;t<T;t++)if(a.ok[t]){if(prev>=0&&t-prev>10)df=t;prev=t;}a.dailyFrom=df;a.end=prev;return a;}
// pick(yahooSym, cboeSym): PLAN amendment 1. The publisher's (Cboe) value is used wherever it has one; Yahoo fills only the dates the publisher lacks.
// Isolated stray rows before the continuous daily history are dropped. The note says what came from where and how the two agree on common days.
function pick(y,c,despike=true){const A=raw(y,despike),B=raw(c,despike);if(!A&&!B)return null;const m=new Map();let fill=0,f0=0,f1=0;
 if(B)for(let i=0;i<B.n;i++)m.set(B.d[i],[B.o[i],B.h[i],B.l[i],B.x[i]]);
 if(A)for(let i=0;i<A.n;i++)if(!m.has(A.d[i])){m.set(A.d[i],[A.o[i],A.h[i],A.l[i],A.x[i]]);fill++;if(!f0)f0=A.d[i];f1=A.d[i];}
 const d=[...m.keys()].sort((p,q)=>p-q),r={s:(B?c:y),n:d.length,d,o:d.map(k=>m.get(k)[0]),h:d.map(k=>m.get(k)[1]),l:d.map(k=>m.get(k)[2]),x:d.map(k=>m.get(k)[3])};
 const a=align(r),C=cal(),T=C.length;let dropped=0;for(let t=0;t<a.dailyFrom;t++){if(a.ok[t])dropped++;a.x[t]=a.o[t]=a.h[t]=a.l[t]=NaN;a.ok[t]=0;a.last[t]=-1;}a.first=a.dailyFrom;
 a.note=(B?`publisher file ${B.d[0]}..${B.d[B.n-1]} rows ${B.n}`:'no publisher file')+(A?`; Yahoo ${y} ${A.d[0]}..${A.d[A.n-1]} rows ${A.n}, of which ${fill} used to fill dates the publisher lacks${fill?` (${f0}..${f1})`:''}`:`; Yahoo ${y}: nothing up to ${END}`)+(dropped?`; ${dropped} isolated early rows dropped`:'')+`; used from ${C[a.first]}`;
 if(A&&B){const q=new Map();for(let i=0;i<A.n;i++)q.set(A.d[i],A.x[i]);let k=0,mx=0,md=0,big=0;for(let i=0;i<B.n;i++){const v=q.get(B.d[i]);if(v===undefined)continue;k++;const e=Math.abs(v/B.x[i]-1);if(e>mx){mx=e;md=B.d[i];}if(e>.002)big++;}
  a.note+=`; common days ${k}, largest disagreement ${(mx*100).toFixed(2)}% on ${md}, days apart by more than 0.2%: ${big}`;}
 return a;}
// cash: daily T-bill return from ^IRX (13-week yield in percent), same convention as yq.js
let CASH=null;function cash(){if(CASH)return CASH;const a=align(raw('^IRX',false)),T=cal().length;CASH=new Float64Array(T);for(let t=0;t<T;t++)CASH[t]=(a&&a.x[t]>0?a.x[t]:0)/100/252;return CASH;}
// ---- calendar helpers
const ymOf=d=>Math.floor(d/100);
// months() -> [{ym,t}] t = calendar index of the last trading day of each complete month
function months(){const C=cal(),T=C.length,M=[];for(let t=0;t<T;t++){const last=t===T-1||ymOf(C[t+1])!==ymOf(C[t]);if(last&&(t<T-1||C[t]%100>=25))M.push({ym:ymOf(C[t]),t});}return M;}
// rolls() -> calendar indices of the monthly option roll day: third Friday, or the trading day before it when that Friday is a holiday
function rolls(){const C=cal(),T=C.length,R=[];let y=Math.floor(C[0]/10000),m=ymOf(C[0])%100;
 for(;;){const dow=new Date(Date.UTC(y,m-1,1)).getUTCDay(),tf=y*10000+m*100+1+((5-dow+7)%7)+14;if(tf>C[T-1])break;
  let lo=0,hi=T-1;while(lo<hi){const k=(lo+hi+1)>>1;if(C[k]<=tf)lo=k;else hi=k-1;}if(C[lo]<=tf&&ymOf(C[lo])===ymOf(tf))R.push(lo);m++;if(m>12){m=1;y++;}}
 return R;}
// ---- statistics
const mean=a=>{let s=0;for(const v of a)s+=v;return a.length?s/a.length:NaN;};
const sd=a=>{const m=mean(a);let q=0;for(const v of a)q+=(v-m)**2;return a.length>1?Math.sqrt(q/(a.length-1)):NaN;};
// pstats(r, rf, perYear) -> growth and risk figures for a list of period returns (monthly: 12, option cycles: 12)
function pstats(r,rf,py=12){const n=r.length;if(n<6)return null;let eq=1,pk=1,mdd=0,w=Infinity,wi=-1;const e=[];for(let i=0;i<n;i++){eq*=1+r[i];if(eq>pk)pk=eq;if(eq/pk-1<mdd)mdd=eq/pk-1;if(r[i]<w){w=r[i];wi=i;}e.push(r[i]-(rf?rf[i]:0));}
 const m=mean(e),s=sd(e),mr=mean(r),sr=sd(r);let sk=0;for(const v of r)sk+=((v-mr)/sr)**3;sk/=n;
 return{n,years:n/py,cagr:(Math.pow(eq,py/n)-1)*100,vol:s*Math.sqrt(py)*100,sharpe:m/s*Math.sqrt(py),mdd:mdd*100,skew:sk,worst:w*100,worstAt:wi,end:eq,t:m/s*Math.sqrt(n)};}
// ols(y,x,L): y = a + b x. Returns a, b, plain t values and Newey-West (L lags) t values.
function ols(y,x,L=3){const n=y.length;if(n<8)return null;const mx=mean(x),my=mean(y);let sxx=0,sxy=0;for(let i=0;i<n;i++){sxx+=(x[i]-mx)**2;sxy+=(x[i]-mx)*(y[i]-my);}
 const b=sxy/sxx,a=my-b*mx,e=[];let se=0;for(let i=0;i<n;i++){e.push(y[i]-a-b*x[i]);se+=e[i]**2;}const s2=se/(n-2),ta=a/Math.sqrt(s2*(1/n+mx*mx/sxx)),tb=b/Math.sqrt(s2/sxx);
 // Newey-West: V = (X'X)^-1 S (X'X)^-1 with X=[1,x]
 const S=[[0,0],[0,0]],add=(i,j,w)=>{const g=e[i]*e[j]*w;S[0][0]+=g;S[0][1]+=g*x[j];S[1][0]+=g*x[i];S[1][1]+=g*x[i]*x[j];};
 for(let i=0;i<n;i++)add(i,i,1);for(let l=1;l<=L;l++){const w=1-l/(L+1);for(let i=l;i<n;i++){add(i,i-l,w);add(i-l,i,w);}}
 let sx=0,sx2=0;for(let i=0;i<n;i++){sx+=x[i];sx2+=x[i]*x[i];}const det=n*sx2-sx*sx,I=[[sx2/det,-sx/det],[-sx/det,n/det]];
 const mul=(A,B)=>[[A[0][0]*B[0][0]+A[0][1]*B[1][0],A[0][0]*B[0][1]+A[0][1]*B[1][1]],[A[1][0]*B[0][0]+A[1][1]*B[1][0],A[1][0]*B[0][1]+A[1][1]*B[1][1]]],V=mul(mul(I,S),I);
 let st=0;for(let i=0;i<n;i++)st+=(y[i]-my)**2;return{n,a,b,ta,tb,taNW:a/Math.sqrt(V[0][0]),tbNW:b/Math.sqrt(V[1][1]),r2:1-se/st};}
// welch(a,b): difference of means of two groups and its t
function welch(a,b){if(a.length<3||b.length<3)return{na:a.length,nb:b.length,ma:mean(a),mb:mean(b),diff:NaN,t:NaN};const ma=mean(a),mb=mean(b),va=sd(a)**2/a.length,vb=sd(b)**2/b.length;return{na:a.length,nb:b.length,ma,mb,diff:ma-mb,t:(ma-mb)/Math.sqrt(va+vb)};}
// tOne(a): mean and t of the mean against zero
function tOne(a){const m=mean(a),s=sd(a);return{n:a.length,m,t:m/(s/Math.sqrt(a.length))};}
// drawdown(x, C, t0, t1): worst peak-to-trough fall of a level series between calendar indices t0..t1; recovery searched to the end of the data
function drawdown(x,C,t0,t1){let pk=x[t0],pi=t0,dd=0,P=t0,Tr=t0;for(let t=t0;t<=t1;t++){if(!(x[t]>0))continue;if(x[t]>pk){pk=x[t];pi=t;}if(x[t]/pk-1<dd){dd=x[t]/pk-1;P=pi;Tr=t;}}
 let rec=-1;for(let t=Tr+1;t<x.length;t++)if(x[t]>=x[P]){rec=t;break;}
 return{dd:dd*100,peak:C[P],trough:C[Tr],rec:rec<0?null:C[rec],down:Tr-P,back:rec<0?null:rec-Tr,under:rec<0?null:rec-P,sinceTrough:x.length-1-Tr};}
// ---- Black-Scholes with a dividend yield
function ncdf(z){const t=1/(1+.2316419*Math.abs(z)),d=.3989422804014327*Math.exp(-z*z/2),p=d*t*(.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return z>0?1-p:p;}
function bs(S,K,T,r,q,v,call){if(!(T>0)||!(v>0))return Math.max(call?S-K:K-S,0);const d1=(Math.log(S/K)+(r-q+v*v/2)*T)/(v*Math.sqrt(T)),d2=d1-v*Math.sqrt(T);
 return call?S*Math.exp(-q*T)*ncdf(d1)-K*Math.exp(-r*T)*ncdf(d2):K*Math.exp(-r*T)*ncdf(-d2)-S*Math.exp(-q*T)*ncdf(-d1);}
// ---- printing
const f=(v,d=2)=>v===null||v===undefined||v!==v?'n/a':v.toFixed(d);
function table(head,rows){const W=head.map((h,i)=>Math.max(String(h).length,...rows.map(r=>String(r[i]??'').length)));const line=r=>r.map((c,i)=>i?String(c??'').padStart(W[i]):String(c??'').padEnd(W[i])).join('  ');
 return[line(head),W.map(w=>'-'.repeat(w)).join('  '),...rows.map(line)].join('\n');}
const days=(a,b)=>{const u=d=>Date.UTC(Math.floor(d/10000),Math.floor(d/100)%100-1,d%100);return Math.round((u(b)-u(a))/864e5);};
// the series this study uses, each from the longer of its two sources
// repair(a, ymd): PLAN amendment 2. If the series falls more than 15% on that one day (a break in the publisher's file), that day's change is set to zero by rescaling every earlier value.
function repair(a,ymd){const C=cal(),t=C.indexOf(ymd);if(t<1||!(a.x[t]/a.x[t-1]<.85))return a;const k=a.x[t]/a.x[t-1],b={...a,x:Float64Array.from(a.x),o:Float64Array.from(a.o),h:Float64Array.from(a.h),l:Float64Array.from(a.l)};
 for(let u=0;u<t;u++){b.x[u]*=k;b.o[u]*=k;b.h[u]*=k;b.l[u]*=k;}b.note=a.note+`; REPAIRED: the ${((k-1)*100).toFixed(1)}% one-day break on ${ymd} set to zero`;return b;}
let SER=null;function series(){if(SER)return SER;const S={};
 S.GSPC=align(raw('^GSPC'));S.GSPC.note=`^GSPC ${cal()[S.GSPC.first]}..`;S.SPTR=align(raw('^SP500TR'));if(S.SPTR)S.SPTR.note=`^SP500TR from ${cal()[S.SPTR.first]}`;
 for(const n of['BXM','PUT','BXMD','CLL','PPUT'])S[n]=pick('^'+n,'CBOE_'+n);if(S.CLL){S.CLLP=S.CLL;S.CLL=repair(S.CLL,20091016);}S.VIX=pick('^VIX','CBOE_VIX',false);S.VXO=pick('^VXO','CBOE_VXO',false);S.PBP=align(raw('PBP'));
 S.SECT='XLF XLK XLE XLV XLI XLP XLY XLU XLB'.split(' ').map(s=>align(raw(s)));if(S.SECT.some(a=>!a))S.SECT=null;return SER=S;}
function inventory(){const S=series(),C=cal(),rows=[];for(const k of['GSPC','SPTR','BXM','BXMD','PUT','CLL','PPUT','VIX','VXO','PBP']){const a=S[k];if(!a){rows.push([k,'NOT OBTAINED','','','']);continue;}let n=0;for(let t=0;t<C.length;t++)n+=a.ok[t];rows.push([k,C[a.first],C[a.dailyFrom],C[a.end],n]);}
 const irx=align(raw('^IRX',false));rows.push(['IRX (T-bill)',irx?C[irx.first]:'NOT OBTAINED',irx?C[irx.dailyFrom]:'',irx?C[irx.end]:'','']);rows.push(['9 sector funds',S.SECT?C[Math.max(...S.SECT.map(a=>a.first))]:'NOT OBTAINED','','','']);
 let o='calendar '+C[0]+' .. '+C[C.length-1]+' ('+C.length+' trading days, data hidden after '+END+')\n'+table(['series','first value','daily from','last value','days'],rows)+'\n';
 for(const k of['BXM','BXMD','PUT','CLL','PPUT','VIX','VXO'])if(S[k])o+=k+': '+S[k].note+'\n';return o;}
// monthly(): month list, monthly returns of every series (month-end to month-end; NaN when the value is more than 5 trading days stale), monthly T-bill return
function monthly(){const S=series(),M=months(),cs=cash(),lvl=(a,i)=>a&&a.last[M[i].t]>=0&&M[i].t-a.last[M[i].t]<=5?a.x[M[i].t]:NaN,mret=a=>M.map((m,i)=>i?lvl(a,i)/lvl(a,i-1)-1:NaN);
 const R={};for(const k of['SPTR','GSPC','BXM','BXMD','PUT','CLL','CLLP','PPUT','PBP'])if(S[k])R[k]=mret(S[k]);
 const RF=M.map((m,i)=>{if(!i)return NaN;let g=1;for(let t=M[i-1].t+1;t<=m.t;t++)g*=1+cs[t];return g-1;});return{M,R,RF};}
// halfSplit(n): PLAN amendment 1: every test is split at the midpoint of its own usable sample
const halfSplit=n=>Math.floor(n/2);
module.exports={halfSplit,monthly,DD,END,raw,cal,align,pick,cash,months,rolls,ymOf,mean,sd,pstats,ols,welch,tOne,drawdown,ncdf,bs,f,table,days,series,inventory};
