// Part A: stay out. node partA.js  -> out/partA_singles.csv, out/partA_pairs.csv, out/partA_luck.json, out/partA.md
const fs=require('fs'),path=require('path');
const L=require('./lib.js'),{Q,C,T,N,A,FROM,idxOf,COST,f2}=L;
const OUT=path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});
const cs=Q.cash();
const CRISIS=t=>C[t]>=20080101&&C[t]<=20091231;
const BAR={single:-3.5,pair:-4.0};

// ---- the target: worst 5% of forward 20-day returns, grouped into episodes
function target(sym,o={}){const a=A(sym),d0=idxOf(FROM[sym]),i0=o.from?Math.max(d0,idxOf(o.from)):d0,f=N(),fwd=N(),bad=N(),v=[];let tEnd=T-3;if(o.to)while(tEnd>0&&C[tEnd]>o.to)tEnd--;
 for(let t=i0;t+2<T;t++)if(a.o[t+1]>0&&a.o[t+2]>0)f[t]=a.o[t+2]/a.o[t+1]-1-cs[t+1]; // what a cash day gives up: open(t+1) to open(t+2), over T-bills
 for(let t=d0;t+20<T;t++){fwd[t]=a.x[t+20]/a.x[t]-1;if(C[t]<=20161231)v.push(fwd[t]);}
 v.sort((x,y)=>x-y);const thr=v[Math.floor(v.length*.05)-1];let nBad=0;for(let t=d0;t+20<T;t++){bad[t]=fwd[t]<=thr?1:0;if(t>=i0&&t<=tEnd)nBad+=bad[t];}
 const eps=[];let last=-1e9;for(let t=i0;t+20<T&&t<=tEnd;t++)if(bad[t]){if(t-last>20)eps.push({s:t,e:t,n:0,worst:0});const ep=eps[eps.length-1];ep.e=t;ep.n++;if(fwd[t]<ep.worst)ep.worst=fwd[t];last=t;}
 return{sym,a,i0,tEnd,to:o.to||99999999,f,fwd,bad,thr,eps,nBad,nDays:v.length};}

function wstat(al,ctx,t0,t1,pred){let sOn=0,qOn=0,nOn=0,sOff=0,qOff=0,nOff=0;const f=ctx.f;
 for(let t=t0;t<=t1;t++){const v=f[t],a=al[t];if(v!==v||a!==a||(pred&&!pred(t)))continue;if(a){sOn+=v;qOn+=v*v;nOn++;}else{sOff+=v;qOff+=v*v;nOff++;}}
 const w=L.welch(sOn,qOn,nOn,sOff,qOff,nOff),n=nOn+nOff;
 return{n,nOn,t:w.t,mOn:w.mOn,mOff:w.mOff,worse:w.mOn<w.mOff,edgeYr:n?-(sOn-(nOn/n)*(sOn+sOff))/(n/252)*100:NaN};}
const win=(al,ctx)=>{let t0=ctx.i0;while(t0<T&&!(al[t0]===al[t0]))t0++;const t1=ctx.tEnd,len=t1-t0+1;const own=C[Math.min(t0,T-1)]>20020101;return{t0,t1,len,own,split:len>0?(own?C[t0+Math.floor(len/2)]:20061231):0};};
const filt=(res,pred)=>{const r=[],d=[];for(let i=0;i<res.r.length;i++)if(pred(res.d[i])){r.push(res.r[i]);d.push(res.d[i]);}return{r:Float64Array.from(r),d:Int32Array.from(d)};};
const dIdx=new Map();for(let t=0;t<T;t++)dIdx.set(C[t],t);
const mix=(hold,e)=>({r:hold.r.map((x,i)=>e*x+(1-e)*cs[dIdx.get(hold.d[i])]),d:hold.d});
const cagr=res=>res.r.length>60?Q.stats(res).cagr:NaN;

