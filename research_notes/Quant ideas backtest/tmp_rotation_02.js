// decomposition: what part of the family works? timing SPY alone with different signals, safe asset choices
const L=require('./tmp_rotation_lib.js'),S=require('./tmp_rotation_strats.js'),{Q,mapS,mom,rebFlags,holdW,cashRet}=L;
// timed(p): risky asset list held equal weight * fraction f(t), where f = share of canaries with mom>0 ; remainder to safe (if its mom>0 or safeNoAbs) else cash
function timed(p){const R=p.risky.map(s=>mapS(s,p.fund)),CN=p.canary.map(s=>mapS(s,p.fund)),kind=p.mom||'13612W',mc=CN.map(s=>mom(s,kind)),safe=p.safe?mapS(p.safe,p.fund):null,ms=safe?mom(safe,p.safeMom||kind):null,f=rebFlags(p.off??0);
 const all=[...new Set([...R,...(safe?[safe]:[])])];const ar=R.map(s=>Q.aligned(s));
 return holdW(all,f,t=>{if(mc.some(m=>m[t]!==m[t])||ar.some(a=>!(a.x[t]>0))||(ms&&ms[t]!==ms[t]))return null;const o={};all.forEach(s=>o[s]=0);let g=0;mc.forEach(m=>{if(m[t]>0)g++;});
  let fr=p.all?(g===CN.length?1:0):g/CN.length;for(const s of R)o[s]+=fr/R.length;if(safe&&fr<1&&(p.safeNoAbs||ms[t]>0))o[safe]+=1-fr;return o;},p.delay||0);}
module.exports={timed};
if(require.main===module){
const PER={true:[[19960701,19991231],[20000101,20071231],[20080101,20161231]],false:[[20041001,20071231],[20080101,20121231],[20130101,20161231]]};
function row(name,W,from,fund,params){const spy=mapS('SPY',fund),ief=mapS('IEF',fund);const hs=Q.hold(spy,{from}),h64=Q.run(L.mixW({[spy]:.6,[ief]:.4}),{from});
 const r=Q.run(W,{from}),st=Q.stats(r),a=Q.alpha(r,hs),a6=Q.alpha(r,h64),bp=Q.byPeriod(r,PER[fund]).map(z=>z.sharpe);Q.logTrial('rotation',name+(fund?'_fund':'_etf'),{from,...params},st);
 console.log(name.padEnd(30),Q.fmt(st),'to',r.turnover.toFixed(1),'ex',r.exposure.toFixed(2),'| aSPY',a.alphaYr,'t',a.t,'| a6040',a6.alphaYr,'t',a6.t,'| sub',bp.join(' '));}
for(const fund of [true,false]){const from=fund?19960701:20041001;console.log('\n=== '+(fund?'FUNDS':'ETFs')+' from '+from);
 const spy=mapS('SPY',fund),ief=mapS('IEF',fund);
 row('hold',L.mixW({[spy]:1}),from,fund,{});row('60/40',L.mixW({[spy]:.6,[ief]:.4}),from,fund,{});
 for(const safe of [null,'IEF']){console.log('-- safe '+safe);
  for(const [nm,can,kind,all] of [['own 12m',['SPY'],252],['own sma200',['SPY'],'sma200'],['own avg',['SPY'],'avg'],['own 13612W',['SPY'],'13612W'],
   ['canary EEM,AGG 13612W',['EEM','AGG'],'13612W'],['canary EEM,AGG avg',['EEM','AGG'],'avg'],['canary EEM,AGG 12m',['EEM','AGG'],252],['canary EEM,AGG sma200',['EEM','AGG'],'sma200'],
   ['canary EEM 13612W',['EEM'],'13612W'],['canary AGG 13612W',['AGG'],'13612W'],['canary EFA,AGG 13612W',['EFA','AGG'],'13612W'],['canary SPY,AGG 13612W',['SPY','AGG'],'13612W'],
   ['canary SPY,EFA,EEM,AGG 13612W',['SPY','EFA','EEM','AGG'],'13612W'],['all4 SPY,EFA,EEM,AGG 13612W',['SPY','EFA','EEM','AGG'],'13612W',true],['canary SPY,EFA,EEM,AGG avg',['SPY','EFA','EEM','AGG'],'avg'],['canary SPY,EFA,EEM,AGG sma200',['SPY','EFA','EEM','AGG'],'sma200']])
   row(nm,timed({fund,risky:['SPY'],canary:can,mom:kind,safe,all}),from,fund,{can,kind,safe,all});}}
}
