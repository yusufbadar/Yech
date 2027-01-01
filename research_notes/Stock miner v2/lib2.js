// Stock miner v2: shared pieces (data access, measurements, conditions, returns, the position engine).
// Uses the shared test engine ../Quant ideas backtest/yq.js read-only. Set YQ_DATA to the folder with the price files.
'use strict';
const path=require('path');
const Q=require(path.join(__dirname,'..','Quant ideas backtest','yq.js'));
const STK=require('./stocks.js');
const C=Q.cal(),T=C.length;
const QLO=+(process.env.M_Q||0.2);          // "unusually low/high" = bottom/top 20%
const NW=+(process.env.M_WIN||250);         // ... of the previous 250 values
const HZ=(process.env.M_HZ||'1,3,5,10,20,60').split(',').map(Number);
const idx=d=>{const i=C.findIndex(z=>z>=d);return i<0?T:i;};
const nan=()=>new Float64Array(T).fill(NaN);
const dret=x=>{const r=nan();for(let t=1;t<T;t++)r[t]=x[t]/x[t-1]-1;return r;};
const ymd=t=>C[t],ymOf=t=>Math.floor(C[t]/100);

// ---------- data access with a "cut": when CUT is set, everything after calendar index CUT is replaced by garbage,
// so any measurement that peeks ahead gives a different answer (used by peek2.js).
let CUT=Infinity;const _al=new Map(),_vol=new Map();
function setCut(c){CUT=c;_al.clear();_vol.clear();}
function A(s){if(_al.has(s))return _al.get(s);const a=Q.aligned(s);if(!a)throw new Error('no price file for '+s+' in YQ_DATA');let r=a;
 if(CUT!==Infinity){r={s:a.s,o:a.o.slice(),h:a.h.slice(),l:a.l.slice(),x:a.x.slice(),ok:a.ok.slice()};const b=a.x[CUT]>0?a.x[CUT]:50;
  for(let t=CUT+1;t<T;t++){const z=b*(1+((t*7919)%13-6)/10);r.x[t]=z;r.o[t]=z*1.013;r.h[t]=z*1.03;r.l[t]=z*.96;r.ok[t]=1;}}
 _al.set(s,r);return r;}
function VOL(s){if(_vol.has(s))return _vol.get(s);const D=Q.load(s),m=new Map();for(let i=0;i<D.n;i++)m.set(D.d[i],D.v[i]);const v=nan();
 for(let t=0;t<T;t++){const z=m.get(C[t]);if(z>0)v[t]=z;}
 if(CUT!==Infinity)for(let t=CUT+1;t<T;t++)v[t]=1e6*(1+(t*104729)%17);
 _vol.set(s,v);return v;}

// the panel: candidates whose history starts before 2005 (SURVIVORS: all of them still exist today)
function panel(){const P=[];for(const[s,sec]of STK.list){const D=Q.load(s);if(!D||D.n<500||D.d[0]>=20050101)continue;P.push({s,sec});}return P;}

// rolling rank of a[t] within its previous NW values -> low / high flags (same rule as the first miner)
function lohi(a,from){const lo=new Uint8Array(T),hi=new Uint8Array(T),n=NW,need=Math.round(n*.8);
 for(let t=Math.max(n,from);t<T;t++){const v=a[t];if(v!==v)continue;let b=0,k=0;for(let j=t-n;j<t;j++){const u=a[j];if(u===u){k++;if(u<v)b++;}}
  if(k<need)continue;const r=b/k;if(r<QLO)lo[t]=1;else if(r>1-QLO)hi[t]=1;}return[lo,hi];}

