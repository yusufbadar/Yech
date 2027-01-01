// node port_check.js <panel: etf|stock> <outDir>
// Dumps the miner's measurements exactly as ../Quant ideas backtest/miner.js computes them, so that port_check.py can compare
// the Python port number by number. The feature code below is COPIED from miner.js; the only edits are marked "EDIT".
const path=require('path'),fs=require('fs');const Q=require(path.join(__dirname,'..','Quant ideas backtest','yq.js'));const C=Q.cal(),T=C.length;const panel=process.argv[2]||'etf',OUT=process.argv[3];
const A=s=>Q.aligned(s);
// EDIT: stock panel = the stocks that have bars on disk (those listed after 2016 have no file when fetched with YQ_END=20161231)
const P={etf:'SPY QQQ IWM DIA MDY EFA EEM EWJ VGK FXI EWZ XLF XLK XLE XLV XLI XLP XLY XLU XLB SMH IBB XBI KRE XHB GDX'.split(' '),stock:Q.U.stock.filter(s=>{const d=Q.load(s);return d&&d.n>260;})}[panel];
const t0=C.findIndex(d=>d>=19940103);
const nan=()=>new Float64Array(T).fill(NaN);
const dret=x=>{const r=nan();for(let t=1;t<T;t++)r[t]=x[t]/x[t-1]-1;return r;};
// EDIT: returns the rank itself (NaN where the miner would skip) instead of the low/high flags cut at .2 and .8
function lohi(a){const R=nan(),n=250;for(let t=Math.max(n,t0-10);t<T;t++){const v=a[t];if(v!==v)continue;let b=0,k=0;for(let j=t-n;j<t;j++){const u=a[j];if(u===u){k++;if(u<v)b++;}}if(k<200)continue;const r=b/k;R[t]=r;}return R;}
function ownFeatures(s){const a=A(s),x=a.x,r=dret(x),v=Q.std(r,60),F={};const D=Q.load(s),vm=new Map();for(let i=0;i<D.n;i++)vm.set(D.d[i],D.v[i]);const vol=nan();for(let t=0;t<T;t++)if(vm.has(C[t])&&vm.get(C[t])>0)vol[t]=vm.get(C[t]);
 const f=g=>{const o=nan();for(let t=260;t<T;t++)if(a.ok[t]){const z=g(t);if(isFinite(z))o[t]=z;}return o;};
 const s10=Q.sma(x,10),s50=Q.sma(x,50),s200=Q.sma(x,200),h20=Q.hi(a.h,20),l20=Q.lo(a.l,20),h250=Q.hi(x,250),l250=Q.lo(x,250),rs=Q.rsi(x,2),rg=nan();for(let t=0;t<T;t++)rg[t]=a.h[t]-a.l[t];const ag=Q.sma(rg,20),av=Q.sma(vol,20),sd5=Q.std(r,5),sd20=Q.std(r,20);
 const st=new Int16Array(T);for(let t=1;t<T;t++)st[t]=r[t]>0?(st[t-1]>0?st[t-1]+1:1):r[t]<0?(st[t-1]<0?st[t-1]-1:-1):0;
 const on=nan(),id=nan();for(let t=1;t<T;t++){on[t]=a.o[t]/x[t-1]-1;id[t]=x[t]/a.o[t]-1;}const on20=Q.sma(on,20),id20=Q.sma(id,20);
 const uv=nan();for(let t=20;t<T;t++){let u=0,d=0;for(let j=t-19;j<=t;j++){if(vol[j]>0){if(r[j]>0)u+=vol[j];else d+=vol[j];}}uv[t]=u/(u+d);}
 F.ibs=f(t=>(x[t]-a.l[t])/(a.h[t]-a.l[t]));F.r1=f(t=>r[t]/v[t]);for(const n of[3,5,10,20])F['r'+n]=f(t=>(x[t]/x[t-n]-1)/(v[t]*Math.sqrt(n)));
 F.m60=f(t=>x[t]/x[t-60]-1);F.m250=f(t=>x[t]/x[t-250]-1);F.d10=f(t=>x[t]/s10[t]-1);F.d50=f(t=>x[t]/s50[t]-1);F.d200=f(t=>x[t]/s200[t]-1);F.rsi2=f(t=>rs[t]);
 F.range=f(t=>rg[t]/ag[t-1]);F.volume=f(t=>vol[t]/av[t-1]);F.gap=f(t=>on[t]/v[t]);F.intraday=f(t=>id[t]/v[t]);F.streak=f(t=>st[t]);
 F.pos20=f(t=>(x[t]-l20[t])/(h20[t]-l20[t]));F.pos250=f(t=>(x[t]-l250[t])/(h250[t]-l250[t]));F.rvol=f(t=>sd20[t]);F.volburst=f(t=>sd5[t]/v[t]);F.upvolume=f(t=>uv[t]);F.nightday=f(t=>on20[t]-id20[t]);
 return{F,a,r,v};}
