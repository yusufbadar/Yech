// calendar family: date helpers (pure date arithmetic, the same things a Pine script can compute)
const Q=require('./yq.js');
const ymd=d=>[Math.floor(d/10000),Math.floor(d/100)%100,d%100];
const toD=d=>{const[y,m,x]=ymd(d);return new Date(Date.UTC(y,m-1,x));};
const fromD=D=>D.getUTCFullYear()*10000+(D.getUTCMonth()+1)*100+D.getUTCDate();
const dow=d=>toD(d).getUTCDay();               // 0 Sun .. 6 Sat
const addDays=(d,n)=>{const D=toD(d);D.setUTCDate(D.getUTCDate()+n);return fromD(D);};
// n-th weekday (wd) of month; n=-1 = last
function nth(y,m,wd,n){if(n>0){const f=new Date(Date.UTC(y,m-1,1)).getUTCDay();return y*10000+m*100+1+((wd-f+7)%7)+7*(n-1);}
 const L=new Date(Date.UTC(y,m,0)),ld=L.getUTCDate();return y*10000+m*100+ld-((L.getUTCDay()-wd+7)%7);}
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return y*10000+mo*100+da;}
const HC={};
// NYSE full-day holidays by rule (name -> date) for a year
function holidays(y){if(HC[y])return HC[y];const h={};const obs=(d,satToFri)=>{const w=dow(d);if(w===0)return addDays(d,1);if(w===6)return satToFri?addDays(d,-1):null;return d;};
 const ny=obs(y*10000+101,false);if(ny)h.newyear=ny;
 if(y>=1998)h.mlk=nth(y,1,1,3);h.presidents=nth(y,2,1,3);h.goodfriday=addDays(easter(y),-2);h.memorial=nth(y,5,1,-1);
 if(y>=2022){const j=obs(y*10000+619,true);if(j)h.juneteenth=j;}
 const i4=obs(y*10000+704,true);if(i4)h.july4=i4;h.labor=nth(y,9,1,1);h.thanksgiving=nth(y,11,4,4);const x=obs(y*10000+1225,true);if(x)h.christmas=x;
 return HC[y]=h;}
const HS={};function holSet(y){if(HS[y])return HS[y];const s=new Map();for(const[k,v]of Object.entries(holidays(y)))s.set(v,k);
 // New Year's Day of next year falling on Saturday is not observed; on Sunday observed Monday (already in next year's list)
 return HS[y]=s;}
const isHol=d=>holSet(Math.floor(d/10000)).get(d)||null;
const isTD=d=>{const w=dow(d);return w>=1&&w<=5&&!isHol(d);};
const nextTD=d=>{let x=addDays(d,1);while(!isTD(x))x=addDays(x,1);return x;};
const prevTD=d=>{let x=addDays(d,-1);while(!isTD(x))x=addDays(x,-1);return x;};
// features of a date d (assumed a trading day)
function feat(d){const[y,m,x]=ymd(d);const last=new Date(Date.UTC(y,m,0)).getUTCDate();
 let wdr=0,tdr=0;for(let k=x+1;k<=last;k++){const q=y*10000+m*100+k,w=dow(q);if(w>=1&&w<=5){wdr++;if(!isHol(q))tdr++;}}
 let tdm=0,wdm=0;for(let k=1;k<=x;k++){const q=y*10000+m*100+k,w=dow(q);if(w>=1&&w<=5){wdm++;if(!isHol(q))tdm++;}}
 const nt=nextTD(d),gap=(toD(nt)-toD(d))/864e5;let preHol=null;for(let q=addDays(d,1);q<nt;q=addDays(q,1)){const hname=isHol(q);if(hname)preHol=hname;}
 const pt=prevTD(d);let postHol=null;for(let q=addDays(pt,1);q<d;q=addDays(q,1)){const hname=isHol(q);if(hname)postHol=hname;}
 const tf=nth(y,m,5,3);// third Friday
 const mon=addDays(tf,-4);const opexWeek=d>=mon&&d<=tf;const afterOpexWeek=d>=addDays(tf,3)&&d<=addDays(tf,7);const beforeOpexWeek=d>=addDays(tf,-11)&&d<=addDays(tf,-7);
 return{d,y,m,day:x,dow:dow(d),wdr,tdr,tdm,wdm,preHol,postHol,gap,opexWeek,afterOpexWeek,beforeOpexWeek,opexDay:d===tf||(isHol(tf)&&d===prevTD(tf)),quadWeek:opexWeek&&m%3===0};}
