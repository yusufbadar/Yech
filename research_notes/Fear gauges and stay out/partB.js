// Part B: is a fear spike a buy signal, and does it add anything once the washout day is known?
// node partB.js -> out/partB.csv, out/partB_luck.json, out/partB.md
const fs=require('fs'),path=require('path');
const L=require('./lib.js'),{Q,C,T,N,A,FROM,idxOf,f2}=L;
const OUT=path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});
const CRISIS=t=>C[t]>=20080101&&C[t]<=20091231,H=[1,3,5,10,20],RT2=0.0012; // round trip at double cost
const MARKETS=['SPY','QQQ'];

function fwd(a,h){const r=N();for(let t=0;t+h<T;t++)if(a.o[t+1]>0&&a.x[t+h]>0)r[t]=a.x[t+h]/a.o[t+1]-1;return r;} // close(t+h)/open(t+1)-1
// regressions on the days in [t0,t1] that satisfy pred. Wd = washout (may be NaN before 1999)
function simple(y,E,t0,t1,pred,lag){const yy=[],e=[];let sE=0,nE=0,sO=0,nO=0;for(let t=t0;t<=t1;t++){if(y[t]!==y[t]||E[t]!==E[t]||(pred&&!pred(t)))continue;yy.push(y[t]);e.push(E[t]);if(E[t]){sE+=y[t];nE++;}else{sO+=y[t];nO++;}}
 if(nE<3||nO<3)return{nE,mE:nE?sE/nE:NaN,mO:nO?sO/nO:NaN,b:NaN,t:NaN};const r=L.nw([Float64Array.from(e)],Float64Array.from(yy),lag);return{nE,mE:sE/nE,mO:sO/nO,b:r?r.b[1]:NaN,t:r?r.t[1]:NaN};}
function controlled(y,E,Wd,t0,t1,pred,lag){const yy=[],e=[],w=[],we=[];let nWE=0,nE0=0;const cell=[[0,0],[0,0],[0,0],[0,0]];
 for(let t=t0;t<=t1;t++){if(y[t]!==y[t]||E[t]!==E[t]||Wd[t]!==Wd[t]||(pred&&!pred(t)))continue;yy.push(y[t]);e.push(E[t]);w.push(Wd[t]);we.push(E[t]*Wd[t]);const c=cell[Wd[t]*2+E[t]];c[0]+=y[t];c[1]++;if(E[t]&&Wd[t])nWE++;if(E[t]&&!Wd[t])nE0++;}
 const o={nEonly:nE0,nBoth:nWE,cell:cell.map(c=>({n:c[1],m:c[1]?c[0]/c[1]:NaN})),bE:NaN,tE:NaN,bW:NaN,tW:NaN,bWE:NaN,tWE:NaN};if(nE0<3||yy.length<50)return o;
 const X=[Float64Array.from(w),Float64Array.from(e)];if(nWE>=5)X.push(Float64Array.from(we));const r=L.nw(X,Float64Array.from(yy),lag);if(!r)return o;
 o.bW=r.b[1];o.tW=r.t[1];o.bE=r.b[2];o.tE=r.t[2];if(nWE>=5){o.bWE=r.b[3];o.tWE=r.t[3];}return o;}
const late=E=>{const r=N();for(let t=1;t<T;t++)r[t]=E[t-1];return r;};

