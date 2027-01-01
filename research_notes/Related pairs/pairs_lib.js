// Related pairs: shared code for this folder. Reads prices only through ../Quant ideas backtest/yq.js (never edited).
// Everything here is causal: a value at day t uses bars up to and including day t only.
const path=require('path');
const Q=require(path.join(__dirname,'..','Quant ideas backtest','yq.js'));
const C=Q.cal(),T=C.length;
const idx=d=>{let i=C.findIndex(x=>x>=d);return i<0?T:i;};

// ---------- pair list (fixed in PLAN.md)
const FIXED={
 A:'SPY/DIA SPY/QQQ SPY/IWM SPY/MDY QQQ/XLK QQQ/SMH'.split(' '),
 B:'XLF XLK XLE XLV XLI XLP XLY XLU XLB'.split(' ').map(s=>s+'/SPY'),
 C:'KO/PEP HD/LOW V/MA XOM/CVX JPM/BAC UPS/FDX WMT/TGT MRK/PFE GS/MS T/VZ F/GM AMD/INTC C/WFC SLB/HAL CAT/DE MMM/HON PG/CL M/KSS BMY/LLY QCOM/TXN'.split(' '),
 DEF:'GLD/SLV GLD/GDX TLT/IEF LQD/HYG EFA/EEM EFA/SPY'.split(' ')};
const GUNI=[...Q.U.etf,...Q.U.sector,...Q.U.stock].filter(s=>s!=='BIL'&&s!=='SHY'&&Q.load(s));
// both directions of every fixed pair: X is the market that may be bought, Y its partner
function fixedSpecs(g){const o=[];for(const p of FIXED[g]){const[a,b]=p.split('/');o.push({X:a,Y:b,grp:g,pair:p},{X:b,Y:a,grp:g,pair:p});}return o;}
const PANELS=['A','B','C','DEF','ALL','G'];
const SETTINGS=[];for(const N of[20,60,120])for(const k of[1.5,2,2.5])SETTINGS.push({fam:'Z',N,k});for(const N of[5,20])for(const k of[1.5,2,2.5])SETTINGS.push({fam:'R',N,k});
const KS=[1.5,2,2.5],FAMN=[['Z',20],['Z',60],['Z',120],['R',5],['R',20]];

// ---------- per-market series (rebuilt after reset(), so the peek test sees truncated data)
let M={},OWN={},SCH={};
function reset(){M={};OWN={};SCH={};NORM={};}
function mk(s){if(M[s])return M[s];let r;
 if(s.includes('@')){ // "SYM@shift": the same market with its daily returns slid in time (circular within its own history). Partner placebo only.
  const[b,sh]=s.split('@'),m=mk(b),SH=+sh,f=m.first,L=T-f-1,lx=new Float64Array(T).fill(NaN),ok=new Uint8Array(T);
  if(L>10){lx[f]=m.lx[f];ok[f]=1;for(let j=0;j<L;j++){const src=f+1+((j-SH)%L+L)%L;lx[f+1+j]=lx[f+j]+(m.lx[src]-m.lx[src-1]);ok[f+1+j]=1;}}
  r={s,first:f,lx,ok,cost:m.cost};
 }else{const a=Q.aligned(s);if(!a)throw new Error('no data '+s);const lx=new Float64Array(T).fill(NaN),oc=new Float64Array(T).fill(NaN),cc=new Float64Array(T).fill(NaN),co=new Float64Array(T).fill(NaN);let first=T;
  for(let t=0;t<T;t++){if(a.x[t]>0){lx[t]=Math.log(a.x[t]);if(first===T&&a.ok[t])first=t;}
   if(a.ok[t]&&a.x[t]>0&&a.o[t]>0){oc[t]=a.x[t]/a.o[t]-1;if(t&&a.x[t-1]>0){cc[t]=a.x[t]/a.x[t-1]-1;co[t]=a.o[t]/a.x[t-1]-1;}}}
  const sd=Q.std(cc,60);r={s,first,lx,ok:a.ok,cost:a.cost,oc,cc,co,sd,a};}
 return M[s]=r;}
