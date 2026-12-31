const L=require('./tmp_rotation_lib.js'),S=require('./tmp_rotation_strats.js'),{Q}=L;
const G12=['SPY','IWM','QQQ','VGK','EWJ','EEM','VNQ','DBC','GLD','TLT','HYG','LQD'];
const G12F=['SPY','IWM','VGK','EWJ','EEM','VNQ','TLT','HYG','LQD','EFA'];
const SEC=['XLF','XLK','XLE','XLV','XLI','XLP','XLY','XLU','XLB'];
function table(title,from,fund,list){console.log('\n== '+title+' from '+from);const spy=L.mapS('SPY',fund),ief=L.mapS('IEF',fund);
 const hs=Q.hold(spy,{from}),h64=Q.run(L.mixW({[spy]:.6,[ief]:.4}),{from});console.log('hold '+spy.padEnd(29),Q.fmt(Q.stats(hs)));console.log('60/40'.padEnd(34),Q.fmt(Q.stats(h64)));
 for(const [name,W,params] of list){const r=Q.run(W,{from}),st=Q.stats(r),r2=Q.stats(Q.run(W,{from,costMult:2})),a=Q.alpha(r,hs),a6=Q.alpha(r,h64);Q.logTrial('rotation',name+(fund?'_fund':'_etf'),{from,...params},st);
  console.log(name.padEnd(34),Q.fmt(st),'to',r.turnover.toFixed(1),'ex',r.exposure.toFixed(2),'| 2x',r2.sharpe,'| aSPY',a.alphaYr,'t',a.t,'b',a.beta,'| a6040',a6.alphaYr,'t',a6.t);}}
for(const fund of [false,true]){const from=fund?19980101:20080501;const g12=fund?G12F:G12;
 table(fund?'FUND proxies':'ETFs',from,fund,[
  ['GEM',S.gem({fund}),{}],
  ['GEM bondAbs',S.gem({fund,bondAbs:true}),{bondAbs:1}],
  ['GTAA5',S.gtaa5({fund}),{}],
  ['GTAA agg top3',S.gtaaAgg({fund,syms:g12,k:3}),{k:3}],
  ['PAA top6 a2',S.paa({fund,syms:g12,k:Math.round(g12.length/2)}),{}],
  ['VAA-G4',S.vaa({fund}),{}],
  ['VAA-G4 defAbs',S.vaa({fund,defAbs:true}),{}],
  ['DAA-G12',S.daa({fund,risky:g12,k:Math.round(g12.length/2)}),{}],
  ['DAA-G4 top2',S.daa({fund,risky:['SPY','EFA','EEM','AGG'],k:2}),{}],
 ]);}
// sectors
table('Sectors (ETF)',20000301,false,[
 ['SEC top3 avg',S.rot({risky:SEC,k:3,mom:'avg',noAbs:true}),{}],
 ['SEC top3 avg abs->cash',S.rot({risky:SEC,k:3,mom:'avg'}),{}],
 ['SEC top3 avg gate SPY200',S.rot({risky:SEC,k:3,mom:'avg',noAbs:true,gate:'SPY'}),{}],
 ['SEC EW hold',L.mixW(Object.fromEntries(SEC.map(s=>[s,1/9]))),{}],
 ['SEC EW gate SPY200',S.rot({risky:SEC,k:9,mom:'avg',noAbs:true,gate:'SPY'}),{}],
 ['SPY sma200 monthly',S.rot({risky:['SPY'],k:1,mom:'sma200'}),{}],
]);
