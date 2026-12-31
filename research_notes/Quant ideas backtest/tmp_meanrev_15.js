// placebo: every real trade spell is moved to a random start inside the same calendar year (same count, same lengths, same years), 400 repeats
const L=require('./tmp_meanrev_lib.js'),{Q,T,C}=L;const M=require('./fam/meanrev.js');
const from=20000101,S=['SPY','QQQ'];
function spells(w){const out=[];let t0=-1;for(let t=0;t<T;t++){if(w[t]>0&&t0<0)t0=t;if(t0>=0&&(!(w[t]>0)||t===T-1)){out.push([t0,t-t0]);t0=-1;}}return out;}
const yr=t=>Math.floor(C[t]/10000);const byYear={};for(let t=0;t<T-1;t++)(byYear[yr(t)]=byYear[yr(t)]||[]).push(t);
function relocate(w,allow,R){const p=new Float64Array(T);for(const[t0,len]of spells(w)){if(C[t0]<from)continue;const days=byYear[yr(t0)].filter(t=>!allow||allow[t]);if(!days.length)continue;
  for(let k=0;k<60;k++){const s=days[Math.floor(R()*days.length)];let free=true;for(let j=s-1;j<=s+len&&j<T;j++)if(p[j]){free=false;break;}if(free){for(let j=s;j<s+len&&j<T;j++)p[j]=1;break;}}}return p;}
const hb=Q.run({SPY:Float64Array.from(Q.aligned('SPY').x,v=>v>0?.5:0),QQQ:Float64Array.from(Q.aligned('QQQ').x,v=>v>0?.5:0)},{from});
function run(name,dipOf,allowOf,baseOf){const R=L.rng(12345);const real={};const act={};for(const s of S){act[s]=dipOf(s);}
 const mk=(get)=>{const W={};for(const s of S){const d=get(s),b=baseOf?baseOf(s):null;W[s]=d.map((v,t)=>Math.max(v,b?b[t]:0)/S.length);}return W;};
 const r0=Q.run(mk(s=>act[s]),{from}),s0=Q.stats(r0),a0=Q.alpha(r0,hb);const sh=[],cg=[],at=[],ex=[];
 for(let k=0;k<400;k++){const W=mk(s=>relocate(act[s],allowOf?allowOf(s):null,R));const r=Q.run(W,{from}),st=Q.stats(r);sh.push(st.sharpe);cg.push(st.cagr);at.push(Q.alpha(r,hb).t);ex.push(r.exposure);}
 const mean=a=>a.reduce((x,y)=>x+y,0)/a.length,q=(a,p)=>a.slice().sort((x,y)=>x-y)[Math.floor(p*(a.length-1))];
 console.log(`${name}: real Sharpe ${s0.sharpe} cagr ${s0.cagr} alpha-t ${a0.t} exp ${r0.exposure.toFixed(2)} | placebo Sharpe mean ${mean(sh).toFixed(3)} 5%..95% ${q(sh,.05).toFixed(2)}..${q(sh,.95).toFixed(2)} max ${q(sh,1).toFixed(2)}; cagr mean ${mean(cg).toFixed(2)} 95% ${q(cg,.95).toFixed(2)}; alpha-t mean ${mean(at).toFixed(2)}; exp ${mean(ex).toFixed(2)} | share of placebos >= real: Sharpe ${(sh.filter(v=>v>=s0.sharpe).length/400).toFixed(4)}, cagr ${(cg.filter(v=>v>=s0.cagr).length/400).toFixed(4)}`);}
const P=s=>{const a=Q.aligned(s),x=a.x,ibs=new Float64Array(T);for(let t=0;t<T;t++){const r=a.h[t]-a.l[t];ibs[t]=r>0?(x[t]-a.l[t])/r:.5;}return{a,x,h:a.h,ok:a.ok,ibs,rsi2:Q.rsi(x,2),s5:Q.sma(x,5),s200:Q.sma(x,200)};};
const two=s=>{const p=P(s);return L.pos(t=>p.ok[t]&&p.ibs[t]<.2&&p.rsi2[t]<20,t=>p.x[t]>p.h[t-1]);};
const one=s=>{const p=P(s);return L.pos(t=>p.ok[t]&&p.ibs[t]<.2,t=>p.x[t]>p.h[t-1]);};
const con=s=>{const p=P(s);return L.pos(t=>p.ok[t]&&p.rsi2[t]<10&&p.x[t]>p.s200[t],t=>p.x[t]>p.s5[t]);};
const up=s=>{const p=P(s);return Float64Array.from(p.x,(v,t)=>v>p.s200[t]?1:0);};
run('two_check',two);run('one_check',one);
run('connors (placebo spells start only on days above the 200d)',con,s=>up(s));
// hybrid: only the below-200d dip spells are relocated, among below-200d days of the same year; trend part kept
run('trend_or_dip (dip spells below 200d relocated among below-200d days)',s=>{const d=two(s),u=up(s);return d.map((v,t)=>u[t]?0:v);},s=>up(s).map(v=>v?0:1),s=>up(s));
