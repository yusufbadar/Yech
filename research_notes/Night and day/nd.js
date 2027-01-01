// Night and day: shared code for this folder. Reads prices only through the shared engine (yq.js), never edits it.
// Every day is split in two half-days:  night[t] = adjOpen[t]/adjClose[t-1]-1   day[t] = adjClose[t]/adjOpen[t]-1
const path=require('path'),fs=require('fs');
if(!process.env.YQ_DATA)process.env.YQ_DATA=path.join(__dirname,'..','Quant ideas backtest','data');
const Q=require(path.join(__dirname,'..','Quant ideas backtest','yq.js'));
const C=Q.cal(),T=C.length,U=Q.U;
const EQETF='SPY QQQ IWM DIA MDY EFA EEM EWJ VGK FXI EWZ XLF XLK XLE XLV XLI XLP XLY XLU XLB SMH IBB XBI KRE XHB GDX'.split(' ');
const OTHER=U.etf.filter(s=>!EQETF.includes(s));
const PANELS={EQETF,OTHER,STOCK:U.stock};
const SECT9='XLF XLK XLE XLV XLI XLP XLY XLU XLB'.split(' ');
const DESC=[[19800101,19991231,'to 1999'],[20000101,20071231,'2000-2007'],[20080101,20161231,'2008-2016']];
// test stages: DISCOVER, CONFIRM. run_locked.js replaces this with the one range it is given.
let STAGES=[[19940103,20061231,'DISCOVER 1994-2006'],[20070101,20161231,'CONFIRM 2007-2016']];
const setStages=s=>{STAGES=s;};const stages=()=>STAGES;
const SHIFTS=[317,523,811,1009,1361,1777,2053,2399,2711,2963];
const nan=()=>new Float64Array(T).fill(NaN);
const IDX=new Map();for(let t=0;t<T;t++)IDX.set(C[t],t);
const ti=d=>{let t=C.findIndex(z=>z>=d);return t<0?T:t;};           // first calendar index on or after date d
const stageOf=t=>{const d=C[t];for(let i=0;i<STAGES.length;i++)if(d>=STAGES[i][0]&&d<=STAGES[i][1])return i;return -1;};
// ---------- one market, cleaned. th = the "bad year" threshold of the plan (0.25)
const MC={};const reset=()=>{for(const k in MC)delete MC[k];for(const k in FC)delete FC[k];};
const REASON={0:'used',1:'D1 one-price bar / no volume / gap in trading',2:'D2a year with open = previous close too often',3:'D2b year with open = same close too often',4:'D2c year with almost no overnight variance',5:'D3 wild value',9:'no bar'};
function market(s,th=0.25){const key=s+'|'+th;if(MC[key])return MC[key];const a=Q.aligned(s);if(!a)return null;const D=Q.load(s);
 const raw=nan(),k=nan(),vol=nan();for(let i=0;i<D.n;i++){const t=IDX.get(D.d[i]);if(t===undefined)continue;raw[t]=D.raw[i];k[t]=D.x[i]/D.raw[i];vol[t]=D.v[i];}
 const night=nan(),day=nan(),cc=nan(),rawNight=nan(),divy=nan(),use=new Uint8Array(T),why=new Uint8Array(T).fill(9);
 let first=-1;for(let t=0;t<T;t++)if(a.ok[t]){first=t;break;}
 for(let t=1;t<T;t++){if(!a.ok[t])continue;why[t]=0;if(!a.ok[t-1]){why[t]=t===first?9:1;continue;}
  night[t]=a.o[t]/a.x[t-1]-1;day[t]=a.x[t]/a.o[t]-1;cc[t]=a.x[t]/a.x[t-1]-1;rawNight[t]=(a.o[t]/k[t])/raw[t-1]-1;
  const f=k[t]/k[t-1]-1;divy[t]=f>1e-4?1-k[t-1]/k[t]:0;
  if((a.o[t]===a.h[t]&&a.h[t]===a.l[t]&&a.l[t]===a.x[t])||!(vol[t]>0))why[t]=1;
  else if(Math.abs(night[t])>.5||Math.abs(day[t])>.5)why[t]=5;}
 if(first>=0)why[first]=9;
 // D2: judge each calendar year
 const yr=t=>Math.floor(C[t]/10000),years={};let t=1;
 while(t<T){const y=yr(t);let e=t;while(e<T&&yr(e)===y)e++;let n=0,ep=0,ec=0,sn=0,qn=0,sd=0,qd=0;
  for(let u=t;u<e;u++){if(night[u]!==night[u])continue;n++;const ro=a.o[u]/k[u];if(Math.abs(ro/raw[u-1]-1)<1e-7)ep++;if(Math.abs(ro/raw[u]-1)<1e-7)ec++;sn+=night[u];qn+=night[u]**2;sd+=day[u];qd+=day[u]**2;}
  if(n>=20){const vn=qn/n-(sn/n)**2,vd=qd/n-(sd/n)**2,share=vn+vd>0?vn/(vn+vd):0;const bad=ep/n>th?2:ec/n>th?3:share<.03?4:0;
   years[y]={n,eqPrev:ep/n,eqClose:ec/n,nightVarShare:share,bad};if(bad)for(let u=t;u<e;u++)if(why[u]===0||why[u]===5)why[u]=bad;}
  else if(n>0)years[y]={n,eqPrev:ep/n,eqClose:ec/n,nightVarShare:NaN,bad:0};
  t=e;}
 for(let u=0;u<T;u++)use[u]=why[u]===0?1:0;
 return MC[key]={s,c:a.c,cost:a.cost,o:a.o,h:a.h,l:a.l,x:a.x,ok:a.ok,raw,k,vol,night,day,cc,rawNight,divy,use,why,years,first};}
