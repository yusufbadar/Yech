// rebalance-day luck of the frozen gate if it were traded once a month instead of in tranches
const F=require('./fam/rotation.js'),L=require('./tmp_rotation_lib.js'),{samples}=require('./tmp_rotation_10.js'),{Q}=L;
for(const s of samples.slice(2)){const M=a=>[...new Set(a.map(x=>s.m[x]).filter(Boolean))];const from=s.from,spy=s.m.SPY,ief=s.m.IEF,can=M(['SPY','EFA','EEM','AGG']);
 const D=F._gate({risky:[spy],canary:can,safe:ief,tranche:1});const T=Q.cal().length;const out=[];
 for(const off of [0,1,2,3,5,7,9,11,13,15,17,19]){const f=L.rebFlags(off),W={};for(const x in D){const w=new Float64Array(T);let cur=0;for(let t=0;t<T;t++){if(f[t])cur=D[x][t];w[t]=cur;}W[x]=w;}const st=Q.stats(Q.run(W,{from}));Q.logTrial('rotation','gate monthly off'+off+' | '+s.nm,{off},st);out.push(`${off}:${st.sharpe.toFixed(2)}`);}
 const tr=Q.stats(Q.run(F._gate({risky:[spy],canary:can,safe:ief}),{from}));console.log(s.nm,'monthly by day-of-month (0 = last day):',out.join('  '),'| tranched',tr.sharpe.toFixed(2));}
