// node candidates.js : stress checks (PLAN S2 and Addition 2) on the three clusters that cleared the bar in search.js.
// Writes out/candidates.md
const fs=require('fs'),path=require('path'),L=require('./lib.js'),S=require('./signals.js'),M=require('./sim.js');const Q=L.Q,C=L.C,T=L.T;
const pc=v=>isFinite(v)?(v*100).toFixed(2):'na',f1=v=>isFinite(v)?v.toFixed(1):'na';let md='# Stress checks on the three gap clusters\n\nEffects in % per trade, one number per signal day. N = against own normal, B = against the group basket the same day, raw = plain return.\n',NCHK=0;
const SUB=[[[20000101,20031231],[20040101,20071231]],[[20080101,20121231],[20130101,20161231]]];
const GS={stock:L.group('stock'),etf:L.group('etf')},SIG={stock:S.build(GS.stock),etf:S.build(GS.etf)};
const alt=(g,prm)=>S.build(GS[g],prm);
const H4='| version | trades | N % | N t | B % | B t | raw % |\n|---|---|---|---|---|---|---|\n';
function row2(label,G,sig,mode,h,P=L.PB){NCHK++;const m=L.measure(G,sig,mode,h,P);return `| ${label} | ${m.nt[0]}/${m.nt[1]} | ${pc(m.N.th[0])} / ${pc(m.N.th[1])} (pooled ${pc(m.N.th[2])}) | ${f1(m.N.t[0])} / ${f1(m.N.t[1])} (pooled ${f1(m.N.t[2])}) | ${pc(m.B.th[0])} / ${pc(m.B.th[1])} (pooled ${pc(m.B.th[2])}) | ${f1(m.B.t[0])} / ${f1(m.B.t[1])} (pooled ${f1(m.B.t[2])}) | ${pc(m.X.th[0])} / ${pc(m.X.th[1])} |\n`;}
function subs(label,G,sig,mode,h){let s='| '+label+' |';for(const P of SUB){NCHK++;const m=L.measure(G,sig,mode,h,P);for(const p of [0,1])s+=` ${pc(m.N.th[p])} (t ${f1(m.N.t[p])}; B ${pc(m.B.th[p])}, t ${f1(m.B.t[p])}; n ${m.nt[p]}) |`;}return s+'\n';}
const SUBH='| cell | 2000-2003 | 2004-2007 | 2008-2012 | 2013-2016 |\n|---|---|---|---|---|\n';
function conc(G,sig,mode,h){const m=L.measure(G,sig,mode,h,L.PB,{keepZ:1}),z=m.z.N,dir=Math.sign(m.N.th[2]);const v=[];let tot=0;const yr={};for(let t=0;t<T;t++){if(m.per[t]<0||z[t]===0)continue;v.push(z[t]*dir);tot+=z[t]*dir;const y=Math.floor(C[t]/10000),q=yr[y]||(yr[y]={s:0,n:0});q.s+=z[t];q.n++;}
 v.sort((a,b)=>b-a);const top=v.slice(0,10).reduce((a,b)=>a+b,0);const ne=m.ne[0]+m.ne[1];
 return `Signal days ${ne}. The 10 best days supply ${(100*top/tot).toFixed(0)}% of the total effect; without them the effect is ${pc(dir*(tot-top)/(ne-10))}% per signal day (with them ${pc(dir*tot/ne)}%).\n\nBy year (N effect in % per signal day, signal days): `+Object.keys(yr).sort().map(y=>`${y}: ${pc(yr[y].s/yr[y].n)} (${yr[y].n})`).join(', ')+'\n';}
function simTable(G,rows,benchRule='hold'){let s='';for(const [lab,from,to] of [['2000-2007',20000101,20071231],['2008-2016',20080101,20161231],['2000-2016',20000101,20161231]]){const ben=M.book(G,benchRule,{}, {from,to});s+=`\n${lab}\n\n`+M.HEAD+M.row(M.line('hold the whole group equally',ben,ben));for(const [name,fn] of rows)s+=M.row(M.line(name,fn({from,to}),ben));}return s;}