// ---------- small statistics
function ts(v){let n=0,s=0,q=0;for(const z of v)if(z===z){n++;s+=z;q+=z*z;}if(!n)return{n:0,m:NaN,sd:NaN,t:NaN};const m=s/n,sd=Math.sqrt(Math.max(0,q/n-m*m)*(n>1?n/(n-1):1));return{n,m,sd,t:n>1&&sd>0?m/sd*Math.sqrt(n):NaN};}
// mean of a leg over the used days of a market inside [from,to]
function legMean(m,leg,from,to){let s=0,n=0;const a=m[leg];for(let t=1;t<T;t++)if(m.use[t]&&C[t]>=from&&C[t]<=to){s+=a[t];n++;}return n?s/n:NaN;}
// per-stage normal night and day of a market (like with like): returns arrays by stage index
const NM={};function normals(m){const key=m.s+'|'+JSON.stringify(STAGES);if(NM[key])return NM[key];return NM[key]=STAGES.map(([a,b])=>({night:legMean(m,'night',a,b),day:legMean(m,'day',a,b)}));}
// ---------- features and states (all causal: a state at day t uses bars up to the close of t)
const FC={};
function feats(s){if(FC[s])return FC[s];const a=Q.aligned(s);if(!a)return null;const x=a.x,r=nan();for(let t=1;t<T;t++)r[t]=x[t]/x[t-1]-1;
 const D=Q.load(s),vol=nan();for(let i=0;i<D.n;i++){const t=IDX.get(D.d[i]);if(t!==undefined&&D.v[i]>0)vol[t]=D.v[i];}
 const v60=Q.std(r,60),sd20=Q.std(r,20),av=Q.sma(vol,20),s200=Q.sma(x,200);
 const f=g=>{const o=nan();for(let t=260;t<T;t++)if(a.ok[t]){const z=g(t);if(isFinite(z))o[t]=z;}return o;};
 return FC[s]={a,r,s200,rvol:f(t=>sd20[t]),r1:f(t=>r[t]/v60[t]),volume:f(t=>vol[t]/av[t-1]),r20:f(t=>x[t]/x[t-20]-1),ibs:f(t=>(x[t]-a.l[t])/(a.h[t]-a.l[t]))};}
