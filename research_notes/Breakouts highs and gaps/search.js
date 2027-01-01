// node search.js : the whole planned search (1,048 counted cells) on real signals, then again on 8 slid copies (luck check).
// Writes out/search.json, out/scoreboard_full.md, out/luck.md
const fs=require('fs'),path=require('path'),L=require('./lib.js'),S=require('./signals.js');
const SLIDES=[251,503,757,1009,1511,2003,2503,3001],OUT=path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});
const TT=S.tests();
function runAll(G,sig){const rows=[];for(const q of TT){const P=q.part==='A'?L.PA:L.PB,m=L.measure(G,sig[q.sig],q.mode,q.h,P);rows.push({g:G.g,...q,ne:m.ne,nt:m.nt,N:m.N,B:m.B,D:m.D,X:m.X});}return rows;}
// pass marks of PLAN section 5 (marks 1-3 here; 4-7 are applied to whatever survives)
const sg=v=>v>0?1:v<0?-1:0;
function grade(r,bar){const n=r.N,b=r.B;const s=sg(n.th[2]);const same=s!==0&&[n.th[0],n.th[1],b.th[0],b.th[1]].every(v=>sg(v)===s);
 const minHalf=Math.min(Math.abs(n.t[0]),Math.abs(n.t[1]),Math.abs(b.t[0]),Math.abs(b.t[1])),minPool=Math.min(Math.abs(n.t[2]),Math.abs(b.t[2]));
 return{dir:s,win:same&&minHalf>=2&&minPool>=bar,soft:same&&minHalf>=1.5&&minPool>=3};}
const real=[],slid=SLIDES.map(()=>[]);
for(const g of ['stock','etf']){const G=L.group(g),sig=S.build(G);real.push(...runAll(G,sig));
 SLIDES.forEach((K,k)=>{const s2={};for(const nm in sig)s2[nm]=L.slide(G,sig[nm],K);slid[k].push(...runAll(G,s2));});console.error(g,'done');}