function evalEvent(z,sym,ctx,h,opt={}){const E=z.a,y=ctx.y[h];let t0=ctx.i0;while(t0<T&&!(E[t0]===E[t0]))t0++;const t1=Math.min(T-1-h,ctx.tEnd??T),len=t1-t0+1,rec={market:sym,event:z.name,kind:z.kind,parent:z.parent,h,from:t0<T?C[t0]:0};
 if(len<(opt.minLen??4*252)){rec.status='too short';return rec;}const own=C[t0]>20020101,split=own?C[t0+Math.floor(len/2)]:20061231,lag=2*h;rec.split=split;rec._w={t0,t1,len,split};
 const s=simple(y,E,t0,t1,null,lag);rec.n=s.nE;if(s.nE<10){rec.status='too rare';return rec;}rec.status='ok';
 let epi=0,last=-1e9,epiX=0;for(let t=t0;t<=t1;t++)if(E[t]===1){if(t-last>20){epi++;if(!CRISIS(t))epiX++;}last=t;}
 const sd=simple(y,E,t0,t1,t=>C[t]<=split,lag),sc=simple(y,E,t0,t1,t=>C[t]>split,lag),sx=simple(y,E,t0,t1,t=>!CRISIS(t),lag);
 const c=controlled(y,E,ctx.W,t0,t1,null,lag),cd=controlled(y,E,ctx.W,t0,t1,t=>C[t]<=split,lag),cc=controlled(y,E,ctx.W,t0,t1,t=>C[t]>split,lag),cx=controlled(y,E,ctx.W,t0,t1,t=>!CRISIS(t),lag);
 const cl=controlled(y,late(E),ctx.W,t0,t1,null,lag),sl=simple(y,late(E),t0,t1,null,lag);
 Object.assign(rec,{episodes:epi,episodesEx:epiX,meanEvent:s.mE*100,meanNormal:s.mO*100,excess:s.b*100,tSimple:s.t,tSimpleDisc:sd.t,tSimpleConf:sc.t,tSimpleEx:sx.t,nDisc:sd.nE,nConf:sc.nE,nEx:sx.nE,excessDisc:sd.b*100,excessConf:sc.b*100,excessEx:sx.b*100,
  nEonly:c.nEonly,nBoth:c.nBoth,bE:c.bE*100,tE:c.tE,bEDisc:cd.bE*100,tEDisc:cd.tE,bEConf:cc.bE*100,tEConf:cc.tE,bEEx:cx.bE*100,tEEx:cx.tE,bW:c.bW*100,tW:c.tW,bWE:c.bWE*100,tWE:c.tWE,bELate:cl.bE*100,tELate:cl.tE,excessLate:sl.b*100,tSimpleLate:sl.t,
  mNeither:c.cell[0].m*100,nNeither:c.cell[0].n,mEonly:c.cell[1].m*100,mWonly:c.cell[2].m*100,nWonly:c.cell[2].n,mBoth:c.cell[3].m*100});
 if(!opt.quick){ // slide p for "event on a non-washout day beats a non-event non-washout day"
  const D=(get)=>{let s1=0,n1=0,s0=0,n0=0;for(let i=0;i<len;i++){const t=t0+i,v=y[t];if(v!==v||ctx.W[t]!==0)continue;const e=get(i);if(e===1){s1+=v;n1++;}else if(e===0){s0+=v;n0++;}}return n1&&n0?s1/n1-s0/n0:NaN;};
  const real=D(i=>E[t0+i]);let ge=0,nS=199,cnt=0;if(real===real){for(let j=1;j<=nS;j++){const k=60+Math.round(j*(len-120)/(nS+1)),d=D(i=>E[t0+((i-k)%len+len)%len]);if(d===d){cnt++;if(d>=real)ge++;}}rec.slideP=(ge+1)/(cnt+1);}}
 rec.B1=rec.bEDisc>0&&rec.bEConf>0;rec.B2=rec.tE>=3.5;rec.B3=rec.slideP<=.01;rec.B4=rec.bEEx>0&&rec.tEEx>=2;rec.B5=epi>=20;rec.B6=s.b-RT2>0;rec.B7=rec.bELate>0&&rec.tELate>=2;rec.suggestive=rec.B1&&rec.tE>=2;
 return rec;}

