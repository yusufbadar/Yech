// node eval2.js                      the 10 strongest families' leaders (from out/families_all.json), every check of PLAN.md section 7
// node eval2.js "<cond> + <cond>" 5  one rule by name and hold
// node eval2.js @rules.json           a list of named rules [{conditions:[...],hold,tag}]
// M_BRIEF=1 prints one line per rule (used with M_Q / M_WIN to show the neighbouring settings).
'use strict';
const fs=require('fs'),path=require('path'),L=require('./lib2.js'),D=require('./detail.js');
const{T}=L,OUT=process.env.M_OUT||path.join(__dirname,'out'),TOPN=+(process.env.TOPN||10),brief=!!process.env.M_BRIEF;
const t0=L.idx(19940103),tA=L.idx(20070101),periods=[[t0,tA],[tA,T]];
let rules=[];
if(process.argv[2]&&process.argv[2][0]==='@')rules=JSON.parse(fs.readFileSync(process.argv[2].slice(1))).map(r=>({names:r.conditions,hold:r.hold,tag:r.tag||'named rule'}));
else if(process.argv[2])rules=[{names:process.argv[2].split(' + ').map(s=>s.trim()),hold:+(process.argv[3]||5),tag:'named rule'}];
else{const J=JSON.parse(fs.readFileSync(path.join(OUT,'families_all.json'))),KN=['NEW','known 1: washout bounce','known 2: lagging stock pops, then sags'];
 const pick=(f,why)=>{if(!rules.some(r=>r.id===f.id))rules.push({id:f.id,names:f.leader.names,hold:f.leader.hold,tag:`${why}, family of ${f.size}, ${KN[f.known]}`});};
 J.families.slice(0,TOPN).forEach((f,i)=>pick(f,'strongest family '+(i+1)));J.families.filter(f=>!f.known).slice(0,+(process.env.TOPNEW||5)).forEach((f,i)=>pick(f,'strongest NEW family '+(i+1)));}
const B=L.build({from:t0}),C=D.context(B,periods),C2=brief?null:D.context(B,[[L.idx(20000103),tA],[tA,T]]),f1=x=>(x>=0?'+':'')+x.toFixed(1),f2=x=>(x>=0?'+':'')+x.toFixed(2);
const ab=m=>`A t ${f1(m[0].t)} (${f1(m[0].bp)} bp/day, ${m[0].n} days) | B t ${f1(m[1].t)} (${f1(m[1].bp)} bp/day, ${m[1].n} days)`,same=(m,ref)=>m.every((z,p)=>z.t*ref[p].t>0);
const NEI={1:[2,3],3:[2,4,5],5:[3,4,7],10:[7,15],20:[15,30],60:[40,90]};
if(brief)console.log(`settings: bottom/top ${Math.round(L.QLO*100)}%, ranking window ${L.NW} days`);
rules.forEach((r,ix)=>{const ks=D.kOf(B,r.names),h=r.hold,base=D.measure(B,C,ks,h);
 if(brief){console.log(`  ${String(ix+1).padStart(2)}. ${r.names.join(' + ')} (${h}d): ${ab(base)}`);return;}
 const tr=D.trades(B,C,ks,h),lab=D.label(tr),pan=D.measure(B,C,ks,h,{variant:'panel'}),x20=D.measure(B,C,ks,h,{variant:'x20'}),xpp=D.measure(B,C,ks,h,{variant:'x20pp'}),xdr=D.measure(B,C,ks,h,{variant:'x20',dropBig:true}),late=D.measure(B,C,ks,h,{late:1}),cln=D.measure(B,C,ks,h,{variant:'clean'}),raw=D.measure(B,C,ks,h,{variant:'rawlist'}),a2k=D.measure(B,C2,ks,h);
 const mn=Math.min(...tr.map(z=>Math.abs(z.pct))),sg=tr.every(z=>z.pct*base[0].t>0);
 console.log(`\n${ix+1}. ${r.names.join(' + ')}   hold ${h} day${h>1?'s':''}   [${r.tag}]`);
 console.log(`   In words: at the close, ${D.plain(r.names)}. ${base[0].t>0?'Buy':'(This is a warning, not a buy:) the stock does worse than normal'} from the next open for ${h} trading day${h>1?'s':''}${base[0].t>0?', sell at that close':''}.`);
 console.log(`   daily numbers          : ${ab(base)}`);
 console.log(`   per trade              : A ${tr[0].trades} trades, ${f2(tr[0].pct)}% extra each, ${tr[0].days.toFixed(1)} days, ${Math.round(tr[0].win*100)}% above normal | B ${tr[1].trades} trades, ${f2(tr[1].pct)}% extra each, ${tr[1].days.toFixed(1)} days, ${Math.round(tr[1].win*100)}% above normal`);
 console.log(`   clears a 0.10% round trip in both periods: ${sg&&mn>0.10?'YES':'NO'} | clears 0.20%: ${sg&&mn>0.20?'YES':'NO'} | label: ${lab}`);
 console.log(`   against the list held equally (market taken out): ${ab(pan)}`);
 console.log(`   NO own normal: raw return minus the list's raw return: ${ab(raw)}`);
 console.log(`   20 biggest market days of 1994-2016 removed      : ${ab(x20)}`);
 console.log(`   20 biggest days of EACH period removed           : ${ab(xpp)}`);
 console.log(`   ... and signals fired on those days ignored      : ${ab(xdr)}`);
 console.log(`   one bar late (buy at the open of day t+2)        : ${ab(late)}`);
 console.log(`   stock-days that moved over 50% removed           : ${ab(cln)}`);
 console.log(`   period A starting in 2000 instead of 1994        : ${ab(a2k)}`);
 const nb=NEI[h].map(g=>[g,D.measure(B,C,ks,g)]);for(const[g,m]of nb)console.log(`   neighbour hold ${String(g).padStart(2)} days                           : ${ab(m)}`);
 const checks=[['strict bar (A |t|>=4, B same sign |t|>=2.5)',Math.abs(base[0].t)>=4&&base[0].t*base[1].t>0&&Math.abs(base[1].t)>=2.5],['big days removed: A |t|>=3, B |t|>=2, same sign',same(x20,base)&&Math.abs(x20[0].t)>=3&&Math.abs(x20[1].t)>=2],
  ['one bar late: same sign in both',same(late,base)],['neighbour holds: same sign in both',nb.every(z=>same(z[1],base))],['against the list: same sign in both',same(pan,base)],['no own normal (raw minus list): same sign in both',same(raw,base)],['data checks (50% moves out; A from 2000): same sign',same(cln,base)&&same(a2k,base)],['BUY clears 0.10% (or it is a warning rule)',base[0].t<0||(sg&&mn>0.10)]];
 console.log('   checks: '+checks.map(c=>(c[1]?'PASS ':'FAIL ')+c[0]).join(' ; '));});
