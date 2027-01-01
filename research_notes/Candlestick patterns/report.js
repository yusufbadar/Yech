// node report.js : turns out/real.json, late.json, luck.json into SCOREBOARD.md and scoreboard_full.csv
const L=require('./lib.js'),fs=require('fs');const rd=f=>JSON.parse(fs.readFileSync(__dirname+'/out/'+f));
const real=rd('real.json'),late=rd('late.json'),luck=rd('luck.json');
const bull='engulf_bull harami_bull piercing tweezer_bottom tworev_up morning_star morning_star_gap threerev_up pin_bull doji_dragonfly outside_up'.split(' '),bear='engulf_bear harami_bear darkcloud tweezer_top tworev_down evening_star evening_star_gap threerev_down pin_bear doji_gravestone outside_down'.split(' ');
const TB={hammer_shape:[['dec5',1,'hammer'],['adv5',-1,'hanging man']],star_shape:[['adv5',-1,'shooting star'],['dec5',1,'inverted hammer']],doji:[['adv5',-1],['dec5',1]],doji_longleg:[['adv5',-1],['dec5',1]],spinning_top:[['adv5',-1],['dec5',1]],
 marubozu_white:[['none',1]],marubozu_black:[['none',-1]],wide_up:[['none',1]],wide_down:[['none',-1]],nr4:[['none',0]],nr7:[['none',0]],inside:[['none',0]],keyrev_up:[['low20',1]],keyrev_down:[['high20',-1]],soldiers:[['none',1]],crows:[['none',-1]],gap_up:[['none',1]],gap_down:[['none',-1]]};
for(const p of bull)TB[p]=[['dec5',1]];for(const p of bear)TB[p]=[['adv5',-1]];
const f1=x=>(x>=0?'+':'')+x.toFixed(1),bp=x=>(x>=0?'+':'')+(x*1e4).toFixed(0),avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
const key=r=>r.p+'|'+r.c+'|'+r.h;
let md='# Scoreboard (made by report.js from the search output; do not edit by hand)\n\n';
md+='t-values: tN = against the market\'s own normal days, tC = against other markets in the same context on the same day without the pattern, tM = as tC but also the same size of move. A = discovery, B = confirmation. STRICT = |t| >= 4 in A and same sign with |t| >= 2.5 in B. SOFT = 3 and 2. "slid" = the 20 luck runs with signals slid in time.\n\n';
// ---- 1. class summary
md+='## 1. Counts by class: real against luck\n\n| Class | Markets | A / B | Tests (enough data) | STRICT N-pass: real / slid avg / slid max | STRICT C-pass: real / slid avg / slid max | SOFT N: real / avg / max | SOFT C: real / avg / max | One bar late, strict N / C | Biggest abs tN, tC in A: real (slid max) |\n|---|---|---|---|---|---|---|---|---|---|\n';
const beats={};
for(const cls in real){const R=real[cls],k=luck[cls],s=k.real,sl=k.slid,g=f=>sl.map(z=>z[f]);
 beats[cls]={N:s.N>Math.max(...g('N')),C:s.C>Math.max(...g('C')),softN:s.softN>Math.max(...g('softN')),softC:s.softC>Math.max(...g('softC'))};
 const q=f=>`${s[f]} / ${avg(g(f)).toFixed(1)} / ${Math.max(...g(f))}${beats[cls][f]?' **above luck**':''}`;
 md+=`| ${cls} | ${R.markets.length} | ${R.periods.map(p=>Math.floor(p[0]/10000)+'-'+Math.floor(p[1]/10000)).join(' / ')} | ${s.tests} (${s.testable}) | ${q('N')} | ${q('C')} | ${q('softN')} | ${q('softC')} | ${k.late.N} / ${k.late.C} | ${s.maxN.toFixed(1)} (${Math.max(...g('maxN')).toFixed(1)}), ${s.maxC.toFixed(1)} (${Math.max(...g('maxC')).toFixed(1)}) |\n`;}