function evalAlarm(name,al,ctx,kind){const{t0,t1,len,own,split}=win(al,ctx),sym=ctx.sym;
 const rec={market:sym,alarm:name,kind,from:t0<T?C[t0]:0,years:+(Math.max(len,0)/252).toFixed(1)};
 if(len<5*252){rec.status='too short';return rec;}
 const full=wstat(al,ctx,t0,t1);rec.daysOn=full.nOn;if(full.nOn<20||full.n-full.nOn<20){rec.status='too rare';return rec;}
 rec.status='ok';rec.split=split;rec.ownSplit=own?1:0;rec._w={t0,t1,len,split};
 const disc=wstat(al,ctx,t0,t1,t=>C[t]<=split),conf=wstat(al,ctx,t0,t1,t=>C[t]>split),ex=wstat(al,ctx,t0,t1,t=>!CRISIS(t));
 Object.assign(rec,{onPct:full.nOn/full.n*100,tAll:full.t,tDisc:disc.t,tConf:conf.t,tEx:ex.t,mOnBp:full.mOn*1e4,mOffBp:full.mOff*1e4,
  timingAll:full.edgeYr,timingDisc:disc.edgeYr,timingConf:conf.edgeYr,timingEx:ex.edgeYr,onDisc:disc.nOn,onConf:conf.nOn,onEx:ex.nOn});
 // day level
 let nBad=0,badOn=0,onLab=0,nBadX=0,badOnX=0,onLabX=0;for(let t=t0;t<=t1;t++){const b=ctx.bad[t];if(b!==b||al[t]!==al[t])continue;nBad+=b;if(al[t]){onLab++;badOn+=b;}if(!CRISIS(t)){nBadX+=b;if(al[t]){onLabX++;badOnX+=b;}}}
 Object.assign(rec,{badDays:nBad,hitRate:nBad?badOn/nBad*100:NaN,precision:onLab?badOn/onLab*100:NaN,baseRate:nBad/(full.n)*100,hitRateEx:nBadX?badOnX/nBadX*100:NaN,precisionEx:onLabX?badOnX/onLabX*100:NaN});
 // episode level
 let epi=0,warn=0,epiX=0,warnX=0;for(const ep of ctx.eps){if(ep.s<t0)continue;let w=0;for(let j=Math.max(t0,ep.s-4);j<=ep.s;j++)if(al[j]===1)w=1;epi++;warn+=w;if(!CRISIS(ep.s)){epiX++;warnX+=w;}}
 Object.assign(rec,{epi,epiWarned:warn,epiEx:epiX,epiWarnedEx:warnX});
 // alarm spells (runs 5 days apart or less merged), hit or false alarm, and their cost
 const sp=[];let cur=null;for(let t=t0;t<=t1;t++){if(al[t]!==1)continue;if(!cur||t-cur.e>6){cur={s:t,e:t,sum:0,runs:0};sp.push(cur);}if(t===cur.s||al[t-1]!==1)cur.runs++;cur.e=t;if(ctx.f[t]===ctx.f[t])cur.sum+=ctx.f[t];}
 const tally=(pred,yrs)=>{let hits=0,fal=0,fc=0,hb=0,unl=0;for(const s of sp){if(!pred(s))continue;if(!(ctx.bad[s.s]===ctx.bad[s.s])){unl++;continue;}let hit=false;for(let j=s.s;j<=s.e;j++)if(ctx.bad[j]===1){hit=true;break;}
   const c=s.runs*2*COST;if(hit){hits++;hb+=-s.sum-c;}else{fal++;fc+=s.sum+c;}}return{hits,fal,unl,fcYr:fc/yrs*100,hbYr:hb/yrs*100};};
 const a=tally(()=>true,full.n/252),x=tally(s=>!CRISIS(s.s),ex.n/252);
 Object.assign(rec,{spells:a.hits+a.fal,spellHits:a.hits,spellFalse:a.fal,falseCostYr:a.fcYr,hitBenefitYr:a.hbYr,netYr:a.hbYr-a.fcYr,
  spellsEx:x.hits+x.fal,spellHitsEx:x.hits,spellFalseEx:x.fal,falseCostYrEx:x.fcYr,hitBenefitYrEx:x.hbYr,netYrEx:x.hbYr-x.fcYr});
 // luck for this alarm: slide it inside its own history 199 times
 {let S=0;for(let t=t0;t<=t1;t++)if(al[t]===1&&ctx.f[t]===ctx.f[t])S+=ctx.f[t];let le=0,sumW=0,geW=0;const nS=199;
  for(let j=1;j<=nS;j++){const k=60+Math.round(j*(len-120)/(nS+1));let s=0;for(let i=0;i<len;i++)if(al[t0+i]===1){const v=ctx.f[t0+((i+k)%len)];if(v===v)s+=v;}if(s<=S)le++;
   let w=0;for(const ep of ctx.eps){if(ep.s<t0)continue;for(let j=Math.max(t0,ep.s-4);j<=ep.s;j++)if(al[t0+((j-t0-k)%len+len)%len]===1){w++;break;}}sumW+=w;if(w>=warn)geW++;}
  rec.slideP=(le+1)/(nS+1);rec.epiWarnedLuck=sumW/nS;rec.epiWarnedP=(geW+1)/(nS+1);}
 // the cash rule through the shared backtest
 const w=new Float64Array(T),wl=new Float64Array(T);for(let t=0;t<T;t++)w[t]=al[t]===1?0:1;wl[0]=1;for(let t=1;t<T;t++)wl[t]=w[t-1];
 const from=C[t0+1],P={All:[from,ctx.to],Disc:[from,split],Conf:[split+1,ctx.to]};
 const edge=(W,p,cm)=>{const o={from:p[0],to:p[1],costMult:cm},r=Q.run({[sym]:W},o),h=Q.hold(sym,{from:p[0],to:p[1]});return{r,h,e:r.exposure,edge:cagr(r)-cagr(mix(h,r.exposure))};};
 for(const k in P){const b=edge(w,P[k],1);rec['edge'+k]=b.edge;rec['edge2x'+k]=edge(w,P[k],2).edge;rec['edgeLate'+k]=edge(wl,P[k],1).edge;
  if(k==='All'){const s=Q.stats(b.r),hs=Q.stats(b.h),ms=Q.stats(mix(b.h,b.e)),al2=Q.alpha(b.r,b.h);
   Object.assign(rec,{exposure:b.e,turnover:b.r.turnover,ruleCagr:s.cagr,ruleVol:s.vol,ruleSharpe:s.sharpe,ruleDD:s.maxdd,sameExpCagr:ms.cagr,sameExpSharpe:ms.sharpe,sameExpDD:ms.maxdd,holdCagr:hs.cagr,holdSharpe:hs.sharpe,holdDD:hs.maxdd,alphaYr:al2.alphaYr,alphaT:al2.t,beta:al2.beta});
   const nx=d=>!(d>=20080101&&d<=20091231),rx=filt(b.r,nx),hx=filt(b.h,nx),ex_e=1-ex.nOn/ex.n;rec.edgeEx=cagr(rx)-cagr(mix(hx,ex_e));rec.alphaTEx=Q.alpha(rx,hx).t;
   if(ctx.trend){const wt=new Float64Array(T);for(let t=0;t<T;t++)wt[t]=ctx.trend[t]===1?0:1;rec.trendAlphaT=Q.alpha(Q.run({[sym]:wt},{from,to:ctx.to}),b.h).t;}}}
 const bar=BAR[kind==='pair'?'pair':'single'];
 rec.A1=disc.worse&&conf.worse;rec.A2=full.t<=bar;rec.A3=rec.slideP<=.01;rec.A4=ex.worse&&ex.t<=-2;rec.A5=epi>=10&&rec.spells>=10;
 rec.A6=rec.edge2xDisc>0&&rec.edge2xConf>0&&rec.edgeLateDisc>0&&rec.edgeLateConf>0;rec.A8=rec.alphaT>rec.trendAlphaT;rec.suggestive=rec.A1&&full.t<=-2;
 return rec;}