// gap measure from a log-ratio series r. Z: gap = r - mean_N(r), z = gap / sd_N(r). R: gap = r(t)-r(t-N), z = gap / sd_250(gap). Windows include day t.
function rollZ(v,n){const m=new Float64Array(T).fill(NaN),sd=new Float64Array(T).fill(NaN);let s=0,q=0,k=0,base=NaN;
 for(let t=0;t<T;t++){const a=v[t];if(a===a){if(base!==base)base=a;const u=a-base;s+=u;q+=u*u;k++;}if(t>=n){const b=v[t-n];if(b===b){const u=b-base;s-=u;q-=u*u;k--;}}
  if(k===n){const mu=s/n;m[t]=mu+base;sd[t]=Math.sqrt(Math.max(0,q/n-mu*mu));}}return{m,sd};}
function measure(r,fam,N){const gap=new Float64Array(T).fill(NaN),z=new Float64Array(T).fill(NaN);
 if(fam==='Z'){const{m,sd}=rollZ(r,N);for(let t=0;t<T;t++)if(sd[t]>1e-12){gap[t]=r[t]-m[t];z[t]=gap[t]/sd[t];}}
 else{for(let t=N;t<T;t++)gap[t]=r[t]-r[t-N];const{sd}=rollZ(gap,250);for(let t=0;t<T;t++)if(sd[t]>1e-12)z[t]=gap[t]/sd[t];}
 return{gap,z};}
function ratio(X,Y){const a=mk(X).lx;if(!Y)return a;const b=mk(Y).lx,r=new Float64Array(T);for(let t=0;t<T;t++)r[t]=a[t]-b[t];return r;}
// own gap measure (partner replaced by a constant): used for the "same-sized drop, no partner" control
function ownZ(X,fam,N){const k=X+'|'+fam+N;return OWN[k]||(OWN[k]=measure(mk(X).lx,fam,N).z);}

// ---------- partner chosen by rule: on the last trading day of each month, from the last 250 daily returns up to that close.
// mode 'hi' = highest correlation (group G); 'lo' = lowest absolute correlation (unrelated-partner placebo). Used for entries in the following month.
function schedule(mode){if(SCH[mode])return SCH[mode];const S=GUNI,n=S.length,ms=S.map(mk),part={},corr={};for(const s of S){part[s]=new Int16Array(T).fill(-1);corr[s]=new Float32Array(T).fill(NaN);}
 const ends=[];for(let t=idx(19921201);t<T-1;t++)if(Math.floor(C[t]/100)!==Math.floor(C[t+1]/100))ends.push(t);
 const W=250,buf=new Float64Array(n*W),el=new Uint8Array(n);
 for(let e=0;e<ends.length;e++){const te=ends[e],tn=e+1<ends.length?ends[e+1]:T-1;if(te<W+1)continue;
  for(let i=0;i<n;i++){const m=ms[i];el[i]=0;if(!(m.lx[te-W]===m.lx[te-W]))continue;let okc=0,s=0,q=0;for(let j=0;j<W;j++){const t=te-W+1+j,d=m.lx[t]-m.lx[t-1];buf[i*W+j]=d;s+=d;q+=d*d;okc+=m.ok[t];}
   if(okc<200)continue;const mu=s/W,sd=Math.sqrt(q/W-mu*mu);if(!(sd>1e-9))continue;for(let j=0;j<W;j++)buf[i*W+j]=(buf[i*W+j]-mu)/sd;el[i]=1;}
  const best=new Int16Array(n).fill(-1),bc=new Float64Array(n).fill(mode==='hi'?-2:2);
  for(let i=0;i<n;i++){if(!el[i])continue;for(let j=i+1;j<n;j++){if(!el[j])continue;let s=0;const a=i*W,b=j*W;for(let k=0;k<W;k++)s+=buf[a+k]*buf[b+k];const c=s/W,v=mode==='hi'?c:Math.abs(c);
    if(mode==='hi'?v>bc[i]:v<bc[i]){bc[i]=v;best[i]=j;}if(mode==='hi'?v>bc[j]:v<bc[j]){bc[j]=v;best[j]=i;}}}
  for(let i=0;i<n;i++)if(best[i]>=0){const p=part[S[i]],c=corr[S[i]];for(let t=te+1;t<=tn;t++){p[t]=best[i];c[t]=bc[i];}}}
 return SCH[mode]={part,corr,S};}

