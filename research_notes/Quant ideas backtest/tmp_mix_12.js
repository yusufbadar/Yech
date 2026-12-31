// long-history twins of the frozen candidates (old funds stand in), sub-periods, bond scenarios, full sample 2x costs
const Q=require('./yq.js');const M=require('./fam/mix.js');const C=Q.cal(),T=C.length,idx=new Map();for(let t=0;t<T;t++)idx.set(C[t],t);
const from=19870101,ro={from},stk=Q.hold('VFINX',ro),P=[[19870101,19991231],[20000101,20071231],[20080101,20161231]];
const b64=Q.run(M.research.sixtyFortyLong(),ro);
const BOND=new Set(['TLT','IEF','VUSTX','VFITX']);
function adj(W,r,k){const cs=Q.cash(),ex={};for(const s in W)if(BOND.has(s)){const a=Q.aligned(s);let m=0,n=0;for(let t=1;t<T;t++)if(C[t]>=r.d[0]&&W[s][t-1]>0&&a.x[t-1]>0){m+=a.x[t]/a.x[t-1]-1-cs[t];n++;}ex[s]=n?m/n:0;}
 const out=Float64Array.from(r.r);for(let i=0;i<out.length;i++){const t=idx.get(r.d[i]);for(const s in ex)out[i]-=k*ex[s]*(W[s][t-1]||0);}return{r:out,d:r.d};}
const pr=(n,r)=>console.log(n.padEnd(28),Q.fmt(Q.stats(r)),'|',Q.byPeriod(r,P).map(p=>`${String(p.from).slice(0,4)}-${String(p.to).slice(2,4)}: ${p.cagr}% Sh ${p.sharpe} dd ${p.maxdd}`).join(' | '));
pr('hold VFINX',stk);pr('60/40 long',b64);
const L={'rp3 1x long':M.research.rp3Long(false),'rp3 tv10 long':M.research.rp3Long(true),'allweather fixed long':M.research.awLong(),'stocks+long bonds invvol':M.research.sbLong()};
for(const n in L){const W=L[n],r=Q.run(W,ro);pr(n,r);console.log('    alpha vs stocks',JSON.stringify(Q.alpha(r,stk)),'| vs 60/40',JSON.stringify(Q.alpha(r,b64)),'| costs x2 Sharpe',Q.stats(Q.run(W,{...ro,costMult:2})).sharpe,'| turnover',r.turnover.toFixed(2));
 for(const k of [.5,1]){const a=adj(W,r,k);console.log(`    bonds earn ${k===1?'only T-bills':'half their excess'}:`,Q.fmt(Q.stats(a)),'alpha vs stocks',JSON.stringify(Q.alpha(a,stk)));}
 Q.logTrial('mix','FINAL long '+n,{from},Q.stats(r));}
// ETF era bond scenarios for the four frozen candidates
console.log('--- ETF era 2007-2016, bond scenarios');const spy=Q.hold('SPY',{from:20070101});
for(const c of M.candidates){const W=c.build(),r=Q.run(W,{from:20070101});console.log(c.name.padEnd(22),[0,.5,1].map(k=>{const a=adj(W,r,k),s=Q.stats(a);return `bonds-${k*100}%: ${s.cagr}% Sh ${s.sharpe} alpha t ${Q.alpha(a,spy).t}`;}).join(' | '));}
// yearly returns of the lead vs SPY
{const W=M.candidates[0].build(),r=Q.run(W,{from:20070101});const y=(x)=>{const m=new Map();for(let i=0;i<x.r.length;i++){const k=Math.floor(x.d[i]/10000);m.set(k,(m.get(k)??1)*(1+x.r[i]));}return m;};const a=y(r),b=y(spy);console.log('year: mix_rp3_1x / SPY  ',[...a.keys()].map(k=>`${k}: ${((a.get(k)-1)*100).toFixed(1)} / ${((b.get(k)-1)*100).toFixed(1)}`).join(' | '));}
