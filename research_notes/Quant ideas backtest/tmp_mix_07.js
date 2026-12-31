// placebos for the lead mix (3 risk classes). (a) leverage timing shuffled by month, (b) static average weights, (c) random static mixes
const {Q,mix,strip,go,S,line}=require('./tmp_mix_lib.js');
const C=Q.cal(),T=C.length;let seed=12345;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
function test(slots,from,label){const ro={from},stk=Q.hold(slots[0].syms[slots[0].syms.length-1],ro);
 const W1=mix({slots,mode:'invvol',volN:60}),Wt=mix({slots,mode:'invvol',volN:60,tv:.10,cap:2});const L=Wt.__lev,syms=Object.keys(strip(W1));
 const real=Q.stats(Q.run(strip(Wt),ro)),one=Q.stats(Q.run(strip(W1),ro));
 // month blocks from 'from'
 const t0=C.findIndex(d=>d>=from);const blocks=[];let s=t0;for(let t=t0+1;t<=T;t++)if(t===T||Math.floor(C[t]/100)!==Math.floor(C[t-1]/100)){blocks.push([s,t]);s=t;}
 // (a) shuffle which month gets which leverage
 const sh=[];for(let k=0;k<300;k++){const perm=blocks.map((_,i)=>i);for(let i=perm.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[perm[i],perm[j]]=[perm[j],perm[i]];}
  const W={};for(const y of syms)W[y]=new Float64Array(T);
  blocks.forEach(([a,b],i)=>{const src=blocks[perm[i]];const l=L[src[0]];for(let t=a;t<b;t++)for(const y of syms)W[y][t]=W1[y][t]*(l===l?l:1);});
  sh.push(Q.stats(Q.run(W,ro)).sharpe);}
 sh.sort((a,b)=>a-b);const pct=sh.filter(v=>v<real.sharpe).length/sh.length;
 console.log(label,'| 1x Sharpe',one.sharpe,'| vol-target Sharpe',real.sharpe,'| shuffled-leverage Sharpe: median',sh[150],'5%',sh[15],'95%',sh[285],'| real beats',(pct*100).toFixed(0)+'% of shuffles');
 // (b) static weights = time-average of the inverse-vol weights over the window (uses hindsight for the average: generous to the placebo)
 const avg={};let n=0;for(let t=t0;t<T;t++){n++;for(const y of syms)avg[y]=(avg[y]||0)+W1[y][t];}
 const Ws={};for(const y of syms){Ws[y]=new Float64Array(T);for(let t=0;t<T;t++)Ws[y][t]=W1[y][t]>0||true?avg[y]/n:0;}
 // only hold when the symbol exists
 for(const y of syms){const a=Q.aligned(y);for(let t=0;t<T;t++)if(!(a.x[t]>0))Ws[y][t]=0;}
 const st=Q.run(Ws,ro);console.log('   static average weights',JSON.stringify(Object.fromEntries(syms.map(y=>[y,+(avg[y]/n).toFixed(3)]))),Q.fmt(Q.stats(st)),'vs inverse-vol',Q.fmt(one));
 return{W1,syms,ro,one,stk};}
const E=S(['SPY',2],['TLT',2],['GLD',1],['DBC',1]);const r=test(E,20070101,'ETF 2007-2016');
test(S(['SPY|VFINX',2],['TLT|VUSTX',2]),19870101,'stocks+long bonds 1987-2016');
// (c) random static mixes of the same four ETFs (uniform on the simplex), unlevered, 2007-2016
const sr=[],al=[];for(let k=0;k<400;k++){let e=r.syms.map(()=>-Math.log(rnd())),s=e.reduce((a,b)=>a+b,0);const W={};r.syms.forEach((y,i)=>{W[y]=new Float64Array(T).fill(e[i]/s);});const res=Q.run(W,r.ro);sr.push(Q.stats(res).sharpe);}
sr.sort((a,b)=>a-b);console.log('random static mixes of SPY TLT GLD DBC: Sharpe median',sr[200],'25%',sr[100],'75%',sr[300],'95%',sr[380],'| inverse-vol mix',r.one.sharpe,'beats',(sr.filter(v=>v<r.one.sharpe).length/4).toFixed(0)+'%');
// each asset alone
for(const y of ['SPY','TLT','GLD','DBC'])console.log('  hold',y,Q.fmt(Q.stats(Q.hold(y,r.ro))));
