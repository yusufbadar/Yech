const L=require('./tmp_meanrev_lib.js'),{Q,T,C}=L;const M=require('./fam/meanrev.js');
const hbW={SPY:Float64Array.from(Q.aligned('SPY').x,v=>v>0?.5:0),QQQ:Float64Array.from(Q.aligned('QQQ').x,v=>v>0?.5:0)};
for(const[a,b]of[[20120101,20161231],[20090401,20161231]]){const r=Q.run(M.candidates[0].build(),{from:a,to:b}),h=Q.run(hbW,{from:a,to:b});const al=Q.alpha(r,h);console.log(a,b,JSON.stringify(al),Q.fmt(Q.stats(r)),'| hold',Q.fmt(Q.stats(h)));}
// SPY alone 1994+ for the four rules (same logic as the module, one symbol, full weight)
const P=[[19940101,19991231],[20000101,20071231],[20080101,20161231]];
const two=s=>{const p=L.ind(s);return L.pos(t=>p.ok[t]&&p.ibs[t]<.2&&p.rsi2[t]<20,t=>p.x[t]>p.h[t-1]);};
const rules={two_check:two,trend_or_dip:s=>{const p=L.ind(s),d=two(s);return d.map((v,t)=>Math.max(v,p.x[t]>p.s200[t]?1:0));},one_check:s=>{const p=L.ind(s);return L.pos(t=>p.ok[t]&&p.ibs[t]<.2,t=>p.x[t]>p.h[t-1]);},connors:s=>{const p=L.ind(s);return L.pos(t=>p.ok[t]&&p.rsi2[t]<10&&p.x[t]>p.s200[t],t=>p.x[t]>p.s5[t]);}};
const from=19940101,hb=Q.hold('SPY',{from});console.log('SPY hold 1994-2016',Q.fmt(Q.stats(hb)),'per Sh',Q.byPeriod(hb,P).map(p=>p.sharpe.toFixed(2)).join(' '));
for(const k in rules){const W={SPY:rules[k]('SPY')};const r=Q.run(W,{from}),st=Q.stats(r),al=Q.alpha(r,hb),r2=Q.stats(Q.run(W,{from,costMult:2})),d1=Q.stats(Q.run(L.delay(W,1),{from}));Q.logTrial('meanrev',`SPY-only 1994+ ${k}`,{},st);
 console.log(k.padEnd(14),Q.fmt(st),`exp ${r.exposure.toFixed(2)} | 2x Sh ${r2.sharpe} | delay Sh ${d1.sharpe} | alpha ${al.alphaYr}% t ${al.t} beta ${al.beta} | per Sh ${Q.byPeriod(r,P).map(p=>p.sharpe.toFixed(2)).join(' ')}`);}