// ---------------- K1: stocks, small down-gaps, buy the open, sell the close
{const g='stock',G=GS[g],sig=SIG[g];md+=`\n## K1. Stocks: small down-gap, buy the open, sell the close\n\nMain cells (discovery / confirmation):\n\n`+H4;
 for(const b of ['0.5-1','1-2','2-3','3+'])md+=row2(`down ${b}, same day`,G,sig[`B.dn.${b}.all`],'same',1);
 md+=`\nOne bar late (the nearest test daily bars allow: buy that day's close instead of its open, hold one day):\n\n`+H4;for(const b of ['0.5-1','1-2'])md+=row2(`down ${b}, from the close, 1 day`,G,sig[`B.dn.${b}.all`],'close',1);
 md+=`\nNeighbours:\n\n`+H4;const a60=alt(g,{gapVolWin:60}),nb={};for(const [q,lo,hi] of [['0.75-1.5',.75,1.5],['1.5-2.5',1.5,2.5],['0.5-2',.5,2]])Object.assign(nb,alt(g,{gbin:[[q,lo,hi]]}));
 for(const b of ['0.5-1','1-2'])md+=row2(`down ${b}, volatility over 60 days`,G,a60[`B.dn.${b}.all`],'same',1);
 for(const b of ['0.75-1.5','1.5-2.5','0.5-2'])md+=row2(`down ${b}`,G,nb[`B.dn.${b}.all`],'same',1);
 md+=`\nSub-periods (N effect, with t; B in brackets):\n\n`+SUBH+subs('down 0.5-1',G,sig['B.dn.0.5-1.all'],'same',1)+subs('down 1-2',G,sig['B.dn.1-2.all'],'same',1);
 md+=`\nConcentration, down 1-2: `+conc(G,sig['B.dn.1-2.all'],'same',1);
 md+=`\nAs a traded rule (each day the account is split equally among the stocks that gap down 1 to 2 volatilities; bought at the printed open, sold at the close; cash otherwise). "slip" = entry worse than the printed open by that much.\n`;
 md+=simTable(G,[['R2 gaps 1-2, normal cost',o=>M.dayBook(G,'R2',{lo:1,hi:2},o)],['R2 gaps 1-2, double cost',o=>M.dayBook(G,'R2',{lo:1,hi:2},{...o,costMult:2})],['R2 gaps 1-2, normal cost + 0.05% slip',o=>M.dayBook(G,'R2',{lo:1,hi:2},{...o,slip:.0005})],['R2 gaps 1-2, normal cost + 0.10% slip',o=>M.dayBook(G,'R2',{lo:1,hi:2},{...o,slip:.001})],['R2 gaps 0.5-2, normal cost',o=>M.dayBook(G,'R2',{lo:.5,hi:2},o)],['R2 gaps 0.5-2, double cost',o=>M.dayBook(G,'R2',{lo:.5,hi:2},{...o,costMult:2})]]);}

