// node power.js : how small an effect could this search have seen? For each class, the typical (median) size an effect
// needs to reach t = 4 in discovery, from the day-to-day noise of the tests themselves. Reads out/real.json.
const L=require('./lib.js'),fs=require('fs');const real=JSON.parse(fs.readFileSync(__dirname+'/out/real.json'));
const med=a=>{a.sort((x,y)=>x-y);return a.length?a[Math.floor(a.length/2)]:NaN;};let txt='class    hold  tests  median days in A  effect needed for t=4 in A: bp per day in position  ~bp per trade  (round trip cost bp)\n';
for(const cls in real)for(let h=0;h<4;h++){const need=[],days=[];for(const r of real[cls].rows){if(r.h!==h||!r.any||!L.testable(r,'N'))continue;const a=r.per[0];if(!(Math.abs(a.tN)>0))continue;need.push(4*Math.abs(a.mN/a.tN)*1e4);days.push(a.n);}
 txt+=`${cls.padEnd(8)} ${String(L.HZ[h]).padStart(4)}  ${String(need.length).padStart(5)}  ${String(med(days)).padStart(8)}  ${med(need).toFixed(1).padStart(10)}  ${(med(need)*L.HZ[h]).toFixed(0).padStart(8)}  (${(2e4*L.COST[cls]).toFixed(0)})\n`;}
console.log(txt);fs.writeFileSync(__dirname+'/out/power.txt',txt);