// ---------- measurements of one market. The first block is the first miner's, unchanged.
function ownFeatures(s){const a=A(s),x=a.x,r=dret(x),v=Q.std(r,60),F={},vol=VOL(s);
 const f=g=>{const o=nan();for(let t=260;t<T;t++)if(a.ok[t]){const z=g(t);if(isFinite(z))o[t]=z;}return o;};
 const s10=Q.sma(x,10),s50=Q.sma(x,50),s200=Q.sma(x,200),h20=Q.hi(a.h,20),l20=Q.lo(a.l,20),h250=Q.hi(x,250),l250=Q.lo(x,250),rs=Q.rsi(x,2),rg=nan();
 for(let t=0;t<T;t++)rg[t]=a.h[t]-a.l[t];const ag=Q.sma(rg,20),av=Q.sma(vol,20),sd5=Q.std(r,5),sd20=Q.std(r,20);
 const st=new Int16Array(T);for(let t=1;t<T;t++)st[t]=r[t]>0?(st[t-1]>0?st[t-1]+1:1):r[t]<0?(st[t-1]<0?st[t-1]-1:-1):0;
 const on=nan(),id=nan();for(let t=1;t<T;t++){on[t]=a.o[t]/x[t-1]-1;id[t]=x[t]/a.o[t]-1;}const on20=Q.sma(on,20),id20=Q.sma(id,20);
 const uv=nan();for(let t=20;t<T;t++){let u=0,d=0;for(let j=t-19;j<=t;j++){if(vol[j]>0){if(r[j]>0)u+=vol[j];else d+=vol[j];}}uv[t]=u/(u+d);}
 F.ibs=f(t=>(x[t]-a.l[t])/(a.h[t]-a.l[t]));F.r1=f(t=>r[t]/v[t]);for(const n of[3,5,10,20])F['r'+n]=f(t=>(x[t]/x[t-n]-1)/(v[t]*Math.sqrt(n)));
 F.m60=f(t=>x[t]/x[t-60]-1);F.m250=f(t=>x[t]/x[t-250]-1);F.d10=f(t=>x[t]/s10[t]-1);F.d50=f(t=>x[t]/s50[t]-1);F.d200=f(t=>x[t]/s200[t]-1);F.rsi2=f(t=>rs[t]);
 F.range=f(t=>rg[t]/ag[t-1]);F.volume=f(t=>vol[t]/av[t-1]);F.gap=f(t=>on[t]/v[t]);F.intraday=f(t=>id[t]/v[t]);F.streak=f(t=>st[t]);
 F.pos20=f(t=>(x[t]-l20[t])/(h20[t]-l20[t]));F.pos250=f(t=>(x[t]-l250[t])/(h250[t]-l250[t]));F.rvol=f(t=>sd20[t]);F.volburst=f(t=>sd5[t]/v[t]);F.upvolume=f(t=>uv[t]);F.nightday=f(t=>on20[t]-id20[t]);
 return{F,a,r,v,f,on,id,vol,av};}

// month-end index of every calendar month (a fact of the calendar, not of prices)
const ME=new Map();for(let t=0;t<T;t++)ME.set(ymOf(t),t);
function monthRet(x,y,m){const e=ME.get(y*100+m),b=ME.get(m===1?(y-1)*100+12:y*100+m-1);if(e===undefined||b===undefined)return NaN;return x[e]/x[b]-1;}

// ---------- the 17 new measurements. o = ownFeatures(stock), sec = {x, F} of its sector fund, spy = ownFeatures('SPY').
// Returns N (ranked on the stock's own history), X (ranked across the panel) and B (ready-made yes/no flags).
function newFeatures(o,sec,spy){const{a,r,v,f,on,id,vol,av}=o,x=a.x,N={},X={},Bf={};
 const full=(t,n)=>x[t-n]===x[t-n];                                   // the whole look-back window exists
 const age=nan(),isHi=new Uint8Array(T),isLo=new Uint8Array(T),near=nan();
 for(let t=260;t<T;t++){if(!a.ok[t]||!full(t,249))continue;let m=-Infinity,k=t,mn=Infinity;for(let j=t-249;j<=t;j++){if(x[j]>=m){m=x[j];k=j;}if(x[j]<mn)mn=x[j];}
  age[t]=t-k;near[t]=x[t]/m;if(x[t]>=m)isHi[t]=1;if(x[t]<=mn)isLo[t]=1;}
 N.hi52age=age;
 const aon=nan();for(let t=1;t<T;t++)aon[t]=Math.abs(on[t]);const ag60=Q.sma(aon,60);
 N.gapabs=f(t=>aon[t]/ag60[t-1]);
 N.gapfollow=f(t=>on[t]!==0?Math.sign(on[t])*id[t]/v[t]:NaN);
 const av5=Q.sma(vol,5),av60=Q.sma(vol,60);
 N.voldry=f(t=>av5[t]/av60[t]);
 const sx=sec.x,px=spy.a.x;
 N['vs-sector 5d']=f(t=>x[t]/x[t-5]-sx[t]/sx[t-5]);
 N['vs-sector 20d']=f(t=>x[t]/x[t-20]-sx[t]/sx[t-20]);
 N['sector 20d']=sec.F.r20;                                            // shared by every stock of the sector
 N['sector vs-market 20d']=sec.rel20;
 let memoK=-1,memoV=NaN;
 N.samemonth=f(t=>{const k=ymOf(t);if(k!==memoK){memoK=k;const y=Math.floor(k/100),m=k%100;let s=0,c=0;for(let j=1;j<=5;j++){const z=monthRet(x,y-j,m);if(z===z){s+=z;c++;}}memoV=c>=3?s/c:NaN;}return memoV;});
 N.updays20=f(t=>{if(!full(t,20))return NaN;let k=0;for(let j=t-19;j<=t;j++)if(r[j]>0)k++;return k/20;});
 N.maxret20=f(t=>{if(!full(t,20))return NaN;let m=-Infinity;for(let j=t-19;j<=t;j++)if(r[j]>m)m=r[j];return m/v[t];});
 X['xs r20']=f(t=>x[t]/x[t-20]-1);
 X['xs mom']=f(t=>x[t-20]/x[t-250]-1);
 X['xs hi52']=f(t=>near[t]);
 X['xs vol']=f(t=>v[t]);
 const shock=new Int8Array(T);for(let t=261;t<T;t++)if(a.ok[t]&&v[t-1]>0&&Math.abs(r[t])>3*v[t-1]&&vol[t]>2*av[t-1])shock[t]=r[t]>0?1:-1;
 const up=new Uint8Array(T),dn=new Uint8Array(T);for(let t=270;t<T;t++){if(!a.ok[t])continue;for(let j=t;j>t-10;j--)if(shock[j]){if(shock[j]>0)up[t]=1;else dn[t]=1;break;}}
 Bf.shock=[['UP',up],['DOWN',dn]];Bf.new52=[['HIGH',isHi],['LOW',isLo]];
 return{N,X,B:Bf};}