module.exports={target,evalAlarm,wstat};
if(require.main===module){
// ---- run
const MARKETS=['SPY','QQQ'],singles=[],pairs=[],luckPool=[],targets={};
for(const sym of MARKETS){const ctx=target(sym);targets[sym]=ctx;const R=L.alarms(sym);ctx.trend=R.by.TREND;
 const recs=R.list.map(z=>{const r=evalAlarm(z.name,z.a,ctx,z.kind);r.parent=z.parent;if(z.kind==='main'&&r.status==='ok')luckPool.push({sym,kind:'single',a:z.a,w:r._w});return r;});
 // A7: every neighbour same sign with t <= -2
 for(const r of recs)if(r.kind==='main'&&r.status==='ok'){const nb=recs.filter(q=>q.parent===r.alarm&&q.kind==='neigh');const ok=nb.filter(q=>q.status==='ok');r.neigh=nb.length;r.neighOk=ok.filter(q=>q.tAll<=-2).length;r.neighSameSign=ok.filter(q=>q.tAll<0).length;r.neighT=ok.map(q=>f2(q.tAll,1)).join(' ');
   r.A7=ok.length===nb.length&&ok.every(q=>q.tAll<=-2);r.pass=r.A1&&r.A2&&r.A3&&r.A4&&r.A5&&r.A6&&r.A7&&r.A8;}
 singles.push(...recs);
 const F=Object.keys(R.fam);for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++)for(const[op,fn]of[['AND',L.AND],['OR',L.OR]]){const a=fn(R.fam[F[i]],R.fam[F[j]]),r=evalAlarm(`${F[i]} ${op} ${F[j]}`,a,ctx,'pair');
   if(r.status==='ok'){luckPool.push({sym,kind:'pair',a,w:r._w});r.pass=r.A1&&r.A2&&r.A3&&r.A4&&r.A5&&r.A6&&r.A8;}pairs.push(r);}}

