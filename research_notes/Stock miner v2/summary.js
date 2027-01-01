// node summary.js   real against luck, from out/run_*.json (written by miner2.js). "Clearly above luck" = at least 3 times the largest luck count and at least 10 more.
'use strict';
const fs=require('fs'),path=require('path'),OUT=process.env.M_OUT||path.join(__dirname,'out');
const clear=(real,luck)=>luck.length&&real>=3*Math.max(...luck)&&real>=Math.max(...luck)+10;
for(const set of['all','x20']){const runs=fs.readdirSync(OUT).filter(f=>f.startsWith(`run_${set}_`)).map(f=>JSON.parse(fs.readFileSync(path.join(OUT,f)))).sort((a,b)=>a.shift-b.shift);
 const real=runs.find(r=>r.shift===0),luck=runs.filter(r=>r.shift);if(!real){console.log(`(${set}: no real run yet)`);continue;}
 console.log(`\n=== ${set==='all'?'ALL DAYS':'THE 20 BIGGEST S&P 500 MOVE DAYS OF 1994-2016 REMOVED'}: ${real.stocks} stocks, ${real.conditions} conditions ===`);
 console.log(`ideas tested, real run: ${real.ideas.total} (single ${real.ideas.single}, pair ${real.ideas.pair}, triple ${real.ideas.triple} from ${real.promising_pairs} promising pairs)`);
 console.log(`ideas tested, luck runs (shifts ${luck.map(r=>r.shift).join(', ')}): ${luck.map(r=>r.ideas.total).join(', ')}  | promising pairs: ${luck.map(r=>r.promising_pairs).join(', ')}`);
 const row=(name,get)=>{const R=get(real),Lk=luck.map(get);console.log(`  ${name.padEnd(58)} real ${String(R).padStart(7)} | luck ${Lk.join(', ')} (max ${Lk.length?Math.max(...Lk):'-'}) | ${clear(R,Lk)?'CLEARLY ABOVE LUCK':'not clearly above luck'}`);};
 for(const c of['single','pair','triple','total']){const g=o=>q=>r=>c==='total'?r[o].single[q]+r[o].pair[q]+r[o].triple[q]:r[o][c][q];console.log(` ${c}:`);
  [3,3.5,4].forEach((th,i)=>{row(`|t| in A >= ${th}`,g('passA')(i+1));row(`|t| in A >= ${th}, confirmed in B (same sign, |t|>=2)`,g('passA_confirmedB')(i+1));});
  row('STRICT: |t| in A >= 4 and B same sign |t| >= 2.5',r=>c==='total'?r.strict.single+r.strict.pair+r.strict.triple:r.strict[c]);row('   of the STRICT ones, buy side',r=>c==='total'?r.strict_buy.single+r.strict_buy.pair+r.strict_buy.triple:r.strict_buy[c]);}
 const fp=path.join(OUT,`families_${set}.json`);if(fs.existsSync(fp)){const s=JSON.parse(fs.readFileSync(fp)).sum,Lk=luck.map(r=>r.strict.single+r.strict.pair+r.strict.triple);
  console.log(` families: ${s.survivors} strict survivors, ${s.clustered} clustered into ${s.families} families, ${s.new_families} of them new`);
  console.log(`  survivors in NEW families: ${s.survivors_in_new} against ALL luck survivors ${Lk.join(', ')} -> ${clear(s.survivors_in_new,Lk)?'CLEARLY ABOVE LUCK':'not clearly above luck'}`);}}
