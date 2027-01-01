// node themes.js   plain counts behind RESULTS.md: tests run in total, and strict survivors by the measurement they lean on
'use strict';
const fs=require('fs'),path=require('path'),OUT=process.env.M_OUT||path.join(__dirname,'out');
const runs=fs.readdirSync(OUT).filter(f=>/^run_(all|x20)_\d+\.json$/.test(f)).map(f=>JSON.parse(fs.readFileSync(path.join(OUT,f))));
console.log(`search runs: ${runs.length}; ideas tested in all of them together: ${runs.reduce((s,r)=>s+r.ideas.total,0)} (real runs: ${runs.filter(r=>!r.shift).map(r=>r.ideas.total).join(' and ')})`);
for(const tag of['all','x20']){const S=JSON.parse(fs.readFileSync(path.join(OUT,`surv_${tag}_0.big.json`))),nm=r=>[r[0],r[1],r[2]].filter(z=>z>=0).map(z=>S.CN[z]);
 const has=(r,re)=>nm(r).some(n=>re.test(n)),R=S.rows,lose=R.filter(r=>r[6]<0),buy=R.filter(r=>r[6]>0);
 const th=[['at or near a 52-week high (new52 HIGH or xs hi52 HIGH)',/new52 HIGH|xs hi52 HIGH/],['big down day on heavy volume (shock DOWN)',/shock DOWN/],['top 12-month momentum (xs mom HIGH)',/xs mom HIGH/],['Friday',/friday/]];
 console.log(`\n${tag==='all'?'ALL DAYS':'20 BIGGEST DAYS REMOVED'}: ${R.length} strict survivors, ${lose.length} losing-side, ${buy.length} buy-side; holds: ${[1,3,5,10,20,60].map(h=>h+'d '+R.filter(r=>r[3]===h).length).join(', ')}`);
 let rest=lose;for(const[t,re]of th){const k=rest.filter(r=>has(r,re));console.log(`  losing-side survivors with ${t}: ${lose.filter(r=>has(r,re)).length} (not counted in an earlier line: ${k.length})`);rest=rest.filter(r=>!has(r,re));}
 console.log(`  losing-side survivors with none of these: ${rest.length}`);
 const newM=new Set(['hi52age','gapabs','gapfollow','voldry','vs-sector 5d','vs-sector 20d','sector 20d','sector vs-market 20d','samemonth','updays20','maxret20','xs r20','xs mom','xs hi52','xs vol','shock','new52']);
 const cnt={};for(const m of newM)cnt[m]=0;for(const r of R)for(const n of nm(r)){const m=n.replace(/^own /,'').replace(/ (LOW|HIGH|UP|DOWN)$/,'');if(newM.has(m))cnt[m]++;}
 console.log('  survivors using each NEW measurement: '+Object.entries(cnt).map(([k,v])=>k+' '+v).join(', '));
 console.log(`  survivors using only the first miner's measurements: ${R.filter(r=>!nm(r).some(n=>newM.has(n.replace(/^own /,'').replace(/ (LOW|HIGH|UP|DOWN)$/,'')))).length}`);}
const lk=fs.readdirSync(OUT).filter(f=>/^surv_(all|x20)_[1-9]\d*\.big\.json$/.test(f));for(const f of lk){const S=JSON.parse(fs.readFileSync(path.join(OUT,f)));for(const r of S.rows)console.log(`luck survivor in ${f}: ${[r[0],r[1],r[2]].filter(z=>z>=0).map(z=>S.CN[z]).join(' + ')} hold ${r[3]}: A t ${r[6].toFixed(1)}, B t ${r[9].toFixed(1)}`);}
