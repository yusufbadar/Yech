// Tests of MY_IDEAS.md exactly as written there. Event study: enter at the next open, exit at the close k days later.
const Q=require('./yq.js');const C=Q.cal(),T=C.length;const A=s=>Q.aligned(s);
const dret=a=>{const r=new Float64Array(T).fill(NaN);for(let t=1;t<T;t++)r[t]=a.x[t]/a.x[t-1]-1;return r;};
const vol=(a,n=60)=>Q.std(dret(a),n);
const pct=(a,n,p)=>{const r=new Float64Array(T).fill(NaN);for(let t=n;t<T;t++){const w=[];for(let j=t-n;j<t;j++)if(a[j]===a[j])w.push(a[j]);if(w.length<n*.8)continue;w.sort((x,y)=>x-y);r[t]=w[Math.floor(p*(w.length-1))];}return r;};
// forward return of target from open t+1 to close t+k
const fwd=(a,k)=>{const r=new Float64Array(T).fill(NaN);for(let t=0;t+k<T;t++)if(a.o[t+1]>0&&a.x[t+k]>0)r[t]=a.x[t+k]/a.o[t+1]-1;return r;};
function study(name,sig,tgt,k,from=19930201){const a=A(tgt),f=fwd(a,k);let bs=0,bn=0;const ev=[];let last=-1e9;
 for(let t=0;t<T;t++){if(C[t]<from||f[t]!==f[t])continue;bs+=f[t];bn++;if(sig[t]&&t-last>=k){ev.push([C[t],f[t]]);last=t;}}
 const base=bs/bn;const st=E=>{const n=E.length;if(n<8)return{n};let s=0,q=0,w=0;for(const[,x]of E){s+=x;q+=x*x;if(x>0)w++;}const m=s/n,sd=Math.sqrt(q/n-m*m);return{n,mean:m,diff:m-base,t:(m-base)/(sd/Math.sqrt(n)),win:w/n};};
 const all=st(ev),mid=ev.length?ev[Math.floor(ev.length/2)][0]:0,h1=st(ev.filter(e=>e[0]<mid)),h2=st(ev.filter(e=>e[0]>=mid));
 const p=x=>x.n<8?`n${x.n}`:`n${x.n} avg ${(x.mean*100).toFixed(2)}% (normal ${(base*100).toFixed(2)}%) t ${x.t.toFixed(1)} win ${(x.win*100).toFixed(0)}%`;
 console.log(`${name.padEnd(34)} ${tgt.padEnd(4)} k${k}: ${p(all)} | halves t ${h1.t?h1.t.toFixed(1):'-'} / ${h2.t?h2.t.toFixed(1):'-'}`);Q.logTrial('mine',name+' '+tgt,{k},{t:all.t,n:all.n});return all;}
const spy=A('SPY'),tlt=A('TLT'),gld=A('GLD'),vix=A('^VIX'),vxn=A('^VXN'),qqq=A('QQQ'),iwm=A('IWM'),hyg=A('HYG'),ief=A('IEF'),dx=A('DX-Y.NYB');
const rS=dret(spy),rT=dret(tlt),rG=dret(gld),rV=dret(vix),vS=vol(spy),vT=vol(tlt),vG=vol(gld),m200=Q.sma(spy.x,200);
const sig=f=>{const s=new Uint8Array(T);for(let t=260;t<T;t++)s[t]=f(t)?1:0;return s;};
const others=['QQQ','IWM','DIA'];
const run=(name,s,k,from)=>{study(name,s,'SPY',k,from);for(const o of others)study('  '+name,s,o,k,Math.max(from||0,20000601));};
// N1
run('N1 everything sells',sig(t=>rS[t]<-.5*vS[t]&&rT[t]<-.5*vT[t]&&rG[t]<-.5*vG[t]),5,20050101);
// N2
run('N2 SPY down, VIX down',sig(t=>rS[t]<0&&rV[t]<0),1);run('N2b SPY up, VIX up >3%',sig(t=>rS[t]>0&&rV[t]>.03),1);
// N3
{const h60=Q.hi(spy.x,60);const since=new Int32Array(T);for(let t=60;t<T;t++){let k=0;while(k<60&&spy.x[t-k]<h60[t]-1e-9)k++;since[t]=k;}
 run('N3 fast 5% drop, above 200d',sig(t=>spy.x[t]<=h60[t]*.95&&since[t]<=10&&spy.x[t]>m200[t]),10);run('N3b slow 5% drop (30d+), above 200d',sig(t=>spy.x[t]<=h60[t]*.95&&since[t]>=30&&spy.x[t]>m200[t]),10);
 run('N3c fast 5% drop, any trend',sig(t=>spy.x[t]<=h60[t]*.95&&since[t]<=10),10);}
