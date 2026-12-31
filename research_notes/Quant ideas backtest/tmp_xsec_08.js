const L=require('./tmp_xsec_lib.js'),Q=L.Q;const C=Q.cal(),T=C.length;const syms=L.STOCKS,B=L.ew(syms),F=19820101;
const W=L.build({syms,scores:[{kind:'mom'}],N:10,mode:'month'});
// Diagnostic (uses hindsight on purpose): how much of the "alpha over equal weight" is just a constant tilt to the names that are often in the top 10?
// static benchmark: each stock weighted by the share of its own eligible days it spent in the top 10 (fixed), rescaled daily to sum to 1 over eligible names
{const fr=syms.map(s=>{let a=0,b=0;for(let t=0;t<T;t++)if(B[s][t]>0&&C[t]>=F){b++;if(W[s][t]>0)a++;}return b?a/b:0;});const S={};syms.forEach(s=>S[s]=new Float64Array(T));
 for(let t=0;t<T;t++){let z=0;syms.forEach((s,i)=>{if(B[s][t]>0)z+=fr[i];});if(z>0)syms.forEach((s,i)=>{if(B[s][t]>0)S[s][t]=fr[i]/z;});}
 for(const from of [F,20000101]){const r=Q.run(W,{from}),e=Q.run(B,{from}),s=Q.run(S,{from});console.log('from',from,'| top10 vs equal weight',JSON.stringify(Q.alpha(r,e)),'| top10 vs constant tilt to its favourite names',JSON.stringify(Q.alpha(r,s)),'| the constant tilt itself vs equal weight',JSON.stringify(Q.alpha(s,e)),'tilt Sharpe',Q.stats(s).sharpe);}
 const top=syms.map((s,i)=>[s,fr[i]]).sort((a,b)=>b[1]-a[1]).slice(0,12).map(a=>a[0]+':'+a[1].toFixed(2)).join(' ');console.log('most often in the top 10:',top);}
// volatility-scaled picks: each of the top 10 sized by (median vol of the 10)/(its own 63-day vol), capped so the total is at most 1
{const X=syms.map(s=>Q.aligned(s).x),V=X.map(x=>Q.std(Q.ret(x,1),63));const {D}=L.sel({syms,scores:[{kind:'mom'}],N:10});const W2={};syms.forEach(s=>W2[s]=new Float64Array(T));let h=syms.map(()=>0);
 for(let t=0;t<T;t++){if(t+1<T&&Math.floor(C[t+1]/100)!==Math.floor(C[t]/100)){let z=0;const iv=syms.map((s,i)=>D[i][t]>0&&V[i][t]>0?1/V[i][t]:0);iv.forEach(v=>z+=v);h=iv.map(v=>z>0?v/z:0);}syms.forEach((s,i)=>W2[s][t]=h[i]);}
 for(const from of [F,20000101]){const o=L.rep('top10 inverse-vol weights',W2,B,{from});console.log(o.line);if(from===F)console.log('   ',L.perLine(o.r,o.b));}Q.logTrial('xsec','stocks mom12-1 N10 month invvol',{},Q.stats(Q.run(W2,{from:F})));}
// yearly: top10 minus equal weight
{const r=Q.run(W,{from:F}),e=Q.run(B,{from:F});const y={};for(let i=0;i<r.r.length;i++){const k=Math.floor(r.d[i]/10000);y[k]=y[k]||[1,1];y[k][0]*=1+r.r[i];y[k][1]*=1+e.r[i];}let win=0,n=0,w2=0,n2=0;const out=[];for(const k in y){const d=(y[k][0]-y[k][1])*100;out.push(k+':'+d.toFixed(0));n++;if(d>0)win++;if(k>=2000){n2++;if(d>0)w2++;}}console.log('year by year, top10 minus equal weight (pts):',out.join(' '));console.log('years ahead:',win+'/'+n,'| since 2000:',w2+'/'+n2);}
