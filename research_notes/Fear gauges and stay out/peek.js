// Peek test: rebuild every alarm and event on data cut short at 8 dates (the shared Q.leak) and compare with the full build.
// Any mismatch means a signal used a bar from its own future. node peek.js -> out/peek.txt
const fs=require('fs'),path=require('path'),L=require('./lib.js'),{Q}=L;
function build(){const o={};
 for(const sym of ['SPY','QQQ']){const R=L.alarms(sym);for(const z of R.list)o[`A ${sym} ${z.name}`]=z.a;
  const F=Object.keys(R.fam);for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){o[`A ${sym} ${F[i]} AND ${F[j]}`]=L.AND(R.fam[F[i]],R.fam[F[j]]);o[`A ${sym} ${F[i]} OR ${F[j]}`]=L.OR(R.fam[F[i]],R.fam[F[j]]);}}
 for(const z of L.events())o['B '+z.name]=z.a;for(const z of L.grid())o['G '+z.name]=z.a;o['washout']=L.washout();return o;}
const n=Object.keys(build()).length,r=Q.leak(build,8);
// the test must be able to fail: a signal that looks one day ahead has to be caught
const cheat=()=>{const a=L.A('^VIX').x,o=L.N();for(let t=0;t<L.T-1;t++)o[t]=a[t+1]>a[t]?1:0;return{cheat:o};},c=Q.leak(cheat,8);
const txt=`series rebuilt: ${n}\nvalues compared: ${r.checked}\nmismatches: ${r.mismatches}\ncontrol (a signal that peeks one day ahead): ${c.mismatches} mismatches of ${c.checked} (must be above 0)\n`;
fs.mkdirSync(path.join(__dirname,'out'),{recursive:true});fs.writeFileSync(path.join(__dirname,'out','peek.txt'),txt);process.stdout.write(txt);
if(r.mismatches!==0||c.mismatches===0)process.exit(1);
