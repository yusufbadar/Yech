// node p1_split.js : part 4 (unreliable opens) and part 1 (night / day split by period, dividend check)
const N=require('./nd.js');const{Q,C,T,U,PANELS,DESC,market,ts,bp,f2}=N;
const p=N.writer('p1_split.txt');
const ALL=[...U.etf,...U.sector,...U.stock],CLASS={'ETF (28)':U.etf,'Sector ETF (15)':U.sector,'Stock (85, survivors)':U.stock};
const missing=ALL.filter(s=>!Q.load(s));p('Calendar',C[0],'to',C[T-1],'|',T,'days | data set:',Q.SET,'| markets loaded',ALL.length-missing.length,'of',ALL.length,missing.length?'| MISSING: '+missing.join(' '):'');
const have=s=>!!Q.load(s);
// ---------------- part 4: what the cleaning rule dropped
p('\n=== PART 4. Unreliable opening prices: days dropped by the rule fixed in PLAN.md (threshold 25%) ===');
p('class'.padEnd(24),'period'.padEnd(10),'bars'.padStart(8),'used'.padStart(8),'dropped'.padStart(8),'%drop'.padStart(6),'| D1 one-price',' D2a open=prevClose',' D2b open=close',' D2c no night var',' D3 wild');
const dropStats=(syms,th,from,to)=>{const k={0:0,1:0,2:0,3:0,4:0,5:0};for(const s of syms){if(!have(s))continue;const m=market(s,th);for(let t=0;t<T;t++)if(m.why[t]!==9&&C[t]>=from&&C[t]<=to)k[m.why[t]]++;}const tot=Object.values(k).reduce((a,b)=>a+b,0);return{k,tot};};
for(const cn in CLASS)for(const[a,b,nm]of[...DESC,[19800101,20161231,'all']]){const{k,tot}=dropStats(CLASS[cn],.25,a,b);const dr=tot-k[0];
 p(cn.padEnd(24),nm.padEnd(10),String(tot).padStart(8),String(k[0]).padStart(8),String(dr).padStart(8),f2(tot?100*dr/tot:NaN,6),'|',String(k[1]).padStart(12),String(k[2]).padStart(19),String(k[3]).padStart(15),String(k[4]).padStart(17),String(k[5]).padStart(8));}
p('\nSensitivity of the bad-year threshold: bars used (all years)');
for(const cn in CLASS){const r=[.15,.25,.40].map(th=>{const{k,tot}=dropStats(CLASS[cn],th,19800101,20161231);return`${th*100}%: used ${k[0]} of ${tot}`;});p(' ',cn.padEnd(24),r.join(' | '));}
p('\nYear by year: share of days with open = previous close (all bars, before cleaning), and market-years the rule dropped');
p('year '+Object.keys(CLASS).map(c=>c.slice(0,12).padStart(14)+' bad/yrs').join(''));
for(let y=1980;y<=Math.floor(C[T-1]/10000);y++){let row=String(y)+' ';for(const cn in CLASS){let n=0,e=0,bad=0,yrs=0;for(const s of CLASS[cn]){if(!have(s))continue;const Y=market(s).years[y];if(!Y)continue;n+=Y.n;e+=Y.eqPrev*Y.n;yrs++;if(Y.bad)bad++;}row+=(n?(100*e/n).toFixed(1)+'%':'-').padStart(14)+(' '+bad+'/'+yrs).padStart(8);}p(row);}
p('\nMarkets with any dropped year (first good year in brackets):');
for(const s of ALL){if(!have(s))continue;const Y=market(s).years,ys=Object.keys(Y).map(Number).sort((a,b)=>a-b),bad=ys.filter(y=>Y[y].bad);if(!bad.length)continue;const good=ys.find(y=>!Y[y].bad);
 p(' ',s.padEnd(6),'dropped',String(bad.length).padStart(2),'of',String(ys.length).padStart(2),'years:',bad.length>12?bad[0]+'..'+bad[bad.length-1]+' (with gaps: '+(bad[bad.length-1]-bad[0]+1!==bad.length)+')':bad.join(' '),'[first good '+good+']');}
