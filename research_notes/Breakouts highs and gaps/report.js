// node report.js : condensed scoreboard (one row per idea) from out/search.json -> out/scoreboard.md
const fs=require('fs'),path=require('path'),J=require('./out/search.json'),L=require('./lib.js');
const pc=v=>isFinite(v)?(v*100).toFixed(2):'na',f1=v=>isFinite(v)?v.toFixed(1):'na',mp=r=>Math.min(Math.abs(r.N.t[2]),Math.abs(r.B.t[2]));
const IDEAS=[
 ['A1 close above the highest close of 20/55/100/250 days',r=>/^A1\.C/.test(r.sig)],
 ['A1 close above the highest high of 20/55/100/250 days',r=>/^A1\.H/.test(r.sig)],
 ['A2 within 2% of the 52-week high',r=>r.sig==='A2.near.within2'],['A2 2-10% below the 52-week high',r=>r.sig==='A2.near.2to10'],['A2 10-25% below the 52-week high',r=>r.sig==='A2.near.10to25'],['A2 more than 25% below the 52-week high',r=>r.sig==='A2.near.over25'],
 ['A3 first 52-week closing high after 3 or 6 months without one',r=>/^A3/.test(r.sig)],
 ['A4 breakout + volume 1.5x its 50-day average',r=>/^A4.*\.VOL\./.test(r.sig)],['A4 breakout + narrowest range of 4 days the day before',r=>/^A4.*\.NR4\./.test(r.sig)],['A4 breakout + narrowest range of 7 days the day before',r=>/^A4.*\.NR7\./.test(r.sig)],
 ['A4 breakout + tight 10-day range against 60-day range',r=>/^A4.*\.TIGHT\./.test(r.sig)],['A4 breakout + market above its 200-day average',r=>/^A4.*\.MKT\./.test(r.sig)],['A4 breakout + stronger than the market over 3 months',r=>/^A4.*\.RS3\./.test(r.sig)],['A4 breakout + stronger than the market over 6 months',r=>/^A4.*\.RS6\./.test(r.sig)],
 ['A5 failed breakout (back below the level within 3 days)',r=>/^A5.*FAIL/.test(r.sig)],['A5 breakout that held for 3 days',r=>/^A5.*HELD/.test(r.sig)],
 ['B1 gap up 0.5-2 volatilities, open to close',r=>r.family==='B1'&&/^B\.up\.(0\.5-1|1-2)\./.test(r.sig)],['B1 gap up 2+ volatilities, open to close',r=>r.family==='B1'&&/^B\.up\.(2-3|3\+)\./.test(r.sig)],
 ['B1 gap down 0.5-2 volatilities, open to close',r=>r.family==='B1'&&/^B\.dn\.(0\.5-1|1-2)\./.test(r.sig)],['B1 gap down 2+ volatilities, open to close',r=>r.family==='B1'&&/^B\.dn\.(2-3|3\+)\./.test(r.sig)],
 ...['up','dn'].flatMap(d=>['0.5-1','1-2','2-3','3+'].map(b=>[`B3 gap ${d==='up'?'up':'down'} ${b} volatilities, next 1-10 days from the close`,r=>r.family==='B3'&&r.sig.startsWith(`B.${d}.${b}.`)])),
];
// verdicts for the ideas that contain a winner cell, from out/candidates.md (see RESULTS.md)
const VERDICT={'stock|B1 gap down 0.5-2 volatilities, open to close':'FAIL as a trade: clears the t bar, but sign flips one bar late and nothing is left at double cost in 2008-2016',
 'stock|B3 gap down 3+ volatilities, next 1-10 days from the close':'PASS as STAY OUT (1 day), narrowly',
 'etf|B1 gap up 2+ volatilities, open to close':'FAIL: clears the t bar, but sign flips one bar late and the effect is zero in 2013-2016'};
const label=r=>`${r.sig.replace(/^A\d\.|^B\./,'')}, ${r.mode==='same'?'open to close':r.h+'d'}`;
let md=`# Scoreboard (one row per idea; every single cell is in scoreboard_full.md)\n\nFor each idea the strongest of its cells is shown (strongest = largest pooled |t| on the weaker of the two yardsticks), so these are the best cases, not typical ones. N = against the market's own normal, B = against the equal-weight basket of its group on the same days. "Soft" = same sign everywhere, |t| >= 1.5 in each period and pooled |t| >= 3; "winner" = |t| >= 2 in each period and pooled |t| >= ${J.bar.toFixed(1)}. Luck = the most soft cells the same idea produced in any of the 8 slid runs. Net = pooled size of the N effect minus a round trip at normal cost, and at double cost in brackets.\n\n`;
md+='| group | idea | cells | strongest cell | N % disc / conf | N t disc / conf | B t disc / conf | soft (winner) cells | luck | net % (2x) | result |\n|---|---|---|---|---|---|---|---|---|---|---|\n';
const idx=new Map(J.real.map((r,i)=>[r,i]));
for(const g of ['stock','etf'])for(const [name,fn] of IDEAS){const R=J.real.filter(r=>r.g===g&&fn(r));if(!R.length)continue;let best=R[0];for(const r of R)if(mp(r)>mp(best))best=r;
 const soft=R.filter(r=>r.soft).length,win=R.filter(r=>r.win).length,ids=R.map(r=>idx.get(r)),luck=Math.max(...J.slidFlags.map(F=>ids.filter(i=>F[i]&1).length));
 const v=VERDICT[g+'|'+name]||(win?'see RESULTS':soft?'FAIL: no cell clears the bar (near miss)':'FAIL: nothing');
 md+=`| ${g} | ${name} | ${R.length} | ${label(best)} | ${pc(best.N.th[0])} / ${pc(best.N.th[1])} | ${f1(best.N.t[0])} / ${f1(best.N.t[1])} | ${f1(best.B.t[0])} / ${f1(best.B.t[1])} | ${soft} (${win}) | ${luck} | ${pc(best.net)} (${pc(best.net2)}) | ${v} |\n`;}
fs.writeFileSync(path.join(__dirname,'out','scoreboard.md'),md);console.log(md);
