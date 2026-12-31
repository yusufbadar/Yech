// first look: single ETF, each entry type, standard published values, exit close>sma5 vs prevHigh
const L=require('./tmp_meanrev_lib.js'),{Q}=L;
const syms=['SPY','QQQ','IWM'];
const entries=[['rsi2',10],['rsi2',5],['ibs',0.2],['ibs',0.1],['streak',3],['streak',2],['dist',2],['lowN',5],['lowN',7]];
for(const sym of syms){const from=Math.max(19940101,L.firstDay(sym)+10000);console.log('==',sym,from);
 for(const trend of[0,200])for(const x of['sma5','prevHigh','up'])for(const[e,th]of entries){const spec={sym,e,th,trend,x};const W={[sym]:L.sig(spec)};const r=L.ev(W,{from,bench:sym});Q.logTrial('meanrev',`single ${sym} ${e}${th} t${trend} x${x}`,spec,r.st);console.log(L.line(`${e}${th} tr${trend} x:${x}`,r));}}
