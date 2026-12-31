// all strategies with timing luck removed: decide every day, hold the 21-day average of the decisions (= 21 overlapping monthly tranches)
const L=require('./tmp_rotation_lib.js'),S=require('./tmp_rotation_strats.js'),{timed}=require('./tmp_rotation_02.js'),{Q,mapS}=L;
function tr(W,n=21){const o={};for(const s in W){const m=Q.sma(W[s],n);o[s]=m.map(v=>v===v?v:0);}return o;}
module.exports={tr};
if(require.main===module){
const G12=['SPY','IWM','QQQ','VGK','EWJ','EEM','VNQ','DBC','GLD','TLT','HYG','LQD'],G12F=['SPY','IWM','VGK','EWJ','EEM','VNQ','TLT','HYG','LQD','EFA'];
const PER={true:[[19980101,20021231],[20030101,20071231],[20080101,20121231],[20130101,20161231]],false:[[20080501,20121231],[20130101,20161231]]};
function row(name,W,from,fund,params){const spy=mapS('SPY',fund),ief=mapS('IEF',fund);const hs=Q.hold(spy,{from}),h64=Q.run(L.mixW({[spy]:.6,[ief]:.4}),{from});
 const r=Q.run(W,{from}),st=Q.stats(r),a=Q.alpha(r,hs),a6=Q.alpha(r,h64),bp=Q.byPeriod(r,PER[fund]).map(z=>z.sharpe);Q.logTrial('rotation','T21 '+name+(fund?'_fund':'_etf'),{from,...params},st);
 console.log(name.padEnd(26),`${st.sharpe.toFixed(2)} (${st.cagr.toFixed(1)}%, vol ${st.vol.toFixed(1)}, dd ${st.maxdd}, ex ${r.exposure.toFixed(2)}, to ${r.turnover.toFixed(0)}, aSPY ${a.alphaYr} t ${a.t}, a64 t ${a6.t}; ${bp.join('/')})`);}
for(const fund of [true,false]){const from=fund?19980101:20080501,g12=fund?G12F:G12,off='d';console.log('\n=== '+(fund?'FUNDS':'ETFs')+' from '+from+' (tranched 21)');
 const spy=mapS('SPY',fund),ief=mapS('IEF',fund);row('hold SPY',L.mixW({[spy]:1}),from,fund,{});row('60/40',L.mixW({[spy]:.6,[ief]:.4}),from,fund,{});
 const B4=['SPY','EFA','EEM','AGG'];
 const list=[['SPY sma200 ->cash',timed({fund,off,risky:['SPY'],canary:['SPY'],mom:'sma200',safe:null})],['SPY sma200 ->IEF',timed({fund,off,risky:['SPY'],canary:['SPY'],mom:'sma200',safe:'IEF'})],
  ['SPY 12m ->IEF',timed({fund,off,risky:['SPY'],canary:['SPY'],mom:252,safe:'IEF'})],
  ['GEM',S.gem({fund,off})],['GEM zero-thr IEF',S.gem({fund,off,bond:'IEF',zero:true})],['GTAA5',S.gtaa5({fund,off})],['GTAA agg top3',S.gtaaAgg({fund,off,syms:g12,k:3})],
  ['PAA',S.paa({fund,off,syms:g12,k:Math.round(g12.length/2)})],['VAA-G4',S.vaa({fund,off})],['VAA-G4 avg',S.vaa({fund,off,mom:'avg'})],['VAA-G4 top2',S.vaa({fund,off,k:2})],
  ['DAA-G12',S.daa({fund,off,risky:g12,k:Math.round(g12.length/2)})],['DAA-G4 top2',S.daa({fund,off,risky:B4,k:2})],
  ['SPY if all4 13612W',timed({fund,off,risky:['SPY'],canary:B4,mom:'13612W',safe:'IEF',all:true})],['SPY if all4 avg',timed({fund,off,risky:['SPY'],canary:B4,mom:'avg',safe:'IEF',all:true})],['SPY if all4 sma200',timed({fund,off,risky:['SPY'],canary:B4,mom:'sma200',safe:'IEF',all:true})],
  ['SPY frac4 13612W',timed({fund,off,risky:['SPY'],canary:B4,mom:'13612W',safe:'IEF'})],['SPY frac4 avg',timed({fund,off,risky:['SPY'],canary:B4,mom:'avg',safe:'IEF'})],
  ['SPY canary EEM,AGG 13612W',timed({fund,off,risky:['SPY'],canary:['EEM','AGG'],mom:'13612W',safe:'IEF'})]];
 for(const [n,W] of list)row(n,tr(W),from,fund,{});}
}