// extended date list: the engine calendar plus the next trading day by rule (so the weight on the last bar can be decided)
const FC=new Map();const featC=d=>{let f=FC.get(d);if(!f){f=feat(d);FC.set(d,f);}return f;};
function dates(){const C=Q.cal(),T=C.length,F=new Array(T+3);for(let t=0;t<T;t++)F[t]=featC(C[t]);let d=C[T-1];for(let k=0;k<3;k++){d=nextTD(d);F[T+k]=featC(d);}return{C,T,F};}
const fomc=()=>new Set(require('./fam/fomc_dates.json').scheduled);
// turn a "be in the market during session u" mask (length T+1) into engine weights: w[t]=H[t+1]
function sessW(H,T,size=1){const w=new Float64Array(T);for(let t=0;t<T;t++)w[t]=H[t+1]?size:0;return w;}
// for funds / lag=close: the weight set at t earns close(t+1)->close(t+2), so point it at session t+2
function sessWc(H,T,size=1){const w=new Float64Array(T);for(let t=0;t<T;t++)w[t]=H[t+2]?size:0;return w;}
// mask over T+3 sessions from a feature test
function mask(fn){const{T,F}=dates();const H=new Uint8Array(T+3);for(let u=0;u<T+3;u++)H[u]=fn(F[u],u)?1:0;return H;}
// FOMC offsets mask: session u is k sessions after a scheduled statement day, k in offs
function fomcMask(offs){const{T,F}=dates();const fo=fomc();const lo=Math.min(0,...offs),hi=Math.max(0,...offs);const D=[];for(let u=0;u<T+3;u++)D.push(F[u].d);let d=D[D.length-1];for(let k=0;k<-lo+1;k++){d=nextTD(d);D.push(d);}const H=new Uint8Array(T+3);for(let u=0;u<T+3;u++)for(const k of offs){const j=u-k;if(j>=0&&j<D.length&&fo.has(D[j]))H[u]=1;}return H;}
// event study: returns on masked sessions vs the rest. kind: 'cc' close(u-1)->close(u), 'oc' open->close, 'on' overnight close(u-1)->open(u), 'oo' open(u)->open(u+1)
function study(sym,H,from,to,kind='cc'){const a=Q.aligned(sym),{C,T}=dates();let s1=0,q1=0,n1=0,s0=0,q0=0,n0=0;
 for(let u=1;u<T-1;u++){if(C[u]<from||C[u]>to||!a.ok[u])continue;let r;if(kind==='cc')r=a.x[u]/a.x[u-1]-1;else if(kind==='oc')r=a.x[u]/a.o[u]-1;else if(kind==='on')r=a.o[u]/a.x[u-1]-1;else r=a.o[u+1]/a.o[u]-1;
  if(!(r===r))continue;if(H[u]){s1+=r;q1+=r*r;n1++;}else{s0+=r;q0+=r*r;n0++;}}
 const m1=s1/n1,m0=s0/n0,v1=q1/n1-m1*m1,v0=q0/n0-m0*m0,t=(m1-m0)/Math.sqrt(v1/n1+v0/n0);
 return{n1,n0,m1:+(m1*1e4).toFixed(1),m0:+(m0*1e4).toFixed(1),t:+t.toFixed(2),t1:+(m1/Math.sqrt(v1/n1)).toFixed(2),share:+(s1/(s1+s0)*100).toFixed(0),frac:+(n1/(n1+n0)*100).toFixed(1)};}
const P3=[[19800101,19991231],[20000101,20071231],[20080101,20161231]];
module.exports={Q,ymd,dow,addDays,nth,easter,holidays,isHol,isTD,nextTD,prevTD,feat,dates,fomc,sessW,sessWc,mask,fomcMask,study,P3};
// ---- evaluation helper: one line per variant, logged
function ev(name,W,o={}){const from=o.from||19940101,bench=o.bench||Object.keys(W)[0],fam='calendar';
 const r=Q.run(W,{from,to:o.to}),s=Q.stats(r),r2=Q.run(W,{from,to:o.to,costMult:2}),s2=Q.stats(r2),h=Q.hold(bench,{from,to:o.to}),hs=Q.stats(h),al=Q.alpha(r,h);
 Q.logTrial(fam,name,o.params||{},s);
 const sub=Q.byPeriod(r,o.periods||P3).map(p=>p.sharpe===undefined?'  -  ':String(p.sharpe).padStart(5)).join(' ');
 const subh=Q.byPeriod(h,o.periods||P3).map(p=>p.sharpe===undefined?'  -  ':String(p.sharpe).padStart(5)).join(' ');
 if(!o.quiet)console.log(`${name.padEnd(34)} ${String(s.cagr).padStart(6)}%/y vol ${String(s.vol).padStart(5)} Sh ${String(s.sharpe).padStart(6)} dd ${String(s.maxdd).padStart(6)} | 2x Sh ${String(s2.sharpe).padStart(6)} | hold ${hs.cagr}% Sh ${hs.sharpe} dd ${hs.maxdd} | alpha ${String(al.alphaYr).padStart(5)} t ${String(al.t).padStart(5)} b ${al.beta} | sub ${sub} (hold ${subh}) | exp ${r.exposure.toFixed(2)} to ${r.turnover.toFixed(0)}`);
 return{r,s,s2,h,hs,al};}
module.exports.ev=ev;
