// Book v1 variants. node book1.js   (dev)   |   YQ_SET=lock node book1.js 20170101   (coordinator, once)
const Q=require('./yq.js'),M=require('./fam/mine.js');const T=Q.cal().length;
function P(sym){const a=Q.aligned(sym),x=a.x,ibs=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++){const r=a.h[t]-a.l[t];ibs[t]=x[t]===x[t]?(r>0?(x[t]-a.l[t])/r:.5):NaN;}return{a,x,h:a.h,ok:a.ok,ibs,rsi2:Q.rsi(x,2),s200:Q.sma(x,200)};}
function rule(sym,v){const p=P(sym),wo=M.washout(),w=new Float64Array(T);let up=0,dip=0,age=0,seed=false;
 for(let t=1;t<T;t++){const x=p.x[t],s=p.s200[t];if(!(x>0)||!(s>0)){w[t]=0;continue;}
  if(v===1)up=x>s?1:0;else{if(!seed){up=x>s?1:0;seed=true;}else if(x>s*1.02)up=1;else if(x<s*0.98)up=0;}
  const own=p.ok[t]===1&&p.ibs[t]<.2&&p.rsi2[t]<20,wsh=wo[t]===1,leave=x>p.h[t-1];
  if(dip){age++;if(leave&&age>=(dip===2?3:1))dip=0;}
  if(!dip){if(v!==4&&own&&!leave){dip=1;age=0;}else if(v>=3&&wsh){dip=2;age=0;}}
  else if(dip===1&&v>=3&&wsh){dip=2;age=0;}
  w[t]=(up||dip)?1:0;}
 return w;}
const build=(v,syms)=>()=>{const W={};for(const s of syms){const w=rule(s,v);for(let t=0;t<T;t++)w[t]/=syms.length;W[s]=w;}return W;};
const holdW=syms=>()=>{const W={};for(const s of syms){const a=Q.aligned(s),w=new Float64Array(T);for(let t=0;t<T;t++)w[t]=a.x[t]>0?1/syms.length:0;W[s]=w;}return W;};
module.exports={rule,build,holdW};
if(require.main===module){const from=+(process.argv[2]||19990101),o={from},B=['SPY','QQQ'];const h=Q.run(holdW(B)(),o);console.log('hold SPY+QQQ      ',Q.fmt(Q.stats(h)));
 for(const v of[1,2,3,4]){const r=Q.run(build(v,B)(),o),al=Q.alpha(r,h);Q.logTrial&&Q.logTrial('book1','V'+v,Q.stats(r));
  console.log('V'+v+' SPY+QQQ        ',Q.fmt(Q.stats(r)),'| expo',r.exposure.toFixed(2),'| alpha',JSON.stringify(al),'| 2x cost Sh',Q.stats(Q.run(build(v,B)(),{...o,costMult:2})).sharpe,'| leak',Q.leak(build(v,B)).mismatches);
  console.log('     ',Q.byPeriod(r,[[19990101,20041231],[20050101,20101231],[20110101,20161231]]).map(p=>`${p.from}: ${p.cagr}%/yr Sh ${p.sharpe} DD ${p.maxdd}`).join(' | '));}
 console.log('     hold by period:',Q.byPeriod(h,[[19990101,20041231],[20050101,20101231],[20110101,20161231]]).map(p=>`${p.from}: ${p.cagr}%/yr Sh ${p.sharpe} DD ${p.maxdd}`).join(' | '));}