// ---------- market-wide features (the same for every market in the panel)
const MK={},MB={};{const spy=ownFeatures('SPY');const vix=A('^VIX').x,vr=dret(vix),v10=Q.sma(vix,10),sd20=Q.std(spy.r,20);const g=(k,fn)=>{const o=nan();for(let t=260;t<T;t++){const z=fn(t);if(isFinite(z))o[t]=z;}MK[k]=o;};
 g('vix',t=>vix[t]);g('vix1',t=>vr[t]);g('vix5',t=>vix[t]/vix[t-5]-1);g('vixstretch',t=>vix[t]/v10[t]);g('fearpremium',t=>vix[t]-sd20[t]*Math.sqrt(252)*100);g('techfear',t=>A('^VXN').x[t]/vix[t]);
 for(const k of['r1','r5','r20','d200','ibs','volume'])MK['spy_'+k]=spy.F[k];
 const tnx=A('^TNX').x,irx=A('^IRX').x,dx=ownFeatures('DX-Y.NYB');g('yield5',t=>tnx[t]-tnx[t-5]);g('yield20',t=>tnx[t]-tnx[t-20]);g('curve',t=>tnx[t]-irx[t]);g('curve20',t=>(tnx[t]-irx[t])-(tnx[t-20]-irx[t-20]));MK.dollar5=dx.F.r5;MK.dollar20=dx.F.r20;
 const hy=A('VWEHX').x,tr=A('VFITX').x;g('credit5',t=>(hy[t]/tr[t])/(hy[t-5]/tr[t-5])-1);g('credit20',t=>(hy[t]/tr[t])/(hy[t-20]/tr[t-20])-1);
 const ru=A('^RUT').x,gs=A('^GSPC').x;g('small20',t=>(ru[t]/gs[t])/(ru[t-20]/gs[t-20])-1);MK.japan1=ownFeatures('^N225').F.r1;MK.europe1=ownFeatures('^GDAXI').F.r1;
 const SE='XLF XLK XLE XLV XLI XLP XLY XLU XLB'.split(' ').map(ownFeatures);const cnt=fn=>t=>{let k=0,m=0;for(const s of SE){const z=fn(s,t);if(z===undefined)continue;m++;if(z)k++;}return m===9?k:NaN;};
 const lowc=cnt((s,t)=>s.F.ibs[t]===s.F.ibs[t]?s.F.ibs[t]<.2:undefined),highc=cnt((s,t)=>s.F.ibs[t]===s.F.ibs[t]?s.F.ibs[t]>.8:undefined);
 g('sect_above10',cnt((s,t)=>s.F.d10[t]===s.F.d10[t]?s.F.d10[t]>0:undefined));g('sect_above200',cnt((s,t)=>s.F.d200[t]===s.F.d200[t]?s.F.d200[t]>0:undefined));
 g('sect_spread',t=>{let q=0,m=0,k=0;for(const s of SE){const z=s.r[t];if(z!==z)return NaN;m+=z;q+=z*z;k++;}m/=k;return Math.sqrt(q/k-m*m);});
 g('sect_low',lowc);g('sect_high',highc); // EDIT: the two counts behind the flags, also dumped
 const flag=(k,fn)=>{const o=new Uint8Array(T);for(let t=260;t<T;t++)o[t]=fn(t)?1:0;MB[k]=o;};
 flag('washout',t=>lowc(t)>=7);flag('meltup',t=>highc(t)>=7);
 const dow=t=>{const d=C[t];return new Date(Date.UTC(Math.floor(d/10000),Math.floor(d/100)%100-1,d%100)).getUTCDay();},ym=t=>Math.floor(C[t]/100);
 const left=new Int16Array(T),tdm=new Int16Array(T);for(let t=0;t<T;t++)tdm[t]=t&&ym(t-1)===ym(t)?tdm[t-1]+1:1;for(let t=T-1;t>=0;t--)left[t]=t<T-1&&ym(t+1)===ym(t)?left[t+1]+1:0;
 flag('monday',t=>dow(t)===1);flag('friday',t=>dow(t)===5);flag('monthend',t=>left[t]<=3);flag('monthstart',t=>tdm[t]<=3);flag('midmonth',t=>tdm[t]>=8&&tdm[t]<=13);flag('winter',t=>{const m=C[t]/100%100|0;return m>=11||m<=4;});flag('expiryweek',t=>{const d=C[t]%100,w=dow(t);const fri=d+(5-w);return fri>=15&&fri<=21;});}
