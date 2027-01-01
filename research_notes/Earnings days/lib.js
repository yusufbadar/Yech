// Shared code for the earnings-day tests. Prices come only through yq.js (dev mode hides everything after 2016-12-31).
const fs=require('fs'),path=require('path');
const Q=require('../Quant ideas backtest/yq.js'),X=require('./universe_extra.js');
const DD=process.env.YQ_DATA;
const C=Q.cal(),T=C.length;
const idx=d=>{let lo=0,hi=T;while(lo<hi){const m=(lo+hi)>>1;if(C[m]<d)lo=m+1;else hi=m;}return lo;};   // first calendar index with date >= d
// periods: 0 = 1994-01-01..2003-03-31 (proxy dates only), 1 = DISCOVER 2003-04-01..2009-12-31, 2 = CONFIRM 2010-01-01..; -1 = before 1994
// PB can be overridden (run_locked.js) to score other date ranges with the same code.
let PB=[19940101,20030401,20100101,99999999];
const setPeriods=b=>{PB=b;};
const per=t=>{const d=C[t];return d<PB[0]?-1:d<PB[1]?0:d<PB[2]?1:d<PB[3]?2:-1;};
const nan=()=>new Float64Array(T).fill(NaN);
// ---- cut: everything after calendar index CUT is hidden (NaN). Used by the peek test.
let CUT=Infinity;const setCut=c=>{CUT=c;};
function stock(s){const a=Q.aligned(s);if(!a)return null;const D=Q.load(s),vm=new Map();for(let i=0;i<D.n;i++)vm.set(D.d[i],D.v[i]);
 const o={s,on:nan(),id:nan(),cc:nan(),vol:nan(),x:nan(),first:-1};
 for(let t=1;t<T&&t<=CUT;t++){if(!a.ok[t])continue;o.x[t]=a.x[t];if(o.first<0)o.first=t;const v=vm.get(C[t]);if(v>0)o.vol[t]=v;
  if(a.x[t-1]>0&&a.o[t]>0&&t-1>=o.first){o.on[t]=a.o[t]/a.x[t-1]-1;o.id[t]=a.x[t]/a.o[t]-1;o.cc[t]=a.x[t]/a.x[t-1]-1;}}
 return o;}
// panel(list of symbols): stocks, the equal-weight list return for each piece, and each stock's abnormal pieces
function panel(syms){const S=syms.map(stock).filter(Boolean),mOn=nan(),mId=nan(),n=new Int16Array(T);
 for(let t=1;t<T;t++){let a=0,b=0,k=0;for(const s of S){if(s.cc[t]===s.cc[t]){a+=s.on[t];b+=s.id[t];k++;}}if(k){mOn[t]=a/k;mId[t]=b/k;n[t]=k;}}
 for(const s of S){s.aOn=nan();s.aId=nan();const su=[0,0,0],sv=[0,0,0],k=[0,0,0];
  for(let t=1;t<T;t++){const p=per(t);if(p<0||s.cc[t]!==s.cc[t])continue;su[p]+=s.on[t]-mOn[t];sv[p]+=s.id[t]-mId[t];k[p]++;}
  for(let t=1;t<T;t++){const p=per(t);if(p<0||s.cc[t]!==s.cc[t])continue;s.aOn[t]=s.on[t]-mOn[t]-su[p]/k[p];s.aId[t]=s.id[t]-mId[t]-sv[p]/k[p];}}
 const by={};S.forEach((s,i)=>{by[s.s]=i;});return{S,by,mOn,mId,n};}
