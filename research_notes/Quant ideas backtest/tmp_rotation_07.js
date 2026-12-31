// does RANKING add anything? top-k by momentum vs random k with the same absolute-momentum filter (tranched 21)
const L=require('./tmp_rotation_lib.js'),S=require('./tmp_rotation_strats.js'),{tr}=require('./tmp_rotation_04.js'),{Q,mapS,mom,rebFlags,holdW,topK}=L;
// random-k version of rot(): pick k random names each 21 days (per tranche approximated by daily decisions with a slowly changing random score)
function rotRandom(p,seed){let s=seed*2654435761>>>0;const rnd=()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};
 const R=p.risky.map(x=>mapS(x,p.fund)),k=p.k,kind=p.mom,mr=R.map(x=>mom(x,kind)),safe=mapS(p.safe,p.fund),ms=mom(safe,kind),T=Q.cal().length;const all=[...new Set([...R,safe])];
 // random scores redrawn every 21 days, 21 independent phase streams -> tranche average comes for free by averaging 21 phase-shifted monthly portfolios
 const W={};all.forEach(x=>W[x]=new Float64Array(T));
 for(let ph=0;ph<21;ph++){let cur=null;for(let t=0;t<T;t++){if(t%21===ph){const cand=R.map((x,i)=>[x,mr[i][t]]).filter(z=>z[1]===z[1]);if(cand.length>=R.length&&ms[t]===ms[t]){const sh=cand.map(z=>[z,rnd()]).sort((a,b)=>a[1]-b[1]).slice(0,k).map(z=>z[0]);cur={};all.forEach(x=>cur[x]=0);let sf=0;for(const z of sh){if(z[1]>0)cur[z[0]]+=1/k;else sf+=1/k;}if(sf>0&&ms[t]>0)cur[safe]+=sf;}}
   if(cur)for(const x in cur)W[x][t]+=cur[x]/21;}}
 return W;}
const sets={
 EQ3:{risky:['SPY','EFA','EEM'],fromF:19960701,fromE:20041001},
 EQ5:{risky:['SPY','QQQ','IWM','EFA','EEM'],fromE:20041001},
 MA6:{risky:['SPY','IWM','EFA','EEM','VNQ','TLT','HYG'],fromF:19980101,fromE:20080501},
 MA7:{risky:['SPY','EFA','EEM','VNQ','TLT','GLD','DBC'],fromE:20070301},
 SEC9:{risky:['XLF','XLK','XLE','XLV','XLI','XLP','XLY','XLU','XLB'],fromE:20030801},
};
for(const nm in sets){const u=sets[nm];for(const fund of [true,false]){const from=fund?u.fromF:u.fromE;if(!from)continue;const N=u.risky.length;console.log(`\n=== ${nm} ${fund?'FUNDS':'ETFs'} from ${from}: ${u.risky.join(' ')} | safe IEF (abs), tranched`);
  const ew=L.mixW(Object.fromEntries(u.risky.map(s=>[mapS(s,fund),1/N])));const hEW=Q.run(ew,{from});console.log('EW hold'.padEnd(22),Q.fmt(Q.stats(hEW)));
  for(const kind of ['avg','13612W',63,126,252]){
   const all=tr(S.rot({fund,off:'d',risky:u.risky,k:N,mom:kind,safe:'IEF'}));const rAll=Q.run(all,{from}),sAll=Q.stats(rAll);Q.logTrial('rotation',`T21 ${nm} absEW ${kind}`+(fund?'_fund':'_etf'),{from},sAll);
   let line=`${String(kind).padEnd(7)} abs-EW ${sAll.sharpe.toFixed(2)} (${sAll.cagr}%)`;
   for(const k of [1,2,3]){if(k>=N)continue;const W=tr(S.rot({fund,off:'d',risky:u.risky,k,mom:kind,safe:'IEF'}));const r=Q.run(W,{from}),st=Q.stats(r);Q.logTrial('rotation',`T21 ${nm} top${k} ${kind}`+(fund?'_fund':'_etf'),{from},st);
    const rs=[],rc=[];for(let i=1;i<=40;i++){const z=Q.stats(Q.run(rotRandom({fund,risky:u.risky,k,mom:kind,safe:'IEF'},i),{from}));rs.push(z.sharpe);rc.push(z.cagr);}rs.sort((a,b)=>a-b);const mean=rs.reduce((a,b)=>a+b,0)/rs.length,beat=rs.filter(x=>x<st.sharpe).length/rs.length;
    line+=` | top${k} ${st.sharpe.toFixed(2)} (${st.cagr}%, dd ${st.maxdd}, to ${r.turnover.toFixed(0)}) random mean ${mean.toFixed(2)} pctl ${(beat*100).toFixed(0)}`;}
   console.log(line);}}}