// ---- 1b. weaker evidence: medium t-values, real against slid (Addendum 2)
md+='\n## 1b. Is there a weak edge spread over many tests? Medium t-values, real against luck\n\nPure chance puts about 4.6% of tests at abs t >= 2 in one period and about 0.1% at abs t >= 2 with the same sign in both.\n\n| Class | Tests with enough data (tN / tC / tM) | abs tN >= 2 in A: real / slid avg / slid max | abs tN >= 2, same sign, in A and B: real / avg / max | abs tC >= 2 in A: real / avg / max | abs tC >= 2, same sign, in A and B: real / avg / max | abs tM >= 2 in A: real / avg / max | abs tM >= 2, same sign, in A and B: real / avg / max |\n|---|---|---|---|---|---|---|---|\n';
for(const cls in real){const k=luck[cls],s=k.real,g=f=>k.slid.map(z=>z[f]),q=f=>`${s[f]} / ${avg(g(f)).toFixed(1)} / ${Math.max(...g(f))}`;md+=`| ${cls} | ${s.testable} / ${s.testC} / ${s.testM} | ${q('a2N')} | ${q('ab2N')} | ${q('a2C')} | ${q('ab2C')} | ${q('a2M')} | ${q('ab2M')} |\n`;}
// ---- 1c. textbook tally (Addendum 2)
md+='\n## 1c. Textbook tally: does the sign the books claim show up?\n\nThe directional textbook tests (context the books demand, hold 5 bars) with enough data. "Right" = the claimed sign in BOTH periods, "wrong" = the opposite sign in both. Pure chance gives one in four for each.\n\n| Class | Textbook tests with enough data | Right on tN | Wrong on tN | Right on tC | Wrong on tC | Right on tM | Wrong on tM | Cleared the strict bar | Average tC in A / in B, signed so that plus = as the books say | Average tM in A / in B, same signing |\n|---|---|---|---|---|---|---|---|---|---|---|\n';
for(const cls in real){let n=0,rN=0,wN=0,rC=0,wC=0,rM=0,wM=0,st=0,sa=0,sb=0,ma=0,mb=0;for(const nm of L.PNAMES)for(const[cx,sg]of TB[nm]){if(!sg)continue;const r=real[cls].rows.find(r=>L.PNAMES[r.p]===nm&&L.CTX[r.c]===cx&&L.HZ[r.h]===5);if(!r||!r.any||!L.testable(r,'C'))continue;n++;const a=r.per[0],b=r.per[1];
  if(Math.sign(a.tN)===sg&&Math.sign(b.tN)===sg)rN++;if(Math.sign(a.tN)===-sg&&Math.sign(b.tN)===-sg)wN++;if(Math.sign(a.tC)===sg&&Math.sign(b.tC)===sg)rC++;if(Math.sign(a.tC)===-sg&&Math.sign(b.tC)===-sg)wC++;if(Math.sign(a.tM)===sg&&Math.sign(b.tM)===sg)rM++;if(Math.sign(a.tM)===-sg&&Math.sign(b.tM)===-sg)wM++;if(L.passes(r,'C')&&Math.sign(a.tC)===sg)st++;sa+=sg*a.tC;sb+=sg*b.tC;ma+=sg*a.tM;mb+=sg*b.tM;}
 md+=`| ${cls} | ${n} | ${rN} | ${wN} | ${rC} | ${wC} | ${rM} | ${wM} | ${st} | ${n?f1(sa/n):'-'} / ${n?f1(sb/n):'-'} | ${n?f1(ma/n):'-'} / ${n?f1(mb/n):'-'} |\n`;}
