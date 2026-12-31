// 6b. Null distributions for the two-check rule on SPY+QQQ, 2000-2016. Every null keeps time in the market and turnover.
const L=require('./tmp_sk_meanrev_lib.js'),{Q,C,T,f}=L;const FROM=20000101,S=['SPY','QQQ'];
const hold=L.holdBook(S,{from:FROM});const W=L.book(L.twoCheck,S);const real=Q.run(W,{from:FROM}),rs=Q.stats(real),ra=Q.alpha(real,hold);
console.log('REAL',Q.fmt(rs),'alpha',ra.alphaYr,'t',ra.t,'exp',f(real.exposure),'to',f(real.turnover,1));
let i0=0;while(C[i0]<FROM)i0++;const yr=t=>C[t]/10000|0;const yIdx={};for(let t=i0;t<T;t++){const y=yr(t);(yIdx[y]=yIdx[y]||[]).push(t);}
const R=L.rng(20161231);
function rank(name,gen,N){const sh=[],at=[],ex=[],to=[];for(let k=0;k<N;k++){const r=Q.run(gen(),{from:FROM});const st=Q.stats(r);sh.push(st.sharpe);at.push(Q.alpha(r,hold).t);ex.push(r.exposure);to.push(r.turnover);}
 const srt=a=>a.slice().sort((x,y)=>x-y),q=(a,p)=>srt(a)[Math.floor(p*(a.length-1))],m=a=>a.reduce((p,v)=>p+v,0)/a.length;
 console.log(name.padEnd(34),'N',N,'| Sharpe mean',f(m(sh)),'p95',f(q(sh,.95)),'p99',f(q(sh,.99)),'max',f(q(sh,1)),'| alpha-t mean',f(m(at)),'p95',f(q(at,.95)),'p99',f(q(at,.99)),'max',f(q(at,1)),'| beat real: Sharpe',sh.filter(v=>v>=rs.sharpe).length,'alpha-t',at.filter(v=>v>=ra.t).length,'| exp',f(m(ex)),'to',f(m(to),1));
 Q.logTrial('sk_meanrev_null',name,{N},{sharpe:+m(sh).toFixed(3),t:+m(at).toFixed(2),n:N});return{sh,at};}
// A. within each year, rotate the whole weight path (both symbols together) by a random number of days
const genA=()=>{const o={};for(const s of S)o[s]=new Float64Array(T);for(const y in yIdx){const ix=yIdx[y],n=ix.length,sh=1+Math.floor(R()*(n-1));for(let j=0;j<n;j++)for(const s of S)o[s][ix[(j+sh)%n]]=W[s][ix[j]];}return o;};
rank('A same-year rotation',genA,1000);
// trades list per symbol
function spells(w){const out=[];let s=-1;for(let t=i0;t<T;t++){if(w[t]>0&&s<0)s=t;if(s>=0&&(!(w[t]>0)||t===T-1)){out.push([s,t-s]);s=-1;}}return out;}
const SP={};for(const s of S)SP[s]=spells(W[s]);console.log('trades since 2000:',S.map(s=>s+' '+SP[s].length).join(', '));
// state variables on each symbol
const A={},vol={},dn={},ib={};for(const s of S){const a=Q.aligned(s);A[s]=a;const r=Q.ret(a.x,1);vol[s]=Q.std(r,20);dn[s]=new Uint8Array(T);ib[s]=new Float64Array(T);for(let t=1;t<T;t++){dn[s][t]=a.x[t]<a.x[t-1]?1:0;const rg=a.h[t]-a.l[t];ib[s][t]=rg>0?(a.x[t]-a.l[t])/rg:.5;}}
function relocate(pool){return()=>{const o={};for(const s of S){const w=new Float64Array(T);for(const [st,len] of SP[s]){const cands=pool(s,st);let placed=false;for(let tr=0;tr<60&&!placed;tr++){const c=cands[Math.floor(R()*cands.length)];let free=true;for(let j=c-1;j<=c+len&&j<T;j++)if(w[j]>0){free=false;break;}if(free){for(let j=c;j<c+len&&j<T;j++)w[j]=.5;placed=true;}}}o[s]=w;}return o;};}
// B. each trade moved to a random day of the same year
const poolB=(s,st)=>yIdx[yr(st)];rank('B same-year random start',relocate(poolB),1000);
// C. same year AND same volatility state: 20-day realised vol within +-20% of the vol on the real entry day
const cacheC={};const poolC=(s,st)=>{const k=s+st;if(cacheC[k])return cacheC[k];const v=vol[s][st];const p=yIdx[yr(st)].filter(t=>vol[s][t]>v*.8&&vol[s][t]<v*1.25);return cacheC[k]=p.length>5?p:yIdx[yr(st)];};rank('C same year + same 20d vol',relocate(poolC),1000);
// D. same year, start on any down close (close below the previous close)
const cacheD={};const poolD=(s,st)=>{const k=s+yr(st);return cacheD[k]||(cacheD[k]=yIdx[yr(st)].filter(t=>dn[s][t]));};rank('D same year, any down close',relocate(poolD),1000);
// E. same year, start on a down close that also closed in the lower half of its range (a milder dip)
const cacheE={};const poolE=(s,st)=>{const k=s+yr(st);return cacheE[k]||(cacheE[k]=yIdx[yr(st)].filter(t=>dn[s][t]&&ib[s][t]<.5));};rank('E same year, down + IBS<0.5',relocate(poolE),1000);
// F. same year + same vol + down close
const cacheF={};const poolF=(s,st)=>{const k=s+st;if(cacheF[k])return cacheF[k];const v=vol[s][st];const p=yIdx[yr(st)].filter(t=>dn[s][t]&&vol[s][t]>v*.8&&vol[s][t]<v*1.25);return cacheF[k]=p.length>5?p:poolD(s,st);};rank('F same year + vol + down close',relocate(poolF),1000);
