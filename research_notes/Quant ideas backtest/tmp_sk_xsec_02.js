// stress tests on candidate 1 (rebuild == theirs, checked in 01)
const K=require('./tmp_sk_xsec_lib.js'),Q=K.Q;const C=Q.cal(),T=C.length,from=19820101;
const W=K.clean(K.mom1()),B=K.ew();const b=Q.run(B,{from});const r=Q.run(W,{from});
const al=(x,y,a=from,z=20161231)=>{const A=Q.alpha(K.sub(x,a,z),K.sub(y,a,z));return `${A.alphaYr}(${A.t})`;};
const row=(nm,x,y=b)=>{const s=Q.stats(x);console.log(`${nm.padEnd(28)} ${s.cagr}%/yr Sh ${s.sharpe} | alpha%/yr(t) full ${al(x,y)} | 82-99 ${al(x,y,19820101,19991231)} | 00-07 ${al(x,y,20000101,20071231)} | 08-16 ${al(x,y,20080101,20161231)} | 00-16 ${al(x,y,20000101,20161231)}`);Q.logTrial('sk_xsec',nm,{},s);};
console.log('--- costs');for(const cm of [1,2,3,5]){const x=Q.run(W,{from,costMult:cm}),y=Q.run(B,{from,costMult:cm});row('cost x'+cm,x,y);}
console.log('--- delay (extra days before trading)');for(const d of [1,2,5,10]){row('delay +'+d,Q.run(K.clean(K.mom1({delay:d})),{from}));}
console.log('--- trade at next close instead of next open');row('lag close',Q.run(W,{from,lag:'close'}),Q.run(B,{from,lag:'close'}));
// drop best year (by strategy minus EW), drop best 1% of days
const yrs={};for(let i=0;i<r.r.length;i++){const y=Math.floor(r.d[i]/10000);(yrs[y]=yrs[y]||{s:1,e:1});yrs[y].s*=1+r.r[i];yrs[y].e*=1+b.r[i];}
const yl=Object.entries(yrs).map(([y,v])=>[+y,(v.s-1)*100,(v.e-1)*100,(v.s-v.e)*100]).sort((a,b)=>b[3]-a[3]);
console.log('--- best years vs EW:',yl.slice(0,5).map(z=>`${z[0]} ${z[1].toFixed(0)}% vs ${z[2].toFixed(0)}%`).join(', '),'| worst:',yl.slice(-5).map(z=>`${z[0]} ${z[1].toFixed(0)}% vs ${z[2].toFixed(0)}%`).join(', '));
console.log('years ahead of EW',yl.filter(z=>z[3]>0).length,'of',yl.length,'| since 2000:',yl.filter(z=>z[3]>0&&z[0]>=2000).length,'of',yl.filter(z=>z[0]>=2000).length);
const drop=(pred)=>{const rr=[],dd=[],br=[],bd=[];for(let i=0;i<r.r.length;i++)if(!pred(i)){rr.push(r.r[i]);dd.push(r.d[i]);br.push(b.r[i]);bd.push(b.d[i]);}return[{r:Float64Array.from(rr),d:Int32Array.from(dd)},{r:Float64Array.from(br),d:Int32Array.from(bd)}];};
for(const k of [1,2,3]){const ys=new Set(yl.slice(0,k).map(z=>z[0]));const[x,y]=drop(i=>ys.has(Math.floor(r.d[i]/10000)));row(`drop best ${k} yr (${[...ys]})`,x,y);}
{const ys=new Set(yl.filter(z=>z[0]>=2000).slice(0,1).map(z=>z[0]));const[x,y]=drop(i=>ys.has(Math.floor(r.d[i]/10000)));row(`drop best post-2000 yr ${[...ys]}`,x,y);}
// best 1% of days by active return (strategy minus beta*EW ~ simple difference)
{const act=Array.from(r.r,(v,i)=>[v-b.r[i],i]).sort((a,b)=>b[0]-a[0]);const n1=Math.round(r.r.length*.01);const S=new Set(act.slice(0,n1).map(z=>z[1]));const[x,y]=drop(i=>S.has(i));row(`drop best 1% active days (${n1})`,x,y);
 const S2=new Set(Array.from(r.r,(v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]).slice(0,n1).map(z=>z[1]));const[x2,y2]=drop(i=>S2.has(i));row('drop best 1% strategy days',x2,y2);
 // symmetric: drop best and worst 1% active days
 const S3=new Set([...act.slice(0,n1),...act.slice(-n1)].map(z=>z[1]));const[x3,y3]=drop(i=>S3.has(i));row('drop best+worst 1% active',x3,y3);}
// drifting weights inside the month (no free daily rebalancing): simulate holdings as shares
{const picks=K.mom1()._picks;const X={};for(const s in W)X[s]=Q.aligned(s);const Wd={};for(const s in W)Wd[s]=new Float64Array(T);let pi=0,cur=[],val={};
 for(let t=0;t<T;t++){while(pi<picks.length&&picks[pi].t<=t){cur=picks[pi].names;val={};for(const s of cur)val[s]=0.1;pi++;}
  if(t>0&&!(picks[pi-1]&&picks[pi-1].t===t)){for(const s of cur){const a=X[s];if(a.x[t]>0&&a.x[t-1]>0)val[s]*=a.x[t]/a.x[t-1];}}
  let tot=0;for(const s of cur)tot+=val[s];for(const s of cur)Wd[s][t]=val[s]/tot*(cur.length?1:0);}
 const x=Q.run(Wd,{from});row('drift within month (approx)',x);console.log('   turnover with drift',x.turnover.toFixed(1));}
