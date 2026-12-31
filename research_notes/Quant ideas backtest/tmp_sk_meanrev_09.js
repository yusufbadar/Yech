// 8. Without the dot-com crash; against 60/40; pass marks on dev sub-spans; bootstrap of the Sharpe gap.
const L=require('./tmp_sk_meanrev_lib.js'),{Q,C,T,f}=L;const S=['SPY','QQQ'];
const rules={two_check:L.twoCheck,trend_or_dip:L.trendOrDip,one_check:L.oneCheck,connors:L.connors};
const cs=Q.cash(),pos=new Map();for(let t=0;t<T;t++)pos.set(C[t],t);
function sharpeOf(r,d,idx){let s=0,q=0,n=idx.length;for(const i of idx){const e=r[i]-cs[pos.get(d[i])];s+=e;q+=e*e;}const m=s/n;return m/Math.sqrt(q/n-m*m)*Math.sqrt(252);}
function boot(a,b,B=2000,blk=60,seed=5){const R=L.rng(seed),n=a.r.length;let less=0;const diffs=[];for(let k=0;k<B;k++){const idx=[];while(idx.length<n){const s=Math.floor(R()*n);for(let j=0;j<blk&&idx.length<n;j++)idx.push((s+j)%n);}const d=sharpeOf(a.r,a.d,idx)-sharpeOf(b.r,b.d,idx);diffs.push(d);if(d<=0)less++;}diffs.sort((x,y)=>x-y);return{p:less/B,lo:diffs[Math.floor(.05*B)],hi:diffs[Math.floor(.95*B)]};}
for(const [from,to,tag] of [[20000101,20161231,'2000-2016'],[20030101,20161231,'2003-2016 (no dot-com crash)'],[20040101,20161231,'2004-2016'],[20090401,20161231,'Apr 2009-2016 (bull only)'],[20030101,20071231,'2003-2007'],[20100101,20161231,'2010-2016']]){
 const hold=L.holdBook(S,{from,to}),hs=Q.stats(hold),spy=Q.hold('SPY',{from,to}),ss=Q.stats(spy);
 let mix=null;if(from>=20030101){const a=Q.aligned('SPY'),w1=new Float64Array(T).fill(.6),w2=new Float64Array(T).fill(.4);mix=Q.run({SPY:w1,IEF:w2},{from,to});}
 console.log('\n== '+tag+' == hold SPY+QQQ',Q.fmt(hs),'| SPY',Q.fmt(ss),mix?'| 60/40 Sharpe '+Q.stats(mix).sharpe:'');
 for(const nm in rules){const W=L.book(rules[nm],S);const r=Q.run(W,{from,to}),st=Q.stats(r),al=Q.alpha(r,hold),as=Q.alpha(r,spy);const sc=Math.min(2,ss.vol/st.vol);const rs=Q.run(L.scaleW(W,sc),{from,to}),sst=Q.stats(rs);const r2=Q.stats(Q.run(W,{from,to,costMult:2}));const d1=Q.run(L.delay(W,1),{from,to});const b=boot(r,hold,1000);
  const P1=st.sharpe>ss.sharpe&&(!mix||st.sharpe>Q.stats(mix).sharpe),P2=as.alphaYr>0&&as.t>=2,P3=sst.cagr>ss.cagr,P4=sst.maxdd>ss.maxdd,P5=r2.sharpe>ss.sharpe&&(!mix||r2.sharpe>Q.stats(mix).sharpe);
  console.log(nm.padEnd(13),'Sh',f(st.sharpe),'cagr',f(st.cagr,1),'| alpha vs same hold',al.alphaYr,'t',al.t,'| vs SPY',as.alphaYr,'t',as.t,'| scaled x'+f(sc)+' to SPY vol: cagr',f(sst.cagr,1),'dd',sst.maxdd,'vs SPY',f(ss.cagr,1),ss.maxdd,'| 2x Sh',f(r2.sharpe),'| delay1 Sh',f(Q.stats(d1).sharpe),'alpha t',Q.alpha(d1,hold).t,'| Sharpe gap vs hold: 90% range',f(b.lo),'to',f(b.hi),'P(gap<=0)',f(b.p),'| marks P1-5:',[P1,P2,P3,P4,P5].map(x=>x?'Y':'n').join(''));
  Q.logTrial('sk_meanrev',nm+' '+tag,{from,to},st);}}