// ---- luck check for the whole search: every scored alarm slid by 10 fixed fractions of its own history
const count=(get)=>{const o={single:{n:0,sugg:0,strong:0,buy2:0},pair:{n:0,sugg:0,strong:0,buy2:0}};for(const z of luckPool){const{t0,t1,len,split}=z.w,ctx=targets[z.sym],a=get(z,t0,t1,len);
  const full=wstat(a,ctx,t0,t1),d=wstat(a,ctx,t0,t1,t=>C[t]<=split),c=wstat(a,ctx,t0,t1,t=>C[t]>split),k=o[z.kind];k.n++;if(!(k.minT<=full.t))k.minT=full.t;if(d.worse&&c.worse&&full.t<=-2)k.sugg++;if(full.t<=BAR[z.kind])k.strong++;if(full.t>=2)k.buy2++;}return o;};
const luck={real:count(z=>z.a),slides:L.SLIDES.map(fr=>({fraction:fr,...count((z,t0,t1,len)=>L.slide(z.a,t0,t1,Math.round(fr*len)))}))};
fs.writeFileSync(path.join(OUT,'partA_luck.json'),JSON.stringify(luck,null,1));

// ---- write
const cols=['market','alarm','kind','parent','status','from','years','split','ownSplit','onPct','exposure','tDisc','tConf','tAll','tEx','slideP','mOnBp','mOffBp','timingAll','timingDisc','timingConf','timingEx',
 'badDays','hitRate','precision','baseRate','hitRateEx','precisionEx','epi','epiWarned','epiWarnedLuck','epiWarnedP','epiEx','epiWarnedEx','spells','spellHits','spellFalse','falseCostYr','hitBenefitYr','netYr','spellsEx','spellHitsEx','spellFalseEx','falseCostYrEx','hitBenefitYrEx','netYrEx',
 'ruleCagr','sameExpCagr','holdCagr','ruleVol','ruleSharpe','sameExpSharpe','holdSharpe','ruleDD','sameExpDD','holdDD','turnover','alphaYr','alphaT','beta','trendAlphaT','alphaTEx',
 'edgeAll','edgeDisc','edgeConf','edgeEx','edge2xAll','edge2xDisc','edge2xConf','edgeLateAll','edgeLateDisc','edgeLateConf','neigh','neighOk','neighT','A1','A2','A3','A4','A5','A6','A7','A8','suggestive','pass'];
fs.writeFileSync(path.join(OUT,'partA_singles.csv'),L.toCsv(singles,cols));fs.writeFileSync(path.join(OUT,'partA_pairs.csv'),L.toCsv(pairs,cols));

