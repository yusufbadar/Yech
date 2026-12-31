// baskets of independent dip-buys (1/N each) and sub-periods
const L=require('./tmp_meanrev_lib.js'),{Q,T,C}=L;
const G={idx:['SPY','QQQ','IWM','DIA','MDY'],sec:['XLF','XLK','XLE','XLV','XLI','XLP','XLY','XLU','XLB'],spy:['SPY'],qqq:['QQQ'],intl:['EFA','EEM','EWJ','VGK','FXI','EWZ']};
G.all=[...G.idx,...G.sec];
const rules={
 'rsi2<10 x sma5':{e:'rsi2',th:10,x:'sma5'},
 'rsi2<10 x sma5 +200':{e:'rsi2',th:10,x:'sma5',trend:200},
 'ibs<.2 x prevHigh':{e:'ibs',th:.2,x:'prevHigh'},
 'ibs<.2 x prevHigh +200':{e:'ibs',th:.2,x:'prevHigh',trend:200},
 'streak3 x sma5':{e:'streak',th:3,x:'sma5'},
 'rsi2<10 x prevHigh':{e:'rsi2',th:10,x:'prevHigh'},
};
const P=[[19940101,19991231],[20000101,20071231],[20080101,20121231],[20130101,20161231]];
function basket(syms,rule){const W={};for(const s of syms)W[s]=L.sig({sym:s,...rule}).map(v=>v/syms.length);return W;}
function ewHold(syms){const W={};for(const s of syms){const a=Q.aligned(s);W[s]=Float64Array.from(a.x,v=>v>0?1/syms.length:0);}return W;}
for(const g of['spy','qqq','idx','sec','all','intl']){const syms=G[g];const from=g==='spy'?19940101:g==='idx'?19960101:g==='qqq'?20000101:g==='intl'?20050101:20000101;
 const hb=Q.run(ewHold(syms),{from});const hs=Q.byPeriod(hb,P);console.log(`== ${g} from ${from}  EW hold: ${Q.fmt(Q.stats(hb))} | per: ${hs.map(p=>p.sharpe??'-').join(' ')}`);
 for(const k in rules){const W=basket(syms,rules[k]);const r=Q.run(W,{from}),st=Q.stats(r),al=Q.alpha(r,hb),r2=Q.stats(Q.run(W,{from,costMult:2})),rl=Q.stats(Q.run(W,{from,lag:'close'}));Q.logTrial('meanrev',`basket ${g} ${k}`,rules[k],st);
  const bp=Q.byPeriod(r,P);
  console.log(`${k.padEnd(24)} ${st.cagr}% vol ${st.vol} Sh ${st.sharpe} dd ${st.maxdd} exp ${r.exposure.toFixed(2)} | 2x ${r2.sharpe} | lagClose ${rl.sharpe} | a ${al.alphaYr} t ${al.t} | per Sh: ${bp.map(p=>p.sharpe??'-').join(' ')} | per cagr: ${bp.map(p=>p.cagr??'-').join(' ')}`);}}
