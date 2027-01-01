// node build_events.js <dataDir>   -> <dataDir>/events.json
// One real report date per fiscal quarter per company, from the SEC filing lists saved by fetch_dates.js.
// The rule is in PLAN.md (addition 1). Nothing here looks at prices.
const fs=require('fs'),path=require('path');
const U=require('../Quant ideas backtest/universe.js'),X=require('./universe_extra.js');
const D=process.argv[2];
const UA={'User-Agent':'earnings-research-script/1.0 (noreply@example.com)','Accept-Encoding':'gzip, deflate'};
const sl=ms=>new Promise(r=>setTimeout(r,ms));
const START={MRK:{310158:20091103}};
const ord=d=>Math.round(Date.UTC(Math.floor(d/10000),Math.floor(d/100)%100-1,d%100)/864e5);
const nyFmt=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function ny(iso){const p={};for(const z of nyFmt.formatToParts(new Date(iso)))p[z.type]=z.value;return{day:+(p.year+p.month+p.day),min:(+p.hour)*60+(+p.minute)};}
const isRep=r=>r.form==='8-K'&&r.items.split(',').some(i=>i==='2.02'||i==='12');
const FL=path.join(D,'sec','text_flags.json');const flags=fs.existsSync(FL)?JSON.parse(fs.readFileSync(FL)):{};
async function score(r){if(flags[r.acc]!==undefined)return flags[r.acc];
 const a=r.acc.replace(/-/g,''),u=`https://www.sec.gov/Archives/edgar/data/${r.cik}/${a}/${r.acc}.txt`;let t=null;
 for(let k=0;k<5&&t===null;k++){try{const x=await fetch(u,{headers:UA});if(x.status===404){t='';break;}if(x.ok)t=await x.text();else await sl(2000*(k+1));}catch(e){await sl(2000*(k+1));}}
 if(t===null)throw new Error('could not fetch '+u);await sl(120);
 t=t.replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/\s+/g,' ').toUpperCase();
 const inc=/STATEMENTS? OF (CONSOLIDATED )?(INCOME|OPERATIONS|EARNINGS)|(INCOME|OPERATIONS|EARNINGS) STATEMENTS?/.test(t)?1:0,
  bal=/BALANCE SHEETS?|STATEMENTS? OF (CONSOLIDATED )?FINANCIAL (POSITION|CONDITION)/.test(t)?1:0,cf=/STATEMENTS? OF (CONSOLIDATED )?CASH FLOWS?|CASH FLOWS? STATEMENTS?/.test(t)?1:0;
 flags[r.acc]=inc+bal+cf;return flags[r.acc];}
(async()=>{const out=[],stat={quarters:0,one:0,none:0,multi:0,byText:0,byLag:0};let fetched=0;
 for(const[list,syms]of[['A',U.stock],['B',X.listB]])for(const s of syms){const f=path.join(D,'sec',s.replace(/[^\w-]/g,'_')+'.json');if(!fs.existsSync(f))continue;
  let rows=JSON.parse(fs.readFileSync(f)).rows.filter(r=>/^(8-K|10-Q|10-K|10-K405)$/.test(r.form));if(!rows.length)continue;
  const st={};for(const r of rows)st[r.cik]=Math.min(st[r.cik]||99999999,r.filed);for(const c in st)st[c]=Math.max(st[c],(START[s]||{})[c]||0);
  const ciks=Object.keys(st).map(Number).sort((a,b)=>st[b]-st[a]);   // newest first
  rows=rows.filter(r=>{const k=ciks.indexOf(r.cik);return r.filed>=st[r.cik]&&(k===0||r.filed<st[ciks[k-1]]);});
  const E=rows.filter(isRep),Q=rows.filter(r=>r.form!=='8-K'&&r.period&&r.filed>=20030401);const used=new Set();
  for(const q of Q){const c=E.filter(e=>e.filed>q.period&&e.filed<=q.filed&&!used.has(e.acc));stat.quarters++;
   if(!c.length){stat.none++;continue;}let pick,how='single';
   if(c.length===1){pick=c[0];stat.one++;}else{stat.multi++;const sc=[];for(const e of c){const had=flags[e.acc]!==undefined;sc.push(await score(e));if(!had&&++fetched%50===0){fs.writeFileSync(FL,JSON.stringify(flags));console.log('texts fetched',fetched);}}
    const mx=Math.max(...sc);if(mx>0){pick=c[sc.indexOf(mx)];how='text';stat.byText++;}else{pick=c.find(e=>ord(e.filed)-ord(q.period)>=10)||c[0];how='lag';stat.byLag++;}}
   used.add(pick.acc);const t=ny(pick.accepted);
   out.push({s,list,period:q.period,form:q.form,filed10:q.filed,acc:pick.acc,accepted:pick.accepted,nyDay:t.day,nyMin:t.min,cands:c.length,how});}}
 fs.writeFileSync(FL,JSON.stringify(flags));out.sort((a,b)=>a.accepted<b.accepted?-1:1);fs.writeFileSync(path.join(D,'events.json'),JSON.stringify(out));
 console.log('events',out.length,JSON.stringify(stat));})();
