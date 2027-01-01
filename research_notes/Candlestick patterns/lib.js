// Candlestick study: bar measures, the 40 patterns, the 10 contexts and the test engine. See PLAN.md.
// Everything here is causal: a flag at bar t uses bars <= t only (leak.js checks that).
const path=require('path');
const Q=require(path.join(__dirname,'..','Quant ideas backtest','yq.js'));
const U=Q.U;
const CLASSES={
 ETF:[...U.etf,...U.sector],
 STOCK:U.stock,
 INDEX:'^GSPC ^NDX ^DJI ^RUT ^FTSE ^GDAXI ^N225 ^HSI DX-Y.NYB'.split(' '),
 VOLRATE:'^VIX ^VIX3M ^VIX9D ^VVIX ^VXN ^TNX ^IRX ^FVX ^TYX'.split(' '),
 FUTURE:U.future,
 FOREX:U.forex};
const TRADABLE={ETF:1,STOCK:1};
const COST={ETF:.0003,STOCK:.0005,INDEX:.0003,VOLRATE:.0003,FUTURE:.0002,FOREX:.0002}; // per side
// session markets: an open equal to yesterday's close is suspicious. Not so for markets that hardly shut.
const isSession=(cls,s)=>(cls==='ETF'||cls==='STOCK'||cls.startsWith('INDEX')||cls==='VOLRATE')&&s!=='DX-Y.NYB';
const HZ=[1,3,5,10],MAXAGE=10,NB=5;
const CTX=['none','dec5','adv5','dec20','adv20','low20','high20','above200','below200','hivol'];
const SHIFTS=[311,457,593,739,887,1021,1163,1301,1447,1597,1741,1879,2029,2161,2309,2447,2591,2731,2879,2999];

