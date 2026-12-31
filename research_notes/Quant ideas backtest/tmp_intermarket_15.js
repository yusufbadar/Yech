// Battery for the side candidates: gold on falling 10y yield (ensemble), commodities on weak dollar, long bonds on steep curve. Plus any-1-of-3 and step variants of the composite.
const L=require('./tmp_intermarket_lib.js');const {Q,X,ratio,diff,above,below,up,down,not,ev,bin,delay,T,C,per,z0,placebo}=L;
const lagx=s=>delay(X(s),1);const tnx=X('^TNX'),slope=diff('^TNX','^IRX'),dxy=lagx('DX-Y.NYB');
const vote=(arr)=>{const w=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++){let s=0,ok=true;for(const a of arr){if(!(a[t]===a[t])){ok=false;break;}s+=a[t];}if(ok)w[t]=s/arr.length;}return w;};
const P4=[[19860101,19991231],[20000101,20071231],[20080101,20121231],[20130101,20161231]];
function full(name,sig,sym,from,P=P4){const e=ev(name,{},sig,sym,{quiet:true,from});const d1=ev(name+'_d1',{},delay(sig,1),sym,{quiet:true,from});const pl=placebo(e.W,e.from,300,3);
 console.log(`${name} ${sym} ${e.from}: ${Q.fmt(e.s)} | hold ${Q.fmt(e.hs)} | alpha ${e.al.alphaYr}%/yr t ${e.al.t} beta ${e.al.beta} | 2x costs Sh ${e.r2.sharpe} | exposure ${e.r.exposure.toFixed(2)} turnover ${e.r.turnover.toFixed(1)} | delay1 Sh ${d1.s.sharpe} t ${d1.al.t} | placebo median ${pl.median} p95 ${pl.p95} beat ${pl.pctBeat}%`);
 const rp=Q.byPeriod(e.r,P),hp=Q.byPeriod(e.h,P);console.log('   periods rule/hold Sharpe (cagr): '+rp.map((p,i)=>p.sharpe!==undefined?`${String(p.from).slice(0,4)}-${String(p.to).slice(2,4)} ${p.sharpe}/${hp[i].sharpe} (${p.cagr}/${hp[i].cagr})`:'').filter(x=>x).join('  '));return e;}
console.log('=== GOLD: share of 60/120/180-day lookbacks with the 10y yield lower');
const gsig=vote([down(tnx,60),down(tnx,120),down(tnx,180)]);
for(const s of ['GLD','SLV','GDX','FSAGX'])full('gold_yield3',gsig,s);
full('gold_yield3 or-own-trend',bin(t=>gsig[t]===gsig[t]?gsig[t]>=2/3:NaN),'GLD');
console.log('=== COMMODITIES: dollar index (yesterday) below its 200-day average');
const dsig=below(dxy,200);for(const s of ['DBC','PCRIX','USO','GLD','EEM','XLE','XLB'])full('weak_dollar200',dsig,s);
console.log('=== LONG BONDS: 10y minus 3m above 2 points');
const ssig=bin(t=>slope[t]===slope[t]?slope[t]>2:NaN);for(const s of ['TLT','IEF','VUSTX','VFITX'])full('steep2',ssig,s,s==='VUSTX'?19870601:0);
{// longer look with the 10y yield itself: change in yield over next day when steep vs not, 1980-2016 (duration-neutral check)
 const t10=X('^TNX');let a=0,na=0,b=0,nb=0;for(let t=300;t<T-2;t++){if(ssig[t]!==ssig[t])continue;const dy=t10[t+2]-t10[t+1];if(ssig[t]){a+=dy;na++;}else{b+=dy;nb++;}}console.log(`   10y yield change per year 1981-2016: when steep ${(a/na*252).toFixed(2)} pts (${na} days), otherwise ${(b/nb*252).toFixed(2)} pts (${nb} days)`);}
