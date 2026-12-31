// 4. Other markets and other eras. Same frozen two-check rule, one symbol at a time, against holding that symbol.
const L=require('./tmp_sk_meanrev_lib.js'),{Q,C,T,f}=L;
function first(sym){const a=Q.aligned(sym);for(let t=0;t<T;t++)if(a.ok[t])return C[Math.min(T-1,t+5)];return 99999999;}
function one(sym,fn,o={}){const from=Math.max(o.from||20000101,first(sym)),to=o.to||20161231;const W={[sym]:fn(sym)};const r=Q.run(W,{from,to,lag:o.lag}),h=Q.hold(sym,{from,to,lag:o.lag});const st=Q.stats(r),hs=Q.stats(h),al=Q.alpha(r,h);
 const r2=Q.stats(Q.run(W,{from,to,lag:o.lag,costMult:2}));const d1=Q.stats(Q.run(L.delay(W,1),{from,to,lag:o.lag}));return{sym,from,st,hs,al,r2,d1,exp:r.exposure};}
const show=(x,tag='')=>console.log(tag+x.sym.padEnd(9),x.from,'Sh',f(x.st.sharpe).padStart(6),'cagr',f(x.st.cagr,1).padStart(6),'| hold Sh',f(x.hs.sharpe).padStart(6),'cagr',f(x.hs.cagr,1).padStart(6),'| alpha',f(x.al.alphaYr,1).padStart(6),'t',f(x.al.t).padStart(6),'beta',x.al.beta,'| 2x Sh',f(x.r2.sharpe),'delay1 Sh',f(x.d1.sharpe),'exp',f(x.exp));
const groups={usIndex:['SPY','QQQ','IWM','DIA','MDY'],sectors:Q.U.sector,foreign:['EFA','EEM','EWJ','VGK','FXI','EWZ'],bondsEtc:['TLT','IEF','LQD','HYG','TIP','AGG','GLD','SLV','DBC','USO','VNQ','UUP','FXE','FXY']};
for(const name of ['two','one']){const fn=name==='two'?L.twoCheck:L.oneCheck;console.log('\n##### rule:',name,'check, 2000-2016 (or from listing)');
 const all=[];for(const g in groups){console.log('--',g);for(const s of groups[g]){if(!Q.load(s))continue;const x=one(s,fn);x.g=g;all.push(x);show(x);Q.logTrial('sk_meanrev',name+'check '+s,{sym:s},x.st);}}
 const sum=(arr,tag)=>{const ts=arr.map(x=>x.al.t).sort((a,b)=>a-b);const pos=ts.filter(t=>t>0).length,t2=ts.filter(t=>t>=2).length,tm2=ts.filter(t=>t<=-2).length,beatSh=arr.filter(x=>x.st.sharpe>x.hs.sharpe).length;
  console.log('SUMMARY',tag,'n',arr.length,'alpha>0:',pos,'t>=2:',t2,'t<=-2:',tm2,'median t',f(ts[Math.floor(ts.length/2)]),'Sharpe above hold:',beatSh,'median Sharpe',f(arr.map(x=>x.st.sharpe).sort((a,b)=>a-b)[Math.floor(arr.length/2)]),'median delay1 Sharpe',f(arr.map(x=>x.d1.sharpe).sort((a,b)=>a-b)[Math.floor(arr.length/2)]));};
 sum(all,'all ETFs');sum(all.filter(x=>x.sym!=='SPY'&&x.sym!=='QQQ'),'all but SPY,QQQ');sum(all.filter(x=>x.g==='usIndex'||x.g==='sectors'),'US equity');sum(all.filter(x=>x.g==='foreign'),'foreign');sum(all.filter(x=>x.g==='bondsEtc'),'non-equity');
 // pre-registered-looking baskets
 for(const [tag,S] of [['SPY+QQQ',['SPY','QQQ']],['5 US index ETFs',groups.usIndex],['IWM+DIA+MDY (not picked)',['IWM','DIA','MDY']],['9 SPDR sectors',['XLF','XLK','XLE','XLV','XLI','XLP','XLY','XLU','XLB']],['EFA+EEM',['EFA','EEM']]]){
  const from=tag==='EFA+EEM'?20040101:20000101;const W=L.book(fn,S);const r=Q.run(W,{from}),h=L.holdBook(S,{from});const al=Q.alpha(r,h);const d1=Q.stats(Q.run(L.delay(W,1),{from}));const c2=Q.stats(Q.run(W,{from,costMult:2}));
  console.log('BASKET',tag.padEnd(26),Q.fmt(Q.stats(r)),'| hold Sh',Q.stats(h).sharpe,'cagr',Q.stats(h).cagr,'| alpha',al.alphaYr,'t',al.t,'| 2x',c2.sharpe,'delay1',d1.sharpe);
  for(const [a,b] of [[20000101,20031231],[20040101,20071231],[20080101,20111231],[20120101,20161231]]){const x=L.slice(r,a,b),hh=L.slice(h,a,b);if(x.r.length<100)continue;const aa=Q.alpha(x,hh);process.stdout.write(`   ${a/10000|0}-${b/10000|0}: Sh ${f(Q.stats(x).sharpe)} vs ${f(Q.stats(hh).sharpe)} alpha ${aa.alphaYr} t ${aa.t};`);}console.log();}}
// eras: SPY before 2000, and the cash indices (trade at NEXT CLOSE, since an index has no tradable open), 1980-1999 vs 2000-2016
console.log('\n##### eras (indices: next-close execution, no dividends on either side)');
for(const [s,eras] of [['SPY',[[19930301,19991231],[20000101,20161231]]],['^GSPC',[[19800101,19891231],[19900101,19991231],[20000101,20161231]]],['^NDX',[[19860101,19991231],[20000101,20161231]]],['^DJI',[[19920201,19991231],[20000101,20161231]]],['^RUT',[[19880101,19991231],[20000101,20161231]]]]){
 for(const [a,b] of eras)for(const lag of (s==='SPY'?['open','close']:['close'])){for(const nm of ['two','one']){const x=one(s,nm==='two'?L.twoCheck:L.oneCheck,{from:a,to:b,lag});show(x,`${nm} ${lag.padEnd(5)} ${a/10000|0}-${b/10000|0} `);}}}
// RSI(2)-only on close-only data: mutual fund VFINX (true total return, one price a day) 1980-1999 vs 2000-2016. rule: RSI(2)<20 in, RSI(2)>70 out
console.log('\n##### close-only RSI(2)<20 / exit RSI(2)>70 on index funds (fund price = close, trade at next close)');
function rsiOnly(sym){const B=L.bars(sym);const r2=L.rsiCompact(B.c,2);return L.machine(B,i=>r2[i]<20,i=>r2[i]>70);}
for(const s of ['VFINX','NAESX','^GSPC'])for(const [a,b] of [[19800101,19891231],[19900101,19991231],[20000101,20071231],[20080101,20161231]]){const x=one(s,rsiOnly,{from:a,to:b,lag:'close'});show(x,`${a/10000|0}-${b/10000|0} `);}