// ---- pattern list: [name, length in bars (for the move bucket), test(t, X, q)]. q scales size thresholds (1 = the plan).
function patternDefs(X,q=1){const{O,H,L,C,R,B,Up,W,AR}=X;
 const up=t=>C[t]>O[t],dn=t=>C[t]<O[t],top=t=>Math.max(O[t],C[t]),bot=t=>Math.min(O[t],C[t]),mid=t=>(O[t]+C[t])/2;
 const mstar=t=>dn(t-2)&&B[t-2]>=.6*q*AR[t]&&B[t-1]<=.35*B[t-2]&&top(t-1)<=C[t-2]+.25*B[t-2]&&up(t)&&C[t]>mid(t-2)&&B[t]>=.5*q*AR[t];
 const estar=t=>up(t-2)&&B[t-2]>=.6*q*AR[t]&&B[t-1]<=.35*B[t-2]&&bot(t-1)>=C[t-2]-.25*B[t-2]&&dn(t)&&C[t]<mid(t-2)&&B[t]>=.5*q*AR[t];
 const sold=j=>up(j)&&B[j]>=.6*R[j]&&Up[j]<=.25*R[j],crow=j=>dn(j)&&B[j]>=.6*R[j]&&W[j]<=.25*R[j];
 return[
 ['hammer_shape',1,t=>W[t]>=2*B[t]&&Up[t]<=.10*R[t]&&B[t]>=.05*R[t]&&R[t]>=.8*q*AR[t]],
 ['star_shape',1,t=>Up[t]>=2*B[t]&&W[t]<=.10*R[t]&&B[t]>=.05*R[t]&&R[t]>=.8*q*AR[t]],
 ['pin_bull',1,t=>W[t]>=.667*R[t]&&L[t]<L[t-1]&&R[t]>=q*AR[t]],
 ['pin_bear',1,t=>Up[t]>=.667*R[t]&&H[t]>H[t-1]&&R[t]>=q*AR[t]],
 ['doji',1,t=>B[t]<=.05*R[t]&&R[t]>=.5*q*AR[t]],
 ['doji_longleg',1,t=>B[t]<=.05*R[t]&&Up[t]>=.30*R[t]&&W[t]>=.30*R[t]&&R[t]>=q*AR[t]],
 ['doji_dragonfly',1,t=>B[t]<=.05*R[t]&&Up[t]<=.10*R[t]&&R[t]>=.5*q*AR[t]],
 ['doji_gravestone',1,t=>B[t]<=.05*R[t]&&W[t]<=.10*R[t]&&R[t]>=.5*q*AR[t]],
 ['spinning_top',1,t=>B[t]>.05*R[t]&&B[t]<=.30*R[t]&&Up[t]>=.25*R[t]&&W[t]>=.25*R[t]&&R[t]>=.5*q*AR[t]],
 ['marubozu_white',1,t=>up(t)&&B[t]>=.95*R[t]&&R[t]>=q*AR[t]],
 ['marubozu_black',1,t=>dn(t)&&B[t]>=.95*R[t]&&R[t]>=q*AR[t]],
 ['wide_up',1,t=>R[t]>=2*q*AR[t]&&up(t)],
 ['wide_down',1,t=>R[t]>=2*q*AR[t]&&dn(t)],
 ['nr4',1,t=>R[t]<R[t-1]&&R[t]<R[t-2]&&R[t]<R[t-3]],
 ['nr7',1,t=>{for(let j=1;j<=6;j++)if(!(R[t]<R[t-j]))return false;return true;}],
 ['inside',1,t=>H[t]<=H[t-1]&&L[t]>=L[t-1]&&R[t]<R[t-1]],
 ['outside_up',1,t=>H[t]>H[t-1]&&L[t]<L[t-1]&&up(t)],
 ['outside_down',1,t=>H[t]>H[t-1]&&L[t]<L[t-1]&&dn(t)],
 ['keyrev_up',1,t=>L[t]<L[t-1]&&C[t]>C[t-1]&&up(t)],
 ['keyrev_down',1,t=>H[t]>H[t-1]&&C[t]<C[t-1]&&dn(t)],
 ['engulf_bull',2,t=>dn(t-1)&&up(t)&&O[t]<=C[t-1]&&C[t]>=O[t-1]&&B[t]>B[t-1]&&B[t]>=.5*q*AR[t]],
 ['engulf_bear',2,t=>up(t-1)&&dn(t)&&O[t]>=C[t-1]&&C[t]<=O[t-1]&&B[t]>B[t-1]&&B[t]>=.5*q*AR[t]],
 ['harami_bull',2,t=>dn(t-1)&&B[t-1]>=.6*q*AR[t]&&top(t)<O[t-1]&&bot(t)>C[t-1]&&B[t]<=.5*B[t-1]],
 ['harami_bear',2,t=>up(t-1)&&B[t-1]>=.6*q*AR[t]&&top(t)<C[t-1]&&bot(t)>O[t-1]&&B[t]<=.5*B[t-1]],
 ['piercing',2,t=>dn(t-1)&&B[t-1]>=.6*q*AR[t]&&O[t]<C[t-1]&&up(t)&&C[t]>mid(t-1)&&C[t]<O[t-1]],
 ['darkcloud',2,t=>up(t-1)&&B[t-1]>=.6*q*AR[t]&&O[t]>C[t-1]&&dn(t)&&C[t]<mid(t-1)&&C[t]>O[t-1]],
 ['tweezer_bottom',2,t=>Math.abs(L[t]-L[t-1])<=.05*AR[t]&&dn(t-1)&&up(t)&&R[t]>=.5*q*AR[t]&&R[t-1]>=.5*q*AR[t]],
 ['tweezer_top',2,t=>Math.abs(H[t]-H[t-1])<=.05*AR[t]&&up(t-1)&&dn(t)&&R[t]>=.5*q*AR[t]&&R[t-1]>=.5*q*AR[t]],
 ['tworev_up',2,t=>R[t-1]>=q*AR[t]&&dn(t-1)&&B[t-1]>=.6*R[t-1]&&C[t-1]-L[t-1]<=.25*R[t-1]&&R[t]>=q*AR[t]&&up(t)&&B[t]>=.6*R[t]&&H[t]-C[t]<=.25*R[t]&&C[t]>=O[t-1]-.25*B[t-1]],
 ['tworev_down',2,t=>R[t-1]>=q*AR[t]&&up(t-1)&&B[t-1]>=.6*R[t-1]&&H[t-1]-C[t-1]<=.25*R[t-1]&&R[t]>=q*AR[t]&&dn(t)&&B[t]>=.6*R[t]&&C[t]-L[t]<=.25*R[t]&&C[t]<=O[t-1]+.25*B[t-1]],
 ['morning_star',3,mstar],
 ['evening_star',3,estar],
 ['morning_star_gap',3,t=>mstar(t)&&top(t-1)<C[t-2]&&O[t]>top(t-1)],
 ['evening_star_gap',3,t=>estar(t)&&bot(t-1)>C[t-2]&&O[t]<bot(t-1)],
 ['soldiers',3,t=>sold(t)&&sold(t-1)&&sold(t-2)&&B[t]>=.5*q*AR[t]&&B[t-1]>=.5*q*AR[t]&&B[t-2]>=.5*q*AR[t]&&C[t]>C[t-1]&&C[t-1]>C[t-2]&&O[t-1]>=O[t-2]&&O[t-1]<=C[t-2]&&O[t]>=O[t-1]&&O[t]<=C[t-1]],
 ['crows',3,t=>crow(t)&&crow(t-1)&&crow(t-2)&&B[t]>=.5*q*AR[t]&&B[t-1]>=.5*q*AR[t]&&B[t-2]>=.5*q*AR[t]&&C[t]<C[t-1]&&C[t-1]<C[t-2]&&O[t-1]<=O[t-2]&&O[t-1]>=C[t-2]&&O[t]<=O[t-1]&&O[t]>=C[t-1]],
 ['threerev_up',3,t=>dn(t-2)&&L[t-1]<L[t-2]&&up(t)&&C[t]>H[t-1]],
 ['threerev_down',3,t=>up(t-2)&&H[t-1]>H[t-2]&&dn(t)&&C[t]<L[t-1]],
 ['gap_up',1,t=>L[t]>H[t-1]],
 ['gap_down',1,t=>H[t]<L[t-1]]];}