const verdict=r=>r.status!=='ok'?r.status:(r.pass?'PASS':r.suggestive?'suggestive':'fail')+(r.A5?'':' (anecdote)');
const fails=r=>['A1','A2','A3','A4','A5','A6','A7','A8'].filter(k=>r[k]===false).join(' ');
const row=r=>`| ${r.alarm} | ${String(r.from).slice(0,4)} | ${f2(r.onPct,0)} | ${r.epiWarned}/${r.epi} | ${f2(r.epiWarnedLuck,1)} (p ${f2(r.epiWarnedP)}) | ${r.epiWarnedEx}/${r.epiEx} | ${f2(r.hitRate,0)} | ${f2(r.precision,0)} | ${r.spells} | ${r.spellHits} | ${r.spellFalse} | ${f2(r.falseCostYr)} | ${f2(r.hitBenefitYr)} | ${f2(r.netYr)} | ${f2(r.tDisc,1)} | ${f2(r.tConf,1)} | ${f2(r.tAll,1)} | ${f2(r.tEx,1)} | ${f2(r.slideP)} | ${f2(r.edge2xAll)} | ${f2(r.edgeLateAll)} | ${f2(r.alphaT,1)} / ${f2(r.trendAlphaT,1)} | ${verdict(r)} | ${fails(r)} |`;
const head='| Alarm | from | days ON % | episodes warned / all | warned by luck (p) | warned / all, no 2008-09 | bad days caught % | alarm days that were bad % | spells | hits | false alarms | false-alarm cost %/yr | hit benefit %/yr | net %/yr | t disc | t conf | t all | t no 2008-09 | slide p | rule minus same-exposure hold %/yr, 2x cost | same, one bar late | alpha t / TREND alpha t | verdict | failed marks |\n|'+'---|'.repeat(24);
let md='# Part A tables (made by partA.js; every number comes from the code)\n\nt = Welch t of the mean forgone return on alarm days against all other days. Negative = alarm days were worse than normal days (good for a stay-out alarm). "disc" = first period, "conf" = second period.\n';
for(const sym of MARKETS){const ctx=targets[sym];md+=`\n## ${sym}: the target\n\nSample ${C[ctx.i0]} to ${C[T-1]}. Worst 5% of forward 20-day returns means ${f2(ctx.thr*100)}% or worse. ${ctx.nBad} bad days of ${ctx.nDays}, in **${ctx.eps.length} separate episodes** (${ctx.eps.filter(e=>CRISIS(e.s)).length} of them start in 2008-2009, holding ${ctx.eps.filter(e=>CRISIS(e.s)).reduce((s,e)=>s+e.n,0)} of the bad days).\n\n| Episode starts | last bad day | bad days | worst forward 20-day return % |\n|---|---|---|---|\n`;
 for(const e of ctx.eps)md+=`| ${C[e.s]} | ${C[e.e]} | ${e.n} | ${f2(e.worst*100,1)} |\n`;
 md+=`\n## ${sym}: main single alarms\n\n${head}\n`;for(const r of singles.filter(r=>r.market===sym&&r.kind==='main'))md+=r.status==='ok'?row(r)+'\n':`| ${r.alarm} | ${String(r.from).slice(0,4)} | ${r.status} |${' |'.repeat(21)}\n`;
 const ps=pairs.filter(r=>r.market===sym&&r.status==='ok').sort((a,b)=>a.tAll-b.tAll);
 md+=`\n## ${sym}: pairs\n\n${pairs.filter(r=>r.market===sym).length} pairs built, ${ps.length} scored (the rest too short or too rare). The 12 with the most negative t, then the count by verdict.\n\n${head}\n`;for(const r of ps.slice(0,12))md+=row(r)+'\n';
 const vc={};for(const r of pairs.filter(r=>r.market===sym)){const v=verdict(r);vc[v]=(vc[v]||0)+1;}md+='\n'+Object.entries(vc).map(([k,v])=>`${k}: ${v}`).join(', ')+'\n';}