// suspicious factor noise: too many "ex-dividend days" in a year means the adjustment factor is noisy
{let worst=[];for(const s of ALL){if(!have(s))continue;const m=market(s),cnt={};for(let t=1;t<T;t++)if(m.divy[t]>0){const y=Math.floor(C[t]/10000);cnt[y]=(cnt[y]||0)+1;}const mx=Math.max(0,...Object.values(cnt));if(mx>13)worst.push(s+':'+mx);}
 p('\nFactor sanity: markets with more than 13 factor jumps (ex-dividend days) in a single year:',worst.length?worst.join(' '):'none');}
// ---------------- part 1: the split
const used=(m,a,b)=>{const n=[],d=[],c=[];for(let t=1;t<T;t++)if(m.use[t]&&C[t]>=a&&C[t]<=b){n.push(m.night[t]);d.push(m.day[t]);c.push(m.cc[t]);}return{n:ts(n),d:ts(d),c:ts(c)};};
const panelDaily=(syms,a,b,th=.25)=>{const sn=new Float64Array(T),sd=new Float64Array(T),k=new Uint16Array(T);for(const s of syms){if(!have(s))continue;const m=market(s,th);for(let t=1;t<T;t++)if(m.use[t]){sn[t]+=m.night[t];sd[t]+=m.day[t];k[t]++;}}
 const n=[],d=[],g=[];for(let t=1;t<T;t++)if(k[t]&&C[t]>=a&&C[t]<=b){n.push(sn[t]/k[t]);d.push(sd[t]/k[t]);g.push((sn[t]-sd[t])/k[t]);}return{n:ts(n),d:ts(d),g:ts(g)};};
