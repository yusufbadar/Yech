// check the frozen module: reproduces research numbers, leak test, costs, delay
const Q=require('./yq.js'),M=require('./fam/trend.js'),{line,delay,scaleTo}=require('./tmp_trend_lib.js');
const R=M.research,from=19870601,spy=Q.hold('VFINX',{from});
console.log(line('research trendSized',Q.run(R.trendSized(),{from}),spy));console.log(line('research trendEqual',Q.run(R.trendEqual(),{from}),spy));console.log(line('research usTrend',Q.run(R.usTrend(),{from}),spy));
console.log(line('research holdSized',Q.run(R.holdSized(),{from}),spy));console.log(line('research holdEqual',Q.run(R.holdEqual(),{from}),spy));
for(const c of M.candidates){const f=c.traded.length>1?20080101:19940201;const W=c.build();const r=Q.run(W,{from:f}),h=Q.hold('SPY',{from:f});
 console.log('\n'+line(c.name+' ETFs '+f,r,h));const lk=Q.leak(c.build);console.log('  leak',JSON.stringify(lk));
 let mx=0,over=0,n=0;const C=Q.cal();for(let t=0;t<C.length;t++){if(C[t]<f)continue;let g=0;for(const s in W)g+=W[s][t];n++;if(g>mx)mx=g;if(g>1)over++;}console.log(`  gross exposure max ${mx.toFixed(2)}, above 100% on ${(over/n*100).toFixed(1)}% of days`);
 console.log(`  2x costs ${Q.fmt(Q.stats(Q.run(W,{from:f,costMult:2})))} | 1-day delay Sharpe ${Q.stats(Q.run(delay(W,1),{from:f})).sharpe}`);
 Q.logTrial('trend','final_'+c.name,{from:f},Q.stats(r));}
for(const k of ['trendSized','trendEqual','usTrend'])console.log('leak research',k,JSON.stringify(Q.leak(R[k])));