md+=`\n## Luck check for the whole search\n\nEvery scored alarm slid inside its own history. "suggestive" = worse in both periods and t <= -2. "strong" = t <= ${BAR.single} (singles) or ${BAR.pair} (pairs). "buy side" = t >= +2 (alarm days BETTER than normal).\n\n| Run | singles scored | suggestive | strong | buy side | most negative t | pairs scored | suggestive | strong | buy side | most negative t |\n|---|---|---|---|---|---|---|---|---|---|---|\n`;
const lr=(nm,o)=>`| ${nm} | ${o.single.n} | ${o.single.sugg} | ${o.single.strong} | ${o.single.buy2} | ${f2(o.single.minT,1)} | ${o.pair.n} | ${o.pair.sugg} | ${o.pair.strong} | ${o.pair.buy2} | ${f2(o.pair.minT,1)} |\n`;
md+=lr('REAL',luck.real);for(const s of luck.slides)md+=lr('slid '+s.fraction,s);
const avg=k=>(luck.slides.reduce((s,o)=>s+k(o),0)/luck.slides.length).toFixed(1);md+=`| slid, average | | ${avg(o=>o.single.sugg)} | ${avg(o=>o.single.strong)} | ${avg(o=>o.single.buy2)} | ${avg(o=>o.single.minT)} | | ${avg(o=>o.pair.sugg)} | ${avg(o=>o.pair.strong)} | ${avg(o=>o.pair.buy2)} | ${avg(o=>o.pair.minT)} |\n`;
const nMain=singles.filter(r=>r.kind==='main').length,nNb=singles.filter(r=>r.kind==='neigh').length;
md+=`\n## Count of tests run in Part A\n\nMain single alarms: ${nMain} (${singles.filter(r=>r.kind==='main'&&r.status==='ok').length} scored). Neighbour settings: ${nNb}. Pairs: ${pairs.length} (${pairs.filter(r=>r.status==='ok').length} scored). Total ${nMain+nNb+pairs.length}.\n`;
fs.writeFileSync(path.join(OUT,'partA.md'),md);
// compact scoreboard for RESULTS.md
{const h2='| Alarm | since | ON, % of days | drops warned / all (by luck) | bad days caught % | alarm spells | hits | false alarms | false-alarm cost %/yr | hit benefit %/yr | cash rule minus same-exposure hold, %/yr at 2x cost | t discovery | t confirmation | t all | t without 2008-09 | slide p | verdict |\n|'+'---|'.repeat(17)+'\n';
 const r2=r=>`| ${r.alarm} | ${String(r.from).slice(0,4)}${r.ownSplit?'*':''} | ${f2(r.onPct,0)} | ${r.epiWarned}/${r.epi} (${f2(r.epiWarnedLuck,1)}) | ${f2(r.hitRate,0)} | ${r.spells} | ${r.spellHits} | ${r.spellFalse} | ${f2(r.falseCostYr)} | ${f2(r.hitBenefitYr)} | ${f2(r.edge2xAll)} | ${f2(r.tDisc,1)} | ${f2(r.tConf,1)} | ${f2(r.tAll,1)} | ${f2(r.tEx,1)} | ${f2(r.slideP,3)} | ${verdict(r)} |\n`;
 let sb='';for(const sym of MARKETS){sb+=`\n**${sym}, ${singles.filter(r=>r.market===sym&&r.kind==='main').length} single alarms** (target: ${targets[sym].eps.length} separate drops since ${String(C[targets[sym].i0]).slice(0,4)})\n\n`+h2;for(const r of singles.filter(r=>r.market===sym&&r.kind==='main'))sb+=r2(r);
  const P=pairs.filter(r=>r.market===sym),ok=P.filter(r=>r.status==='ok').sort((a,b)=>a.tAll-b.tAll),vc={};for(const r of P){const v=verdict(r);vc[v]=(vc[v]||0)+1;}
  sb+=`\n**${sym}, ${P.length} pairs**: ${Object.entries(vc).map(([k,v])=>`${v} ${k}`).join(', ')}. The five with the most negative t:\n\n`+h2;for(const r of ok.slice(0,5))sb+=r2(r);}
 fs.writeFileSync(path.join(OUT,'scoreboard_A.md'),sb);}
console.log(`Part A done: ${nMain} main, ${nNb} neighbours, ${pairs.length} pairs. Passing singles: ${singles.filter(r=>r.pass).length}, passing pairs: ${pairs.filter(r=>r.pass).length}. See out/partA.md`);
}
