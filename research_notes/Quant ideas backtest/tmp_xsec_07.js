const L=require('./tmp_xsec_lib.js'),Q=L.Q;const C=Q.cal(),T=C.length;const syms=L.STOCKS,B=L.ew(syms),F=19820101;
// A) one-chart view: on each stock's own chart, be 100% in the stock while it is in the top 10 at month-end, otherwise cash. Compare with holding that stock.
for(const [nm,from] of [['1982-2016',F],['2000-2016',20000101]]){const W=L.build({syms,scores:[{kind:'mom'}],N:10,mode:'month'});let n=0,shUp=0,aPos=0,aSum=0,tSum=0,cagrUp=0,expS=0;const rows=[];
 for(const s of syms){const w=new Float64Array(T);let on=0;for(let t=0;t<T;t++){w[t]=W[s][t]>0?1:0;}const r=Q.run({[s]:w},{from});const a=Q.aligned(s);// score only days the stock exists
  let f0=0;while(f0<T&&!(a.x[f0]>0))f0++;const start=Math.max(from,C[Math.min(T-1,f0+252)]);const r2=Q.run({[s]:w},{from:start}),h=Q.hold(s,{from:start});if(r2.r.length<1000)continue;const st=Q.stats(r2),sh=Q.stats(h),al=Q.alpha(r2,h);n++;if(st.sharpe>sh.sharpe)shUp++;if(al.alphaYr>0)aPos++;aSum+=al.alphaYr;tSum+=al.t;if(st.cagr>sh.cagr)cagrUp++;expS+=r2.exposure;rows.push([s,r2.exposure.toFixed(2),st.cagr,sh.cagr,st.sharpe,sh.sharpe,al.alphaYr,al.t]);}
 console.log(`ONE-CHART ${nm}: ${n} stocks | time in market avg ${(expS/n).toFixed(2)} | rule Sharpe > hold Sharpe on ${shUp}/${n} | rule makes more money than hold on ${cagrUp}/${n} | alpha vs holding the same stock: positive on ${aPos}/${n}, mean ${(aSum/n).toFixed(2)}%/yr, mean t ${(tSum/n).toFixed(2)}`);
 if(from===F)console.log(rows.filter(r=>['AAPL','MSFT','INTC','XOM','JPM','WMT','KO','IBM','AMD','CSCO'].includes(r[0])).map(r=>r.join(' ')).join('\n'));}
// B) Pine-light variants that need few extra symbols: stock's 12-1 return against a reference
const VF=Q.aligned('VFINX').x,mref=L.score('mom',VF,{});
function thr(margin,from){const X=syms.map(s=>Q.aligned(s).x),S=X.map(x=>L.score('mom',x,{}));const D=syms.map(()=>new Float64Array(T));
 for(let t=0;t<T;t++){for(let i=0;i<syms.length;i++)if(S[i][t]===S[i][t]&&X[i][t-252]>0&&S[i][t]>mref[t]+margin)D[i][t]=1;}
 const W={};let cnt=new Float64Array(T);syms.forEach((s,i)=>{const w=new Float64Array(T);let h=0;for(let t=0;t<T;t++){if(t+1<T&&Math.floor(C[t+1]/100)!==Math.floor(C[t]/100))h=D[i][t];w[t]=h;cnt[t]+=h;}W[s]=w;});
 for(const s of syms)for(let t=0;t<T;t++)W[s][t]=W[s][t]?1/Math.max(cnt[t],5):0;return{W,cnt};}
for(const m of [0,0.1,0.2,0.3,0.5]){const {W,cnt}=thr(m);let c=0,k=0;for(let t=0;t<T;t++)if(C[t]>=F){c+=cnt[t];k++;}const o=L.rep(`12-1 ret > S&P fund + ${m*100}pts`,W,B,{from:F}),o2=L.rep('x',W,B,{from:20000101});console.log(o.line,'| avg names',(c/k).toFixed(1),'| 2000+ alpha',o2.al.alphaYr,'t',o2.al.t);Q.logTrial('xsec',`stocks mom12-1 > VFINX + ${m}`,{m},o.st);}
// C) two published refinements, one trial each
for(const [nm,sc] of [['mom 12-7 (Novy-Marx intermediate)',[{kind:'mom',L:252,skip:126}]],['mom 6-1',[{kind:'mom',L:126,skip:21}]]]){const o=L.rep(nm+' top10',L.build({syms,scores:sc,N:10,mode:'month'}),B,{from:F}),o2=L.rep('x',L.build({syms,scores:sc,N:10,mode:'month'}),B,{from:20000101});console.log(o.line,'| 2000+ alpha',o2.al.alphaYr,'t',o2.al.t);Q.logTrial('xsec','stocks '+nm+' N10 month',{},o.st);}