// ---------- trades. A trade = {X,Y,tE,tX,...}: entry seen at the close of tE, exit seen at the close of tX (tX=T if still open at the end of data).
const T_SCAN=idx(19931101);
// spec: {X, Y: symbol | null (no partner), dyn: 'hi'|'lo' (rule-chosen partner), slide: shift applied to the partner}. Returns {key: [trades]} for key = side+k.
function genTrades(spec,fam,N,sides=['lag','lead']){const X=spec.X,mx=mk(X),out={},arr={};
 const get=Y=>{const k=Y||'-';if(arr[k])return arr[k];const Yn=Y&&spec.slide?Y+'@'+spec.slide:Y,r=ratio(X,Yn),m=measure(r,fam,N);return arr[k]={r,z:m.z,gap:m.gap,ok:Yn?mk(Yn).ok:null,Y};};
 let sch=null,S=null,cr=null;if(spec.dyn){const s=schedule(spec.dyn);sch=s.part[X];cr=s.corr[X];S=s.S;if(!sch)return out;}
 for(const side of sides){const sg=side==='lag'?-1:1;for(const k of KS){const L=[];let cur=null,g0=0,r0=0,tE=0,A=null;
  for(let t=Math.max(T_SCAN,mx.first+1);t<T;t++){
   if(cur){const gg=sg*A.gap[t];let ex=false;if(fam==='Z'){if(gg===gg&&gg<=.5*g0)ex=true;}else{const d=sg*(A.r[t]-r0);if(d===d&&d<=-.5*g0)ex=true;}if(t-tE>=10)ex=true;if(ex){cur.tX=t;cur=null;}continue;}
   if(!mx.ok[t])continue;let B;if(sch){const j=sch[t];if(j<0)continue;B=get(S[j]);}else B=get(spec.Y);if(B.ok&&!B.ok[t])continue;
   const z1=sg*B.z[t],z0=sg*B.z[t-1];if(z1>=k&&z0<k){A=B;tE=t;g0=sg*A.gap[t];r0=A.r[t];cur={X,Y:A.Y,tE:t,tX:T,grp:spec.grp,pair:spec.pair,c:cr?cr[t]:NaN};L.push(cur);}}
  out[side+k]=L;}}
 return out;}
// all trades of a panel for one (fam,N): {side+k: trades}. kind: 'real' | 'own' (no partner) | 'unrel' (least-correlated partner) | 'slid' (true partner slid by shift)
function panelSpecs(panel,kind='real',shift=0){let sp;
 if(panel==='G')sp=GUNI.map(X=>({X,dyn:'hi',grp:'G'}));else if(panel==='ALL')sp=['A','B','C','DEF'].flatMap(fixedSpecs);else sp=fixedSpecs(panel);
 if(kind==='real')return sp;if(kind==='slid')return sp.map(s=>({...s,slide:shift}));
 const seen=new Set(),u=[];for(const s of sp)if(!seen.has(s.X)){seen.add(s.X);u.push(kind==='own'?{X:s.X,Y:null,grp:s.grp}:{X:s.X,dyn:'lo',grp:s.grp});}return u;}
function panelTrades(panel,fam,N,kind='real',shift=0,sides){const out={};for(const sp of panelSpecs(panel,kind,shift)){const g=genTrades(sp,fam,N,sides);for(const k in g){if(!out[k])out[k]=[];for(const x of g[k])out[k].push(x);}}return out;}
// luck check: slide every trade in time by SH days, circular within its own market's history
function slideTrades(tr,SH){const o=[];for(const x of tr){const f=mk(x.X).first,L=T-f;if(L<50)continue;const d=Math.min(x.tX,T-1)-x.tE,e=f+((x.tE-f+SH)%L+L)%L;if(e+d+3>=T)continue;o.push({...x,tE:e,tX:e+d});}return o;}

// ---------- scoring
// periods: [[fromYmd,toYmd],...]. Normal return of each market = its own mean for the same kind of piece (open-close, close-close, close-open) inside each period.
let NORM={};
function periodIndex(P){const p=new Int8Array(T).fill(-1);for(let i=0;i<P.length;i++)for(let t=0;t<T;t++)if(C[t]>=P[i][0]&&C[t]<=P[i][1])p[t]=i;return p;}
function normal(s,P,pi){const key=s+'|'+JSON.stringify(P);if(NORM[key])return NORM[key];const m=mk(s),n=P.map(()=>({oc:0,cc:0,co:0})),c=P.map(()=>({oc:0,cc:0,co:0}));
 for(let t=1;t<T;t++){const p=pi[t];if(p<0)continue;for(const k of['oc','cc','co']){const v=m[k][t];if(v===v){n[p][k]+=v;c[p][k]++;}}}
 for(let p=0;p<P.length;p++)for(const k of['oc','cc','co'])n[p][k]=c[p][k]?n[p][k]/c[p][k]:0;return NORM[key]=n;}
