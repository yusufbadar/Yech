// null A: random gates with the same time in the market and the same persistence (16-state Markov chain fitted to the real joint ON/OFF pattern of the four lookbacks).
// The IEF-is-rising filter of the safe leg is kept REAL, so only the stock-timing information is randomised.
const S=require('./tmp_sk_rotation_lib.js'),{Q}=S,{samples,cands}=require('./tmp_sk_rotation_02.js');
const C=Q.cal(),T=C.length,LOOKS=S.LOOKS;const N=+process.argv[2]||400;
function realStates(p){const need=[...new Set([...p.canary,...(p.safe?[p.safe]:[])])],P={},R={};for(const s of need){P[s]=S.priceOf(s);R[s]=LOOKS.map(L=>S.retN(P[s],L));}
 const st=new Int8Array(T).fill(-1);for(let t=0;t<T;t++){let ok=true;for(const s of need)for(let k=0;k<4;k++)if(!(R[s][k][t]===R[s][k][t]))ok=false;if(!ok)continue;let v=0;for(let k=0;k<4;k++){let on=true;for(const s of p.canary)if(!(R[s][k][t]>0))on=false;if(on)v|=1<<k;}st[t]=v;}return{st,R};}
function weightsFrom(st,R,p){const D={[p.risky[0]]:new Float64Array(T)};if(p.safe)D[p.safe]=new Float64Array(T);for(let t=0;t<T;t++){if(st[t]<0)continue;for(let k=0;k<4;k++){if(st[t]>>k&1)D[p.risky[0]][t]+=.25;else if(p.safe&&R[p.safe][k][t]>0)D[p.safe][t]+=.25;}}
 const W={};for(const s in D){const w=new Float64Array(T);let sum=0;for(let t=0;t<T;t++){sum+=D[s][t];if(t>=21)sum-=D[s][t-21];w[t]=t>=20?sum/21:0;}W[s]=w;}return W;}
for(const s of samples){const from=s.from,cc=cands(s);const hs=Q.hold(s.m.SPY,{from});
 for(const k of ['c1','c3']){const p=cc[k],{st,R}=realStates(p);let t0=0;while(st[t0]<0)t0++;
  // sanity: weights from states reproduce the candidate
  const Wr=weightsFrom(st,R,p),Wc=S.gateSk(p);let dif=0;for(const x in Wc)for(let t=0;t<T;t++)dif=Math.max(dif,Math.abs(Wc[x][t]-Wr[x][t]));
  const rr=Q.run(Wr,{from}),real=Q.stats(rr),ra=Q.alpha(rr,hs);
  // transition counts
  const tr=Array.from({length:16},()=>new Float64Array(16));for(let t=t0+1;t<T;t++)tr[st[t-1]][st[t]]++;const rows=tr.map(r=>{const n=r.reduce((a,b)=>a+b,0);return n?Array.from(r,v=>v/n):null;});
  const stat=new Float64Array(16);for(let t=t0;t<T;t++)stat[st[t]]++;
  const draw=pr=>{let u=S.rnd(),i=0;for(;i<pr.length-1;i++){u-=pr[i];if(u<0)break;}return i;};
  const sh=[],cg=[],at=[],ex=[],to=[];for(let i=0;i<N;i++){const z=new Int8Array(T).fill(-1);let cur=draw(Array.from(stat,v=>v/(T-t0)));for(let t=t0;t<T;t++){z[t]=cur;cur=draw(rows[cur]||rows[0]);}
   const W=weightsFrom(z,R,p),r=Q.run(W,{from}),q=Q.stats(r);sh.push(q.sharpe);cg.push(q.cagr);at.push(Q.alpha(r,hs).t);ex.push(r.exposure);to.push(r.turnover);}
  const sh2=[],cg2=[],at2=[],to2=[];const n=T-t0;for(let i=0;i<N;i++){const kk=252+Math.floor(S.rnd()*(n-504));const z=new Int8Array(T).fill(-1);for(let t=t0;t<T;t++)z[t]=st[t0+((t-t0-kk)%n+n)%n];const W=weightsFrom(z,R,p),r=Q.run(W,{from}),q=Q.stats(r);sh2.push(q.sharpe);cg2.push(q.cagr);at2.push(Q.alpha(r,hs).t);to2.push(r.turnover);}
  const rank=(a,v)=>a.filter(x=>x>=v).length/a.length,mean=a=>a.reduce((x,y)=>x+y,0)/a.length,pc=(a,q)=>[...a].sort((x,y)=>x-y)[Math.floor(q*a.length)];
  Q.logTrial('rotation_skeptic',`null markov ${k} ${s.nm} (${N} random gates)`,{N},{sharpe:+mean(sh).toFixed(3),t:null,n:N});
  console.log(`${s.nm} ${k}: rebuild-from-states max diff ${dif.toExponential(1)} | real Sharpe ${real.sharpe} CAGR ${real.cagr}% alpha-t ${ra.t} turnover ${rr.turnover.toFixed(1)} exposure ${rr.exposure.toFixed(2)} | ${N} random gates: turnover ${mean(to).toFixed(1)} exposure ${mean(ex).toFixed(2)}; Sharpe mean ${mean(sh).toFixed(2)} 5th ${pc(sh,.05).toFixed(2)} median ${pc(sh,.5).toFixed(2)} 95th ${pc(sh,.95).toFixed(2)} max ${Math.max(...sh).toFixed(2)}; share >= real: Sharpe ${(rank(sh,real.sharpe)*100).toFixed(1)}%, CAGR ${(rank(cg,real.cagr)*100).toFixed(1)}%, alpha-t ${(rank(at,ra.t)*100).toFixed(1)}%\n      time-shifted gates (exact run structure, turnover ${mean(to2).toFixed(1)}): Sharpe mean ${mean(sh2).toFixed(2)} 95th ${pc(sh2,.95).toFixed(2)} max ${Math.max(...sh2).toFixed(2)}; share >= real: Sharpe ${(rank(sh2,real.sharpe)*100).toFixed(1)}%, CAGR ${(rank(cg2,real.cagr)*100).toFixed(1)}%, alpha-t ${(rank(at2,ra.t)*100).toFixed(1)}%`);}}