module.exports={fwd,simple,controlled,evalEvent,H};
if(require.main===module){
const rows=[],wrows=[],pool=[],ctxs={};
for(const sym of MARKETS){const a=A(sym),ctx={i0:idxOf(FROM[sym]),W:L.washout(),y:{}};for(const h of H)ctx.y[h]=fwd(a,h);ctxs[sym]=ctx;
 // the known washout, replicated the same way (from 1999)
 for(const h of H){let t0=ctx.i0;while(!(ctx.W[t0]===ctx.W[t0]))t0++;const t1=T-1-h,s=simple(ctx.y[h],ctx.W,t0,t1,null,2*h),d=simple(ctx.y[h],ctx.W,t0,t1,t=>C[t]<=20061231,2*h),c=simple(ctx.y[h],ctx.W,t0,t1,t=>C[t]>20061231,2*h),x=simple(ctx.y[h],ctx.W,t0,t1,t=>!CRISIS(t),2*h);
  wrows.push({market:sym,h,from:C[t0],n:s.nE,meanEvent:s.mE*100,meanNormal:s.mO*100,excess:s.b*100,t:s.t,tDisc:d.t,tConf:c.t,tEx:x.t});}
 const recs=[];for(const z of L.events()){if(z.only&&z.only!==sym)continue;for(const h of H){const r=evalEvent(z,sym,ctx,h);recs.push(r);if(z.kind==='main'&&r.status==='ok')pool.push({z,sym,h,w:r._w});}}
 for(const r of recs)if(r.kind==='main'&&r.status==='ok'){const nb=recs.filter(q=>q.parent===r.event&&q.kind==='neigh'&&q.h===r.h),ok=nb.filter(q=>q.status==='ok');r.neighT=ok.map(q=>f2(q.tE,1)).join(' ');r.B8=ok.length===nb.length&&ok.every(q=>q.bE>0&&q.tE>=2);
   r.pass=r.B1&&r.B2&&r.B3&&r.B4&&r.B5&&r.B6&&r.B7&&r.B8;}
 rows.push(...recs);}

// addendum 2: map around the best neighbour cell (descriptive only, nothing here can pass)
const GH=[3,5,10],grows=[],gpool=[];
for(const sym of MARKETS)for(const z of L.grid())for(const h of GH){const r=evalEvent(z,sym,ctxs[sym],h,{quick:true});r.n_=z.n;r.k_=z.k;grows.push(r);if(r.status==='ok')gpool.push({z,sym,h,w:r._w});}
const gt=(get)=>{let c=0;for(const p of gpool){const{t0,t1,len}=p.w,ctx=ctxs[p.sym];if(controlled(ctx.y[p.h],get(p,t0,t1,len),ctx.W,t0,t1,null,2*p.h).tE>=2)c++;}return c;};
const gluck={cells:gpool.length,real:gt(p=>p.z.a),slides:L.SLIDES.map(fr=>gt((p,t0,t1,len)=>L.slide(p.z.a,t0,t1,Math.round(fr*len))))};
const around=sym=>grows.filter(r=>r.market===sym&&r.h===5&&!(r.n_===10&&r.k_===2)&&[8,10,12].includes(r.n_)).filter(r=>r.tE>=2).length;
gluck.aroundSPY=around('SPY');gluck.aroundQQQ=around('QQQ');gluck.ridge=gluck.aroundSPY>=6&&gluck.aroundQQQ>=6&&gluck.slides.every(x=>gluck.real>x);
fs.writeFileSync(path.join(OUT,'partB_grid.csv'),L.toCsv(grows,['market','event','h','n','episodes','excess','tSimple','bE','tE','tEDisc','tEConf','tEEx','tELate','bELate']));

// luck check for the whole search: each main event slid by 10 fractions of its own history
const tally=(get)=>{const o={cells:0,s2:0,c2:0,c35:0,sNeg2:0,cNeg2:0};for(const p of pool){const{t0,t1,len,split}=p.w,ctx=ctxs[p.sym],E=get(p,t0,t1,len),y=ctx.y[p.h],s=simple(y,E,t0,t1,null,2*p.h),c=controlled(y,E,ctx.W,t0,t1,null,2*p.h);
  o.cells++;if(s.t>=2)o.s2++;if(c.tE>=2)o.c2++;if(c.tE>=3.5)o.c35++;if(s.t<=-2)o.sNeg2++;if(c.tE<=-2)o.cNeg2++;}return o;};
const luck={real:tally(p=>p.z.a),slides:L.SLIDES.map(fr=>({fraction:fr,...tally((p,t0,t1,len)=>L.slide(p.z.a,t0,t1,Math.round(fr*len)))}))};
fs.writeFileSync(path.join(OUT,'partB_luck.json'),JSON.stringify(luck,null,1));

// addendum 3: the best cell of the whole search (main + neighbours), real against 30 searches slid by the same number of days
const allCells=rows.filter(r=>r.status==='ok'),byName={};for(const z of L.events())byName[z.name]=z.a;
const best=(k)=>{let b=-Infinity,who='';for(const r of allCells){const{t0,t1,len}=r._w,ctx=ctxs[r.market];let E=byName[r.event];if(k){const kk=k%len;if(kk<60||kk>len-60)continue;E=L.slide(E,t0,t1,kk);}
  const t=controlled(ctx.y[r.h],E,ctx.W,t0,t1,null,2*r.h).tE;if(t>b){b=t;who=`${r.market} ${r.event} h=${r.h}`;}}return{t:b,who};};
const sel={real:best(0),slides:Array.from({length:30},(_,j)=>best(137*(j+1)).t)};sel.atLeast=sel.slides.filter(x=>x>=sel.real.t).length;sel.sorted=[...sel.slides].sort((a,b)=>a-b);
luck.bestCell=sel;fs.writeFileSync(path.join(OUT,'partB_luck.json'),JSON.stringify(luck,null,1));

const cols=['market','event','kind','parent','h','status','from','split','n','episodes','episodesEx','meanEvent','meanNormal','excess','tSimple','tSimpleDisc','tSimpleConf','tSimpleEx','nDisc','nConf','nEx','excessDisc','excessConf','excessEx',
 'nEonly','nBoth','bE','tE','bEDisc','tEDisc','bEConf','tEConf','bEEx','tEEx','bW','tW','bWE','tWE','bELate','tELate','excessLate','tSimpleLate','slideP','mNeither','nNeither','mEonly','mWonly','nWonly','mBoth','neighT','B1','B2','B3','B4','B5','B6','B7','B8','suggestive','pass'];
fs.writeFileSync(path.join(OUT,'partB.csv'),L.toCsv(rows,cols));
const verdict=r=>r.status!=='ok'?r.status:(r.pass?'PASS':r.suggestive?'suggestive':'fail')+(r.B5?'':' (anecdote)');
const fails=r=>['B1','B2','B3','B4','B5','B6','B7','B8'].filter(k=>r[k]===false).join(' ');
let md='# Part B tables (made by partB.js; every number comes from the code)\n\nForward return = close(t+h)/open(t+1) - 1, in %. "Normal" = the same window on all other days of the same market. t values use Newey-West errors (lag 2h) because the windows overlap.\n"With washout known" = a regression of the forward return on the washout day, the event, and both together; the column shows the event on a NON-washout day.\n';
for(const sym of MARKETS){md+=`\n## ${sym}: the known washout day, measured the same way\n\n| h days | from | washout days | mean after % | normal % | excess % | t | t disc (to 2006) | t conf (2007 on) | t no 2008-09 |\n|---|---|---|---|---|---|---|---|---|---|\n`;
 for(const r of wrows.filter(r=>r.market===sym))md+=`| ${r.h} | ${String(r.from).slice(0,4)} | ${r.n} | ${f2(r.meanEvent)} | ${f2(r.meanNormal)} | ${f2(r.excess)} | ${f2(r.t,1)} | ${f2(r.tDisc,1)} | ${f2(r.tConf,1)} | ${f2(r.tEx,1)} |\n`;
 md+=`\n## ${sym}: fear spikes\n\n| Event | h | from | event days | separate episodes (no 2008-09) | mean after % | normal % | excess % | t | t disc | t conf | t no 2008-09 | with washout known: event on a non-washout day, extra % | its t | t disc | t conf | t no 2008-09 | t one bar late | slide p | extra when both, % (t) | neighbours t | verdict | failed marks |\n|${'---|'.repeat(23)}\n`;
 for(const r of rows.filter(r=>r.market===sym&&r.kind==='main'))md+=r.status==='ok'?`| ${r.event} | ${r.h} | ${String(r.from).slice(0,4)} | ${r.n} | ${r.episodes} (${r.episodesEx}) | ${f2(r.meanEvent)} | ${f2(r.meanNormal)} | ${f2(r.excess)} | ${f2(r.tSimple,1)} | ${f2(r.tSimpleDisc,1)} | ${f2(r.tSimpleConf,1)} | ${f2(r.tSimpleEx,1)} | ${f2(r.bE)} | ${f2(r.tE,1)} | ${f2(r.tEDisc,1)} | ${f2(r.tEConf,1)} | ${f2(r.tEEx,1)} | ${f2(r.tELate,1)} | ${f2(r.slideP)} | ${f2(r.bWE)} (${f2(r.tWE,1)}) | ${r.neighT} | ${verdict(r)} | ${fails(r)} |\n`:`| ${r.event} | ${r.h} | ${String(r.from).slice(0,4)} | ${r.n??''} | ${r.status} |${' |'.repeat(18)}\n`;
 md+=`\n## ${sym}: four-way table (mean forward return %, number of days)\n\n| Event | h | neither | washout only | event only | both |\n|---|---|---|---|---|---|\n`;
 for(const r of rows.filter(r=>r.market===sym&&r.kind==='main'&&r.status==='ok'&&(r.h===3||r.h===10)))md+=`| ${r.event} | ${r.h} | ${f2(r.mNeither)} (${r.nNeither}) | ${f2(r.mWonly)} (${r.nWonly}) | ${f2(r.mEonly)} (${r.nEonly}) | ${f2(r.mBoth)} (${r.nBoth}) |\n`;}
md+=`\n## Luck check for the whole search\n\nCells = main event x horizon x market. Each event slid inside its own history.\n\n| Run | cells | plain t >= 2 | with washout known t >= 2 | t >= 3.5 | plain t <= -2 | with washout known t <= -2 |\n|---|---|---|---|---|---|---|\n`;
const lr=(nm,o)=>`| ${nm} | ${o.cells} | ${o.s2} | ${o.c2} | ${o.c35} | ${o.sNeg2} | ${o.cNeg2} |\n`;md+=lr('REAL',luck.real);for(const s of luck.slides)md+=lr('slid '+s.fraction,s);
const avg=k=>(luck.slides.reduce((s,o)=>s+o[k],0)/luck.slides.length).toFixed(1);md+=`| slid, average | | ${avg('s2')} | ${avg('c2')} | ${avg('c35')} | ${avg('sNeg2')} | ${avg('cNeg2')} |\n`;
md+=`\n## Addendum 2: map around the best neighbour cell (descriptive, cannot pass)\n\n"VIX above its n-day average by more than k of its n-day standard deviations". Each cell: extra % on a non-washout day and its t (washout known), then t in the two periods.\n`;
for(const sym of MARKETS)for(const h of GH){md+=`\n${sym}, ${h} days\n\n| n \\ k | 1.5 | 2.0 | 2.5 |\n|---|---|---|---|\n`;for(const n of [5,8,10,12,15])md+=`| ${n} | `+[1.5,2,2.5].map(k=>{const r=grows.find(q=>q.market===sym&&q.h===h&&q.n_===n&&q.k_===k);return r.status==='ok'?`${f2(r.bE)}% t ${f2(r.tE,1)} (${f2(r.tEDisc,1)} / ${f2(r.tEConf,1)}), ${r.n} days`:r.status;}).join(' | ')+' |\n';}
md+=`\nCells around (10, 2.0) at 5 days with t >= 2: SPY ${gluck.aroundSPY} of 8, QQQ ${gluck.aroundQQQ} of 8. Grid cells with t >= 2: real ${gluck.real} of ${gluck.cells}; slid runs: ${gluck.slides.join(', ')}. By the rule fixed in the plan this is **${gluck.ridge?'a ridge':'noise'}**.\n`;
md+=`\n## Addendum 3: is the best cell above luck, given that it was picked?\n\nBest "washout known" t of the whole search (${allCells.length} scored cells, main and neighbours): **${f2(sel.real.t)}** (${sel.real.who}).\nBest cell of each of 30 searches with every event slid by the same number of days: median ${f2(sel.sorted[15])}, highest ${f2(sel.sorted[29])}; all 30, sorted: ${sel.sorted.map(x=>f2(x,1)).join(' ')}.\nSlid searches with a best cell at least as high as the real one: **${sel.atLeast} of 30**. By the rule fixed in the plan the real best cell is **${sel.atLeast<=1?'above luck':'not above luck'}**.\n`;
const nMain=rows.filter(r=>r.kind==='main').length,nNb=rows.filter(r=>r.kind==='neigh').length;
md+=`\n## Count of tests run in Part B\n\nMain cells: ${nMain} (${rows.filter(r=>r.kind==='main'&&r.status==='ok').length} scored), each measured plain and with washout known. Neighbour cells: ${nNb}. Washout replication: ${wrows.length}. Addendum 2 grid: ${grows.length}. Total ${nMain+nNb+wrows.length+grows.length}.\n`;
fs.writeFileSync(path.join(OUT,'partB.md'),md);
// compact scoreboard for RESULTS.md: one row per event and market, the five horizons side by side
{let sb='| Event | market | since | event days | separate episodes | t with washout known, at 1 / 3 / 5 / 10 / 20 days | same, discovery | same, confirmation | plain excess over normal %, 1 / 3 / 5 / 10 / 20 days | excess after 0.12% cost > 0 at | lowest slide p | verdict (best horizon) |\n|'+'---|'.repeat(12)+'\n';
 const names=[...new Set(rows.filter(r=>r.kind==='main').map(r=>r.event))];
 for(const ev of names)for(const sym of MARKETS){const R=rows.filter(r=>r.kind==='main'&&r.event===ev&&r.market===sym);if(!R.length)continue;const ok=R.filter(r=>r.status==='ok');if(!ok.length){sb+=`| ${ev} | ${sym} | | | | ${R[0].status} | | | | | | |\n`;continue;}
  const j=k=>R.map(r=>r.status==='ok'?f2(r[k],1):'n/a').join(' / '),v=ok.some(r=>r.pass)?'PASS':ok.some(r=>r.suggestive)?'suggestive, not a pass':'fail';
  sb+=`| ${ev} | ${sym} | ${String(ok[0].from).slice(0,4)}${ok[0].from>20020101?'*':''} | ${ok[0].n} | ${ok[0].episodes} | ${j('tE')} | ${j('tEDisc')} | ${j('tEConf')} | ${R.map(r=>r.status==='ok'?f2(r.excess):'n/a').join(' / ')} | ${ok.filter(r=>r.B6).map(r=>r.h).join(', ')||'none'} | ${f2(Math.min(...ok.map(r=>r.slideP).filter(x=>x===x)),3)} | ${v}${ok[0].episodes<20?' (anecdote)':''} |\n`;}
 fs.writeFileSync(path.join(OUT,'scoreboard_B.md'),sb);}
console.log(`Part B done: ${nMain} main cells, ${nNb} neighbour cells. Passing: ${rows.filter(r=>r.pass).length}. Suggestive: ${rows.filter(r=>r.kind==='main'&&r.suggestive).length}. See out/partB.md`);
}