const ZERO=P=>P.map(()=>({oc:0,cc:0,co:0}));
// relPieces(list,P,pi): for each market of the list, its excess pieces minus the same-day average excess piece of the whole list ("the same list held equally")
function relPieces(list,P,pi){const K=['oc','cc','co'],avg={},cn={},out={};for(const k of K){avg[k]=new Float64Array(T);cn[k]=new Int32Array(T);}
 for(const X of list){const m=mk(X),nm=normal(X,P,pi);for(let t=1;t<T;t++){const p=pi[t];if(p<0)continue;for(const k of K){const v=m[k][t];if(v===v){avg[k][t]+=v-nm[p][k];cn[k][t]++;}}}}
 for(const X of list){const m=mk(X),nm=normal(X,P,pi),o={};for(const k of K){const a=o[k]=new Float64Array(T).fill(NaN);for(let t=1;t<T;t++){const p=pi[t],v=m[k][t];if(p>=0&&v===v&&cn[k][t]>=3)a[t]=v-nm[p][k]-avg[k][t]/cn[k][t];}}out[X]=o;}
 return out;}
const bucket=z=>z<=-2.5?0:z>2.5?11:Math.ceil((z+2.5)/.5);
// control table for P1: after any day whose OWN z fell in a bucket, what did the group's markets earn (excess over normal, in units of their own 60-day volatility)
// on the next open-to-close (j=1), on close-to-close day j (2..11), and close-to-open day j (2..11)? Pooled over the group's markets, per period of the signal day.
function controlTable(targets,fam,N,P,pi,perMarket=false,rel=null){const tab={};const mkT=()=>P.map(()=>Array.from({length:12},()=>({oc:[0,0],cc:Array.from({length:12},()=>[0,0]),co:Array.from({length:12},()=>[0,0])})));
 for(const X of targets){const m=mk(X),z=ownZ(X,fam,N),nm=rel?ZERO(P):normal(X,P,pi),pc=rel?rel[X]:m,key=perMarket?X:'*';const tb=tab[key]||(tab[key]=mkT());
  for(let t=Math.max(T_SCAN,m.first+1);t<T-1;t++){const p=pi[t];if(p<0||!m.ok[t])continue;const zz=z[t],sd=m.sd[t];if(!(zz===zz)||!(sd>0))continue;const B=tb[p][bucket(zz)];
   let v=pc.oc[t+1],q=pi[t+1];if(v===v&&q>=0){B.oc[0]+=(v-nm[q].oc)/sd;B.oc[1]++;}
   for(let j=2;j<=11&&t+j<T;j++){q=pi[t+j];if(q<0)continue;v=pc.cc[t+j];if(v===v){B.cc[j][0]+=(v-nm[q].cc)/sd;B.cc[j][1]++;}v=pc.co[t+j];if(v===v){B.co[j][0]+=(v-nm[q].co)/sd;B.co[j][1]++;}}}}
 for(const k in tab)for(const tp of tab[k])for(const B of tp){B.oc=B.oc[1]>=20?B.oc[0]/B.oc[1]:NaN;B.cc=B.cc.map(a=>a[1]>=20?a[0]/a[1]:NaN);B.co=B.co.map(a=>a[1]>=20?a[0]/a[1]:NaN);}
 return tab;}
