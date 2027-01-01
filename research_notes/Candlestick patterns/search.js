// node search.js : the whole search on real signals, then one bar late, then 20 time-slid luck runs. Writes out/*.json
const L=require('./lib.js'),fs=require('fs');fs.mkdirSync(__dirname+'/out',{recursive:true});
const only=process.argv[2]?process.argv[2].split(','):Object.keys(L.CLASSES);const real={},late={},luck={};const T0=Date.now();
for(const cls of only){let K=L.loadClass(cls);if(!K){console.log(cls,'no data');continue;}
 const meta={periods:K.periods,markets:K.M.map(m=>m.s),dates:K.ND};
 console.log(`\n${cls}: ${K.M.length} markets, periods ${K.periods.map(p=>p.join('-')).join(' | ')}`);
 const rows=L.search(K);real[cls]={...meta,rows};const s=L.summary(rows);
 console.log(`  real : tests ${s.tests} (testable ${s.testable}) strict N-pass ${s.N} C-pass ${s.C} | soft N ${s.softN} C ${s.softC} | biggest |t| in A: tN ${s.maxN.toFixed(2)} tC ${s.maxC.toFixed(2)}  [${((Date.now()-T0)/1000).toFixed(0)}s]`);
 K=L.loadClass(cls);L.transform(K,0,1);const rl=L.search(K);late[cls]={...meta,rows:rl};const sl=L.summary(rl);
 console.log(`  late : strict N-pass ${sl.N} C-pass ${sl.C} | soft N ${sl.softN} C ${sl.softC}`);
 luck[cls]={real:s,late:sl,slid:[]};
 for(const sh of L.SHIFTS){K=L.loadClass(cls);L.transform(K,sh,0);const z=L.summary(L.search(K));z.shift=sh;luck[cls].slid.push(z);
  console.log(`  slid ${String(sh).padStart(4)}: strict N-pass ${z.N} C-pass ${z.C} | soft N ${z.softN} C ${z.softC} | biggest |t| in A: tN ${z.maxN.toFixed(2)} tC ${z.maxC.toFixed(2)}`);}}
const merge=(f,o)=>{let old={};if(process.argv[2]&&fs.existsSync(f))old=JSON.parse(fs.readFileSync(f));fs.writeFileSync(f,JSON.stringify({...old,...o}));};
merge(__dirname+'/out/real.json',real);merge(__dirname+'/out/late.json',late);merge(__dirname+'/out/luck.json',luck);
console.log(`done in ${((Date.now()-T0)/1000).toFixed(0)}s`);
