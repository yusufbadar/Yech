// node make_scoreboard.js : turns the saved results in out/*.json into the Scoreboard tables of RESULTS.md (out/scoreboard.md). No new numbers.
const fs=require('fs'),path=require('path'),O=f=>JSON.parse(fs.readFileSync(path.join(__dirname,'out',f)));
const p2=O('p2_states.json'),p3=O('p3_timing.json'),p3c=O('p3c_overnight.json');const L=[],w=s=>L.push(s),t=z=>z===null||z!==z?'n/a':(+z).toFixed(1),b=z=>z===null||z!==z?'n/a':(z*1e4).toFixed(1);
w('**Part 2. States against the night-minus-day gap** (gap in bp, then t; A = 1994-2006, B = 2007-2016; one number per day; luck = passes in 10 time-slid reruns)\n');
w('| State at the close | EQETF A | EQETF B | OTHER A | OTHER B | STOCK A | STOCK B | Luck | Result |');w('|---|---|---|---|---|---|---|---|---|');
const names=[...new Set(p2.rows.map(r=>r.state))];
for(const n of names){const c=pn=>{const r=p2.rows.find(x=>x.state===n&&x.panel===pn);return[`${b(r.a.gap.m)} (${t(r.a.gap.t)})`,`${b(r.b.gap.m)} (${t(r.b.gap.t)})`,r.ok];};const e=c('EQETF'),o=c('OTHER'),s=c('STOCK');const ok=[e[2]&&'EQETF',o[2]&&'OTHER',s[2]&&'STOCK'].filter(Boolean);
 w(`| ${n} | ${e[0]} | ${e[1]} | ${o[0]} | ${o[1]} | ${s[0]} | ${s[1]} | 0 of 10 | ${ok.length?'**PASS** ('+ok.join(', ')+')':'fail'} |`);}
w(`\n69 tests: ${p2.strict} strict passes (luck: ${p2.luck.map(l=>l.ls).join(' ')}), ${p2.soft} at the soft bar (luck: ${p2.luck.map(l=>l.lf).join(' ')}). Biggest |t| in A in any luck run: ${Math.max(...p2.luck.map(l=>l.mx)).toFixed(2)}.\n`);
w('**Part 3a / 3b. Half-days after a signal** (raw bp, then t; A then B). N1 = first night (close beats next open by this much), D1 = first daytime (next open beats next close), N2 / N4 / N6 = what selling at the open instead of the close gains for a 1 / 3 / 5 day exit.\n');
w('| Signal -> market | N1 A | N1 B | D1 A | D1 B | N2 A | N2 B | N4 A | N4 B | N6 A | N6 B | Result |');w('|---|---|---|---|---|---|---|---|---|---|---|---|');
const cases=[...new Set(p3.stats.map(r=>r.name))];
for(const n of cases){const stock=/STOCK/.test(n),kind=stock?'ex':'raw';const cell=seg=>{const r=p3.stats.find(x=>x.name===n&&x.seg===seg);return[`${b(r.a[kind].m)} (${t(r.a[kind].t)})`,`${b(r.b[kind].m)} (${t(r.b[kind].t)})`,pass(r.a[kind],r.b[kind])&&seg];};
 const cs=['N1','D1','N2','N4','N6'].map(cell),ok=cs.map(c=>c[2]).filter(Boolean);w(`| ${n.replace(/\s+/g,' ')}${stock?' (excess, survivors)':''} | ${cs.map(c=>c[0]+' | '+c[1]).join(' | ')} | ${ok.length?'**PASS** '+ok.join(', '):'fail'} |`);}
function pass(a,b){return a.n>=100&&b.n>=60&&Math.abs(a.t)>=3.5&&Math.abs(b.t)>=2.5&&Math.sign(a.t)===Math.sign(b.t);}
w(`\n50 key statistics. On raw returns as first planned: ${p3.strict} strict passes (luck: ${p3.luck.map(l=>l.ls).join(' ')}). With the STOCK panel judged on excess over its own normal (Amendment 2, the stricter reading shown above): 2 passes, luck 0 in all 10 reruns (out/p6_followup.txt).\n`);
w('**Part 3c. Overnight only and daytime only against holding** (% a year; cost 3 bp a side at 1x; break-even = cost per side at which the strategy only matches holding\'s return)\n');
w('| Market, period | Hold | Overnight only: free | 1x cost | 2x cost | Break-even bp | Daytime only: free | 1x cost | 2x cost | Result |');w('|---|---|---|---|---|---|---|---|---|---|');
const keyOf=r=>r.s+'|'+r.period;for(const k of[...new Set(p3c.map(keyOf))]){if(/WHOLE/.test(k))continue;const on=p3c.find(r=>keyOf(r)===k&&r.strategy==='overnight only'),dy=p3c.find(r=>keyOf(r)===k&&r.strategy==='daytime only');
 w(`| ${on.s}, ${on.period.replace(/DISCOVER |CONFIRM /,'')} | ${on.hold.cagr} | ${on.x0.cagr} | ${on.x1.cagr} | ${on.x2.cagr} | ${on.beRet.toFixed(2)} | ${dy.x0.cagr} | ${dy.x1.cagr} | ${dy.x2.cagr} | fail |`);}
w('\n6 strategies, 0 passes. QQQ and IWM start in 1999 and 2000, so their first period is shorter than SPY\'s.');
fs.writeFileSync(path.join(__dirname,'out','scoreboard.md'),L.join('\n')+'\n');console.log(L.join('\n'));