// rank of a[t] inside its previous 250 values -> low (< q) and high (> 1-q) flags
function lohi(a,q=.2){const lo=new Uint8Array(T),hi=new Uint8Array(T),n=250;for(let t=n;t<T;t++){const v=a[t];if(v!==v)continue;let b=0,k=0;for(let j=t-n;j<t;j++){const u=a[j];if(u===u){k++;if(u<v)b++;}}if(k<200)continue;const r=b/k;if(r<q)lo[t]=1;else if(r>1-q)hi[t]=1;}return[lo,hi];}
const dow=t=>{const d=C[t];return new Date(Date.UTC(Math.floor(d/10000),Math.floor(d/100)%100-1,d%100)).getUTCDay();};
// washout / melt-up: wn or more of the 9 SPDR sectors close in the bottom / top ibsq of their day's range
function sectorCount(ibsq=.2){const F=SECT9.map(feats),lowc=nan(),highc=nan();for(let t=260;t<T;t++){let lo=0,hi=0,m=0;for(const f of F){const z=f.ibs[t];if(z!==z)continue;m++;if(z<ibsq)lo++;if(z>1-ibsq)hi++;}if(m===9){lowc[t]=lo;highc[t]=hi;}}return{lowc,highc};}
function washout(wn=7,ibsq=.2){const{lowc}=sectorCount(ibsq),w=new Uint8Array(T);for(let t=0;t<T;t++)w[t]=lowc[t]>=wn?1:0;return w;}
// three lower closes in a row while above the 200-day average
function down3(s,n=3,ma=200){const f=feats(s),x=f.a.x,m=ma===200?f.s200:Q.sma(x,ma),w=new Uint8Array(T);for(let t=260;t<T;t++){if(!f.a.ok[t]||!(x[t]>m[t]))continue;let ok=true;for(let j=0;j<n;j++)if(!(x[t-j]<x[t-j-1]))ok=false;w[t]=ok?1:0;}return w;}
// the 23 states of part 2 for a panel. o: q (rank cut), ibsq (range cut), wn (sectors), me (month-end days)
function states(P,o={}){const q=o.q??.2,ibsq=o.ibsq??.2,wn=o.wn??7,me=o.me??3;const F=P.map(feats),spy=feats('SPY'),out=[];
 const add=(name,arrs)=>out.push({name,arrs});const own=(nmLo,nmHi,get)=>{const L=[],H=[];for(const f of F){const[l,h]=lohi(get(f),q);L.push(l);H.push(h);}return[L,H];};
 const[volLo,volHi]=own('','',f=>f.rvol);add('volatility HIGH',volHi);add('volatility LOW',volLo);
 const[r1Lo,r1Hi]=own('','',f=>f.r1);add('pop (big up day)',r1Hi);add('drop (big down day)',r1Lo);
 const[vLo,vHi]=own('','',f=>f.volume);add('volume surge',vHi);add('volume LOW',vLo);
 const[relLo,relHi]=own('','',f=>{const z=nan();if(f.a.s==='SPY')return z;for(let t=0;t<T;t++)z[t]=f.r20[t]-spy.r20[t];return z;});add('20-day laggard',relLo);add('20-day leader',relHi);
 const flagOwn=g=>F.map(f=>{const w=new Uint8Array(T);for(let t=260;t<T;t++){const z=f.ibs[t];if(z===z&&g(z))w[t]=1;}return w;});
 add('close near low',flagOwn(z=>z<ibsq));add('close near high',flagOwn(z=>z>1-ibsq));
 const all=w=>P.map(()=>w);const flag=g=>{const w=new Uint8Array(T);for(let t=260;t<T;t++)w[t]=g(t)?1:0;return w;};
 const vx=nan(),V=Q.aligned('^VIX');for(let t=0;t<T;t++)if(V.ok[t])vx[t]=V.x[t];const[vixLo,vixHi]=lohi(vx,q);add('VIX HIGH',all(vixHi));add('VIX LOW',all(vixLo));
 ['Monday','Tuesday','Wednesday','Thursday','Friday'].forEach((n,i)=>add(n+' close',all(flag(t=>dow(t)===i+1))));
 const ym=t=>Math.floor(C[t]/100),left=new Int16Array(T),tdm=new Int16Array(T);for(let t=0;t<T;t++)tdm[t]=t&&ym(t-1)===ym(t)?tdm[t-1]+1:1;for(let t=T-1;t>=0;t--)left[t]=t<T-1&&ym(t+1)===ym(t)?left[t+1]+1:0;
 add('month end (last '+me+' days)',all(flag(t=>left[t]<me)));add('month start (first 3 days)',all(flag(t=>tdm[t]<=3)));
 const{lowc,highc}=sectorCount(ibsq);add('washout',all(flag(t=>lowc[t]>=wn)));add('melt-up',all(flag(t=>highc[t]>=wn)));
 const and=(A,B)=>A.map((a,i)=>{const w=new Uint8Array(T);for(let t=0;t<T;t++)w[t]=a[t]&B[i][t];return w;});
 add('laggard AND pop',and(relLo,r1Hi));add('volatility HIGH AND pop',and(volHi,r1Hi));
 return out;}