// ---------- build every condition. Returns {P,N,K,CN (names),CF (measurement key),CD[k][i] = Uint8Array(T) flags,own,F0}
// opt.from = calendar index of the first scored day (flags are made from a little before it).
function build(opt={}){const F0=opt.from??idx(19940103),from=F0-10,P=panel(),N=P.length;
 if(N<50)throw new Error('panel has only '+N+' stocks: is YQ_DATA set and filled?');
 // market-wide measurements (the first miner's block, unchanged)
 const MK={},MB={},spy=ownFeatures('SPY');
 {const vix=A('^VIX').x,vr=dret(vix),v10=Q.sma(vix,10),sd20=Q.std(spy.r,20),vxn=A('^VXN').x;const g=(k,fn)=>{const o=nan();for(let t=260;t<T;t++){const z=fn(t);if(isFinite(z))o[t]=z;}MK[k]=o;};
  g('vix',t=>vix[t]);g('vix1',t=>vr[t]);g('vix5',t=>vix[t]/vix[t-5]-1);g('vixstretch',t=>vix[t]/v10[t]);g('fearpremium',t=>vix[t]-sd20[t]*Math.sqrt(252)*100);g('techfear',t=>vxn[t]/vix[t]);
  for(const k of['r1','r5','r20','d200','ibs','volume'])MK['spy_'+k]=spy.F[k];
  const tnx=A('^TNX').x,irx=A('^IRX').x,dx=ownFeatures('DX-Y.NYB');g('yield5',t=>tnx[t]-tnx[t-5]);g('yield20',t=>tnx[t]-tnx[t-20]);g('curve',t=>tnx[t]-irx[t]);g('curve20',t=>(tnx[t]-irx[t])-(tnx[t-20]-irx[t-20]));MK.dollar5=dx.F.r5;MK.dollar20=dx.F.r20;
  const hy=A('VWEHX').x,tr=A('VFITX').x;g('credit5',t=>(hy[t]/tr[t])/(hy[t-5]/tr[t-5])-1);g('credit20',t=>(hy[t]/tr[t])/(hy[t-20]/tr[t-20])-1);
  const ru=A('^RUT').x,gs=A('^GSPC').x;g('small20',t=>(ru[t]/gs[t])/(ru[t-20]/gs[t-20])-1);MK.japan1=ownFeatures('^N225').F.r1;MK.europe1=ownFeatures('^GDAXI').F.r1;
  const SE='XLF XLK XLE XLV XLI XLP XLY XLU XLB'.split(' ').map(ownFeatures);const cnt=fn=>t=>{let k=0,m=0;for(const s of SE){const z=fn(s,t);if(z===undefined)continue;m++;if(z)k++;}return m===9?k:NaN;};
  const lowc=cnt((s,t)=>s.F.ibs[t]===s.F.ibs[t]?s.F.ibs[t]<.2:undefined),highc=cnt((s,t)=>s.F.ibs[t]===s.F.ibs[t]?s.F.ibs[t]>.8:undefined);
  g('sect_above10',cnt((s,t)=>s.F.d10[t]===s.F.d10[t]?s.F.d10[t]>0:undefined));g('sect_above200',cnt((s,t)=>s.F.d200[t]===s.F.d200[t]?s.F.d200[t]>0:undefined));
  g('sect_spread',t=>{let q=0,m=0,k=0;for(const s of SE){const z=s.r[t];if(z!==z)return NaN;m+=z;q+=z*z;k++;}m/=k;return Math.sqrt(q/k-m*m);});
  const flag=(k,fn)=>{const o=new Uint8Array(T);for(let t=260;t<T;t++)o[t]=fn(t)?1:0;MB[k]=o;};
  flag('washout',t=>lowc(t)>=7);flag('meltup',t=>highc(t)>=7);
  const dow=t=>{const d=C[t];return new Date(Date.UTC(Math.floor(d/10000),Math.floor(d/100)%100-1,d%100)).getUTCDay();},ym=t=>Math.floor(C[t]/100);
  const left=new Int16Array(T),tdm=new Int16Array(T);for(let t=0;t<T;t++)tdm[t]=t&&ym(t-1)===ym(t)?tdm[t-1]+1:1;for(let t=T-1;t>=0;t--)left[t]=t<T-1&&ym(t+1)===ym(t)?left[t+1]+1:0;
  flag('monday',t=>dow(t)===1);flag('friday',t=>dow(t)===5);flag('monthend',t=>left[t]<=3);flag('monthstart',t=>tdm[t]<=3);flag('midmonth',t=>tdm[t]>=8&&tdm[t]<=13);flag('winter',t=>{const m=C[t]/100%100|0;return m>=11||m<=4;});flag('expiryweek',t=>{const d=C[t]%100,w=dow(t);const fri=d+(5-w);return fri>=15&&fri<=21;});}
 // sector funds
 const SEC={};for(const k of STK.sectors){const o=ownFeatures(k),sx=o.a.x,px=spy.a.x,rel=nan();for(let t=260;t<T;t++){const z=sx[t]/sx[t-20]-px[t]/px[t-20];if(isFinite(z))rel[t]=z;}SEC[k]={x:sx,F:o.F,rel20:rel};}
 const own=P.map(p=>ownFeatures(p.s)),nw=P.map((p,i)=>newFeatures(own[i],SEC[p.sec],spy));
 const CN=[],CD=[],CF=[];const add=(name,feat,arrs)=>{CN.push(name);CF.push(feat);CD.push(arrs);};
 const cache=new Map();const LH=a=>{let z=cache.get(a);if(!z){z=lohi(a,from);cache.set(a,z);}return z;};   // shared arrays are ranked once
 const addLH=(name,key,arrs)=>{const L=[],H=[];for(const a of arrs){const[l,h]=LH(a);L.push(l);H.push(h);}add('own '+name+' LOW','o'+key,L);add('own '+name+' HIGH','o'+key,H);};
 // A. the first miner's own measurements
 for(const k of Object.keys(own[0].F))addLH(k,k,own.map(o=>o.F[k]));
 {const pa=nan();for(let t=0;t<T;t++){let s=0,k=0;for(const o of own){const z=o.F.ibs[t];if(z===z){s+=z;k++;}}if(k>=5)pa[t]=s/k;}
  const rel=(nm,fn)=>addLH(nm,nm,own.map(o=>{const z=nan();for(let t=260;t<T;t++){const q=fn(o,t);if(isFinite(q))z[t]=q;}return z;}));
  rel('vs-market 5d',(o,t)=>o.F.r5[t]-spy.F.r5[t]);rel('vs-market 20d',(o,t)=>o.F.r20[t]-spy.F.r20[t]);rel('close-position vs group',(o,t)=>o.F.ibs[t]-pa[t]);}
 // C. new measurements
 for(const k of Object.keys(nw[0].N))addLH(k,k,nw.map(z=>z.N[k]));
 for(const k of Object.keys(nw[0].X)){const lo=P.map(()=>new Uint8Array(T)),hi=P.map(()=>new Uint8Array(T)),vals=nw.map(z=>z.X[k]);
  for(let t=Math.max(260,from);t<T;t++){const ix=[];for(let i=0;i<N;i++)if(vals[i][t]===vals[i][t])ix.push(i);const k2=ix.length;if(k2<50)continue;
   ix.sort((p,q)=>vals[p][t]-vals[q][t]||p-q);const nl=Math.floor(k2*QLO);for(let j=0;j<nl;j++)lo[ix[j]][t]=1;for(let j=k2-nl;j<k2;j++)hi[ix[j]][t]=1;}
  add('own '+k+' LOW','o'+k,lo);add('own '+k+' HIGH','o'+k,hi);}
 for(const k of Object.keys(nw[0].B))for(let j=0;j<2;j++)add('own '+k+' '+nw[0].B[k][j][0],'o'+k,nw.map(z=>z.B[k][j][1]));
 // B. market-wide conditions
 for(const k in MK){const[l,h]=lohi(MK[k],from);add('mkt '+k+' LOW','m'+k,P.map(()=>l));add('mkt '+k+' HIGH','m'+k,P.map(()=>h));}
 for(const k in MB)add('mkt '+k,'b'+k,P.map(()=>MB[k]));
 return{P,N,K:CN.length,CN,CF,CD,own:own.map(o=>({a:o.a,r:o.r})),F0};}