function mstat(s,q,n){if(n<2)return{n,m:0,t:0};const m=s/n,sd=Math.sqrt(Math.max(0,q/n-m*m));return{n,m,t:sd>0&&n>20?m/sd*Math.sqrt(n):0};}
// score(trades, opts) -> {per:[stats per period], all: stats over all periods}
// opts: lag 0 (trade at the signal close) | 1 (next open, planned) | 2 (one bar late); cm cost multiple (0 = before cost); P periods; ls long-short (short the partner);
//       ctrl {tabs:{group:table},fam,N} subtract the same-sized-drop control (lag 1 only)
//       rel: pieces measured against the same list held equally (from relPieces), instead of against the market's own normal only
function score(trades,o={}){const lag=o.lag??1,cm=o.cm??0,P=o.P,pi=o.pi||periodIndex(P),ls=!!o.ls,ctrl=o.ctrl,rel=o.rel||null;
 const sum=new Float64Array(T),cnt=new Int32Array(T),tr=P.map(()=>({n:0,s:0,q:0,days:0,skip:0}));
 for(const x of trades){const m=mk(x.X),nm=rel?ZERO(P):normal(x.X,P,pi),pc=rel?rel[x.X]:m,my=ls?mk(x.Y):null,ny=ls?normal(x.Y,P,pi):null,cost=(m.cost+(ls?my.cost:0))*cm;
  let b=-1,sd=0,tb=null;if(ctrl){const zz=ownZ(x.X,ctrl.fam,ctrl.N)[x.tE];sd=m.sd[x.tE];const p0=pi[x.tE];const tg=ctrl.tabs[x.grp];tb=tg&&(tg['*']||tg[x.X]);if(!(zz===zz)||!(sd>0)||p0<0||!tb){continue;}b=tb[p0][bucket(zz)];}
  const d0=lag===0?x.tE+1:x.tE+lag,d1=lag===0?Math.min(x.tX,T-1):x.tX+lag;let R=0,days=0,p0=-1,bad=false;
  for(let d=d0;d<=d1&&d<T;d++){const p=pi[d];if(p<0)continue;const kind=lag===0?'cc':d===d0?'oc':d===d1&&x.tX<T?'co':'cc';let e=pc[kind][d];if(!(e===e))continue;e-=nm[p][kind];
   if(ls){const ey=my[kind][d];if(!(ey===ey))continue;e-=ey-ny[p][kind];}
   if(ctrl){const j=d-x.tE,c=kind==='oc'?b.oc:b[kind][j];if(!(c===c)){bad=true;continue;}e-=sd*c;}
   if(cm&&(d===d0||(d===d1&&x.tX<T)))e-=cost;
   sum[d]+=e;cnt[d]++;R+=e;days++;if(p0<0)p0=p;}
  if(p0>=0){const a=tr[p0];a.n++;a.s+=R;a.q+=R*R;a.days+=days;if(bad)a.skip++;}}
 const per=P.map(()=>({s:0,q:0,n:0})),all={s:0,q:0,n:0};for(let t=0;t<T;t++)if(cnt[t]){const v=sum[t]/cnt[t],a=per[pi[t]];a.s+=v;a.q+=v*v;a.n++;all.s+=v;all.q+=v*v;all.n++;}
 const fin=(a,i)=>{const st=mstat(a.s,a.q,a.n);if(i>=0){const u=tr[i],ts=mstat(u.s,u.q,u.n);st.nTr=u.n;st.mTr=ts.m;st.hold=u.n?u.days/u.n:0;}return st;};
 const out={per:per.map(fin),all:fin(all,-1)};const ta=tr.reduce((a,u)=>({n:a.n+u.n,s:a.s+u.s,q:a.q+u.q,days:a.days+u.days}),{n:0,s:0,q:0,days:0});out.all.nTr=ta.n;out.all.mTr=ta.n?ta.s/ta.n:0;out.all.hold=ta.n?ta.days/ta.n:0;return out;}
const targetsOf=(panel)=>{const g={};for(const s of panelSpecs(panel)){(g[s.grp]=g[s.grp]||new Set()).add(s.X);}return g;};
// score with the P1 control; every trade carries grp, and each group has its own table
function scoreCtrl(trades,panel,fam,N,P,pi,perMarket=false,rel=null){const g=targetsOf(panel),tabs={};for(const k in g)tabs[k]=controlTable([...g[k]],fam,N,P,pi,perMarket,rel);return score(trades,{P,pi,rel,ctrl:{tabs,fam,N}});}
const panelList=panel=>panel==='G'?GUNI:[...new Set(panelSpecs(panel).map(s=>s.X))];

const DISC=[19940103,20061231],CONF=[20070101,20161231],P2=[DISC,CONF],FADE=[[19940103,20021231],[20030101,20091231],[20100101,20161231]];
const bp=v=>(v*1e4).toFixed(1),f1=v=>v.toFixed(1),f2=v=>v.toFixed(2);
module.exports={Q,C,T,idx,FIXED,GUNI,PANELS,SETTINGS,KS,FAMN,fixedSpecs,reset,mk,measure,ratio,ownZ,schedule,genTrades,panelSpecs,panelTrades,slideTrades,periodIndex,normal,controlTable,score,scoreCtrl,relPieces,panelList,targetsOf,bucket,DISC,CONF,P2,FADE,bp,f1,f2};
