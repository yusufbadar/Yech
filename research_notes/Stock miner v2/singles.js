// node singles.js   every single condition at every hold, both periods: the plain table behind the search (no new test, same numbers as miner2.js)
'use strict';
const L=require('./lib2.js'),{T,HZ}=L,t0=L.idx(19940103),tA=L.idx(20070101),periods=[[t0,tA],[tA,T]];
const B=L.build({from:t0}),none=new Uint8Array(T),R=L.returns(B,periods,none,false),E=L.engine(R,periods,none),LS=L.lists(B,t0,T),rows=[];
for(let a=0;a<B.K;a++){E.reset();for(let i=0;i<B.N;i++)E.addStock(i,LS[a][i],0,LS[a][i].length,E.HMAX);E.stats((1<<HZ.length)-1);
 for(let b=0;b<HZ.length;b++)rows.push({name:B.CN[a],h:HZ[b],tA:E.t[0][b],bpA:E.m[0][b]*1e4,nA:E.n[0][b],tB:E.t[1][b],bpB:E.m[1][b]*1e4,nB:E.n[1][b]});}
const f=x=>(x>=0?'+':'')+x.toFixed(1);
console.log(`${B.K} single conditions x ${HZ.length} holds = ${rows.length} ideas, ${B.N} stocks. t and extra basis points per day, A = 1994-2006, B = 2007-2016.`);
console.log(`|t| in A >= 3: ${rows.filter(r=>Math.abs(r.tA)>=3&&r.nA>=100).length}; of those same sign and |t| >= 2 in B: ${rows.filter(r=>Math.abs(r.tA)>=3&&r.nA>=100&&r.tA*r.tB>0&&Math.abs(r.tB)>=2).length}`);
console.log('condition'.padEnd(40)+HZ.map(h=>(h+'d: tA / tB').padStart(16)).join(''));
for(let a=0;a<B.K;a++)console.log(B.CN[a].padEnd(40)+HZ.map((h,b)=>{const r=rows[a*HZ.length+b];return(f(r.tA)+' / '+f(r.tB)).padStart(16);}).join(''));
console.log('\nsingles with |t| in A >= 2.5, strongest first:');
for(const r of rows.filter(r=>Math.abs(r.tA)>=2.5&&r.nA>=100).sort((x,y)=>Math.abs(y.tA)-Math.abs(x.tA)))console.log(`  ${r.name.padEnd(40)} ${String(r.h).padStart(2)}d  A: t ${f(r.tA)}, ${f(r.bpA)} bp/day, ${r.nA} days | B: t ${f(r.tB)}, ${f(r.bpB)} bp/day, ${r.nB} days`);