p('\n=== PART 1. Night (close to next open) and day (open to close), basis points a day (1 bp = 0.01%) ===');
p('Panels: every market on a day is averaged into ONE number for that day. Stock panel = today\'s survivors: levels are flattered, the night/day SPLIT is the point.');
p('panel'.padEnd(8),'period'.padEnd(10),'days'.padStart(6),'night bp'.padStart(9),'t'.padStart(6),'day bp'.padStart(8),'t'.padStart(6),'night-day'.padStart(10),'t'.padStart(6),'| night %/yr','day %/yr');
const yr=z=>f2(z*252*100,8,1);
for(const pn in PANELS)for(const[a,b,nm]of DESC){const r=panelDaily(PANELS[pn],a,b);p(pn.padEnd(8),nm.padEnd(10),String(r.n.n).padStart(6),bp(r.n.m,9),f2(r.n.t,6),bp(r.d.m,8),f2(r.d.t,6),bp(r.g.m,10),f2(r.g.t,6),'|',yr(r.n.m),yr(r.d.m));}
p('\nSame panels with the bad-year threshold at 15% and 40%, and DISCOVER / CONFIRM windows');
for(const th of[.15,.40])for(const pn in PANELS)for(const[a,b,nm]of DESC){const r=panelDaily(PANELS[pn],a,b,th);p((pn+' @'+th*100+'%').padEnd(12),nm.padEnd(10),String(r.n.n).padStart(6),bp(r.n.m,9),f2(r.n.t,6),bp(r.d.m,8),f2(r.d.t,6),bp(r.g.m,10),f2(r.g.t,6));}
for(const pn in PANELS)for(const[a,b,nm]of N.stages()){const r=panelDaily(PANELS[pn],a,b);p(pn.padEnd(8),nm.padEnd(20),String(r.n.n).padStart(6),bp(r.n.m,9),f2(r.n.t,6),bp(r.d.m,8),f2(r.d.t,6),bp(r.g.m,10),f2(r.g.t,6));}
p('\nEvery market, every period (used days only)');
p('market'.padEnd(7),'class'.padEnd(7),DESC.map(d=>('| '+d[2]+': days night bp (t)  day bp (t)').padEnd(46)).join(''));
const sign=[0,0,0],cnt=[0,0,0];
for(const s of ALL){if(!have(s))continue;const m=market(s);let row=s.padEnd(7)+' '+m.c.padEnd(7);DESC.forEach(([a,b],i)=>{const r=used(m,a,b);if(r.n.n>=60){cnt[i]++;if(r.n.m>r.d.m)sign[i]++;}row+=('| '+String(r.n.n).padStart(5)+bp(r.n.m,7)+' ('+f2(r.n.t,5)+')'+bp(r.d.m,7)+' ('+f2(r.d.t,5)+')').padEnd(46);});p(row);}
p('Markets where night beat day:',DESC.map((d,i)=>`${d[2]}: ${sign[i]} of ${cnt[i]}`).join(' | '));
// ---------------- dividend check
p('\n=== Dividend check: the adjusted open is built from the SAME day\'s factor ===');
{let worst=0,n=0;for(const s of ALL){if(!have(s))continue;const m=market(s);for(let t=1;t<T;t++)if(m.use[t]){const e=Math.abs((1+m.night[t])*(1+m.day[t])-(1+m.cc[t]));if(e>worst)worst=e;n++;}}p('1. Identity (1+night)(1+day) = 1 + adjusted close-to-close: largest error over',n,'days =',worst.toExponential(2),worst<1e-9?'PASS':'FAIL');}
p('2. Ex-dividend days (factor jump above 0.01%). Nights in bp. "wrong way" = unadjusted open against unadjusted previous close (dividend ignored).');
p('class'.padEnd(24),'period'.padEnd(10),'ex-days'.padStart(8),'avg div bp'.padStart(11),'raw night'.padStart(10),'adj night'.padStart(10),'ordinary night'.padStart(15),'adj minus ordinary'.padStart(19),'t'.padStart(6),' verdict');
for(const cn in CLASS)for(const[a,b,nm]of[...DESC,[19800101,20161231,'all']]){
 // one number per day: average over markets going ex that day, each against its own ordinary night in the period
 const dv=new Float64Array(T),rw=new Float64Array(T),ad=new Float64Array(T),df=new Float64Array(T),k=new Uint16Array(T);let on=0,ok_=0;
 for(const s of CLASS[cn]){if(!have(s))continue;const m=market(s);let sO=0,nO=0;for(let t=1;t<T;t++)if(m.use[t]&&C[t]>=a&&C[t]<=b&&!(m.divy[t]>0)){sO+=m.night[t];nO++;}if(!nO)continue;const ord=sO/nO;
  for(let t=1;t<T;t++)if(m.use[t]&&C[t]>=a&&C[t]<=b&&m.divy[t]>0){dv[t]+=m.divy[t];rw[t]+=m.rawNight[t];ad[t]+=m.night[t];df[t]+=m.night[t]-ord;k[t]++;on+=ord;ok_++;}}
 const D=[],R=[],A=[],F=[];let ex=0;for(let t=0;t<T;t++)if(k[t]){D.push(dv[t]/k[t]);R.push(rw[t]/k[t]);A.push(ad[t]/k[t]);F.push(df[t]/k[t]);ex+=k[t];}
 const d=ts(D),r=ts(R),A_=ts(A),f=ts(F);const okk=Math.abs(f.t)<2||Math.abs(f.m)<d.m/4;
 p(cn.padEnd(24),nm.padEnd(10),String(ex).padStart(8),bp(d.m,11),bp(r.m,10),bp(A_.m,10),bp(ok_?on/ok_:NaN,15),bp(f.m,19),f2(f.t,6),' ',ex?(okk?'PASS':'CHECK'):'');}
p('3. How much of the night return is dividends: night with the factor (what an overnight holder really earns) and without it (price only). % a year.');
p('market'.padEnd(7),DESC.map(d=>('| '+d[2]+': with  price-only  dividends').padEnd(44)).join(''));
for(const s of['SPY','QQQ','IWM','DIA','XLU','XLP','TLT','HYG','JNJ','XOM','T','KO']){if(!have(s))continue;const m=market(s);let row=s.padEnd(7);for(const[a,b]of DESC){let w=0,r=0,n=0;for(let t=1;t<T;t++)if(m.use[t]&&C[t]>=a&&C[t]<=b){w+=m.night[t];r+=m.rawNight[t];n++;}row+=('| '+(n>60?f2(w/n*25200,12,2)+f2(r/n*25200,11,2)+f2((w-r)/n*25200,11,2):'   n/a')).padEnd(44);}p(row);}
p.save();