const PNAMES=patternDefs({}).map(p=>p[0]),PLEN=patternDefs({}).map(p=>p[1]),NP=PNAMES.length;

// ---- one market: measures, clean flags, patterns, contexts, move buckets. D = {n,d,o,h,l,x,v} (may be a shortened copy).
function build(D,cls,s,q=1){const n=D.n,O=D.o,H=D.h,L=D.l,C=D.x,V=D.v;
 const R=new Float64Array(n),B=new Float64Array(n),Up=new Float64Array(n),W=new Float64Array(n),AR=new Float64Array(n).fill(NaN),bad=new Uint8Array(n);
 for(let t=0;t<n;t++){R[t]=H[t]-L[t];B[t]=Math.abs(C[t]-O[t]);Up[t]=H[t]-Math.max(O[t],C[t]);W[t]=Math.min(O[t],C[t])-L[t];
  bad[t]=(!(L[t]>0)||!(O[t]>0)||!(C[t]>0)||!(H[t]>0)||H[t]>1.5*L[t])?1:0;}
 // rolling sums: bad bars in the last 21, range over the previous 20, stale counts over the last 60
 const eq=(a,b)=>Math.abs(a-b)<=1e-9*Math.abs(b);
 const eOC=new Uint8Array(n),eHL=new Uint8Array(n),ePC=new Uint8Array(n),eDJ=new Uint8Array(n);for(let t=0;t<n;t++){eDJ[t]=B[t]<=.05*R[t]?1:0;eOC[t]=eq(O[t],C[t])?1:0;eHL[t]=eq(H[t],L[t])?1:0;ePC[t]=t>0&&eq(O[t],C[t-1])?1:0;}
 const pre=a=>{const p=new Float64Array(n+1);for(let t=0;t<n;t++)p[t+1]=p[t]+a[t];return p;};
 const pR=pre(R),pBad=pre(bad),pOC=pre(eOC),pHL=pre(eHL),pPC=pre(ePC),pDJ=pre(eDJ);
 const sess=isSession(cls,s),clean=new Uint8Array(n),stale=new Uint8Array(n);
 for(let t=60;t<n;t++){ // bars t-20..t-1 not bad -> AR; bars t-2..t not bad and with a range
  if(pBad[t+1]-pBad[t-20]===0)AR[t]=(pR[t]-pR[t-20])/20;
  const sOC=(pOC[t+1]-pOC[t-59])/60,sHL=(pHL[t+1]-pHL[t-59])/60,sPC=(pPC[t+1]-pPC[t-59])/60,sDJ=(pDJ[t+1]-pDJ[t-59])/60; // sDJ: Addendum 1
  stale[t]=(sOC>.20||sHL>.05||sDJ>.20||(sess&&sPC>.20))?1:0;
  clean[t]=(!stale[t]&&AR[t]>0&&R[t]>0&&R[t-1]>0&&R[t-2]>0)?1:0;}
 const X={O,H,L,C,R,B,Up,W,AR};const defs=patternDefs(X,q);
 const pat=defs.map(()=>new Uint8Array(n));
 for(let t=60;t<n;t++){if(!clean[t])continue;for(let p=0;p<NP;p++)if(defs[p][2](t))pat[p][t]=1;}
 // contexts
 const ctx=CTX.map(()=>new Uint8Array(n));let s200=0;const pV=pre(V),pVk=pre(Float64Array.from(V,z=>z>0?1:0));
 for(let t=0;t<n;t++){s200+=C[t];if(t>=200)s200-=C[t-200];if(!clean[t])continue;ctx[0][t]=1;const a=AR[t];
  if(t>=6){if(C[t-6]-C[t-1]>a)ctx[1][t]=1;if(C[t-1]-C[t-6]>a)ctx[2][t]=1;}
  if(t>=21){if(C[t-21]-C[t-1]>2*a)ctx[3][t]=1;if(C[t-1]-C[t-21]>2*a)ctx[4][t]=1;}
  if(t>=19){let lo=Infinity,hi=-Infinity,lo3=Infinity,hi3=-Infinity;for(let j=t-19;j<=t;j++){if(L[j]<lo)lo=L[j];if(H[j]>hi)hi=H[j];if(j>=t-2){if(L[j]<lo3)lo3=L[j];if(H[j]>hi3)hi3=H[j];}}if(lo3<=lo)ctx[5][t]=1;if(hi3>=hi)ctx[6][t]=1;}
  if(t>=199){const m=s200/200;if(C[t]>m)ctx[7][t]=1;if(C[t]<m)ctx[8][t]=1;}
  if(t>=20&&V[t]>0&&pVk[t]-pVk[t-20]>=15){const av=(pV[t]-pV[t-20])/20;if(V[t]>1.5*av)ctx[9][t]=1;}}
 // move buckets for pattern lengths 1,2,3
 const bk=[null,new Int8Array(n),new Int8Array(n),new Int8Array(n)];
 for(let m=1;m<=3;m++)for(let t=60;t<n;t++){if(!clean[t])continue;const z=(C[t]-C[t-m])/(AR[t]*Math.sqrt(m));bk[m][t]=z<-1.5?0:z<-.5?1:z<=.5?2:z<=1.5?3:4;}
 return{s,cls,n,d:D.d,O,H,L,C,V,R,AR,bad,stale,clean,pat,ctx,bk,share:{oc:pOC[n]/n,hl:pHL[n]/n,pc:pPC[n]/n}};}

