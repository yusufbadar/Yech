// Stress tests of the two ideas that passed (N4, N11). Dev data only.
const Q=require('./yq.js');const C=Q.cal(),T=C.length;const A=s=>Q.aligned(s);
const fwd=(a,k)=>{const r=new Float64Array(T).fill(NaN);for(let t=0;t+k<T;t++)if(a.o[t+1]>0&&a.x[t+k]>0)r[t]=a.x[t+k]/a.o[t+1]-1;return r;};
const pct=(a,n,p)=>{const r=new Float64Array(T).fill(NaN);for(let t=n;t<T;t++){const w=[];for(let j=t-n;j<t;j++)if(a[j]===a[j])w.push(a[j]);if(w.length<n*.8)continue;w.sort((x,y)=>x-y);r[t]=w[Math.floor(p*(w.length-1))];}return r;};
function study(name,sig,tgt,k,from=19930201,to=99999999){const a=A(tgt),f=fwd(a,k);let bs=0,bn=0;const ev=[];let last=-1e9;
 for(let t=0;t<T;t++){if(C[t]<from||C[t]>to||f[t]!==f[t])continue;bs+=f[t];bn++;if(sig[t]&&t-last>=k){ev.push(f[t]);last=t;}}
 const base=bs/bn,n=ev.length;if(n<8){console.log(name.padEnd(46),tgt,'n',n);return;}let s=0,q=0,w=0;for(const x of ev){s+=x;q+=x*x;if(x>0)w++;}const m=s/n,sd=Math.sqrt(q/n-m*m);
 console.log(`${name.padEnd(46)} ${tgt.padEnd(5)} k${k}: n${n} avg ${(m*100).toFixed(2)}% (normal ${(base*100).toFixed(2)}%) t ${((m-base)/(sd/Math.sqrt(n))).toFixed(1)} win ${(w/n*100).toFixed(0)}%`);Q.logTrial('mine2',name+' '+tgt,{k},{t:(m-base)/(sd/Math.sqrt(n)),n});}
const sig=f=>{const s=new Uint8Array(T);for(let t=260;t<T;t++)s[t]=f(t)?1:0;return s;};
const spy=A('SPY'),S='XLF XLK XLE XLV XLI XLP XLY XLU XLB'.split(' ').map(A);
const ibs=a=>{const r=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++){const g=a.h[t]-a.l[t];if(g>0)r[t]=(a.x[t]-a.l[t])/g;}return r;};
const IS=S.map(ibs),iSpy=ibs(spy),m200=Q.sma(spy.x,200);const cnt=(t,th)=>{let k=0;for(const i of IS)if(i[t]<th)k++;return k;};
console.log('--- N4 neighbours (SPY, from 1999)');
for(const n of [5,6,7,8,9])for(const th of [.15,.2,.25])study(`N4 ${n}+ of 9 below ${th}`,sig(t=>cnt(t,th)>=n),'SPY',3,19990101);
for(const k of [1,2,3,5,8])study(`N4 7of9 <.2 hold ${k}`,sig(t=>cnt(t,.2)>=7),'SPY',k,19990101);
console.log('--- is it more than SPY\'s own close-near-low?');
study('SPY own IBS<.2',sig(t=>iSpy[t]<.2),'SPY',3,19990101);
study('SPY own IBS<.2 AND 7of9',sig(t=>iSpy[t]<.2&&cnt(t,.2)>=7),'SPY',3,19990101);
study('SPY own IBS<.2 but fewer than 5 sectors',sig(t=>iSpy[t]<.2&&cnt(t,.2)<5),'SPY',3,19990101);
study('7of9 but SPY own IBS>=.2',sig(t=>iSpy[t]>=.2&&cnt(t,.2)>=7),'SPY',3,19990101);
console.log('--- trend split and thirds');
study('N4 above 200d',sig(t=>cnt(t,.2)>=7&&spy.x[t]>m200[t]),'SPY',3,19990101);study('N4 below 200d',sig(t=>cnt(t,.2)>=7&&spy.x[t]<=m200[t]),'SPY',3,19990101);
for(const[a,b]of[[19990101,20041231],[20050101,20101231],[20110101,20161231]])study(`N4 ${a}-${b}`,sig(t=>cnt(t,.2)>=7),'SPY',3,a,b);
console.log('--- other targets');for(const s of ['QQQ','IWM','DIA','EFA','EEM','MDY','XLK','XLF'])study('N4',sig(t=>cnt(t,.2)>=7),s,3,20030101);
// N11 with long-history funds: high-yield fund VWEHX against treasury fund VFITX
console.log('--- N11 with old mutual funds (junk bond fund / treasury fund), SPY near 20-day high');
const hy=A('VWEHX'),tr=A('VFITX'),hyg=A('HYG'),ief=A('IEF'),h20=Q.hi(spy.x,20);
const mk=(a,b,n5=5,p=.1,near=.98)=>{const r=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++)r[t]=a.x[t]/b.x[t];const c=Q.ret(r,n5),lo=pct(c,250,p);return sig(t=>c[t]<lo[t]&&spy.x[t]>=h20[t]*near);};
for(const[a,b]of[[19930201,20001231],[20010101,20080531],[20080601,20161231],[19930201,20161231]])study(`N11 funds ${a}-${b}`,mk(hy,tr),'SPY',10,a,b);
study('N11 ETFs 2008-2016 (original)',mk(hyg,ief),'SPY',10,20080601);
for(const k of [5,10,15,20])study(`N11 funds hold ${k}`,mk(hy,tr),'SPY',k);
for(const p of [.05,.1,.2])for(const near of [.97,.98,.99])study(`N11 funds pct ${p} near ${near}`,mk(hy,tr,5,p,near),'SPY',10);
for(const n5 of [3,5,10])study(`N11 funds change over ${n5}d`,mk(hy,tr,n5),'SPY',10);
study('N11 funds, NOT near high (contrast)',(()=>{const r=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++)r[t]=hy.x[t]/tr.x[t];const c=Q.ret(r,5),lo=pct(c,250,.1);return sig(t=>c[t]<lo[t]&&spy.x[t]<h20[t]*.98);})(),'SPY',10);
for(const s of ['QQQ','IWM','DIA','EFA'])study('N11 funds',mk(hy,tr),s,10,20000601);
