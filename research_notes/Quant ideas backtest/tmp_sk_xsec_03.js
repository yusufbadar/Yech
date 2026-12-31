// survivor-bias diagnostics for candidate 1: is the alpha timing, or a constant tilt to names known (with hindsight) to have won?
const K=require('./tmp_sk_xsec_lib.js'),Q=K.Q;const C=Q.cal(),T=C.length,from=19820101;
const Wf=K.mom1(),W=K.clean(Wf),B=K.ew();const syms=Object.keys(W);const b=Q.run(B,{from}),r=Q.run(W,{from});
const P=[[19820101,19991231],[20000101,20071231],[20080101,20161231],[20000101,20161231],[19820101,20161231]];
const idx=d=>{let t=0;while(t<T&&C[t]<d)t++;return t;};
// A. static tilt: each stock gets its time-average momentum weight over [a,z] (hindsight), spread over the days it was eligible
function staticW(a,z){const ta=idx(a),tz=Math.min(T-1,idx(z+1)-1),S={};const avg={};let tot=0;
 for(const s of syms){let sw=0,el=0;for(let t=ta;t<=tz;t++){if(B[s][t]>0)el++;sw+=W[s][t];}avg[s]=el?sw/el:0;}
 for(const s of syms)S[s]=new Float64Array(T);
 for(let t=ta;t<=tz;t++){let sum=0;for(const s of syms)if(B[s][t]>0)sum+=avg[s];if(!(sum>0))continue;for(const s of syms)if(B[s][t]>0)S[s][t]=avg[s]/sum;}
 return S;}
console.log('A. momentum against EW, and against EW + its own constant tilt (hindsight average weights within the period)');
for(const [a,z] of P){const S=staticW(a,z),s=Q.run(S,{from:a,to:z}),x=K.sub(r,a,z),y=K.sub(b,a,z);const a1=Q.alpha(x,y),a2=Q.alpha(s,y),a3=Q.alpha(x,s),m=K.mreg(x,[y,s]);
 console.log(`  ${a}-${z}: mom vs EW ${a1.alphaYr}(${a1.t}) | constant tilt vs EW ${a2.alphaYr}(${a2.t}) Sh ${Q.stats(s).sharpe} | mom vs constant tilt ${a3.alphaYr}(${a3.t}) | mom vs EW+tilt ${m.alphaYr}(${m.t}) betas ${m.betas}`);}
// B. within-stock demeaned active return of held names
console.log('B. timing only: return of held names minus EW, minus each name\'s own average active return in the period (equal 10% weights)');
{const X=syms.map(s=>Q.aligned(s).x),ewr=new Float64Array(T);const act=syms.map(()=>new Float64Array(T).fill(NaN));
 for(let t=2;t<T;t++){let k=0,sm=0;for(let i=0;i<syms.length;i++)if(B[syms[i]][t-1]>0&&X[i][t]>0&&X[i][t-1]>0){sm+=X[i][t]/X[i][t-1]-1;k++;}if(!k)continue;ewr[t]=sm/k;for(let i=0;i<syms.length;i++)if(B[syms[i]][t-1]>0&&X[i][t]>0&&X[i][t-1]>0)act[i][t]=X[i][t]/X[i][t-1]-1-ewr[t];}
 for(const [a,z] of P){const ta=Math.max(2,idx(a)),tz=Math.min(T-1,idx(z+1)-1);const mu=act.map(v=>{let s=0,k=0;for(let t=ta;t<=tz;t++)if(v[t]===v[t]){s+=v[t];k++;}return k?s/k:0;});
  let n=0,sr=0,sq=0,st=0,st2=0;for(let t=ta;t<=tz;t++){let raw=0,tim=0,k=0;for(let i=0;i<syms.length;i++){const w=W[syms[i]][t-1];if(w>0&&act[i][t]===act[i][t]){raw+=act[i][t];tim+=act[i][t]-mu[i];k++;}}if(!k)continue;raw/=k;tim/=k;n++;sr+=raw;sq+=raw*raw;st+=tim;st2+=tim*tim;}
  const mr=sr/n,sdr=Math.sqrt(sq/n-mr*mr),mt=st/n,sdt=Math.sqrt(st2/n-mt*mt);
  console.log(`  ${a}-${z}: raw active ${(mr*252*100).toFixed(2)}%/yr t ${(mr/sdr*Math.sqrt(n)).toFixed(2)} | timing part ${(mt*252*100).toFixed(2)}%/yr t ${(mt/sdt*Math.sqrt(n)).toFixed(2)} | so constant-tilt part ${((mr-mt)*252*100).toFixed(2)}%/yr`);}}