// luck check: slide every condition in time by SH days (circular within [F0,T))
function shift(B,SH){const t0=B.F0,L=T-t0,seen=new Set();for(const arrs of B.CD)for(const a of arrs){if(seen.has(a))continue;seen.add(a);const c=a.slice();for(let t=t0;t<T;t++)a[t]=c[t0+((t-t0-SH)%L+L)%L];}}

// the n days in [u,w) with the largest absolute S&P 500 close-to-close move -> Uint8Array(T) mask
function bigDays(n,u,w){const m=new Uint8Array(T);if(!n)return m;const x=A('^GSPC').x,z=[];for(let t=Math.max(u,1);t<w;t++)z.push([Math.abs(x[t]/x[t-1]-1),t]);z.sort((p,q)=>q[0]-p[0]);for(let i=0;i<n&&i<z.length;i++)m[z[i][1]]=1;return m;}

// ---------- returns: each stock's day minus its own normal day of the same kind in the same period (like with like).
// xo = open-to-close (entry day), xc = close-to-close (later days); 0 where there is no valid bar, ok = 1 where valid.
// vsPanel: additionally subtract the average of the whole panel that day (measures stock picking, with the market taken out).
// noOwn: do not subtract the stock's own normal at all (with vsPanel: raw return minus the list's raw return; PLAN appendix 2).
// maxMove: stock-days that moved more than this (close to close) are treated as missing (data-error check, PLAN appendix 1).
function returns(B,periods,excl,vsPanel,maxMove=Infinity,noOwn=false){const N=B.N,xo=[],xc=[],ok=[];
 for(const o of B.own){const a=o.a,oc=new Float64Array(T),cc=new Float64Array(T),k=new Uint8Array(T);
  for(const[u,w]of periods){let s=0,n=0,s2=0;for(let t=Math.max(u,1);t<w;t++){const c=o.r[t],d=a.x[t]/a.o[t]-1;if(a.ok[t]&&isFinite(c)&&isFinite(d)&&Math.abs(c)<=maxMove){k[t]=1;cc[t]=c;oc[t]=d;if(!excl[t]){s+=c;s2+=d;n++;}}}
   const m=n&&!noOwn?s/n:0,m2=n&&!noOwn?s2/n:0;for(let t=Math.max(u,1);t<w;t++)if(k[t]){cc[t]-=m;oc[t]-=m2;}}
  xo.push(oc);xc.push(cc);ok.push(k);}
 if(vsPanel)for(let t=0;t<T;t++){let s=0,s2=0,n=0;for(let i=0;i<N;i++)if(ok[i][t]){s+=xc[i][t];s2+=xo[i][t];n++;}if(n<2)continue;s/=n;s2/=n;for(let i=0;i<N;i++)if(ok[i][t]){xc[i][t]-=s;xo[i][t]-=s2;}}
 return{xo,xc,ok};}