const N=P.length,own=P.map(ownFeatures);
// EDIT from here: instead of building low/high conditions, collect raw values and ranks and write them out
const OWN=Object.keys(own[0].F),REL=['vsmkt5','vsmkt20','ibs_vs_group'],relv={};
{const spy=ownFeatures('SPY'),pa=nan();for(let t=0;t<T;t++){let s=0,k=0;for(const o of own){const z=o.F.ibs[t];if(z===z){s+=z;k++;}}if(k>=5)pa[t]=s/k;}
 const rel=(nm,fn)=>{relv[nm]=own.map(o=>{const z=nan();for(let t=260;t<T;t++){const q=fn(o,t);if(isFinite(q))z[t]=q;}return z;});};
 rel('vsmkt5',(o,t)=>o.F.r5[t]-spy.F.r5[t]);rel('vsmkt20',(o,t)=>o.F.r20[t]-spy.F.r20[t]);rel('ibs_vs_group',(o,t)=>o.F.ibs[t]-pa[t]);}
const L=T-t0,names=[],parts=[];const push=(nm,a)=>{names.push(nm);parts.push(Float64Array.from(a.subarray?a.subarray(t0):a.slice(t0)));};
for(const k of OWN)for(let i=0;i<N;i++){push(`own|${k}|${P[i]}`,own[i].F[k]);push(`ownrank|${k}|${P[i]}`,lohi(own[i].F[k]));}
for(const k of REL)for(let i=0;i<N;i++){push(`own|${k}|${P[i]}`,relv[k][i]);push(`ownrank|${k}|${P[i]}`,lohi(relv[k][i]));}
for(const k in MK){push(`mkt|${k}`,MK[k]);push(`mktrank|${k}`,lohi(MK[k]));}
for(const k in MB)push(`flag|${k}`,Float64Array.from(MB[k]));
const buf=new Float64Array(parts.length*L);parts.forEach((p,i)=>buf.set(p,i*L));
fs.writeFileSync(path.join(OUT,`port_${panel}.f64`),Buffer.from(buf.buffer));fs.writeFileSync(path.join(OUT,`port_${panel}.json`),JSON.stringify({panel,P,L,t0,first:C[t0],last:C[T-1],names}));
// engine sanity, the same figure check.js prints
console.log(`port_check ${panel}: wrote ${names.length} series x ${L} days;`,'hold SPY 2003-2016',Q.fmt(Q.stats(Q.hold('SPY',{from:20030101}))));