// slide a set of flag arrays in time (the luck check). Circular inside [t0,T).
function slide(arrs,SH,t0){const L=T-t0,seen=new Map();return arrs.map(a=>{if(seen.has(a))return seen.get(a);const c=new Uint8Array(T);for(let t=t0;t<T;t++)c[t]=a[t0+((t-t0-SH)%L+L)%L];seen.set(a,c);return c;});}
// ---------- part 2 test: state at close of t-lag-1 -> night[t], day[t] against the market's own normal, one number per day
function gapTest(P,arrs,lag=0){const M=P.map(s=>market(s)),NR=M.map(normals),ns=STAGES.length;const sg=new Float64Array(T),sn=new Float64Array(T),sd=new Float64Array(T),k=new Uint16Array(T);
 for(let i=0;i<P.length;i++){const m=M[i],a=arrs[i];for(let t=2+lag;t<T;t++){if(!a[t-1-lag]||!m.use[t])continue;const st=stageOf(t);if(st<0)continue;const en=m.night[t]-NR[i][st].night,ed=m.day[t]-NR[i][st].day;sn[t]+=en;sd[t]+=ed;sg[t]+=en-ed;k[t]++;}}
 const out=[];for(let st=0;st<ns;st++){const g=[],n=[],d=[];for(let t=0;t<T;t++)if(k[t]&&stageOf(t)===st){g.push(sg[t]/k[t]);n.push(sn[t]/k[t]);d.push(sd[t]/k[t]);}out.push({gap:ts(g),night:ts(n),day:ts(d)});}return out;}
// pass marks of the plan
const pass=(a,b,ta=3.5,tb=2.5)=>a.n>=100&&b.n>=60&&Math.abs(a.t)>=ta&&Math.abs(b.t)>=tb&&Math.sign(a.t)===Math.sign(b.t);
// ---------- part 3: the twelve half-days after a signal day. sig = one Uint8Array per market of P (state at close of s)
// returns seg[j] (j=0..11: N1 D1 N2 D2 ...) -> per stage {raw, ex}: raw = nights net of the T-bill day, ex = minus the market's normal same leg
function eventSplit(P,sigs,nseg=12){const M=P.map(s=>market(s)),NR=M.map(normals),cs=Q.cash(),ns=STAGES.length;
 const R=[],X=[],K=[];for(let j=0;j<nseg;j++){R.push(new Float64Array(T));X.push(new Float64Array(T));K.push(new Uint16Array(T));}
 for(let i=0;i<P.length;i++){const m=M[i],a=sigs[i];for(let s=1;s<T;s++){if(!a[s])continue;const st=stageOf(s);if(st<0)continue;
   for(let j=0;j<nseg;j++){const t=s+1+(j>>1);if(t>=T||!m.use[t])continue;const isN=!(j&1),v=isN?m.night[t]:m.day[t];R[j][s]+=isN?v-cs[t]:v;X[j][s]+=v-(isN?NR[i][st].night:NR[i][st].day);K[j][s]++;}}}
 const out=[];for(let j=0;j<nseg;j++){const per=[];for(let st=0;st<ns;st++){const r=[],x=[];for(let s=0;s<T;s++)if(K[j][s]&&stageOf(s)===st){r.push(R[j][s]/K[j][s]);x.push(X[j][s]/K[j][s]);}per.push({raw:ts(r),ex:ts(x)});}out.push(per);}return out;}
