// final check of the frozen module: every candidate, same tests
const Q=require('./yq.js');const M=require('./fam/mix.js');const C=Q.cal(),T=C.length;
const from=20070101,ro={from},spy=Q.hold('SPY',ro),b64=Q.run(M.research.sixtyForty(),ro);const sS=Q.stats(spy),s6=Q.stats(b64);
const P=[[20070101,20091231],[20100101,20121231],[20130101,20161231]];
console.log('hold SPY   ',Q.fmt(sS),'| sub-period Sharpe',Q.byPeriod(spy,P).map(p=>p.sharpe).join(' / '));
console.log('60/40 IEF  ',Q.fmt(s6),'| sub-period Sharpe',Q.byPeriod(b64,P).map(p=>p.sharpe).join(' / '),'| alpha vs SPY',JSON.stringify(Q.alpha(b64,spy)));
const shift=(W,k)=>{const o={};for(const s in W){o[s]=new Float64Array(T);for(let t=k;t<T;t++)o[s][t]=W[s][t-k];}return o;};
for(const c of M.candidates){const W=c.build(),r=Q.run(W,ro),st=Q.stats(r);console.log('\n==',c.name,'traded',c.traded.join(' '));
 console.log(' 2007-2016  ',Q.fmt(st),'turnover',r.turnover.toFixed(2),'avg held',r.exposure.toFixed(2));
 console.log(' alpha vs SPY',JSON.stringify(Q.alpha(r,spy)),'| alpha vs 60/40',JSON.stringify(Q.alpha(r,b64)));
 console.log(' sub-periods ',Q.byPeriod(r,P).map(p=>`${String(p.from).slice(0,4)}-${String(p.to).slice(0,4)}: ${p.cagr}% Sh ${p.sharpe} dd ${p.maxdd}`).join(' | '));
 const c2=Q.stats(Q.run(W,{...ro,costMult:2})),d1=Q.stats(Q.run(shift(W,1),ro)),d5=Q.stats(Q.run(shift(W,5),ro));
 console.log(' costs x2    ',Q.fmt(c2));console.log(' delay 1 day ',Q.fmt(d1),'| delay 5 days Sharpe',d5.sharpe);
 // scaled toward SPY's volatility, never above 2x of the account in total
 let k=sS.vol/st.vol;const Wk={};let mg=0;for(let t=0;t<T;t++){let g=0;for(const s in W)g+=W[s][t];if(g>mg)mg=g;}
 for(const s in W)Wk[s]=new Float64Array(T);for(let t=0;t<T;t++){let g=0;for(const s in W)g+=W[s][t]*k;const f=g>2?2/g:1;for(const s in W)Wk[s][t]=W[s][t]*k*f;}
 const rk=Q.run(Wk,ro),sk=Q.stats(rk);console.log(` scaled x${k.toFixed(2)} (total capped at 2x): `,Q.fmt(sk),'avg held',rk.exposure.toFixed(2),'| SPY',sS.cagr+'%/yr vol '+sS.vol+' dd '+sS.maxdd);
 const lk=Q.leak(c.build);console.log(' leak',JSON.stringify(lk));
 Q.logTrial('mix','FINAL '+c.name,{from},st);Q.logTrial('mix','FINAL '+c.name+' costs2x',{from,costMult:2},c2);Q.logTrial('mix','FINAL '+c.name+' delay1',{from},d1);Q.logTrial('mix','FINAL '+c.name+' scaledToSPY',{from,k},sk);}