// ---- load a class. periods = [[a0,a1],[b0,b1]] (yyyymmdd); null = take the plan's rule.
function loadClass(cls,periods,q=1){const M=[];for(const s of CLASSES[cls]){const D=Q.load(s);if(!D||D.n<300)continue;M.push(build(D,cls,s,q));}
 if(!M.length)return null;
 if(!periods){let first=99999999;for(const m of M){let t=0;while(t<m.n&&!m.clean[t])t++;if(t<m.n&&m.d[t]<first)first=m.d[t];}
  if(first<=19970101)periods=[[19940101,20061231],[20070101,20161231]];
  else{const fy=Math.floor(first/10000)+(Math.floor(first/100)%100-1)/12+(first%100)/365,mid=(fy+2017)/2,ye=Math.round(mid)-1; // nearest year end
   periods=[[first,ye*10000+1231],[(ye+1)*10000+101,20161231]];}}
 const from=periods[0][0],to=periods[periods.length-1][1];
 // class dates
 const set=new Set();for(const m of M)for(let t=0;t<m.n;t++)if(m.d[t]>=from&&m.d[t]<=to)set.add(m.d[t]);
 const dates=Int32Array.from([...set].sort((a,b)=>a-b)),idx=new Map();for(let i=0;i<dates.length;i++)idx.set(dates[i],i);
 const per=new Int8Array(dates.length).fill(-1);for(let i=0;i<dates.length;i++)for(let k=0;k<periods.length;k++)if(dates[i]>=periods[k][0]&&dates[i]<=periods[k][1])per[i]=k;
 for(const m of M){const n=m.n;m.di=new Int32Array(n).fill(-1);m.eoc=new Float64Array(n).fill(NaN);m.ecc=new Float64Array(n).fill(NaN);m.i0=n;
  const so=periods.map(()=>0),ko=periods.map(()=>0),sc=periods.map(()=>0),kc=periods.map(()=>0);
  for(let t=1;t<n;t++){const i=idx.get(m.d[t]);if(i===undefined)continue;m.di[t]=i;if(t<m.i0)m.i0=t;const k=per[i];if(k<0||m.bad[t])continue;
   const oc=m.C[t]/m.O[t]-1;m.eoc[t]=oc;so[k]+=oc;ko[k]++;if(!m.bad[t-1]){const cc=m.C[t]/m.C[t-1]-1;m.ecc[t]=cc;sc[k]+=cc;kc[k]++;}}
  m.norm=periods.map((_,k)=>({oc:ko[k]?so[k]/ko[k]:0,cc:kc[k]?sc[k]/kc[k]:0,n:kc[k]}));
  for(let t=1;t<n;t++){const i=m.di[t];if(i<0)continue;const k=per[i];if(k<0)continue;m.eoc[t]-=m.norm[k].oc;m.ecc[t]-=m.norm[k].cc;}}
 return{cls,M,dates,per,periods,ND:dates.length};}

