// node run_locked.js FROM TO   (yyyymmdd). The recorded rules of RESULTS.md on any date range, with no edits.
// For the locked years the coordinator runs:  YQ_SET=lock YQ_DATA=<folder with bars after 2016> ./run_locked.sh 20170101 20261231
// Bars before FROM are warm-up only. "Normal" returns are each market's own averages inside FROM..TO.
const L=require('./pairs_lib.js');const FROM=+process.argv[2],TO=+process.argv[3];if(!(FROM>19000000&&TO>=FROM)){console.error('usage: node run_locked.js FROM TO (yyyymmdd)');process.exit(1);}
if(FROM>20161231&&L.Q.SET!=='lock'){console.error('Dates after 2016-12-31 are locked: set YQ_SET=lock (coordinator only).');process.exit(1);}
const P=[[FROM,TO]],pi=L.periodIndex(P),f=(v,d=1)=>(+v).toFixed(d),bp=v=>f(v*1e4);
console.log(`# Recorded rules on ${FROM}..${TO} (data mode: ${L.Q.SET}, last bar ${L.C[L.T-1]})\n`);
console.log('Bought at the next open. bp = excess per trade over the market\'s own normal return, before cost unless stated. t = t-value of the daily average (one number per day).\n');
console.log('| panel | rule | trades | days held | bp/trade | t | after 1x cost | after 2x cost | one bar late | against the list: bp/trade | t | plain dip rule bp/trade | least-correlated partner bp/trade | t over same-sized drop (against the list) | long-short bp/trade | t |');console.log('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
const RULES=[['Z',60,2,'lag','reference Z60 k2 LAGGARD'],['Z',20,1.5,'lag','near miss Z20 k1.5 LAGGARD'],['Z',20,1.5,'lead','near miss mirror Z20 k1.5 LEADER']];
for(const panel of['ALL','G','A','B','C','DEF']){const rel=L.relPieces(L.panelList(panel),P,pi);for(const[fam,N,k,side,lab]of RULES){const key=side+k,tr=L.panelTrades(panel,fam,N)[key],own=L.panelTrades(panel,fam,N,'own')[key],un=L.panelTrades(panel,fam,N,'unrel')[key];
 const a=L.score(tr,{P,pi}).per[0],n1=L.score(tr,{P,pi,cm:1}).per[0],n2=L.score(tr,{P,pi,cm:2}).per[0],t2=L.score(tr,{P,pi,lag:2}).per[0],r=L.score(tr,{P,pi,rel}).per[0],o=L.score(own,{P,pi}).per[0],u=L.score(un,{P,pi}).per[0],d=L.scoreCtrl(tr,panel,fam,N,P,pi,false,rel).per[0],ls=side==='lag'?L.score(tr,{P,pi,ls:true}).per[0]:null;
 console.log(`| ${panel} | ${lab} | ${a.nTr} | ${f(a.hold)} | ${bp(a.mTr)} | ${f(a.t,2)} | ${bp(n1.mTr)} | ${bp(n2.mTr)} | ${bp(t2.mTr)} | ${bp(r.mTr)} | ${f(r.t,2)} | ${bp(o.mTr)} | ${bp(u.mTr)} | ${f(d.t,2)} | ${ls?bp(ls.mTr):''} | ${ls?f(ls.t,2):''} |`);}}
