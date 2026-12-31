// node miner.js <panel: etf|stock|other> [shift]   (shift = slide signals by this many days: the luck check)
const Q=require('./yq.js');const C=Q.cal(),T=C.length;const panel=process.argv[2]||'etf',SH=+(process.argv[3]||0);
const A=s=>Q.aligned(s);
const P={etf:'SPY QQQ IWM DIA MDY EFA EEM EWJ VGK FXI EWZ XLF XLK XLE XLV XLI XLP XLY XLU XLB SMH IBB XBI KRE XHB GDX'.split(' '),stock:Q.U.stock,other:'TLT IEF LQD HYG TIP GLD SLV DBC USO VNQ'.split(' ')}[panel];
const t0=C.findIndex(d=>d>=19940103),tA=C.findIndex(d=>d>=20070101),tBx=C.findIndex(d=>d>=20170101),tB=tBx<0?T:tBx,PER=[[t0,tA],[tA,tB],[tB,T]].filter(p=>p[1]>p[0]+20);
const nan=()=>new Float64Array(T).fill(NaN);
const dret=x=>{const r=nan();for(let t=1;t<T;t++)r[t]=x[t]/x[t-1]-1;return r;};
// rolling rank of a[t] within its previous 250 values -> low (<.2) / high (>.8) flags
function lohi(a){const lo=new Uint8Array(T),hi=new Uint8Array(T),n=250;for(let t=Math.max(n,t0-10);t<T;t++){const v=a[t];if(v!==v)continue;let b=0,k=0;for(let j=t-n;j<t;j++){const u=a[j];if(u===u){k++;if(u<v)b++;}}if(k<200)continue;const r=b/k;if(r<.2)lo[t]=1;else if(r>.8)hi[t]=1;}return[lo,hi];}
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
 const flag=(k,fn)=>{const o=new Uint8Array(T);for(let t=260;t<T;t++)o[t]=fn(t)?1:0;MB[k]=o;};
 flag('washout',t=>lowc(t)>=7);flag('meltup',t=>highc(t)>=7);
 const dow=t=>{const d=C[t];return new Date(Date.UTC(Math.floor(d/10000),Math.floor(d/100)%100-1,d%100)).getUTCDay();},ym=t=>Math.floor(C[t]/100);
 const left=new Int16Array(T),tdm=new Int16Array(T);for(let t=0;t<T;t++)tdm[t]=t&&ym(t-1)===ym(t)?tdm[t-1]+1:1;for(let t=T-1;t>=0;t--)left[t]=t<T-1&&ym(t+1)===ym(t)?left[t+1]+1:0;
 flag('monday',t=>dow(t)===1);flag('friday',t=>dow(t)===5);flag('monthend',t=>left[t]<=3);flag('monthstart',t=>tdm[t]<=3);flag('midmonth',t=>tdm[t]>=8&&tdm[t]<=13);flag('winter',t=>{const m=C[t]/100%100|0;return m>=11||m<=4;});flag('expiryweek',t=>{const d=C[t]%100,w=dow(t);const fri=d+(5-w);return fri>=15&&fri<=21;});}
// ---------- build conditions: name -> per-market Uint8Array(T)
const N=P.length,own=P.map(ownFeatures),CN=[],CD=[],CF=[];
const add=(name,feat,arrs)=>{CN.push(name);CF.push(feat);CD.push(arrs);};
for(const k of Object.keys(own[0].F)){const L=[],H=[];for(const o of own){const[l,h]=lohi(o.F[k]);L.push(l);H.push(h);}add('own '+k+' LOW','o'+k,L);add('own '+k+' HIGH','o'+k,H);}
{const spy=ownFeatures('SPY'),pa=nan();for(let t=0;t<T;t++){let s=0,k=0;for(const o of own){const z=o.F.ibs[t];if(z===z){s+=z;k++;}}if(k>=5)pa[t]=s/k;}
 const rel=(nm,fn)=>{const L=[],H=[];for(const o of own){const z=nan();for(let t=260;t<T;t++){const q=fn(o,t);if(isFinite(q))z[t]=q;}const[l,h]=lohi(z);L.push(l);H.push(h);}add('own '+nm+' LOW','o'+nm,L);add('own '+nm+' HIGH','o'+nm,H);};
 rel('vs-market 5d',(o,t)=>o.F.r5[t]-spy.F.r5[t]);rel('vs-market 20d',(o,t)=>o.F.r20[t]-spy.F.r20[t]);rel('close-position vs group',(o,t)=>o.F.ibs[t]-pa[t]);}
for(const k in MK){const[l,h]=lohi(MK[k]);add('mkt '+k+' LOW','m'+k,P.map(()=>l));add('mkt '+k+' HIGH','m'+k,P.map(()=>h));}
for(const k in MB)add('mkt '+k,'b'+k,P.map(()=>MB[k]));
// luck check: slide every condition in time by SH days (circular within [t0,T))
if(SH){const L=T-t0;for(const arrs of CD){const seen=new Set();for(let i=0;i<N;i++){const a=arrs[i];if(seen.has(a))continue;seen.add(a);const c=a.slice();for(let t=t0;t<T;t++)a[t]=c[t0+((t-t0-SH)%L+L)%L];}}}
// ---------- returns: excess over the market's own normal day, per stage
const HZ=[1,3,5,10],xo=[],xc=[];for(const o of own){const a=o.a,oc=nan(),cc=nan();for(let t=1;t<T;t++){cc[t]=a.ok[t]?o.r[t]:NaN;oc[t]=a.ok[t]?a.x[t]/a.o[t]-1:NaN;}
 for(const[u,w]of PER){let s=0,k=0,s2=0,k2=0;for(let t=u;t<w;t++){if(cc[t]===cc[t]){s+=cc[t];k++;}if(oc[t]===oc[t]){s2+=oc[t];k2++;}}const m=k?s/k:0,m2=k2?s2/k2:0;for(let t=u;t<w;t++){cc[t]-=m;oc[t]-=m2;}}xo.push(oc);xc.push(cc);}
