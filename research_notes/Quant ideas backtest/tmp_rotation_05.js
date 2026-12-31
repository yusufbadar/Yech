// why do fund proxies and ETFs disagree? same period, same rules
const L=require('./tmp_rotation_lib.js'),S=require('./tmp_rotation_strats.js'),{timed}=require('./tmp_rotation_02.js'),{tr}=require('./tmp_rotation_04.js'),{Q,mapS}=L;
const B4=['SPY','EFA','EEM','AGG'],off='d';
const sh=(W,o)=>Q.stats(Q.run(W,o)).sharpe.toFixed(2);
for(const from of [20041001,20080501]){console.log('from',from,'  fund | etf open | etf close | etf +1day delay');
for(const [n,mk] of [['VAA-G4',f=>S.vaa({fund:f.fund,off,delay:f.delay})],['VAA-G4 (AGG->IEF in etf)',f=>S.vaa({fund:f.fund,off,delay:f.delay,off_:['SPY','EFA','EEM','IEF']})],['VAA-G4 def IEF only',f=>S.vaa({fund:f.fund,off,delay:f.delay,def:['IEF']})],['VAA top1 of SPY,EFA,EEM | all4',f=>S.vaa({fund:f.fund,off,delay:f.delay,def:['IEF']})],
 ['SPY if all4',f=>timed({fund:f.fund,off,delay:f.delay,risky:['SPY'],canary:B4,mom:'13612W',safe:'IEF',all:true})],['GEM',f=>S.gem({fund:f.fund,off,delay:f.delay})],['DAA-G4 top2',f=>S.daa({fund:f.fund,off,delay:f.delay,risky:B4,k:2})],['SPY sma200->IEF',f=>timed({fund:f.fund,off,delay:f.delay,risky:['SPY'],canary:['SPY'],mom:'sma200',safe:'IEF'})]])
 console.log(n.padEnd(32),sh(tr(mk({fund:true})),{from}),'|',sh(tr(mk({fund:false})),{from}),'|',sh(tr(mk({fund:false})),{from,lag:'close'}),'|',sh(tr(mk({fund:false,delay:1})),{from}));}
// which asset does VAA-G4 hold and what does each sleeve earn (etf, from 2004-10)
const W=tr(S.vaa({off}));const C=Q.cal();for(const s in W){let e=0,n=0;for(let t=0;t<C.length;t++)if(C[t]>=20041001){e+=W[s][t];n++;}const one={[s]:W[s]};const r=Q.run(one,{from:20041001,financing:false});let tot=0;for(const x of r.r)tot+=x;console.log(s,'avg weight',(e/n).toFixed(2),'contribution %/yr',(tot/r.r.length*252*100).toFixed(2));}
