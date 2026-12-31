// E8: placebo. Keep each market's trend on/off series (same time in market, same streak lengths) but slide it in time by a random amount, 300 times.
const L=require('./tmp_trend_lib.js');const {Q,basket,SL,H}=L;
const B10=[SL.US,SL.SM,SL.INTL,SL.EM,SL.REIT,SL.LT,SL.IT,SL.CORP,SL.GOLD,SL.CMD];const VOL={tv:.10,n:20,cap:2};const from=19870601;
let seed=12345;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
function shifted(sym,s){let t0=0;while(t0<s.length&&s[t0]!==s[t0])t0++;const len=s.length-t0;if(len<600)return s;const k=252+Math.floor(rnd()*(len-504));const o=new Float64Array(s.length).fill(NaN);for(let i=0;i<len;i++)o[t0+i]=s[t0+(i+k)%len];return o;}
const cases={'C1 volsized':{mode:'lf',avail:1,vol:VOL,rband:.2},'C2 equal':{mode:'lf',avail:1}};
for(const nm in cases){const o=cases[nm];H.hook=null;const twin=Q.run(basket(B10,'sma',200,{hold:1,avail:1,vol:o.vol,rband:o.rband}),{from});
 const real=Q.run(basket(B10,'smab',[200,.02],o),{from}),rs=Q.stats(real),ra=Q.alpha(real,twin);
 const sh=[],al=[],dd=[],ex=[];H.hook=shifted;for(let i=0;i<300;i++){const r=Q.run(basket(B10,'smab',[200,.02],o),{from}),st=Q.stats(r);sh.push(st.sharpe);dd.push(st.maxdd);al.push(Q.alpha(r,twin).alphaYr);ex.push(r.exposure);}
 H.hook=null;const q=(a,p)=>a.slice().sort((x,y)=>x-y)[Math.floor(p*(a.length-1))],mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
 console.log(nm,`real Sharpe ${rs.sharpe} dd ${rs.maxdd} alpha-vs-twin ${ra.alphaYr} exposure ${real.exposure.toFixed(2)}`);
 console.log(`  placebo Sharpe mean ${mean(sh).toFixed(3)} 5%/50%/95% ${q(sh,.05)}/${q(sh,.5)}/${q(sh,.95)} max ${q(sh,1)} | beat real: ${sh.filter(x=>x>=rs.sharpe).length}/300`);
 console.log(`  placebo alpha mean ${mean(al).toFixed(2)} 95% ${q(al,.95)} | beat real ${al.filter(x=>x>=ra.alphaYr).length}/300 | placebo maxDD median ${q(dd,.5)} best ${q(dd,1)} beat real ${dd.filter(x=>x>=rs.maxdd).length}/300 | exposure mean ${mean(ex).toFixed(2)}`);
 Q.logTrial('trend','placebo_'+nm,{reps:300,beat:sh.filter(x=>x>=rs.sharpe).length},rs);}
