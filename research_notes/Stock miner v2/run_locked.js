// node run_locked.js <from yyyymmdd> <to yyyymmdd>      runs exactly the frozen rules of frozen.json on that date range, nothing else.
// For the locked years the coordinator fetches without YQ_END and sets YQ_SET=lock:   YQ_SET=lock node run_locked.js 20170101 20261231
// "Normal" = each stock's own average day inside the given range (like with like). Bars before <from> are warm-up only.
'use strict';
const fs=require('fs'),path=require('path'),L=require('./lib2.js'),D=require('./detail.js');
const{T,Q}=L,from=+process.argv[2],to=+process.argv[3];if(!(from>19900000&&to>from)){console.error('usage: node run_locked.js <from yyyymmdd> <to yyyymmdd>');process.exit(1);}
const FZ=JSON.parse(fs.readFileSync(path.join(__dirname,'frozen.json'))),u=L.idx(from),w=Math.min(T,L.idx(to+1));
console.log(`frozen rules on ${L.C[u]} to ${L.C[w-1]} (${w-u} trading days), data mode: ${Q.SET}`);
if(FZ.pass_mark)console.log('pass mark written before the locked years were opened: '+FZ.pass_mark);
if(!FZ.rules.length){console.log('No rule is frozen: '+FZ.note);process.exit(0);}
const B=L.build({from:Math.max(300,u-80)}),C=D.context(B,[[u,w]]),f1=x=>(x>=0?'+':'')+x.toFixed(1),f2=x=>(x>=0?'+':'')+x.toFixed(2);
console.log(`panel: ${B.N} stocks (survivors)`);
const one=m=>`t ${f1(m[0].t)}, ${f1(m[0].bp)} bp/day extra, ${m[0].n} days in a position`;
for(const r of FZ.rules){const ks=D.kOf(B,r.conditions),h=r.hold,tr=D.trades(B,C,ks,h)[0],trl=D.trades(B,C,ks,h,{variant:'rawlist'})[0];
 console.log(`\n${r.name} [${r.signal}]: ${r.conditions.join(' + ')}, hold ${h} days`);
 console.log(`  against its own normal : ${one(D.measure(B,C,ks,h))}`);
 console.log(`  per trade              : ${tr.trades} trades, ${f2(tr.pct)}% extra each, ${tr.days.toFixed(1)} days each, ${Math.round(tr.win*100)}% above normal`);
 console.log(`  against the list       : ${one(D.measure(B,C,ks,h,{variant:'panel'}))}`);
 console.log(`  raw return minus the list's raw return (no own normal): ${one(D.measure(B,C,ks,h,{variant:'rawlist'}))}; per trade ${f2(trl.pct)}%`);
 console.log(`  20 biggest days removed: ${one(D.measure(B,C,ks,h,{variant:'x20'}))}`);
 console.log(`  one bar late           : ${one(D.measure(B,C,ks,h,{late:1}))}`);
 for(const cm of[1,2]){const p=D.portfolio(B,ks,h,from,to,r.side,cm);
  console.log(`  as a portfolio, cost x${cm} (${cm*0.05}% a side): ${Q.fmt(p.rule)} | invested ${(p.exposure*100).toFixed(0)}% of the time-weighted account, turnover ${p.turnover.toFixed(1)}x a year`);
  if(cm===1)console.log(`     same list held equally: ${Q.fmt(p.list)}\n     SPY held              : ${Q.fmt(p.spy)}`);
  console.log(`     alpha against the list: ${p.alphaList.alphaYr}%/yr (t ${p.alphaList.t}, beta ${p.alphaList.beta}) | against SPY: ${p.alphaSpy.alphaYr}%/yr (t ${p.alphaSpy.t}, beta ${p.alphaSpy.beta})`);}}