// own daily volatility and relative volume at day r, from the 60 days before r (known at the close of r)
function sigma(s,r){let a=0,q=0,k=0;for(let j=r-60;j<r;j++){const v=s.cc[j];if(v===v){a+=v;q+=v*v;k++;}}if(k<48)return NaN;const m=a/k;return Math.sqrt(Math.max(0,q/k-m*m));}
function relvol(s,r){const v=[];for(let j=r-60;j<r;j++)if(s.vol[j]>0)v.push(s.vol[j]);if(v.length<48||!(s.vol[r]>0))return NaN;v.sort((a,b)=>a-b);return s.vol[r]/v[v.length>>1];}
// reaction day: first trading day whose close comes after the acceptance time
function reactionIndex(nyDay,nyMin){const t=idx(nyDay);if(t>=T)return-1;return C[t]===nyDay&&nyMin>=960?t+1:t;}
// events(panel, raw list from events.json for these stocks, shift) -> [{i,r,z,rv,d2}] ; shift slides every date inside the stock's own history (luck check)
function events(P,raw,shift=0,lo0=20030401,hi0=99999999){const out=[],L=idx(lo0),H=Math.min(T-1,idx(hi0+1)-1);
 for(const e of raw){const i=P.by[e.s];if(i===undefined)continue;const s=P.S[i];let r=e.r!==undefined?e.r:reactionIndex(e.nyDay,e.nyMin);if(r<0||r>H||r>CUT)continue;
  if(shift){const lo=Math.max(L,s.first+81),n=H-lo;if(n<500||r<lo)continue;r=lo+(((r-lo+shift)%n)+n)%n;}
  if(r<L||s.first<0||r-s.first<80||s.cc[r]!==s.cc[r])continue;const sg=sigma(s,r);if(!(sg>0))continue;
  out.push({i,r,z:s.cc[r]/sg,rv:relvol(s,r),d2:r+1<T?s.cc[r+1]:NaN,sg});}
 return out;}
// ---- the 55 event tests (A, B, C, D). Each: which events, where the position starts and ends.
// entry/exit = [day offset from R, 'O' open | 'C' close]
function eventTests(late=0,zBig=2,zGood=1,rvHi=2){const Tst=[],add=(id,fam,name,sel,en,ex)=>Tst.push({id,fam,name,sel,en,ex});
 [1,3,5,10].forEach((k,j)=>add('A'+(j+1),'A',`before: buy open R-${k}, sell close R-1`,e=>true,[-k,'O'],[-1,'C']));
 add('A5','A','hold the report: close R-1 to close R',e=>true,[-1,'C'],[0,'C']);
 const G=[['big up',e=>e.z>=zBig],['up',e=>e.z>=.5&&e.z<zBig],['flat',e=>Math.abs(e.z)<.5],['down',e=>e.z<=-.5&&e.z>-zBig],['big down',e=>e.z<=-zBig]];
 let n=0;for(const[g,sel]of G)for(const h of[1,3,5,20,60]){n++;add('B'+n,'B',`after ${g}: hold ${h}d`,sel,[1+late,'O'],[h+late,'C']);}
 n=0;for(const[g,sel]of[['good',e=>e.z>=zGood],['bad',e=>e.z<=-zGood]])for(const[v,vs]of[['high volume',e=>e.rv>=rvHi],['normal volume',e=>e.rv<rvHi]])for(const h of[5,20]){n++;
  add('C'+n,'C',`${g}, ${v}: hold ${h}d`,e=>sel(e)&&vs(e),[1+late,'O'],[h+late,'C']);}
 add('D1','D','day after big up: close R to close R+1',e=>e.z>=zBig,[0+late,'C'],[1+late,'C']);add('D2','D','day after big down: close R to close R+1',e=>e.z<=-zBig,[0+late,'C'],[1+late,'C']);
 n=2;for(const[g,sel]of[['good',e=>e.z>=zGood],['bad',e=>e.z<=-zGood]])for(const[c,cs]of[['day 2 up',e=>e.d2>0],['day 2 down',e=>e.d2<0]])for(const h of[5,20]){n++;
  add('D'+n,'D',`${g}, ${c}: hold ${h}d from open R+2`,e=>sel(e)&&cs(e),[2+late,'O'],[1+h+late,'C']);}
 return Tst;}
// spreads: [id, name, id of first leg, id of second leg]  (first minus second, on days when both hold something)
const SPREADS=[1,3,5,20,60].map((h,j)=>['B'+(26+j),`big up minus big down: hold ${h}d`,'B'+(1+j),'B'+(21+j)])
 .concat([['C9','good: high minus normal volume, 5d','C1','C3'],['C10','good: high minus normal volume, 20d','C2','C4'],['C11','bad: high minus normal volume, 5d','C5','C7'],['C12','bad: high minus normal volume, 20d','C6','C8']]);
