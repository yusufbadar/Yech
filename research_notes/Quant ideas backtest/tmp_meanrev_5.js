// plateau grids: entry threshold x exit, on SPY (1994+) and the 14-ETF US basket (2000+). cells: Sharpe / alpha-t vs EW hold / exposure
const L=require('./tmp_meanrev_lib.js'),{Q,T,C}=L;
const ALL=['SPY','QQQ','IWM','DIA','MDY','XLF','XLK','XLE','XLV','XLI','XLP','XLY','XLU','XLB'];
function basket(syms,rule){const W={};for(const s of syms)W[s]=L.sig({sym:s,...rule}).map(v=>v/syms.length);return W;}
function ewHold(syms){const W={};for(const s of syms){const a=Q.aligned(s);W[s]=Float64Array.from(a.x,v=>v>0?1/syms.length:0);}return W;}
const exits=[['sma5',{x:'sma5'}],['prevHi',{x:'prevHigh'}],['rsi>50',{x:'rsi',xth:50}],['rsi>70',{x:'rsi',xth:70}],['rsi>90',{x:'rsi',xth:90}],['3d',{x:'days',maxHold:3}],['5d',{x:'days',maxHold:5}],['10d',{x:'days',maxHold:10}]];
const grids={rsi2:[5,10,15,20,30],ibs:[.1,.15,.2,.25,.3,.4],streak:[2,3,4],rsi3:[10,15,20,30],rsi4:[15,20,25,30]};
for(const[gn,syms,from]of[['SPY',['SPY'],19940101],['US14',ALL,20000101]]){const hb=Q.run(ewHold(syms),{from});console.log(`==== ${gn} from ${from}: hold ${Q.fmt(Q.stats(hb))}`);
 for(const trend of[0,200]){for(const e in grids){console.log(`-- ${e} trend ${trend}   cells: Sharpe/alpha-t/exposure`);console.log('th'.padEnd(6)+exits.map(x=>x[0].padStart(16)).join(''));
  for(const th of grids[e]){let row=String(th).padEnd(6);for(const[xn,xs]of exits){const rule={e,th,trend,...xs};const W=basket(syms,rule);const r=Q.run(W,{from}),st=Q.stats(r),al=Q.alpha(r,hb);Q.logTrial('meanrev',`grid ${gn} ${e}${th} t${trend} ${xn}`,rule,st);row+=`${st.sharpe.toFixed(2)}/${al.t.toFixed(1)}/${r.exposure.toFixed(2)}`.padStart(16);}console.log(row);}}}}