// ---------------- K2: stocks, down-gap of 3+ volatilities, the day after
{const g='stock',G=GS[g],sig=SIG[g];md+=`\n## K2. Stocks: down-gap of 3 volatilities or more, then the next day(s) from that close\n\nMain cells (discovery / confirmation):\n\n`+H4;
 for(const h of [1,2,3,5,10])md+=row2(`down 3+, from the close, ${h} day(s)`,G,sig['B.dn.3+.all'],'close',h);
 md+=`\nOne bar late (act at the next open instead of the gap day's close):\n\n`+H4+row2('down 3+, next open to next close',G,sig['B.dn.3+.all'],'open',1)+row2('down 3+, next open to the close 2 days on',G,sig['B.dn.3+.all'],'open',2);
 md+=`\nNeighbours:\n\n`+H4;const a60=alt(g,{gapVolWin:60}),nb=alt(g,{gbin:[['2.5+',2.5,1e9]]}),nc=alt(g,{gbin:[['3.5+',3.5,1e9]]}),nd=alt(g,{gbin:[['4+',4,1e9]]}),ne=alt(g,{gbin:[['2-3',2,3]]});
 md+=row2('down 3+, volatility over 60 days, 1 day',G,a60['B.dn.3+.all'],'close',1)+row2('down 2-3, 1 day',G,ne['B.dn.2-3.all'],'close',1)+row2('down 2.5+, 1 day',G,nb['B.dn.2.5+.all'],'close',1)+row2('down 3.5+, 1 day',G,nc['B.dn.3.5+.all'],'close',1)+row2('down 4+, 1 day',G,nd['B.dn.4+.all'],'close',1);
 md+=row2('down 3+ on high volume, 1 day',G,sig['B.dn.3+.hivol'],'close',1)+row2('down 3+ on normal volume, 1 day',G,sig['B.dn.3+.normvol'],'close',1)+row2('down 3+ with the 20-day trend, 1 day',G,sig['B.dn.3+.with'],'close',1)+row2('down 3+ against the 20-day trend, 1 day',G,sig['B.dn.3+.against'],'close',1);
 md+=`\nSub-periods (N effect, with t; B in brackets):\n\n`+SUBH+subs('down 3+, 1 day',G,sig['B.dn.3+.all'],'close',1);
 md+=`\nConcentration, down 3+, 1 day: `+conc(G,sig['B.dn.3+.all'],'close',1);
 md+=`\nAs a traded rule (every stock held equally all the time, except: out from the close of a 3+ down-gap day to the next close).\n`;
 md+=simTable(G,[['R1 out 1 day, normal cost',o=>M.book(G,'R1',{},o)],['R1 out 1 day, double cost',o=>M.book(G,'R1',{},{...o,costMult:2})],['R1 one bar late (sell next open, back the open after)',o=>M.book(G,'R1late',{},o)],['R1 out 2 days, normal cost',o=>M.book(G,'R1',{out:2},o)],['R1 threshold 2.5, normal cost',o=>M.book(G,'R1',{thr:2.5},o)],['R1 threshold 4, normal cost',o=>M.book(G,'R1',{thr:4},o)],['R1 no cost (a buyer who simply waits a day)',o=>M.book(G,'R1',{},{...o,costMult:0})]]);
 // per stock: how many of the names did better with the rule than held
 let better=0,n=0,sum=0;for(const r of G.S){const pos=M.RULES.R1(r),a=M.barReturns(r,pos,G.cost),b=M.barReturns(r,M.RULES.hold(r),G.cost);let sa=0,sb=0,k=0;for(let j=L.WARM;j<r.n;j++)if(r.d[j]>=20000101&&r.d[j]<=20161231){sa+=a[j];sb+=b[j];k++;}if(k<500)continue;n++;const d=(sa-sb)/k*252*100;sum+=d;if(d>0)better++;}
 md+=`\nPer stock, 2000-2016, normal cost: the rule beat holding that stock in ${better} of ${n} names; average difference ${(sum/n).toFixed(2)}% a year.\n`;}

// ---------------- K3: ETFs, up-gap of 3+ volatilities, open to close
{const g='etf',G=GS[g],sig=SIG[g];md+=`\n## K3. ETFs: up-gap of 3 volatilities or more, open to close\n\nMain cells (discovery / confirmation):\n\n`+H4;
 for(const b of ['1-2','2-3','3+'])md+=row2(`up ${b}, same day`,G,sig[`B.up.${b}.all`],'same',1);
 md+=`\nOne bar late (buy that day's close instead, hold one day):\n\n`+H4+row2('up 3+, from the close, 1 day',G,sig['B.up.3+.all'],'close',1);
 md+=`\nNeighbours:\n\n`+H4;const a60=alt(g,{gapVolWin:60}),nb=alt(g,{gbin:[['2.5+',2.5,1e9]]}),nc=alt(g,{gbin:[['3.5+',3.5,1e9]]});
 md+=row2('up 3+, volatility over 60 days',G,a60['B.up.3+.all'],'same',1)+row2('up 2.5+',G,nb['B.up.2.5+.all'],'same',1)+row2('up 3.5+',G,nc['B.up.3.5+.all'],'same',1);
 md+=`\nSub-periods (N effect, with t; B in brackets):\n\n`+SUBH+subs('up 3+, same day',G,sig['B.up.3+.all'],'same',1)+subs('up 2-3, same day',G,sig['B.up.2-3.all'],'same',1);
 md+=`\nConcentration, up 3+: `+conc(G,sig['B.up.3+.all'],'same',1);
 const ev=[];sig['B.up.3+.all'].forEach((a,i)=>{const r=G.S[i];for(let j=L.WARM;j<r.n;j++)if(a[j]&&r.d[j]>=20000101)ev.push([r.s,r.d[j],r.gap[j],r.oc[j]]);});const by={};for(const e of ev)by[e[0]]=(by[e[0]]||0)+1;
 md+=`\nWhich funds (signals 2000-2016): `+Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([s,n])=>`${s} ${n}`).join(', ')+'\n';
 ev.sort((a,b)=>a[3]-b[3]);md+=`\nThe 12 worst open-to-close days among them (fund, date, gap %, open-to-close %): `+ev.slice(0,12).map(e=>`${e[0]} ${e[1]} ${pc(e[2])} ${pc(e[3])}`).join('; ')+'\n';
 md+=`\nAs a traded rule (every ETF held equally all the time, except: sold at the open of a 3+ up-gap day and bought back at that close).\n`;
 md+=simTable(G,[['R3 normal cost',o=>M.book(G,'R3',{},o)],['R3 double cost',o=>M.book(G,'R3',{},{...o,costMult:2})],['R3 no cost (a buyer who waits for the close)',o=>M.book(G,'R3',{},{...o,costMult:0})]]);}