const tstat=v=>{const n=v.length;if(n<20)return{n,m:n?v.reduce((a,b)=>a+b,0)/n:0,t:0};let s=0,q=0;for(const x of v){s+=x;q+=x*x;}const m=s/n,sd=Math.sqrt(Math.max(1e-30,(q-n*m*m)/(n-1)));return{n,m,t:m/sd*Math.sqrt(n)};};
// summary of a daily series D (NaN where nothing is held): per period and for the periods listed in `pool` together
function summarize(D,pool=[1,2]){const v=[[],[],[]],all=[];for(let t=0;t<T;t++){const x=D[t];if(x!==x)continue;const p=per(t);if(p<0)continue;v[p].push(x);if(pool.includes(p))all.push(x);}return{p:v.map(tstat),pool:tstat(all)};}
// run the event tests: one number per day per test (average abnormal return of everything the test holds that day)
function runEvents(P,E,tests,pool=[1,2]){const res={},daily={};
 for(const ts of tests){const sum=new Float64Array(T),cnt=new Int32Array(T),last=new Int32Array(P.S.length).fill(-1),tr=[[],[],[]];
  for(const e of E){if(!ts.sel(e))continue;const s=P.S[e.i],tin=e.r+ts.en[0],tout=Math.min(e.r+ts.ex[0],T-1,CUT);if(tin<1||tin>tout)continue;
   let ab=0,raw=1,days=0;const t0=ts.en[1]==='O'?tin:tin+1;
   for(let t=t0;t<=tout;t++){if(t<=last[e.i])continue;const useOn=!(ts.en[1]==='O'&&t===tin),useId=!(ts.ex[1]==='O'&&t===tout);
    let a=0,ok=true;if(useOn){if(s.aOn[t]===s.aOn[t]){a+=s.aOn[t];raw*=1+s.on[t];}else ok=false;}if(useId&&ok){if(s.aId[t]===s.aId[t]){a+=s.aId[t];raw*=1+s.id[t];}else ok=false;}
    if(!ok)continue;sum[t]+=a;cnt[t]++;ab+=a;days++;last[e.i]=t;}
   const p=per(e.r);if(days&&p>=0)tr[p].push([ab,raw-1,e.r,e.i]);}
  const D=nan();let held=0;for(let t=0;t<T;t++)if(cnt[t]){D[t]=sum[t]/cnt[t];held+=cnt[t];}
  daily[ts.id]=D;const trades=tr.map(a=>({n:a.length,ab:a.length?a.reduce((x,y)=>x+y[0],0)/a.length:0,raw:a.length?a.reduce((x,y)=>x+y[1],0)/a.length:0}));
  const allTr=[].concat(...pool.map(p=>tr[p]));
  res[ts.id]={id:ts.id,fam:ts.fam,name:ts.name,...summarize(D,pool),trades,list:allTr,tradesPool:{n:allTr.length,ab:allTr.length?allTr.reduce((x,y)=>x+y[0],0)/allTr.length:0,raw:allTr.length?allTr.reduce((x,y)=>x+y[1],0)/allTr.length:0}};}
 for(const[id,name,a,b]of SPREADS){if(!daily[a]||!daily[b])continue;const D=nan();for(let t=0;t<T;t++)if(daily[a][t]===daily[a][t]&&daily[b][t]===daily[b][t])D[t]=daily[a][t]-daily[b][t];daily[id]=D;res[id]={id,fam:id[0],name,...summarize(D,pool),spread:true};}
 return{res,daily};}
// pass marks from PLAN.md section 5, mark 1 (strict) and the softer count
const strict=(r,a=1,b=2)=>Math.sign(r.p[a].t)===Math.sign(r.p[b].t)&&Math.abs(r.p[a].t)>=2&&Math.abs(r.p[b].t)>=2&&Math.abs(r.pool.t)>=3.5;
const soft=(r,a=1,b=2)=>Math.sign(r.p[a].t)===Math.sign(r.p[b].t)&&Math.abs(r.p[a].t)>=2&&Math.abs(r.p[b].t)>=2;
const loadEvents=()=>JSON.parse(fs.readFileSync(path.join(DD,'events.json')));
const LISTA=Q.U.stock,LISTB=X.listB;
const bp=x=>(x*1e4).toFixed(1),pc=x=>(x*100).toFixed(2),f2=x=>x.toFixed(2);
module.exports={Q,C,T,idx,per,nan,stock,panel,sigma,relvol,reactionIndex,events,eventTests,SPREADS,tstat,summarize,runEvents,strict,soft,loadEvents,LISTA,LISTB,bp,pc,f2,setCut,setPeriods,DD};