// ---- gates for REAL
function gate(cls,r,lt){const a=r.per[0],b=r.per[1],why=[];if(!L.passes(r,'C'))return{real:false,why:['not a strict C-pass']};
 if(!beats[cls].C)why.push('class C-pass count not above luck');
 if(!(Math.sign(a.tN)===Math.sign(a.tC)&&Math.sign(b.tN)===Math.sign(b.tC)))why.push('tN sign differs from tC');
 if(!(Math.sign(a.tM)===Math.sign(a.tC)&&Math.sign(b.tM)===Math.sign(b.tC)&&Math.abs(a.tM)>=2&&Math.abs(b.tM)>=2))why.push('size of the move, not the candle (tM)');
 if(!(lt&&Math.sign(lt.per[0].tC)===Math.sign(a.tC)&&Math.sign(lt.per[1].tC)===Math.sign(b.tC)))why.push('sign lost one bar late');
 return{real:why.length===0,why};}
// ---- 2. per class, one row per pattern
let csv='class,pattern,context,hold,days_A,exN_bp_day_A,tN_A,tC_A,tM_A,days_B,exN_bp_day_B,tN_B,tC_B,tM_B,trades_A,ex_per_trade_bp_A,trades_B,ex_per_trade_bp_B,late_tN_A,late_tC_A,late_tN_B,late_tC_B,strictN,strictC,softN,softC,REAL\n';
const allPass=[],realList=[],verdicts={};
for(const cls in real){const R=real[cls],LT=new Map(late[cls].rows.map(r=>[key(r),r])),cost=L.COST[cls],k=luck[cls];verdicts[cls]={};
 const byP=L.PNAMES.map(()=>[]);for(const r of R.rows){if(!r.any)continue;byP[r.p].push(r);const a=r.per[0],b=r.per[1],lt=LT.get(key(r)),g=gate(cls,r,lt);
  const sN=L.passes(r,'N'),sC=L.passes(r,'C'),oN=L.passes(r,'N',1),oC=L.passes(r,'C',1);if(sN||sC||oC)allPass.push({cls,r,lt,sN,sC,oN,oC,g});if(g.real)realList.push({cls,r,lt});
  csv+=[cls,L.PNAMES[r.p],L.CTX[r.c],L.HZ[r.h],a.n,(a.mN*1e4).toFixed(2),a.tN.toFixed(2),a.tC.toFixed(2),a.tM.toFixed(2),b.n,(b.mN*1e4).toFixed(2),b.tN.toFixed(2),b.tC.toFixed(2),b.tM.toFixed(2),a.trades,(a.exTrade*1e4).toFixed(1),b.trades,(b.exTrade*1e4).toFixed(1),lt.per[0].tN.toFixed(2),lt.per[0].tC.toFixed(2),lt.per[1].tN.toFixed(2),lt.per[1].tC.toFixed(2),+sN,+sC,+oN,+oC,+g.real].join(',')+'\n';}
 md+=`\n## 2. ${cls}: every pattern (${R.markets.length} markets, A ${R.periods[0].join('-')}, B ${R.periods[1].join('-')}${L.TRADABLE[cls]?'':', signal-only'})\n\n`;
 md+='Textbook test = the context the books demand, hold 5 bars, shown as tN A/B and tC A/B. Strongest test = the largest abs tC in discovery among the pattern\'s 40 tests. Excess per trade is measured in B only (the strongest test was picked on A, so A would flatter it), against the market\'s own normal, in the direction of the discovery sign, after a round trip of costs (and at double cost). For a sell sign it is what stepping aside would have saved.\n\n';
 md+='| Pattern | Textbook test: tN A/B, tC A/B | As the books say? | Strongest test | its tN A/B | its tC A/B | its tM A/B | Strict passes N / C (of 40) | Soft C: real / slid avg | Strongest test in B: excess per trade after cost (2x cost), bp | Verdict |\n|---|---|---|---|---|---|---|---|---|---|---|\n';
 for(let p=0;p<L.NP;p++){const rows=byP[p],nm=L.PNAMES[p];
  const tb=TB[nm].map(([cx,sg,alias])=>{const r=rows.find(r=>L.CTX[r.c]===cx&&L.HZ[r.h]===5);if(!r)return{txt:`${cx}: no data`,ok:false};const a=r.per[0],b=r.per[1];
   if(!L.testable(r,'C'))return{txt:`${alias?alias+' = ':''}${cx} ${sg>0?'buy':sg<0?'sell':'no direction'}: too rare (${a.nC}/${b.nC} days)`,ok:false};
   const ok=sg!==0&&L.passes(r,'C')&&Math.sign(a.tC)===sg;return{txt:`${alias?alias+' = ':''}${cx} ${sg>0?'buy':sg<0?'sell':'no direction'}: ${f1(a.tN)}/${f1(b.tN)}, ${f1(a.tC)}/${f1(b.tC)}`,ok,sg};});
  const tst=rows.filter(r=>L.testable(r,'C'));let best=null;for(const r of tst)if(!best||Math.abs(r.per[0].tC)>Math.abs(best.per[0].tC))best=r;
  const nN=rows.filter(r=>L.passes(r,'N')).length,nC=rows.filter(r=>L.passes(r,'C')).length,reals=rows.filter(r=>gate(cls,r,LT.get(key(r))).real);
  let v;if(reals.length)v='**REAL** ('+reals.length+' tests)';else if(nC)v='fail: '+[...new Set(rows.filter(r=>L.passes(r,'C')).flatMap(r=>gate(cls,r,LT.get(key(r))).why))].join('; ');else if(nN)v='fail: beats normal days but adds nothing to the context (N-pass only)';else if(!tst.length)v='fail: too rare to test';else v='fail: nothing at the bar';
  verdicts[cls][nm]=v;
  let bt='-',b1='-',b2='-',b3='-',ex='-';if(best){const a=best.per[0],b=best.per[1],sg=Math.sign(a.tC)||1,g=b.exTrade; // B only: the strongest test was picked on A, so A's own figure is flattered
   bt=`${L.CTX[best.c]}, hold ${L.HZ[best.h]}, ${sg>0?'buy':'sell'}`;b1=`${f1(a.tN)}/${f1(b.tN)}`;b2=`${f1(a.tC)}/${f1(b.tC)}`;b3=`${f1(a.tM)}/${f1(b.tM)}`;ex=`${bp(sg*g-2*cost)} (${bp(sg*g-4*cost)})`;}
  md+=`| ${nm} | ${tb.map(x=>x.txt).join('<br>')} | ${TB[nm][0][1]===0?'n/a':tb.some(x=>x.ok)?'YES':'no'} | ${bt} | ${b1} | ${b2} | ${b3} | ${nN} / ${nC} | ${k.real.softByPat[p]} / ${avg(k.slid.map(z=>z.softByPat[p])).toFixed(1)} | ${ex} | ${v} |\n`;}}