const SEG=j=>(j&1?'D':'N')+((j>>1)+1);
// ---------- part 3: half-day position engine for one market
// pn[t] = share held through the night into day t, pd[t] = share held during day t. Cost on every change. T-bill interest on cash held overnight.
function runHalf(s,pn,pd,o={}){const m=market(s),cs=Q.cash(),cm=o.costMult??1,cost=(o.cost??m.cost)*cm,from=o.from??STAGES[0][0],to=o.to??STAGES[STAGES.length-1][1];
 const r=[],d=[];let trades=0,sides=0,expo=0,gross=0,bad=0,net=0;
 for(let t=2;t<T;t++){if(C[t]<from||C[t]>to||!m.ok[t]||!m.ok[t-1])continue;let n=m.night[t],dy=m.day[t];if(!m.use[t]){bad++;}
  const a=pn[t]||0,b=pd[t]||0,prev=pd[t-1]||0;const tr=Math.abs(a-prev)+Math.abs(b-a);if(a>prev)trades++;if(b>a)trades++;sides+=tr;
  const g=(1+a*n)*(1+b*dy)-1;gross+=g;net+=g-tr*cost;r.push(g-tr*cost+(1-a)*cs[t]);d.push(C[t]);expo+=(a+b)/2;}
 return{r:Float64Array.from(r),d:Int32Array.from(d),trades,sides,exposure:expo/r.length,gross,net,badDays:bad};}
// positions for a signal with an entry time and an exit time. entry: 'C0' close of signal day, 'O1' next open, 'C1' next close.
// exit: 'C' = close of day s+k, 'O' = open of day s+k+1. late = shift the whole trade by this many bars.
function positions(sig,entry,exit,k,late=0){const H=new Uint8Array(2*T+4);for(let s=0;s<T;s++){if(!sig[s])continue;const u=s+late;const a=entry==='C0'?2*(u+1):entry==='O1'?2*(u+1)+1:2*(u+2),b=exit==='C'?2*(u+k)+1:2*(u+k+1);for(let h=a;h<=b&&h<2*T;h++)H[h]=1;}
 const pn=new Float64Array(T),pd=new Float64Array(T);for(let t=0;t<T;t++){pn[t]=H[2*t];pd[t]=H[2*t+1];}return{pn,pd};}
const holdPos=()=>({pn:new Float64Array(T).fill(1),pd:new Float64Array(T).fill(1)});
function summary(res,bench){const st=Q.stats(res.r,res.d);if(!st)return null;const al=bench?Q.alpha(res,bench):null;return{...st,exposure:+res.exposure.toFixed(3),trades:res.trades,alphaYr:al&&al.alphaYr,alphaT:al&&al.t,beta:al&&al.beta};}
// ---------- output helpers
const OUT=path.resolve(__dirname,process.env.ND_OUT||'out');if(!fs.existsSync(OUT))fs.mkdirSync(OUT,{recursive:true});
function writer(file){const L=[];const p=(...a)=>{const s=a.join(' ');L.push(s);console.log(s);};p.save=()=>fs.writeFileSync(path.join(OUT,file),L.join('\n')+'\n');return p;}
const bp=(z,w=7,dp=1)=>(z===z?(z*1e4).toFixed(dp):'n/a').padStart(w);const f2=(z,w=6,dp=1)=>(z===z&&z!==null&&z!==undefined?(+z).toFixed(dp):'n/a').padStart(w);
module.exports={Q,C,T,U,PANELS,EQETF,OTHER,SECT9,DESC,stages,setStages,SHIFTS,nan,IDX,ti,stageOf,market,reset,REASON,ts,legMean,normals,feats,lohi,dow,sectorCount,washout,down3,states,slide,gapTest,pass,eventSplit,SEG,runHalf,positions,holdPos,summary,writer,bp,f2,OUT};
