// node followup.js : the extra checks of PLAN.md Addendum 2, items 3 and 4. Writes FOLLOWUP.md. Changes no verdict.
const L=require('./lib.js'),fs=require('fs');let md='# Follow-up checks (made by followup.js; PLAN.md Addendum 2)\n\n';
const f1=x=>(x>=0?'+':'')+x.toFixed(1),P=L.PNAMES,C=L.CTX;
const cell=(rows,p,c,h)=>{const r=rows.find(z=>P[z.p]===p&&C[z.c]===c&&L.HZ[z.h]===h);if(!r)return'-';const a=r.per[0],b=r.per[1];return a.n<20||b.n<20?`too few days (${a.n}/${b.n})`:`${f1(a.tN)}/${f1(b.tN)} , ${f1(a.tC)}/${f1(b.tC)} (${a.n}/${b.n})`;};
const run=(cls,list,q=1,periods=null)=>{const K=L.loadClass(cls,periods,q);const only=new Set(list.map(([p,c])=>P.indexOf(p)+'|'+C.indexOf(c)));return L.search(K,{only});};
// ---- 3. INDEX passes by time zone
L.CLASSES.INDEX_US='^GSPC ^NDX ^DJI ^RUT'.split(' ');L.CLASSES.INDEX_EUROPE='^FTSE ^GDAXI'.split(' ');L.CLASSES.INDEX_ASIA='^N225 ^HSI'.split(' ');
const per=[[19940101,20061231],[20070101,20161231]];
const idx=[['threerev_up','none'],['threerev_up','dec5'],['threerev_up','low20'],['threerev_up','dec20'],['threerev_up','below200'],['keyrev_down','none'],['keyrev_down','above200'],['keyrev_down','below200'],['outside_down','none'],['engulf_bear','none']];
const groups=['INDEX','INDEX_US','INDEX_EUROPE','INDEX_ASIA','ETF'],res={};for(const g of groups)res[g]=run(g,idx,1,per);
md+='## 1. The INDEX passes, one time zone at a time (hold 1)\n\nEach cell: tN A/B , tC A/B (days A/B). INDEX = all nine indexes under one calendar date, as in the main search. '
 +'INDEX_US = ^GSPC ^NDX ^DJI ^RUT, INDEX_EUROPE = ^FTSE ^GDAXI, INDEX_ASIA = ^N225 ^HSI: inside each of these every market closes at the same hour. ETF = the 43 ETFs (one clock, real opens).\n\n';
md+='| Pattern | Context | '+groups.join(' | ')+' |\n|---|---|'+groups.map(()=>'---').join('|')+'|\n';
for(const[p,c]of idx)md+=`| ${p} | ${c} | ${groups.map(g=>cell(res[g],p,c,1)).join(' | ')} |\n`;
// per-market: next-day overnight and open-to-close after the pattern (against the market's own average), A and B together
md+='\nPer index, the day after `threerev_up` (no context) and after `keyrev_down` (no context), 1994-2016: average overnight move (close to next open) and average open-to-close move, each minus that market\'s own average, in bp, with its t over the events.\n\n| Market | threerev_up: events | overnight bp (t) | open-to-close bp (t) | keyrev_down: events | overnight bp (t) | open-to-close bp (t) |\n|---|---|---|---|---|---|---|\n';
const K=L.loadClass('INDEX',per),KE=L.loadClass('ETF',per);
const ev=(m,p)=>{const f=m.pat[P.indexOf(p)];let so=0,sc=0,k=0;for(let t=m.i0;t<m.n;t++)if(!m.bad[t]&&t>0&&!m.bad[t-1]&&m.di[t]>=0){so+=m.O[t]/m.C[t-1]-1;sc+=m.C[t]/m.O[t]-1;k++;}const mo=so/k,mc=sc/k;
 let a=0,a2=0,b=0,b2=0,n=0;for(let t=m.i0;t<m.n-1;t++)if(f[t]&&m.di[t]>=0&&!m.bad[t+1]){const x=m.O[t+1]/m.C[t]-1-mo,y=m.C[t+1]/m.O[t+1]-1-mc;a+=x;a2+=x*x;b+=y;b2+=y*y;n++;}
 if(n<30)return`${n} | - | -`;const st=(s,q)=>{const mu=s/n,sd=Math.sqrt(q/n-mu*mu);return`${(mu*1e4).toFixed(0)} (${f1(mu/sd*Math.sqrt(n))})`;};return`${n} | ${st(a,a2)} | ${st(b,b2)}`;};
for(const m of K.M)md+=`| ${m.s} | ${ev(m,'threerev_up')} | ${ev(m,'keyrev_down')} |\n`;
for(const s of['SPY','QQQ','DIA','IWM','EWJ','FXI','VGK','EFA']){const m=KE.M.find(z=>z.s===s);if(m)md+=`| ${s} (ETF) | ${ev(m,'threerev_up')} | ${ev(m,'keyrev_down')} |\n`;}
// ---- 4. neighbours of the three STOCK soft passes
md+='\n## 2. Neighbours of the three STOCK soft passes\n\nEach cell: tN A/B , tC A/B (days A/B). "x0.8" and "x1.25" scale every size threshold in the pattern\'s definition (a pattern without a size threshold does not change).\n\n';
const near=[['gap_down','hivol'],['gap_down','none'],['threerev_down','hivol'],['threerev_down','none'],['harami_bull','high20'],['harami_bull','adv5'],['harami_bull','none']];
const sets={'as planned':run('STOCK',near,1),'x0.8':run('STOCK',near,.8),'x1.25':run('STOCK',near,1.25),'ETF, as planned':run('ETF',near,1)};
md+='| Pattern | Context | Hold | '+Object.keys(sets).join(' | ')+' |\n|---|---|---|'+Object.keys(sets).map(()=>'---').join('|')+'|\n';
for(const[p,c]of near)for(const h of L.HZ)md+=`| ${p} | ${c} | ${h} | ${Object.values(sets).map(r=>cell(r,p,c,h)).join(' | ')} |\n`;
fs.writeFileSync(__dirname+'/FOLLOWUP.md',md);console.log(md);