// ---- slide every flag forward by sh bars inside each market (wrapping round within the tested span), or delay by `late` bars
function transform(K,sh,late){for(const m of K.M){const n=m.n,i0=Math.max(m.i0,61),Ln=n-i0;if(Ln<=0)continue;
  const f=a=>{const c=a.slice();if(sh){for(let t=i0;t<n;t++)a[t]=c[i0+(((t-i0-sh)%Ln)+Ln)%Ln];for(let t=0;t<i0;t++)a[t]=0;}if(late){const c2=a.slice();for(let t=n-1;t>=late;t--)a[t]=c2[t-late];for(let t=0;t<late;t++)a[t]=0;}};
  m.pat.forEach(f);m.ctx.forEach(f);f(m.bk[1]);f(m.bk[2]);f(m.bk[3]);}}

// ---- the search over one class. Returns rows [{p,c,h,per:[{n,mN,tN,nC,mC,tC,nM,mM,tM,trades,exTrade,days}...]}]
function search(K,opts={}){const{M,ND,per,periods}=K,NPER=periods.length,want=opts.only; // only: Set of "p|c" keys (optional)
 const SZ=NB*MAXAGE*ND,SA=new Float64Array(SZ),NA=new Float64Array(SZ),SP=new Float64Array(SZ),NPc=new Float64Array(SZ);
 const SAT=new Float64Array(MAXAGE*ND),NAT=new Float64Array(MAXAGE*ND),SPT=new Float64Array(MAXAGE*ND),NPT=new Float64Array(MAXAGE*ND);
 const acc=()=>HZ.map(()=>[new Float64Array(ND),new Float64Array(ND)]);const aN=acc(),aC=acc(),aM=acc();
 const rows=[];
 const cohort=(flagOf,S,N,ST,NT,c,m)=>{S.fill(0);N.fill(0);ST.fill(0);NT.fill(0);
  for(const mk of M){const f=flagOf(mk),cx=mk.ctx[c],bk=mk.bk[m],n=mk.n,di=mk.di,eoc=mk.eoc,ecc=mk.ecc;
   for(let s=mk.i0;s<n-1;s++){if(!cx[s]||(f&&!f[s]))continue;const sd=di[s];if(sd<0)continue;const b=bk[s];
    for(let a=0;a<MAXAGE;a++){const j=s+1+a;if(j>=n)break;const r=a===0?eoc[j]:ecc[j];if(r!==r)continue;const k=(b*MAXAGE+a)*ND+sd;S[k]+=r;N[k]++;ST[a*ND+sd]+=r;NT[a*ND+sd]++;}}}};
 for(let m=1;m<=3;m++)for(let c=0;c<CTX.length;c++){
  let any=false;for(const mk of M){const cx=mk.ctx[c];for(let t=mk.i0;t<mk.n;t++)if(cx[t]){any=true;break;}if(any)break;}
  cohort(()=>null,SA,NA,SAT,NAT,c,m);
  for(let p=0;p<NP;p++){if(PLEN[p]!==m)continue;if(want&&!want.has(p+'|'+c))continue;
   cohort(mk=>mk.pat[p],SP,NPc,SPT,NPT,c,m);
   for(const A of[aN,aC,aM])for(const h of A){h[0].fill(0);h[1].fill(0);}
   const trades=HZ.map(()=>new Float64Array(NPER)),tsum=HZ.map(()=>new Float64Array(NPER)),tdays=HZ.map(()=>new Float64Array(NPER));
   for(const mk of M){const f=mk.pat[p],cx=mk.ctx[c],bk=mk.bk[m],n=mk.n,di=mk.di,eoc=mk.eoc,ecc=mk.ecc;let last=-1;const prevIn=[0,0,0,0];
    for(let j=mk.i0+1;j<n;j++){if(f[j-1]&&cx[j-1]&&di[j-1]>=0)last=j-1;const age=last<0?MAXAGE:j-1-last,dd=di[j],k=dd>=0?per[dd]:-1;
     for(let h=0;h<4;h++){const inn=age<HZ[h]?1:0;if(inn&&!prevIn[h]&&k>=0)trades[h][k]++;prevIn[h]=inn;}
     if(age>=MAXAGE||dd<0||k<0)continue;const r=age===0?eoc[j]:ecc[j];if(r!==r)continue;
     const sd=di[last],b=bk[last],kt=age*ND+sd,kb=(b*MAXAGE+age)*ND+sd;
     const nC=NAT[kt]-NPT[kt],nM=NA[kb]-NPc[kb];const xC=nC>0?r-(SAT[kt]-SPT[kt])/nC:NaN,xM=nM>0?r-(SA[kb]-SP[kb])/nM:NaN;
     for(let h=0;h<4;h++)if(age<HZ[h]){aN[h][0][dd]+=r;aN[h][1][dd]++;tsum[h][k]+=r;tdays[h][k]++;if(nC>0){aC[h][0][dd]+=xC;aC[h][1][dd]++;}if(nM>0){aM[h][0][dd]+=xM;aM[h][1][dd]++;}}}}
   for(let h=0;h<4;h++){const st=A=>{const o=[];for(let k=0;k<NPER;k++){let s=0,q=0,n=0;for(let i=0;i<ND;i++)if(per[i]===k&&A[h][1][i]>0){const v=A[h][0][i]/A[h][1][i];s+=v;q+=v*v;n++;}const mu=n?s/n:0,sd=n?Math.sqrt(Math.max(0,q/n-mu*mu)):0;o.push({n,m:mu,t:n>20&&sd>0?mu/sd*Math.sqrt(n):0});}return o;};
    const sN=st(aN),sC=st(aC),sM=st(aM);
    rows.push({p,c,h,any,per:periods.map((_,k)=>({n:sN[k].n,mN:sN[k].m,tN:sN[k].t,nC:sC[k].n,mC:sC[k].m,tC:sC[k].t,nM:sM[k].n,mM:sM[k].m,tM:sM[k].t,trades:trades[h][k],exTrade:trades[h][k]?tsum[h][k]/trades[h][k]:0,days:trades[h][k]?tdays[h][k]/trades[h][k]:0}))});}}}
 return rows;}

