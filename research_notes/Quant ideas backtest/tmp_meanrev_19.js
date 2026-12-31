const L=require('./tmp_meanrev_lib.js'),{Q,T,C}=L;const M=require('./fam/meanrev.js');
const hbW={SPY:Float64Array.from(Q.aligned('SPY').x,v=>v>0?.5:0),QQQ:Float64Array.from(Q.aligned('QQQ').x,v=>v>0?.5:0)};
const P=[[20000101,20031231],[20040101,20071231],[20080101,20111231],[20120101,20161231],[20090401,20161231]];
console.log('windows: 2000-03, 2004-07, 2008-11, 2012-16, and Apr2009-2016 (the bull market)');
console.log('hold SPY+QQQ'.padEnd(26),P.map(([a,b])=>{const s=Q.stats(Q.run(hbW,{from:a,to:b}));return `Sh ${s.sharpe.toFixed(2)} ${s.cagr}%`;}).join(' | '));
for(const c of M.candidates){const W=c.build();console.log(c.name.padEnd(26),P.map(([a,b])=>{const r=Q.run(W,{from:a,to:b}),s=Q.stats(r),al=Q.alpha(r,Q.run(hbW,{from:a,to:b}));return `Sh ${s.sharpe.toFixed(2)} ${s.cagr}% a ${al.alphaYr}(t ${al.t})`;}).join(' | '));}
// correlation of candidate 1 with the others and with hold (daily)
const from=20000101,R=M.candidates.map(c=>Q.run(c.build(),{from}).r),H=Q.run(hbW,{from}).r;const cor=(a,b)=>{let n=a.length,sa=0,sb=0,saa=0,sbb=0,sab=0;for(let i=0;i<n;i++){sa+=a[i];sb+=b[i];saa+=a[i]*a[i];sbb+=b[i]*b[i];sab+=a[i]*b[i];}return((sab/n-sa/n*sb/n)/Math.sqrt((saa/n-(sa/n)**2)*(sbb/n-(sb/n)**2))).toFixed(2);};
console.log('daily correlation with hold:',R.map(r=>cor(r,H)).join(' '),'| cand1 vs cand2,3,4:',R.slice(1).map(r=>cor(R[0],r)).join(' '));
