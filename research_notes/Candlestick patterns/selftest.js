// node selftest.js : does the engine find an effect that is really there, and does the peek test catch a cheat?
const L=require('./lib.js'),{check}=require('./leak.js'),fs=require('fs');fs.mkdirSync(__dirname+'/out',{recursive:true});
let txt='';const P=s=>{console.log(s);txt+=s+'\n';};
const cls='STOCK',p=L.PNAMES.indexOf('spinning_top'),only=new Set([p+'|0']);
const show=(tag,rows)=>{const r=rows.find(r=>r.h===0);P(`${tag}: spinning_top alone, hold 1: A tN ${r.per[0].tN.toFixed(1)} tC ${r.per[0].tC.toFixed(1)} tM ${r.per[0].tM.toFixed(1)} | B tN ${r.per[1].tN.toFixed(1)} tC ${r.per[1].tC.toFixed(1)} tM ${r.per[1].tM.toFixed(1)}`);return r;};
let K=L.loadClass(cls);const r0=show('as is            ',L.search(K,{only}));
K=L.loadClass(cls);for(const m of K.M)for(let t=m.i0;t<m.n-1;t++)if(m.pat[p][t])m.eoc[t+1]+=.004; // plant +0.4% on the entry day
const r1=show('with +0.4% planted',L.search(K,{only}));
K=L.loadClass(cls);for(const m of K.M)for(let t=m.i0;t<m.n-1;t++)if(m.pat[p][t])m.eoc[t+1]+=.004;L.transform(K,1021,0);
const r2=show('planted, then slid',L.search(K,{only}));
const ok1=r1.per[0].tC>8&&r1.per[1].tC>8&&r1.per[0].tN>8&&Math.abs(r2.per[0].tC)<4;
P('planted effect found by the engine and gone after sliding: '+(ok1?'YES':'NO'));
// a cheating "pattern": today's flag reads tomorrow's bar
const cheat=(D,c,s)=>{const b=L.build(D,c,s);for(let t=0;t<b.n-1;t++)b.pat[0][t]=D.x[t+1]>D.x[t]?1:0;return b;};
const D=L.Q.load('AAPL'),lk=check(D,cls,'AAPL',cheat);P(`cheating signal: peek test mismatches ${lk.bad} of ${lk.chk} (must be above 0)`);
fs.writeFileSync(__dirname+'/out/selftest.txt',txt);if(!ok1||!lk.bad)process.exit(1);
