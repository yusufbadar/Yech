// other markets for the frozen two-check and one-check rules (each symbol alone, full weight), + SPY 1994+ sub-periods, + hybrid SMA neighbours
const L=require('./tmp_meanrev_lib.js'),{Q,T,C}=L;
const two=s=>{const p=L.ind(s);return L.pos(t=>p.ok[t]&&p.ibs[t]<.2&&p.rsi2[t]<20,t=>p.x[t]>p.h[t-1]);};
const one=s=>{const p=L.ind(s);return L.pos(t=>p.ok[t]&&p.ibs[t]<.2,t=>p.x[t]>p.h[t-1]);};
const syms=['SPY','QQQ','IWM','DIA','MDY','XLF','XLK','XLE','XLV','XLI','XLP','XLY','XLU','XLB','SMH','IBB','XBI','KRE','XHB','GDX','VNQ','EFA','EEM','EWJ','VGK','FXI','EWZ','TLT','IEF','LQD','HYG','GLD','SLV','DBC','USO','UUP','^FTSE','^GDAXI','^N225','^HSI'];
console.log('sym'.padEnd(8)+'from      holdSh | two: Sh  2xSh  alpha     t   exp | one: Sh  2xSh  alpha     t   exp');let cnt={n:0,twoPos:0,twoT2:0,onePos:0,oneT2:0};
for(const s of syms){const from=Math.max(19940101,L.firstDay(s)+10000);if(from>20140101)continue;const hb=Q.hold(s,{from}),hs=Q.stats(hb);let row=s.padEnd(8)+from+'  '+hs.sharpe.toFixed(2).padStart(6)+' |';
 for(const[n,f]of[['two',two],['one',one]]){const W={[s]:f(s)};const r=Q.run(W,{from}),st=Q.stats(r),al=Q.alpha(r,hb),r2=Q.stats(Q.run(W,{from,costMult:2}));Q.logTrial('meanrev',`other ${s} ${n}`,{},st);row+=`    ${st.sharpe.toFixed(2).padStart(5)} ${r2.sharpe.toFixed(2).padStart(5)} ${al.alphaYr.toFixed(1).padStart(6)} ${al.t.toFixed(1).padStart(5)} ${r.exposure.toFixed(2).padStart(5)} |`;
  if(['SPY','QQQ'].indexOf(s)<0&&Q.CLS[s]!=='index'){if(n==='two'){cnt.n++;if(al.t>0)cnt.twoPos++;if(al.t>2)cnt.twoT2++;}else{if(al.t>0)cnt.onePos++;if(al.t>2)cnt.oneT2++;}}}
 console.log(row);}
console.log('ETFs other than SPY/QQQ:',JSON.stringify(cnt));
// SPY alone, 1994+
const P=[[19940101,19991231],[20000101,20071231],[20080101,20121231],[20130101,20161231]];
for(const[n,f]of[['two',two],['one',one]]){const W={SPY:f('SPY')};const r=Q.run(W,{from:19940101});console.log(`SPY ${n} 1994+: ${Q.fmt(Q.stats(r))} | per Sh ${Q.byPeriod(r,P).map(p=>p.sharpe.toFixed(2)).join(' ')} | per alpha ${P.map(([a,b])=>{const x=Q.alpha(Q.run(W,{from:a,to:b}),Q.hold('SPY',{from:a,to:b}));return x.alphaYr+'%(t '+x.t+')';}).join(' ')}`);}
// hybrid neighbours: SMA length
console.log('hybrid (SPY+QQQ half each, 2000+): SMA length -> Sharpe / alpha t vs hold / cagr / maxdd');
const hb=Q.run({SPY:Float64Array.from(Q.aligned('SPY').x,v=>v>0?.5:0),QQQ:Float64Array.from(Q.aligned('QQQ').x,v=>v>0?.5:0)},{from:20000101});
for(const n of[100,150,200,250,300]){const W={};for(const s of['SPY','QQQ']){const p=L.ind(s),m=Q.sma(p.x,n),d=two(s);W[s]=d.map((v,t)=>Math.max(v,p.x[t]>m[t]?1:0)/2);}const r=Q.run(W,{from:20000101}),st=Q.stats(r),al=Q.alpha(r,hb);Q.logTrial('meanrev',`hybrid sma${n}`,{n},st);
 const Wt={};for(const s of['SPY','QQQ']){const p=L.ind(s),m=Q.sma(p.x,n);Wt[s]=Float64Array.from(p.x,(v,t)=>v>m[t]?.5:0);}const rt=Q.stats(Q.run(Wt,{from:20000101}));
 console.log(` sma${n}: ${st.sharpe} / ${al.t} / ${st.cagr}% / ${st.maxdd}%   (trend alone: Sharpe ${rt.sharpe} cagr ${rt.cagr}% dd ${rt.maxdd}%)`);}
