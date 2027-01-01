// node audit.js : what the data looks like BEFORE any return is read. Bars thrown out, pattern and context frequencies.
const L=require('./lib.js'),fs=require('fs');fs.mkdirSync(__dirname+'/out',{recursive:true});
let txt='';const P=s=>{console.log(s);txt+=s+'\n';};
P('# Data audit (no returns read). Data set: '+L.Q.SET);
const freq={};
for(const cls in L.CLASSES){const K=L.loadClass(cls);if(!K){P(`\n## ${cls}: no data`);continue;}
 const miss=L.CLASSES[cls].filter(s=>!K.M.find(m=>m.s===s));
 P(`\n## ${cls}: ${K.M.length} markets loaded${miss.length?' (missing or under 300 bars: '+miss.join(' ')+')':''}`);
 P('periods: '+K.periods.map(p=>p.join('-')).join(' | ')+`, ${K.ND} dates`);
 P('market      first     last      bars  inSpan  clean%  stale%  O=C%  H=L%  O=C1%');
 let tb=0,tc=0;const pc=new Float64Array(L.NP),cc=new Float64Array(L.CTX.length),pcA=new Float64Array(L.NP),pcB=new Float64Array(L.NP);
 for(const m of K.M){let span=0,cl=0,st=0;for(let t=0;t<m.n;t++){if(m.di[t]<0)continue;span++;if(m.clean[t])cl++;if(m.stale[t])st++;const k=K.per[m.di[t]];
   for(let p=0;p<L.NP;p++)if(m.pat[p][t]){pc[p]++;if(k===0)pcA[p]++;else pcB[p]++;}for(let c=0;c<L.CTX.length;c++)if(m.ctx[c][t])cc[c]++;}
  tb+=span;tc+=cl;P(`${m.s.padEnd(11)} ${m.d[0]}  ${m.d[m.n-1]}  ${String(m.n).padStart(5)}  ${String(span).padStart(5)}  ${(100*cl/Math.max(1,span)).toFixed(1).padStart(5)}  ${(100*st/Math.max(1,span)).toFixed(1).padStart(5)}  ${(100*m.share.oc).toFixed(1).padStart(4)}  ${(100*m.share.hl).toFixed(1).padStart(4)}  ${(100*m.share.pc).toFixed(1).padStart(4)}`);}
 P(`total bars in span ${tb}, clean ${tc} (${(100*tc/tb).toFixed(1)}%)`);
 P('context frequency, % of clean bars: '+L.CTX.map((c,i)=>`${c} ${(100*cc[i]/tc).toFixed(1)}`).join(', '));
 freq[cls]={clean:tc,pat:Array.from(pc),patA:Array.from(pcA),patB:Array.from(pcB)};}
P('\n## Pattern frequency: signals per 1,000 clean bars (count in A / count in B)');
const cl=Object.keys(freq);P('pattern'.padEnd(18)+cl.map(c=>c.padStart(22)).join(''));
for(let p=0;p<L.NP;p++)P(L.PNAMES[p].padEnd(18)+cl.map(c=>`${(1000*freq[c].pat[p]/freq[c].clean).toFixed(1)} (${freq[c].patA[p]}/${freq[c].patB[p]})`.padStart(22)).join(''));
fs.writeFileSync(__dirname+'/out/audit.txt',txt);fs.writeFileSync(__dirname+'/out/freq.json',JSON.stringify(freq));