// ---------- signal-day lists per condition and stock (sorted calendar indices), shared where the flag array is shared
function lists(B,lo,hi){const memo=new Map(),out=[];for(const arrs of B.CD)out.push(arrs.map(a=>{let z=memo.get(a);if(!z){const v=[];for(let s=Math.max(lo-1,0);s<hi-1;s++)if(a[s])v.push(s);z=Uint16Array.from(v);memo.set(a,z);}return z;}));return out;}

// ---------- the position engine. A signal at the close of day s opens (or extends) a position from the open of s+1.
// It is held HZ[b] days from the latest signal. Per day, all stocks in a position are averaged into one number.
function engine(R,periods,excl,hz=HZ){const NB=hz.length,HMAX=hz[NB-1],bucketOf=new Uint8Array(HMAX+1);for(let g=0;g<=HMAX;g++){let b=0;while(b<NB&&hz[b]<=g)b++;bucketOf[g]=b;}
 let lo=T,hiT=0;for(const[u,w]of periods){if(u<lo)lo=u;if(w>hiT)hiT=w;}
 const sum=new Float64Array(NB*T),cnt=new Int32Array(NB*T),NP=periods.length;
 const n=periods.map(()=>new Int32Array(NB)),m=periods.map(()=>new Float64Array(NB)),tt=periods.map(()=>new Float64Array(NB));
 const S=new Float64Array(NB),S2=new Float64Array(NB),K=new Int32Array(NB);
 function reset(){for(let b=0;b<NB;b++){sum.fill(0,b*T+lo,b*T+hiT);cnt.fill(0,b*T+lo,b*T+hiT);}}
 // ev[off..off+ne) = signal days of stock i, ascending. HM = longest hold that will be read (cuts work for short holds).
 function addStock(i,ev,off,ne,HM){const oc=R.xo[i],cc=R.xc[i],ok=R.ok[i];let prevE=-1e9;const end0=off+ne;
  for(let q=off;q<end0;q++){const e=ev[q]+1;if(e>=hiT)break;if(e<lo){prevE=e;continue;}let end=e+HM;if(q+1<end0){const ne2=ev[q+1]+1;if(ne2<end)end=ne2;}if(end>hiT)end=hiT;
   if(ok[e]){sum[e]+=oc[e];cnt[e]++;const p=e-prevE;if(p<HM)sum[bucketOf[p]*T+e]+=cc[e]-oc[e];}   // already held: a normal close-to-close day
   for(let t=e+1;t<end;t++){const b=bucketOf[t-e]*T+t;sum[b]+=cc[t];cnt[b]+=ok[t];}
   prevE=e;}}
 // t-values per period and hold (mask = bit b set for holds to read). Fills n[p][b], m[p][b], tt[p][b].
 function stats(mask){for(let p=0;p<NP;p++){S.fill(0);S2.fill(0);K.fill(0);const[u,w]=periods[p];
   for(let t=u;t<w;t++){if(excl[t])continue;let s=0,c=0;for(let b=0;b<NB;b++){s+=sum[b*T+t];c+=cnt[b*T+t];if(c>0&&(mask>>b&1)){const z=s/c;S[b]+=z;S2[b]+=z*z;K[b]++;}}}
   for(let b=0;b<NB;b++){const k=K[b],mu=k?S[b]/k:0,sd=k?Math.sqrt(Math.max(0,S2[b]/k-mu*mu)):0;n[p][b]=k;m[p][b]=mu;tt[p][b]=k>20&&sd>0?mu/sd*Math.sqrt(k):0;}}}
 // the daily numbers of hold b over [lo,hiT): value and count of stocks (0 when flat or excluded)
 function series(b){const v=new Float64Array(hiT-lo),c=new Int32Array(hiT-lo);for(let t=lo;t<hiT;t++){if(excl[t])continue;let s=0,k=0;for(let j=0;j<=b;j++){s+=sum[j*T+t];k+=cnt[j*T+t];}if(k>0){v[t-lo]=s/k;c[t-lo]=k;}}return{v,c,lo};}
 return{reset,addStock,stats,series,n,m,t:tt,NB,HMAX,hz,lo,hiT};}

// signal days of a rule (all its conditions true), per stock, as plain arrays. late = act this many bars later; drop = mask of signal days to ignore.
function ruleEvents(B,ks,lo,hi,late=0,drop=null){const out=[];for(let i=0;i<B.N;i++){const v=[];for(let s=Math.max(lo-1,0);s<hi-1;s++){let y=1;for(const k of ks)if(!B.CD[k][i][s]){y=0;break;}if(y&&!(drop&&drop[s])&&s+late<hi-1)v.push(s+late);}out.push(v);}return out;}

module.exports={Q,C,T,HZ,QLO,NW,idx,nan,ymd,A,VOL,setCut,panel,lohi,build,shift,bigDays,returns,lists,engine,ruleEvents,STK};