// ---------------- near miss: high-volume breakouts, next day
{md+=`\n## Near miss. Stocks: close breakout on volume 1.5x its 50-day average, next day open to close\n\n| breakout | trades | N % disc / conf | N t disc / conf (pooled) | B t pooled | one bar late N % (t pooled) |\n|---|---|---|---|---|---|\n`;const G=GS.stock,sig=SIG.stock;
 for(const L0 of S.LOOK){NCHK+=2;const m=L.measure(G,sig[`A4.C${L0}.VOL.on`],'open',1,L.PA),l=L.measure(G,sig[`A4.C${L0}.VOL.on`],'late',1,L.PA);md+=`| C${L0} | ${m.nt[0]}/${m.nt[1]} | ${pc(m.N.th[0])} / ${pc(m.N.th[1])} | ${f1(m.N.t[0])} / ${f1(m.N.t[1])} (${f1(m.N.t[2])}) | ${f1(m.B.t[2])} | ${pc(l.N.th[2])} (${f1(l.N.t[2])}) |\n`;}}

// ---------------- peek test: rebuild every signal on shortened data
{let chk=0,bad=0,badMask=0;const cuts=[20020628,20041231,20070629,20091231,20111230,20130628,20141231,20160630];
 for(const g of ['stock','etf'])for(const cd of cuts){const Gc=L.group(g,cd),sc=S.build(Gc),full=SIG[g],Gf=GS[g];const idx=new Map(Gf.S.map((r,i)=>[r.s,i]));
  Gc.S.forEach((rc,ic)=>{const iF=idx.get(rc.s),rf=Gf.S[iF],n=rc.n;for(const nm in sc){const a=sc[nm][ic],b=full[nm][iF];for(let j=Math.max(0,n-300);j<n;j++){chk++;if(a[j]!==b[j]){bad++;if(rc.openOK[j]!==rf.openOK[j])badMask++;else if(process.env.PEEKDBG)console.error('mismatch',g,cd,rc.s,nm,rc.d[j]);}}}
   for(const rule of ['R1','R2','R3']){const a=M.RULES[rule](rc).sig,b=M.RULES[rule](rf).sig;for(let j=Math.max(0,n-300);j<n;j++){chk++;if(a[j]!==b[j]){bad++;if(rc.openOK[j]!==rf.openOK[j])badMask++;}}}});}
 md+=`\n## Peek test\n\nEvery signal (all ${Object.keys(SIG.stock).length} signal series per group and the three frozen rules) was rebuilt on data cut off at 8 dates (${cuts.join(', ')}) and compared with the full build over the last 300 bars before each cut.\nChecked ${chk} signal values: ${bad} mismatches, of which ${badMask} come from the bad-open mask of the cut-off year being judged on a part-year (a data-quality mask, not a signal) and ${bad-badMask} from anything else.\n`;}
md+=`\nExtra measurements made in this file (not part of the 1,048 counted cells): ${NCHK}.\n`;
fs.writeFileSync(path.join(__dirname,'out','candidates.md'),md);console.log(md);