// ---- pass marks (PLAN.md). stat = 'N' or 'C'.
const MINA=100,MINB=60;
function passes(row,stat,soft){const a=row.per[0],b=row.per[1];if(!b)return false;const ta=a['t'+stat],tb=b['t'+stat],na=stat==='N'?a.n:a['n'+stat],nb=stat==='N'?b.n:b['n'+stat];
 if(na<MINA||nb<MINB)return false;const[A,B]=soft?[3,2]:[4,2.5];return Math.abs(ta)>=A&&Math.abs(tb)>=B&&Math.sign(ta)===Math.sign(tb);}
const testable=(row,stat)=>{const a=row.per[0],b=row.per[1];return b&&(stat==='N'?a.n:a['n'+stat])>=MINA&&(stat==='N'?b.n:b['n'+stat])>=MINB;};
function summary(rows){const o={tests:0,testable:0,N:0,C:0,softN:0,softC:0,maxN:0,maxC:0,softByPat:new Array(NP).fill(0),testC:0,testM:0,a2N:0,a2C:0,a2M:0,ab2N:0,ab2C:0,ab2M:0};
 for(const r of rows){if(!r.any)continue;o.tests++;if(testable(r,'N'))o.testable++;if(passes(r,'N'))o.N++;if(passes(r,'C'))o.C++;const sn=passes(r,'N',1),sc=passes(r,'C',1);if(sn)o.softN++;if(sc){o.softC++;o.softByPat[r.p]++;}
  for(const S of['N','C','M'])if(testable(r,S)){const ta=r.per[0]['t'+S],tb=r.per[1]['t'+S];if(S==='C')o.testC++;if(S==='M')o.testM++;if(Math.abs(ta)>=2){o['a2'+S]++;if(Math.abs(tb)>=2&&Math.sign(ta)===Math.sign(tb))o['ab2'+S]++;}} // Addendum 2
 if(r.per[0].n>=MINA)o.maxN=Math.max(o.maxN,Math.abs(r.per[0].tN));if(r.per[0].nC>=MINA)o.maxC=Math.max(o.maxC,Math.abs(r.per[0].tC));}return o;}

module.exports={Q,CLASSES,TRADABLE,COST,HZ,CTX,SHIFTS,PNAMES,PLEN,NP,MINA,MINB,build,loadClass,transform,search,passes,testable,summary,patternDefs,isSession};
