// breadth ("all canaries positive") plateau: momentum kind, canary set, rebalance day
const L=require('./tmp_rotation_lib.js'),{timed}=require('./tmp_rotation_02.js'),{Q,mapS}=L;
const PER={true:[[19960701,19991231],[20000101,20071231],[20080101,20161231]],false:[[20041001,20071231],[20080101,20121231],[20130101,20161231]]};
function row(name,W,from,fund,params){const spy=mapS('SPY',fund),ief=mapS('IEF',fund);const hs=Q.hold(spy,{from}),h64=Q.run(L.mixW({[spy]:.6,[ief]:.4}),{from});
 const r=Q.run(W,{from}),st=Q.stats(r),a=Q.alpha(r,hs),a6=Q.alpha(r,h64),bp=Q.byPeriod(r,PER[fund]).map(z=>z.sharpe);Q.logTrial('rotation',name+(fund?'_fund':'_etf'),{from,...params},st);
 return `${st.sharpe.toFixed(2)} (${st.cagr.toFixed(1)}%, dd ${st.maxdd}, ex ${r.exposure.toFixed(2)}, to ${r.turnover.toFixed(0)}, aSPY t ${a.t}, a64 t ${a6.t}; ${bp.join('/')})`;}
const B4=['SPY','EFA','EEM','AGG'];
for(const fund of [true,false]){const from=fund?19960701:20041001;console.log('\n=== '+(fund?'FUNDS':'ETFs')+' from '+from+'  risky SPY, safe IEF(abs), all-canaries rule');
 console.log('-- momentum kind (canary SPY,EFA,EEM,AGG)');
 for(const kind of ['13612W','avg','avg136','avg3612',21,63,126,252,'sma100','sma200'])console.log(String(kind).padEnd(10),row('all4 '+kind,timed({fund,risky:['SPY'],canary:B4,mom:kind,safe:'IEF',all:true}),from,fund,{kind}));
 console.log('-- canary set (13612W)');
 for(const can of [['SPY'],['SPY','AGG'],['SPY','EFA'],['SPY','EEM'],['EFA','EEM','AGG'],['SPY','EEM','AGG'],['SPY','EFA','AGG'],['SPY','EFA','EEM'],['SPY','EFA','EEM','IEF'],['SPY','EFA','EEM','LQD'],['SPY','EFA','EEM','HYG'],['SPY','EFA','EEM','AGG','VNQ'],['SPY','EFA','EEM','AGG','HYG'],['SPY','IWM','EFA','EEM','AGG']])
  console.log(can.join(',').padEnd(24),row('all '+can.join(','),timed({fund,risky:['SPY'],canary:can,mom:'13612W',safe:'IEF',all:true}),from,fund,{can}));
 console.log('-- rebalance day (13612W, B4)');
 for(const off of [0,1,3,5,8,10,13,16,19,'w','d'])console.log(String(off).padEnd(4),row('all4 off'+off,timed({fund,risky:['SPY'],canary:B4,mom:'13612W',safe:'IEF',all:true,off}),from,fund,{off}));
 console.log('-- safe asset');
 for(const [nm,p] of [['cash',{safe:null}],['IEF abs',{safe:'IEF'}],['IEF always',{safe:'IEF',safeNoAbs:true}],['SHY',{safe:'SHY',safeNoAbs:true}],['TLT abs',{safe:'TLT'}],['LQD abs',{safe:'LQD'}]])console.log(nm.padEnd(12),row('all4 safe '+nm,timed({fund,risky:['SPY'],canary:B4,mom:'13612W',all:true,...p}),from,fund,p));
 console.log('-- risky asset');
 for(const rk of [['SPY'],['EFA'],['EEM'],['SPY','EFA','EEM'],['IWM'],['VNQ']])console.log(rk.join(',').padEnd(14),row('all4 risky '+rk,timed({fund,risky:rk,canary:B4,mom:'13612W',all:true,safe:'IEF'}),from,fund,{rk}),' hold:',Q.stats(Q.run(L.mixW(Object.fromEntries(rk.map(s=>[mapS(s,fund),1/rk.length]))),{from})).sharpe);
}
