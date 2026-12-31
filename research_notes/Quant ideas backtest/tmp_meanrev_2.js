// canonical rules across many ETFs: Sharpe (alpha-t vs own hold), compact
const L=require('./tmp_meanrev_lib.js'),{Q}=L;
const syms=['SPY','QQQ','IWM','DIA','MDY','EFA','EEM','EWJ','VGK','XLF','XLK','XLE','XLV','XLI','XLP','XLY','XLU','XLB','SMH','IBB','TLT','IEF','GLD','VNQ','HYG','LQD'];
const rules={
 'rsi2<10 x sma5':{e:'rsi2',th:10,x:'sma5'},
 'rsi2<10 x sma5 +200':{e:'rsi2',th:10,x:'sma5',trend:200},
 'ibs<.2 x prevHigh':{e:'ibs',th:.2,x:'prevHigh'},
 'ibs<.2 x prevHigh +200':{e:'ibs',th:.2,x:'prevHigh',trend:200},
 'ibs<.2 x ibs>.8':{e:'ibs',th:.2,x:'ibs',xth:.8},
 'streak3 x sma5':{e:'streak',th:3,x:'sma5'},
 'streak3 x sma5 +200':{e:'streak',th:3,x:'sma5',trend:200},
 'low7 x prevHigh':{e:'lowN',th:7,x:'prevHigh'},
};
console.log('rule'.padEnd(24)+syms.map(s=>s.padStart(6)).join(''));
const holdRow=[];for(const s of syms){const from=Math.max(19940101,L.firstDay(s)+10000);holdRow.push(Q.stats(Q.hold(s,{from})).sharpe);}
console.log('hold Sharpe'.padEnd(24)+holdRow.map(v=>v.toFixed(2).padStart(6)).join(''));
for(const k in rules){const sh=[],at=[],ex=[];for(const sym of syms){const from=Math.max(19940101,L.firstDay(sym)+10000);const spec={sym,...rules[k]};const r=L.ev({[sym]:L.sig(spec)},{from,bench:sym});Q.logTrial('meanrev',`scan ${sym} ${k}`,spec,r.st);sh.push(r.st.sharpe);at.push(r.al.t);ex.push(r.al.alphaYr);}
 console.log(k.padEnd(24)+sh.map(v=>v.toFixed(2).padStart(6)).join(''));console.log('   alpha t'.padEnd(24)+at.map(v=>v.toFixed(1).padStart(6)).join(''));console.log('   alpha %/yr'.padEnd(24)+ex.map(v=>v.toFixed(1).padStart(6)).join(''));}