// C. control for the high-volatility survivor effect: EW + the highest-volatility fifth (252-day), monthly
console.log('C. momentum against EW + highest-volatility fifth of the list');
{const X=syms.map(s=>Q.aligned(s).x),V=X.map(x=>Q.std(Q.ret(x,1),252)),H={};syms.forEach(s=>H[s]=new Float64Array(T));let cur=[];
 for(let t=1;t<T;t++){if(Math.floor(C[t]/100)!==Math.floor(C[t-1]/100)){const q=[];for(let i=0;i<syms.length;i++)if(V[i][t]===V[i][t]&&B[syms[i]][t]>0)q.push([V[i][t],i]);q.sort((a,b)=>b[0]-a[0]);cur=q.length>=20?q.slice(0,Math.round(q.length/5)).map(z=>z[1]):[];}for(const i of cur)H[syms[i]][t]=1/cur.length;}
 const h=Q.run(H,{from});console.log('  high-vol fifth:',K.line('hv',h,b));
 for(const [a,z] of P){const x=K.sub(r,a,z),y=K.sub(b,a,z),hh=K.sub(h,a,z),m=K.mreg(x,[y,hh]);console.log(`  ${a}-${z}: mom alpha vs EW+highvol ${m.alphaYr}(${m.t}) betas ${m.betas}`);}}
// D. take out the names that hindsight says became giants, and E. other universe cuts
console.log('D/E. same rule on cut-down lists (benchmark = EW of the same cut-down list); alpha %/yr (t): full | 82-99 | 00-07 | 08-16 | 00-16');
const have=K.LIST.filter(s=>Q.load(s)&&Q.load(s).n>0);
function cutRun(nm,list,N){const w=K.clean(K.mom1({list,N})),e=K.ew(list),x=Q.run(w,{from}),y=Q.run(e,{from});const f=(a,z)=>{const A=Q.alpha(K.sub(x,a,z),K.sub(y,a,z));return `${A.alphaYr}(${A.t})`;};
 console.log(`  ${nm.padEnd(44)} n=${list.length} N=${N} Sh ${Q.stats(x).sharpe} vs ${Q.stats(y).sharpe} | ${f(19820101,20161231)} | ${f(19820101,19991231)} | ${f(20000101,20071231)} | ${f(20080101,20161231)} | ${f(20000101,20161231)}`);Q.logTrial('sk_xsec','cut '+nm,{N},Q.stats(x));}
const giants='AAPL MSFT NVDA AMZN GOOGL META TSLA NFLX AVGO'.split(' ');
cutRun('all',have,10);
cutRun('without 9 mega-winners (AAPL..AVGO)',have.filter(s=>!giants.includes(s)),10);
const tech='AAPL MSFT NVDA AMZN GOOGL META TSLA AMD INTC CSCO ORCL IBM QCOM MU TXN ADBE CRM NFLX AVGO PYPL SHOP BABA'.split(' ');
cutRun('without all tech/internet',have.filter(s=>!tech.includes(s)),8);
cutRun('tech/internet only',have.filter(s=>tech.includes(s)),4);
const old=have.filter(s=>Q.load(s).d[0]<=19811231);cutRun('listed by 1981 (old names)',old,6);
cutRun('listed after 1981',have.filter(s=>Q.load(s).d[0]>19811231),5);
// lifetime winners: top third of names by full-sample active return vs EW (pure hindsight) removed
{const X=have.map(s=>Q.aligned(s).x);const g=have.map((s,i)=>{let a=0,k=0;for(let t=253;t<T;t++)if(X[i][t]>0&&X[i][t-1]>0&&B[s][t-1]>0){a+=Math.log(X[i][t]/X[i][t-1]);k++;}return[a/k*252,s];}).sort((a,b)=>b[0]-a[0]);
 const top=g.slice(0,Math.round(g.length/3)).map(z=>z[1]);console.log('  top third by lifetime growth:',top.join(' '));
 cutRun('without top third lifetime growers',have.filter(s=>!top.includes(s)),7);cutRun('only top third lifetime growers',top,4);}