// ---- 3. every test that cleared a bar
md+='\n## 3. Every test that cleared the strict bar on tN or tC, or the soft bar on tC\n\n| Class | Pattern | Context | Hold | Days A/B | tN A/B | tC A/B | tM A/B | One bar late tN A/B, tC A/B | Excess per trade bp A/B | Bar cleared | REAL? |\n|---|---|---|---|---|---|---|---|---|---|---|---|\n';
allPass.sort((x,y)=>(Object.keys(real).indexOf(x.cls)-Object.keys(real).indexOf(y.cls))||(Math.abs(y.r.per[0].tC)-Math.abs(x.r.per[0].tC)));
for(const{cls,r,lt,sN,sC,oC,g}of allPass){const a=r.per[0],b=r.per[1];md+=`| ${cls} | ${L.PNAMES[r.p]} | ${L.CTX[r.c]} | ${L.HZ[r.h]} | ${a.n}/${b.n} | ${f1(a.tN)}/${f1(b.tN)} | ${f1(a.tC)}/${f1(b.tC)} | ${f1(a.tM)}/${f1(b.tM)} | ${f1(lt.per[0].tN)}/${f1(lt.per[1].tN)}, ${f1(lt.per[0].tC)}/${f1(lt.per[1].tC)} | ${bp(a.exTrade)}/${bp(b.exTrade)} | ${[sN?'strict N':'',sC?'strict C':'',!sC&&oC?'soft C':''].filter(Boolean).join(', ')} | ${g.real?'**REAL**':sC?'no: '+g.why.join('; '):'no'} |\n`;}
if(!allPass.length)md+='| (none) | | | | | | | | | | | |\n';
md+=`\nTests called REAL under the plan's four conditions: ${realList.length}\n`;
// ---- compact table for RESULTS.md: one row per pattern, all classes
{const says=nm=>TB[nm].map(([cx,sg,al])=>sg?`${al?al+': ':''}${sg>0?'BUY':'SELL'} ${cx==='none'?'any time':cx==='dec5'?'after a 5-day decline':cx==='adv5'?'after a 5-day advance':cx==='low20'?'at a 20-day low':'at a 20-day high'}`:'no direction claimed').join('<br>');
 const tbc=(cls,nm)=>TB[nm].map(([cx,sg])=>{const r=real[cls].rows.find(r=>L.PNAMES[r.p]===nm&&L.CTX[r.c]===cx&&L.HZ[r.h]===5);return!r||!L.testable(r,'C')?'rare':`${f1(r.per[0].tC)} / ${f1(r.per[1].tC)}`;}).join('<br>');
 const strong=(cls,p)=>{let best=null;for(const r of real[cls].rows)if(r.p===p&&r.any&&L.testable(r,'C')&&(!best||Math.abs(r.per[0].tC)>Math.abs(best.per[0].tC)))best=r;if(!best)return['rare','-'];const a=best.per[0],b=best.per[1],sg=Math.sign(a.tC)||1,c=L.COST[cls];
  return[`${L.CTX[best.c]}, ${L.HZ[best.h]}d, ${sg>0?'buy':'sell'}: ${f1(a.tC)} / ${f1(b.tC)}`,`${bp(sg*b.exTrade-2*c)} (${bp(sg*b.exTrade-4*c)})`];};
 let t='| # | Pattern | What the books say | Textbook test, tC in A / B: ETF | Textbook test, tC in A / B: STOCK | Strongest of 40 tests, tC in A / B: ETF | Strongest of 40 tests, tC in A / B: STOCK | Strict passes, all 6 classes (tN / tC) | Soft tC passes, all classes: real / slid average | STOCK strongest test in B, bp per trade after cost (2x cost) | Pass or fail |\n|---|---|---|---|---|---|---|---|---|---|---|\n';
 for(let p=0;p<L.NP;p++){const nm=L.PNAMES[p];let sN=0,sC=0,so=0,sl=0,rl=0;const arte=[];for(const cls in real){for(const r of real[cls].rows)if(r.p===p&&r.any){if(L.passes(r,'N'))sN++;if(L.passes(r,'C')){sC++;arte.push(cls);}}so+=luck[cls].real.softByPat[p];sl+=avg(luck[cls].slid.map(z=>z.softByPat[p]));rl+=realList.filter(x=>x.cls===cls&&x.r.p===p).length;}
  const e=strong('ETF',p),s=strong('STOCK',p);
  t+=`| ${p+1} | ${nm} | ${says(nm)} | ${tbc('ETF',nm)} | ${tbc('STOCK',nm)} | ${e[0]} | ${s[0]} | ${sN} / ${sC} | ${so} / ${sl.toFixed(1)} | ${s[1]} | ${rl?'**PASS**':sC?'FAIL ('+[...new Set(arte)].join(', ')+' strict tC pass is a time-zone effect, see below)':'FAIL'} |\n`;}
 fs.writeFileSync(__dirname+'/out/compact.md',t);}
fs.writeFileSync(__dirname+'/SCOREBOARD.md',md);fs.writeFileSync(__dirname+'/scoreboard_full.csv',csv);
fs.writeFileSync(__dirname+'/out/real_list.json',JSON.stringify(realList.map(({cls,r})=>({cls,pattern:L.PNAMES[r.p],context:L.CTX[r.c],hold:L.HZ[r.h],per:r.per}))));
console.log(`SCOREBOARD.md and scoreboard_full.csv written. Strict/soft rows listed: ${allPass.length}. REAL: ${realList.length}`);
