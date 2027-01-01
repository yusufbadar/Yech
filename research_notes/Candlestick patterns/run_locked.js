// YQ_SET=lock YQ_DATA=<dir with full history> node run_locked.js <from yyyymmdd> <to yyyymmdd>
// Runs exactly the tests listed in frozen.json on the given date range, as one period. For the coordinator only.
// Without YQ_SET=lock the shared loader hides every bar after 2016-12-31, so a locked range then prints "no days".
const L=require('./lib.js'),fs=require('fs');const from=+process.argv[2],to=+process.argv[3];
if(!(from>19000000&&to>=from)){console.log('usage: node run_locked.js 20170101 20261231');process.exit(1);}
const F=JSON.parse(fs.readFileSync(__dirname+'/frozen.json'));
console.log(`data set: ${L.Q.SET}; range ${from}-${to}; ${F.rules.length} frozen tests (${F.status})`);
const f1=x=>(x>=0?'+':'')+x.toFixed(2);
for(const cls of [...new Set(F.rules.map(r=>r.cls))]){const K=L.loadClass(cls,[[from,to]]);if(!K||!K.ND){console.log(cls,'no days in range');continue;}
 const mine=F.rules.filter(r=>r.cls===cls),only=new Set(mine.map(r=>L.PNAMES.indexOf(r.pattern)+'|'+L.CTX.indexOf(r.context)));const rows=L.search(K,{only});
 for(const r of mine){const row=rows.find(z=>L.PNAMES[z.p]===r.pattern&&L.CTX[z.c]===r.context&&L.HZ[z.h]===r.hold),a=row.per[0];
  console.log(`${cls} ${r.pattern} | ${r.context} | hold ${r.hold} | ${r.signal} | dev-years verdict: ${r.verdict}`);
  console.log(`   days ${a.n}, trades ${a.trades}, excess per day ${(a.mN*1e4).toFixed(1)}bp, tN ${f1(a.tN)}, tC ${f1(a.tC)} (${a.nC} days), tM ${f1(a.tM)} (${a.nM} days), excess per trade ${(a.exTrade*1e4).toFixed(0)}bp before costs (round trip costs ${(2e4*L.COST[cls]).toFixed(0)}bp)`);
  console.log(`   same sign as in the dev years on tN: ${Math.sign(a.tN)===r.sign?'yes':'NO'}, on tC: ${Math.sign(a.tC)===r.sign?'yes':'NO'}`);}}
