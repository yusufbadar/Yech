const Q=require('./yq.js');const C=Q.cal(),T=C.length;const A=s=>Q.aligned(s);const {washout}=require('./fam/mine.js');
const fwd=(a,k)=>{const r=new Float64Array(T).fill(NaN);for(let t=0;t+k<T;t++)if(a.o[t+1]>0&&a.x[t+k]>0&&a.ok[t])r[t]=a.x[t+k]/a.o[t+1]-1;return r;};
const ibs=a=>{const r=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++){const g=a.h[t]-a.l[t];if(a.ok[t]&&g>0)r[t]=(a.x[t]-a.l[t])/g;}return r;};
function study(name,sig,tgt,k,from=19990101){const a=A(tgt),f=fwd(a,k);let bs=0,bn=0;const ev=[];let last=-1e9;for(let t=0;t<T;t++){if(C[t]<from||f[t]!==f[t])continue;bs+=f[t];bn++;if(sig[t]&&t-last>=k){ev.push([C[t],f[t]]);last=t;}}
 const base=bs/bn;const st=E=>{const n=E.length;if(n<8)return'n'+n;let s=0,q=0;for(const[,x]of E){s+=x;q+=x*x;}const m=s/n,sd=Math.sqrt(q/n-m*m);return`n${n} avg ${(m*100).toFixed(2)}% t ${((m-base)/(sd/Math.sqrt(n))).toFixed(1)}`;};
 const mid=ev.length?ev[ev.length>>1][0]:0;console.log(`${name.padEnd(40)} ${tgt.padEnd(4)} ${st(ev)} (normal ${(base*100).toFixed(2)}%) | halves ${st(ev.filter(e=>e[0]<mid))} / ${st(ev.filter(e=>e[0]>=mid))}`);}
const sig=f=>{const s=new Uint8Array(T);for(let t=260;t<T;t++)s[t]=f(t)?1:0;return s;};
const grp=(L,th,n,top)=>{const I=L.map(s=>ibs(A(s)));return sig(t=>{let k=0;for(const i of I)if(top?i[t]>1-th:i[t]<th)k++;return k>=n;});};
const SECT='XLF XLK XLE XLV XLI XLP XLY XLU XLB'.split(' '),W=washout();
for(const s of ['SPY','QQQ','IWM'])study('M1 melt-up 7of9 top 20%',grp(SECT,.2,7,true),s,3);
for(const s of ['IEF','TLT','LQD'])study('M3 bond washout 5of6',grp('TLT IEF LQD HYG TIP AGG'.split(' '),.2,5),s,3,20071001);
for(const s of ['IEF','TLT'])study('M3b bond washout 4of5 (no HYG, from 2004)',grp('TLT IEF LQD TIP AGG'.split(' '),.2,4),s,3,20040101);
for(const s of ['EFA','EEM','SPY'])study('M4 world washout 5of6',grp('EFA EEM EWJ VGK FXI EWZ'.split(' '),.2,5),s,3,20050601);
study('M5 second washout day in a row',sig(t=>W[t]&&W[t-1]),'SPY',3);study('M5b single washout day',sig(t=>W[t]&&!W[t-1]),'SPY',3);
// M2 stocks: pooled, excess over each stock's own normal 3-day return, t clustered by day
{const stocks=Q.U.stock;const byDay={a:new Map(),b:new Map()};let na=0,nb=0;
 for(const s of stocks){const a=A(s);if(!a)continue;const f=fwd(a,3),i=ibs(a);let bs=0,bn=0;for(let t=0;t<T;t++)if(C[t]>=19990101&&f[t]===f[t]){bs+=f[t];bn++;}const base=bs/bn;
  for(let t=260;t<T;t++){if(C[t]<19990101||f[t]!==f[t]||!(i[t]<.2))continue;const m=W[t]?byDay.a:byDay.b;const z=m.get(t)||[0,0];z[0]+=f[t]-base;z[1]++;m.set(t,z);if(W[t])na++;else nb++;}}
 for(const[nm,m,n]of[['M2 stock near low ON a washout day',byDay.a,na],['M2 stock near low, NOT a washout day',byDay.b,nb]]){const d=[...m.entries()].sort((x,y)=>x[0]-y[0]).map(([t,z])=>[C[t],z[0]/z[1]]);const st=E=>{const k=E.length;let s=0,q=0;for(const[,x]of E){s+=x;q+=x*x;}const mu=s/k,sd=Math.sqrt(q/k-mu*mu);return`days ${k} avg excess ${(mu*100).toFixed(2)}% t ${(mu/(sd/Math.sqrt(k))).toFixed(1)}`;};const mid=d[d.length>>1][0];
  console.log(nm.padEnd(40),'trades',n,st(d),'| halves',st(d.filter(e=>e[0]<mid)),'/',st(d.filter(e=>e[0]>=mid)));}}
