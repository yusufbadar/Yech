// tranched plateau for the canary-breadth gate on SPY
const L=require('./tmp_rotation_lib.js'),{timed}=require('./tmp_rotation_02.js'),{tr}=require('./tmp_rotation_04.js'),{Q,mapS}=L;
const PER={true:[[19960701,19991231],[20000101,20031231],[20040101,20071231],[20080101,20111231],[20120101,20161231]],false:[[20041001,20071231],[20080101,20111231],[20120101,20161231]]};
function row(name,W,from,fund,params){const spy=mapS('SPY',fund),ief=mapS('IEF',fund);const hs=Q.hold(spy,{from}),h64=Q.run(L.mixW({[spy]:.6,[ief]:.4}),{from});
 const r=Q.run(W,{from}),st=Q.stats(r),a=Q.alpha(r,hs),a6=Q.alpha(r,h64),bp=Q.byPeriod(r,PER[fund]).map(z=>z.sharpe.toFixed(2));Q.logTrial('rotation','T21 '+name+(fund?'_fund':'_etf'),{from,...params},st);
 return `${st.sharpe.toFixed(2)} (${st.cagr.toFixed(1)}%, vol ${st.vol.toFixed(1)}, dd ${st.maxdd}, ex ${r.exposure.toFixed(2)}, to ${r.turnover.toFixed(0)}, aSPY t ${a.t}, a64 t ${a6.t}; ${bp.join('/')})`;}
const B4=['SPY','EFA','EEM','AGG'],off='d';
const out={};
for(const fund of [true,false]){const from=fund?19960701:20041001;console.log('\n=== '+(fund?'FUNDS':'ETFs')+' from '+from+'  SPY when ALL canaries positive, else IEF if IEF positive, else cash; tranched 21');
 const spy=mapS('SPY',fund),ief=mapS('IEF',fund);console.log('hold SPY  ',row('hold',L.mixW({[spy]:1}),from,fund,{}));console.log('60/40     ',row('6040',L.mixW({[spy]:.6,[ief]:.4}),from,fund,{}));
 console.log('-- momentum kind');
 for(const kind of ['13612W','avg','avg136','avg3612',21,42,63,84,126,189,252,'sma50','sma100','sma150','sma200'])console.log(String(kind).padEnd(10),row('all4 '+kind,tr(timed({fund,off,risky:['SPY'],canary:B4,mom:kind,safe:'IEF',all:true})),from,fund,{kind}));
 console.log('-- canary set (13612W): all must be positive');
 for(const can of [['SPY'],['EEM'],['AGG'],['EFA'],['SPY','AGG'],['SPY','EFA'],['SPY','EEM'],['EEM','AGG'],['EFA','EEM','AGG'],['SPY','EEM','AGG'],['SPY','EFA','AGG'],['SPY','EFA','EEM'],['SPY','EFA','EEM','IEF'],['SPY','EFA','EEM','LQD'],['SPY','EFA','EEM','AGG','VNQ'],['SPY','IWM','EFA','EEM','AGG'],['SPY','EFA','EEM','AGG','LQD']])
  console.log(can.join(',').padEnd(24),row('all '+can.join(','),tr(timed({fund,off,risky:['SPY'],canary:can,mom:'13612W',safe:'IEF',all:true})),from,fund,{can}));
 console.log('-- tranche length (days averaged)');
 for(const n of [1,5,10,21,42,63])console.log(String(n).padEnd(4),row('all4 tr'+n,tr(timed({fund,off,risky:['SPY'],canary:B4,mom:'13612W',safe:'IEF',all:true}),n),from,fund,{n}));
 console.log('-- safe asset');
 for(const [nm,p] of [['cash',{safe:null}],['IEF abs',{safe:'IEF'}],['IEF always',{safe:'IEF',safeNoAbs:true}],['SHY',{safe:'SHY',safeNoAbs:true}],['TLT abs',{safe:'TLT'}],['LQD abs',{safe:'LQD'}],['IEF sma200',{safe:'IEF',safeMom:'sma200'}],['IEF 252',{safe:'IEF',safeMom:252}]])console.log(nm.padEnd(12),row('all4 safe '+nm,tr(timed({fund,off,risky:['SPY'],canary:B4,mom:'13612W',all:true,...p})),from,fund,p));
 console.log('-- risky asset (same gate) vs holding it');
 for(const rk of [['SPY'],['EFA'],['EEM'],['SPY','EFA','EEM'],['IWM'],['VNQ'],['HYG']])console.log(rk.join(',').padEnd(14),row('all4 risky '+rk,tr(timed({fund,off,risky:rk,canary:B4,mom:'13612W',all:true,safe:'IEF'})),from,fund,{rk}),' hold:',Q.stats(Q.run(L.mixW(Object.fromEntries(rk.map(s=>[mapS(s,fund),1/rk.length]))),{from})).sharpe);
}
