// placebo for the inverse-vol WEIGHTS: each month gets the weights of a random other month (same set of weights, wrong timing)
const {Q,mix,strip,S}=require('./tmp_mix_lib.js');
const C=Q.cal(),T=C.length;let seed=777;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
function test(slots,from,label,to=99999999){const ro={from,to};const W1=strip(mix({slots,mode:'invvol',volN:60})),syms=Object.keys(W1);const real=Q.stats(Q.run(W1,ro));
 const t0=C.findIndex(d=>d>=from);const blocks=[];let s=t0;for(let t=t0+1;t<=T;t++)if(t===T||Math.floor(C[t]/100)!==Math.floor(C[t-1]/100)){blocks.push([s,t]);s=t;}
 const sh=[];for(let k=0;k<300;k++){const perm=blocks.map((_,i)=>i);for(let i=perm.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[perm[i],perm[j]]=[perm[j],perm[i]];}
  const W={};for(const y of syms)W[y]=new Float64Array(T);blocks.forEach(([a,b],i)=>{const src=blocks[perm[i]][1]-1;for(let t=a;t<b;t++)for(const y of syms)W[y][t]=W1[y][src];});
  sh.push(Q.stats(Q.run(W,ro)).sharpe);}
 sh.sort((a,b)=>a-b);
 // static = average weights
 const avg={};let n=0;for(let t=t0;t<T;t++){n++;for(const y of syms)avg[y]=(avg[y]||0)+W1[y][t];}const Ws={};for(const y of syms)Ws[y]=new Float64Array(T).fill(avg[y]/n);const st=Q.stats(Q.run(Ws,ro));
 console.log(label.padEnd(36),'inverse-vol Sharpe',real.sharpe,'vol',real.vol,'dd',real.maxdd,'| static avg weights Sharpe',st.sharpe,'vol',st.vol,'dd',st.maxdd,'| month-shuffled weights: median',sh[150],'5%',sh[15],'95%',sh[285],'| real beats',(sh.filter(v=>v<real.sharpe).length/3).toFixed(0)+'%');
 Q.logTrial('mix','placebo weights '+label,{from},real);}
test(S(['SPY',2],['TLT',2],['GLD',1],['DBC',1]),20070101,'ETF 3-class 2007-2016');
test(S('SPY','TLT','GLD','DBC'),20070101,'ETF RP4 2007-2016');
test(S('SPY','TLT','IEF','GLD','DBC'),20070101,'ETF AW5 2007-2016');
test(S('SPY','TLT'),20030101,'SPY+TLT 2003-2016');
test(S('VFINX','VUSTX'),19870101,'VFINX+VUSTX 1987-2016');
test(S('VFINX','VUSTX'),19870101,'VFINX+VUSTX 1987-1999',19991231);
test(S('VFINX','VUSTX'),20000101,'VFINX+VUSTX 2000-2007',20071231);
test(S('VFINX','VUSTX'),20080101,'VFINX+VUSTX 2008-2016',20161231);
test(S('VFINX','VWESX'),19810101,'VFINX+VWESX 1981-2016');