// spread of slid t-values and the bar
const st=[];for(const R of slid)for(const r of R)for(const y of ['N','B'])if(isFinite(r[y].t[2]))st.push(r[y].t[2]);
const mean=st.reduce((a,b)=>a+b,0)/st.length,sd=Math.sqrt(st.reduce((a,b)=>a+(b-mean)**2,0)/st.length);const abs=st.map(Math.abs).sort((a,b)=>a-b),q999=abs[Math.floor(abs.length*.999)],q99=abs[Math.floor(abs.length*.99)];
const BAR=Math.max(4,q999);
const fams=['A1','A2','A3','A4','A5','B1','B3'];
const count=(R,key)=>{const c={};for(const g of ['stock','etf'])for(const f of fams)c[g+' '+f]=0;for(const r of R)if(grade(r,BAR)[key])c[r.g+' '+r.family]++;return c;};
const cw=count(real,'win'),cs=count(real,'soft'),sw=slid.map(R=>count(R,'win')),ss=slid.map(R=>count(R,'soft'));
let luck=`# Luck check\n\nSlid pooled t-values (N and B yardsticks, ${st.length} values): mean ${mean.toFixed(2)}, spread ${sd.toFixed(2)} (1.00 would be textbook), 99th percentile of |t| ${q99.toFixed(2)}, 99.9th ${q999.toFixed(2)}.\nBar used for a winner: pooled |t| >= ${BAR.toFixed(2)}.\n\n`;
luck+=`| group family | cells | real winners | slid winners (8 runs) | real soft | slid soft (8 runs) |\n|---|---|---|---|---|---|\n`;
for(const k of Object.keys(cw)){const [g,f]=k.split(' ');const n=real.filter(r=>r.g===g&&r.family===f).length;luck+=`| ${k} | ${n} | ${cw[k]} | ${sw.map(c=>c[k]).join(' ')} | ${cs[k]} | ${ss.map(c=>c[k]).join(' ')} |\n`;}
const tot=c=>Object.values(c).reduce((a,b)=>a+b,0);luck+=`| ALL | ${real.length} | ${tot(cw)} | ${sw.map(tot).join(' ')} | ${tot(cs)} | ${ss.map(tot).join(' ')} |\n`;
// how many real cells exceed |t| thresholds against the slid average, on the weaker of N and B
const mp=r=>Math.min(Math.abs(r.N.t[2]),Math.abs(r.B.t[2]));luck+=`\nCells whose weaker pooled |t| (of N and B) is at least:\n\n| level | real | slid average | slid max |\n|---|---|---|---|\n`;
for(const lv of [2,2.5,3,3.5,4,5]){const a=real.filter(r=>mp(r)>=lv).length,b=slid.map(R=>R.filter(r=>mp(r)>=lv).length);luck+=`| ${lv} | ${a} | ${(b.reduce((x,y)=>x+y,0)/b.length).toFixed(1)} | ${Math.max(...b)} |\n`;}
luck+=`\nThe same count split by part and by the sign of the effect (real / slid average):\n\n| level | Part A positive | Part A negative | Part B positive | Part B negative |\n|---|---|---|---|---|\n`;
for(const lv of [2,3,3.5,4]){let s2=`| ${lv} |`;for(const part of ['A','B'])for(const sgn of [1,-1]){const f=r=>r.part===part&&mp(r)>=lv&&Math.sign(r.N.t[2])===sgn;const a=real.filter(f).length,b=slid.map(R=>R.filter(f).length).reduce((x,y)=>x+y,0)/slid.length;s2+=` ${a} / ${b.toFixed(1)} |`;}luck+=s2+'\n';}
fs.writeFileSync(path.join(OUT,'luck.md'),luck);
const pc=v=>(v*100).toFixed(2),f2=v=>isFinite(v)?v.toFixed(1):'na';
let sb=`# Full scoreboard: every counted cell\n\nEffect = average abnormal return per trade in %, one number per signal day. N = against the market's own normal, B = against the equal-weight basket of its group on the same days, D = both. disc / conf = discovery / confirmation period. net = pooled N effect minus a round trip at normal cost (2x cost in brackets), sign-adjusted for the direction of the effect. Bar for pooled |t|: ${BAR.toFixed(2)}.\n\n`;
sb+=`| group | signal | entry | hold | trades disc/conf | N % disc | N % conf | N t disc | N t conf | N t pooled | B % disc | B % conf | B t disc | B t conf | B t pooled | D t pooled | net % (2x) | soft | WIN |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|\n`;
for(const r of real){const gr=grade(r,BAR),c=L.COST[r.g],e=Math.abs(r.N.th[2]);r.win=gr.win;r.soft=gr.soft;r.net=e-2*c;r.net2=e-4*c;
 sb+=`| ${r.g} | ${r.sig} | ${r.mode} | ${r.h} | ${r.nt[0]}/${r.nt[1]} | ${pc(r.N.th[0])} | ${pc(r.N.th[1])} | ${f2(r.N.t[0])} | ${f2(r.N.t[1])} | ${f2(r.N.t[2])} | ${pc(r.B.th[0])} | ${pc(r.B.th[1])} | ${f2(r.B.t[0])} | ${f2(r.B.t[1])} | ${f2(r.B.t[2])} | ${f2(r.D.t[2])} | ${pc(r.net)} (${pc(r.net2)}) | ${gr.soft?'yes':''} | ${gr.win?'WIN':''} |\n`;}
fs.writeFileSync(path.join(OUT,'scoreboard_full.md'),sb);
fs.writeFileSync(path.join(OUT,'search.json'),JSON.stringify({bar:BAR,slidSd:sd,q999,q99,real,slides:SLIDES,slidCounts:{win:sw,soft:ss},slidT:slid.map(R=>R.map(r=>[+r.N.t[2].toFixed(2),+r.B.t[2].toFixed(2)])),slidFlags:slid.map(R=>R.map(r=>{const q=grade(r,BAR);return(q.soft?1:0)+(q.win?2:0);}))}));
console.log(luck);
