// stress: costs x1/x2/x3, delay 0/1/2, next-close, drop best year, drop best 1% of days, per sample
const S=require('./tmp_sk_rotation_lib.js'),{Q}=S;
const samples=[
 {nm:'ETF04',from:20041001,m:{SPY:'SPY',EFA:'EFA',EEM:'EEM',AGG:'AGG',IEF:'IEF'}},
 {nm:'FUND96',from:19960701,m:{SPY:'VFINX',EFA:'VGTSX',EEM:'VEIEX',AGG:'VFITX',IEF:'VFITX'}},
 {nm:'LONG87',from:19870601,m:{SPY:'VFINX',EFA:'VTRIX',EEM:null,AGG:'VUSTX',IEF:'VUSTX'}},
 {nm:'LONG84',from:19840601,m:{SPY:'VFINX',EFA:'VTRIX',EEM:null,AGG:'VWESX',IEF:'VWESX'}}];
const M=(s,a)=>[...new Set(a.map(x=>s.m[x]).filter(Boolean))];
const cands=s=>({c1:{risky:[s.m.SPY],canary:M(s,['SPY','EFA','EEM','AGG']),safe:s.m.IEF},c2:{risky:M(s,['SPY','EFA','EEM']),canary:M(s,['SPY','EFA','EEM','AGG']),safe:s.m.IEF,pick:'top1'},c3:{risky:[s.m.SPY],canary:M(s,['SPY','EFA','EEM','AGG']),safe:null}});
module.exports={samples,M,cands};
if(require.main===module){
const dropBestYear=res=>{const by={};for(let i=0;i<res.r.length;i++){const y=Math.floor(res.d[i]/10000);by[y]=(by[y]||1)*(1+res.r[i]);}let b=null;for(const y in by)if(b===null||by[y]>by[b])b=y;const r=[],d=[];for(let i=0;i<res.r.length;i++)if(Math.floor(res.d[i]/10000)!=b){r.push(res.r[i]);d.push(res.d[i]);}return{y:b,ret:by[b]-1,res:{r:Float64Array.from(r),d:Int32Array.from(d)}};};
const dropBestDays=(res,frac)=>{const o=[...res.r].map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]),kill=new Set(o.slice(0,Math.round(res.r.length*frac)).map(z=>z[1]));const r=[],d=[];for(let i=0;i<res.r.length;i++)if(!kill.has(i)){r.push(res.r[i]);d.push(res.d[i]);}return{r:Float64Array.from(r),d:Int32Array.from(d)};};
const f=st=>`${st.sharpe.toFixed(2)}/${st.cagr.toFixed(1)}%`;
for(const s of samples){const from=s.from,hs=Q.hold(s.m.SPY,{from}),h64=Q.run(S.mixW({[s.m.SPY]:.6,[s.m.IEF]:.4}),{from});const hst=Q.stats(hs),h6=Q.stats(h64);
 const hby=dropBestYear(hs),h6y=dropBestYear(h64);
 console.log(`\n=== ${s.nm} from ${from} | hold ${f(hst)} dd ${hst.maxdd} | 60/40 ${f(h6)} dd ${h6.maxdd} | hold w/o best year(${hby.y}) ${f(Q.stats(hby.res))}, w/o best 1% days ${f(Q.stats(dropBestDays(hs,.01)))} | 60/40 w/o best year ${f(Q.stats(h6y.res))}, w/o best 1% days ${f(Q.stats(dropBestDays(h64,.01)))}`);
 const cs=cands(s);for(const k in cs){const p=cs[k];const W=S.gateSk(p),r=Q.run(W,{from}),st=Q.stats(r);
  const c2=Q.stats(Q.run(W,{from,costMult:2})),c3=Q.stats(Q.run(W,{from,costMult:3})),c5=Q.stats(Q.run(W,{from,costMult:5})),cl=Q.stats(Q.run(W,{from,lag:'close'}));
  const d1=Q.stats(Q.run(S.gateSk({...p,delay:1}),{from})),d2=Q.stats(Q.run(S.gateSk({...p,delay:2}),{from})),d5=Q.stats(Q.run(S.gateSk({...p,delay:5}),{from})),d10=Q.stats(Q.run(S.gateSk({...p,delay:10}),{from}));
  const by=dropBestYear(r),bd=Q.stats(dropBestDays(r,.01));
  Q.logTrial('rotation_skeptic',`stress ${k} ${s.nm}`,{from},st);
  console.log(`${k} base ${f(st)} vol ${st.vol} dd ${st.maxdd} to ${r.turnover.toFixed(1)} ex ${r.exposure.toFixed(2)} | cost x2 ${f(c2)} x3 ${f(c3)} x5 ${f(c5)} | next close ${f(cl)} | delay 1 ${f(d1)} 2 ${f(d2)} 5 ${f(d5)} 10 ${f(d10)} | w/o best year (${by.y}, +${(by.ret*100).toFixed(0)}%) ${f(Q.stats(by.res))} | w/o best 1% days ${f(bd)}`);}}
}