const sum=HZ.map(()=>new Float64Array(T)),cnt=HZ.map(()=>new Uint16Array(T));
function test(c1,c2){for(const s of sum)s.fill(0,t0);for(const c of cnt)c.fill(0,t0);const A1=CD[c1],A2=c2<0?null:CD[c2];
 for(let i=0;i<N;i++){const a=A1[i],b=A2?A2[i]:null,oc=xo[i],cc=xc[i];let last=-1e9;for(let t=t0;t<T;t++){if(a[t-1]&&(!b||b[t-1]))last=t;const age=t-last;if(age>=10)continue;const r=age===0?oc[t]:cc[t];if(r!==r)continue;
   for(let h=0;h<4;h++)if(age<HZ[h]){sum[h][t]+=r;cnt[h][t]++;}}}
 const out=[];for(let h=0;h<4;h++){const st=[];for(const[u,w]of PER){let s=0,q=0,n=0;for(let t=u;t<w;t++)if(cnt[h][t]){const m=sum[h][t]/cnt[h][t];s+=m;q+=m*m;n++;}const m=n?s/n:0,sd=n?Math.sqrt(q/n-m*m):0;st.push({n,m,t:n>20&&sd>0?m/sd*Math.sqrt(n):0});}out.push(st);}return out;}
if(process.env.FROZEN){const FR={stock:[['own r1 HIGH','own vs-market 20d LOW'],['own volburst HIGH','own vs-market 20d LOW'],['own streak LOW','mkt spy_ibs LOW'],['own range HIGH','mkt spy_ibs LOW'],['mkt washout',null]],etf:[['mkt spy_ibs LOW','mkt sect_above10 LOW'],['own vs-market 5d LOW','mkt spy_ibs LOW'],['mkt washout',null]]}[panel]||[];
 for(const[x,y]of FR){const i=CN.indexOf(x),j=y?CN.indexOf(y):-1;if(i<0||(y&&j<0)){console.log('missing',x,y);continue;}const r=test(i,j);for(let h=0;h<4;h++)console.log(`${panel} | ${(x+(y?' + '+y:'')).padEnd(46)} hold ${String(HZ[h]).padEnd(2)} | `+r[h].map((q,n)=>`${'ABC'[n]}: t ${q.t.toFixed(1)} ${(q.m*1e4).toFixed(0)}bp/day n${q.n}`).join(' | '));}process.exit(0);}
const res=[];const K=CN.length;let ideas=0,mx=0;const TH=[2.5,3,3.5,4],H1=[0,0,0,0],H2=[0,0,0,0],H3=[0,0,0,0],soft=[];
for(let i=0;i<K;i++){for(let j=-1;j<K;j++){if(j>=0&&(j<=i||CF[i]===CF[j]))continue;const r=test(i,j);for(let h=0;h<4;h++){ideas++;const[a,b]=r[h];if(a.n>=100){const u=Math.abs(a.t),ok2=Math.sign(b.t)===Math.sign(a.t)&&Math.abs(b.t)>=2&&b.n>=60;if(u>mx)mx=u;for(let q=0;q<TH.length;q++)if(u>=TH[q]){H1[q]++;if(ok2){H2[q]++;if(a.t>0)H3[q]++;}}if(u>=3&&ok2)soft.push({name:CN[i]+(j>=0?' + '+CN[j]:''),k:HZ[h],a,b});}if(Math.abs(a.t)>=4&&a.n>=100)res.push({name:CN[i]+(j>=0?' + '+CN[j]:''),k:HZ[h],a,b,ok:Math.sign(b.t)===Math.sign(a.t)&&Math.abs(b.t)>=2.5&&b.n>=60});}}}
const conf=res.filter(r=>r.ok);console.log(`panel ${panel} shift ${SH}: conditions ${K}, ideas ${ideas}, passed A ${res.length}, confirmed in B ${conf.length}`);
console.log('   |t| in A at least',TH.join(' / '),': ideas',H1.join(' / '),'| also confirmed in B (same sign, |t|>=2):',H2.join(' / '),'| of those, buy signals:',H3.join(' / '),'| biggest |t| in A',mx.toFixed(2));
if(!SH){soft.sort((x,y)=>Math.abs(y.a.t)+Math.abs(y.b.t)-Math.abs(x.a.t)-Math.abs(x.b.t));require('fs').writeFileSync(`miner_soft_${panel}.json`,JSON.stringify(soft));for(const r of soft.slice(0,+(process.env.TOP||25)))console.log(`   ${r.name.padEnd(60)} k${String(r.k).padEnd(2)} A: t ${r.a.t.toFixed(1)} ${(r.a.m*1e4).toFixed(0)}bp/day n${r.a.n} | B: t ${r.b.t.toFixed(1)} ${(r.b.m*1e4).toFixed(0)}bp/day n${r.b.n}`);}
if(!SH){require('fs').writeFileSync(`miner_${panel}.json`,JSON.stringify(res));conf.sort((x,y)=>Math.abs(y.b.t)-Math.abs(x.b.t));for(const r of conf.slice(0,60))console.log(`${r.name.padEnd(62)} k${String(r.k).padEnd(2)} A: t ${r.a.t.toFixed(1)} ${(r.a.m*1e4).toFixed(0)}bp/day n${r.a.n} | B: t ${r.b.t.toFixed(1)} ${(r.b.m*1e4).toFixed(0)}bp/day n${r.b.n}`);}