// N4
{const S='XLF XLK XLE XLV XLI XLP XLY XLU XLB'.split(' ').map(A);run('N4 7 of 9 sectors close in low 20%',sig(t=>{let k=0;for(const a of S){const rg=a.h[t]-a.l[t];if(rg>0&&(a.x[t]-a.l[t])/rg<.2)k++;}return k>=7;}),3,19990101);}
// N5: QQQ minus SPY over 20 days
{const ratio=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++)ratio[t]=vxn.x[t]/vix.x[t];const p90=pct(ratio,250,.9),p10=pct(ratio,250,.1);const fq=fwd(qqq,20),fs=fwd(spy,20);
 for(const[nm,cond]of[['N5 VXN/VIX high: QQQ-SPY 20d',t=>ratio[t]>p90[t]],['N5b VXN/VIX low: QQQ-SPY 20d',t=>ratio[t]<p10[t]]]){let bs=0,bn=0,last=-99;const ev=[];for(let t=260;t<T;t++){const d=fq[t]-fs[t];if(d!==d||p90[t]!==p90[t])continue;bs+=d;bn++;if(cond(t)&&t-last>=20){ev.push(d);last=t;}}
  const n=ev.length,m=ev.reduce((a,b)=>a+b,0)/n,sd=Math.sqrt(ev.reduce((a,b)=>a+(b-m)**2,0)/n);console.log(`${nm.padEnd(34)} n${n} avg ${(m*100).toFixed(2)}% (normal ${(bs/bn*100).toFixed(2)}%) t ${((m-bs/bn)/(sd/Math.sqrt(n))).toFixed(1)}`);}}
// N6
{const on=new Float64Array(T).fill(NaN),id=new Float64Array(T).fill(NaN);for(let t=1;t<T;t++){on[t]=spy.o[t]/spy.x[t-1]-1;id[t]=spy.x[t]/spy.o[t]-1;}const so=Q.sma(on,20),si=Q.sma(id,20),d=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++)d[t]=so[t]-si[t];const m=Q.sma(d,250),s=Q.std(d,250);
 run('N6 gains came at night (z>1)',sig(t=>(d[t]-m[t])/s[t]>1),5);run('N6b gains came in the day (z<-1)',sig(t=>(d[t]-m[t])/s[t]<-1),5);}
// N7
run('N7 SPY down >1 vol, TLT down too',sig(t=>rS[t]<-vS[t]&&rT[t]<0),5,20030101);run('N7b SPY down >1 vol, TLT up',sig(t=>rS[t]<-vS[t]&&rT[t]>0),5,20030101);
// N8
{const h20=Q.hi(spy.x,20),rg=new Float64Array(T);for(let t=0;t<T;t++)rg[t]=spy.h[t]-spy.l[t];const med=pct(rg,20,.5);run('N8 quiet 20-day high',sig(t=>spy.x[t]>=h20[t]&&rg[t]<med[t]),5);run('N8b loud 20-day high',sig(t=>spy.x[t]>=h20[t]&&rg[t]>=med[t]),5);}
// N11
{const r=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++)r[t]=hyg.x[t]/ief.x[t];const c5=Q.ret(r,5),p10=pct(c5,250,.1),h20=Q.hi(spy.x,20);run('N11 credit cracks near highs',sig(t=>c5[t]<p10[t]&&spy.x[t]>=h20[t]*.98),10,20080601);}
// N12
{const v=Q.std(rT,20),p90=pct(v,250,.9);run('N12 bond volatility high',sig(t=>v[t]>p90[t]),20,20040101);}
// N13
run('N13 big gap down, closes above open',sig(t=>spy.o[t]/spy.x[t-1]-1<-vS[t-1]&&spy.x[t]>spy.o[t]),3);run('N13b big gap down, closes below open',sig(t=>spy.o[t]/spy.x[t-1]-1<-vS[t-1]&&spy.x[t]<=spy.o[t]),3);
// N14
{const rD=dret(dx),vD=vol(dx);run('N14 dollar squeeze',sig(t=>rD[t]>1.5*vD[t]&&rS[t]<0),5);}
// N15
{const r=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++)r[t]=iwm.x[t]/spy.x[t];const hr=Q.hi(r,60),hs=Q.hi(spy.x,60);run('N15 small caps lead',sig(t=>r[t]>=hr[t]&&spy.x[t]<hs[t]),20,20010101);}
