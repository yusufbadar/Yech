// node scoreboard.js  -> the scoreboard table of RESULTS.md as markdown, from out/results.json (written by analyze.js)
const R=require('./out/results.json'),f=x=>(x>=0?'+':'')+x.toFixed(2),pc=x=>(x>=0?'+':'')+(x*100).toFixed(2)+'%';
const B=Object.fromEntries(R.listB.map(r=>[r.id,r])),Lt=Object.fromEntries(R.late.map(r=>[r.id,r]));
const buy=id=>/^(A[1-5]|B[1-5]|C[1-4]|D1|D[3-6])$/.test(id);   // rows a long-only trader would take as a BUY
console.log('| id | idea | discover t | confirm t | both t | slid runs passing (of 10) | per trade, after 0.10% cost | list B both t | result |');
console.log('|---|---|---|---|---|---|---|---|---|');
for(const r of R.listA){const b=B[r.id],l=Lt[r.id],same=Math.sign(r.disc.t)===Math.sign(r.conf.t);
 const net=r.trades?(buy(r.id)?pc(r.trades.ab-.001):pc(r.trades.ab)+' (no trade)'):'n/a';
 const lateOK=!l||!r.trades||!l.trades||(Math.sign(l.trades.ab)===Math.sign(r.trades.ab)&&Math.abs(l.trades.ab)>=.5*Math.abs(r.trades.ab));
 const bOK=!b||Math.sign(b.bothT)===Math.sign(r.bothT);const luck=(r.luckSoft||0)+(r.luckSoft2||0);
 let v='fail';
 if(r.id[0]==='E')v='fail: stepping aside did worse, not better';
 else if(r.strict){const why=[];if(!bOK)why.push('list B opposite');if(!lateOK)why.push('gone one bar late');if(buy(r.id)&&r.trades&&r.trades.ab<=.001)why.push('no gain after cost');v=why.length?'weak: '+why.join(', '):(r.trades?'PASS':'PASS (evidence, not a trade)');}
 else if(same&&Math.abs(r.bothT)>=2)v='weak, not proven';
 console.log(`| ${r.id} | ${r.name} | ${f(r.disc.t)} | ${f(r.conf.t)} | ${f(r.bothT)} | ${luck} | ${net} | ${b?f(b.bothT):'n/a'} | ${v} |`);}
// test 65 (V1, PLAN addition 3) is computed by frozen.js; read its rows from the three output files
{const fs=require('fs'),row=(file,list)=>{const l=fs.readFileSync('out/'+file,'utf8').split('\n').find(x=>x.startsWith(list.padEnd(5)+'two-bar big up'));const m=l.slice(61).trim().split(/\s+/);return{t:+m[1],ab:parseFloat(m[3])/100};};
 const slid=f=>fs.readFileSync('out/'+f,'utf8').split('\n').find(x=>x.startsWith('V1 on slid dates')).split(':')[1].trim().split(/\s+/).map(Number);
 const d=row('frozen_2003_2009.txt','A'),c=row('frozen_2010_2016.txt','A'),w=row('frozen_2003_2016.txt','A'),b=row('frozen_2003_2016.txt','B'),s1=slid('frozen_2003_2009.txt'),s2=slid('frozen_2010_2016.txt');
 const luck=s1.filter((x,i)=>Math.abs(x)>=2&&Math.abs(s2[i])>=2&&Math.sign(x)===Math.sign(s2[i])).length,strict=d.t>=2&&c.t>=2&&w.t>=3.5;
 console.log(`| V1 | two-bar big up (date only): buy open E+2, sell close E+4 | ${f(d.t)} | ${f(c.t)} | ${f(w.t)} | ${luck} | ${pc(w.ab-.001)} | ${f(b.t)} | ${strict&&b.t>0&&w.ab>.001?'PASS':'weak, not proven'} |`);}
