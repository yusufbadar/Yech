// node partA.js : each benchmark index against holding the S&P 500 (total return). Monthly returns, month-end values.
// PLAN amendment 1: every index is compared with SPTR over its OWN overlap with SPTR; halves split at the midpoint of that overlap.
'use strict';
const O=require('./ol.js'),{f,table}=O;const S=O.series(),C=O.cal(),M=O.months();
const HAIR=[0,.0005,.001,.002],BASE=.001;   // haircut per month in which an option is traded (PLAN.md section 2)
console.log('=== PART A: benchmark indexes against holding ===\n');console.log(O.inventory());
if(!S.SPTR){console.log('NO S&P 500 TOTAL RETURN SERIES: part A cannot run');process.exit(0);}
const{R,RF}=O.monthly(),IDX=['BXM','BXMD','PUT','CLL','PPUT'].filter(k=>S[k]);
const NAMES={CLLP:'CLL as published (with the 2009-10-16 break)',SPTR:'Hold S&P 500 (SPTR)',BXM:'BXM buy-write ATM',BXMD:'BXMD buy-write 30-delta',PUT:'PUT put-write ATM',CLL:'CLL collar (repaired)',PPUT:'PPUT protective put'};
// W[k]: months in which both the index and SPTR have a return
const W={};for(const k of IDX){W[k]=[];for(let i=1;i<M.length;i++)if(R[k][i]===R[k][i]&&R.SPTR[i]===R.SPTR[i])W[k].push(i);}
const span=I=>M[I[0]].ym+'..'+M[I[I.length-1]].ym;
for(const k of IDX)console.log(`${k}: compared with SPTR over ${span(W[k])} (${W[k].length} months)`);console.log('');
const inP=(I,a,b)=>I.filter(i=>M[i].ym>=a&&M[i].ym<=b),take=(r,I,h=0)=>I.map(i=>r[i]-h),rf=I=>I.map(i=>RF[i]),st=(r,I)=>O.pstats(r,rf(I),12);
const PER=[['to 1999',0,199912],['2000-2007',200001,200712],['2008-2016',200801,201612]],DEC=[['1988-1989',0,198912],['1990s',199001,199912],['2000s',200001,200912],['2010-2016',201001,201612]];
const halves=k=>{const I=W[k],h=O.halfSplit(I.length);return[['first half '+span(I.slice(0,h)),I.slice(0,h)],['second half '+span(I.slice(h)),I.slice(h)]];};
function alphaOf(k,I,h=0){return O.ols(I.map(i=>R[k][i]-h-RF[i]),I.map(i=>R.SPTR[i]-RF[i]),3);}
function ddOf(k,I){const a=S[k],t0=M[I[0]-1].t,t1=M[I[I.length-1]].t;if(a.dailyFrom<=t0)return{...O.drawdown(a.x,C,t0,t1),daily:true};
 const x=[1];for(const i of I)x.push(x[x.length-1]*(1+R[k][i]));const cc=[M[I[0]-1].t,...I.map(i=>M[i].t)].map(t=>C[t]);return{...O.drawdown(Float64Array.from(x),cc,0,x.length-1),daily:false};}
const exsd=(k,I)=>O.sd(I.map(i=>R[k][i]-RF[i])),scale=k=>exsd('SPTR',W[k])/exsd(k,W[k]);   // fixed from the index's whole window (hindsight, stated)
function scaled(k,I,h=0){const L=scale(k);return I.map(i=>L*(R[k][i]-h)-(L-1)*(RF[i]+(L>1?.005/12:0)));}
function mixed(k,I){const w=1/scale(k);return I.map(i=>w*R.SPTR[i]+(1-w)*(RF[i]+(w>1?.005/12:0)));}
const ddTxt=d=>[f(d.dd,1)+(d.daily?'':'m'),d.peak,d.trough,d.rec||'not by end',d.under===null?'n/a':d.under+(d.daily?'d':'mo')];
// ---------- A1 each index over its own window, with holding over the same months
{const rows=[];for(const k of IDX){const I=W[k],s=st(take(R[k],I),I),h=st(take(R.SPTR,I),I),al=alphaOf(k,I),d=ddOf(k,I),dh=ddOf('SPTR',I);
  rows.push([NAMES[k],span(I),f(s.cagr),f(s.vol),f(s.sharpe,3),...ddTxt(d),f(al.b),f(al.a*1200),f(al.ta),f(al.taNW),f(s.skew),f(s.worst,1)+' '+M[I[s.worstAt]].ym,Math.round(s.end*10000)]);
  rows.push(['  holding, same months','',f(h.cagr),f(h.vol),f(h.sharpe,3),...ddTxt(dh),'1.00','','','',f(h.skew),f(h.worst,1)+' '+M[I[h.worstAt]].ym,Math.round(h.end*10000)]);}
 if(R.CLLP){const k='CLLP',I=W.CLL,s=st(take(R[k],I),I),al=alphaOf(k,I),d=ddOf(k,I);rows.push([NAMES[k],span(I),f(s.cagr),f(s.vol),f(s.sharpe,3),...ddTxt(d),f(al.b),f(al.a*1200),f(al.ta),f(al.taNW),f(s.skew),f(s.worst,1)+' '+M[I[s.worstAt]].ym,Math.round(s.end*10000)]);}
 console.log('A1. Each index over its own window, no costs, with holding over the same months. Worst drop from daily closes. "under water" = trading days from the peak until the old peak was regained.');
 console.log(table(['strategy','months','%/yr','vol','Sharpe','worst drop %','peak','trough','recovered','under water','beta','alpha %/yr','t','t(NW)','skew','worst month','10,000 became'],rows)+'\n');}
// ---------- A1b the window common to all five
{let I=W[IDX[0]];for(const k of IDX)I=I.filter(i=>W[k].includes(i));if(I.length>=24){const rows=[];for(const k of['SPTR',...IDX]){const s=st(take(R[k],I),I),al=k==='SPTR'?null:alphaOf(k,I);rows.push([NAMES[k],f(s.cagr),f(s.vol),f(s.sharpe,3),f(s.mdd,1),al?f(al.b):'1.00',al?f(al.a*1200):'',al?f(al.ta):'',Math.round(s.end*10000)]);}
  console.log(`A1b. All five side by side on the only window they share: ${span(I)} (${I.length} months), no costs`);console.log(table(['strategy','%/yr','vol','Sharpe','worst drop % (month-end)','beta','alpha %/yr','t','10,000 became'],rows)+'\n');}}
// ---------- A2 by period
function periodTable(title,P){console.log(title);const rows=[];for(const[nm,a,b]of P)for(const k of IDX){const I=inP(W[k],a,b);if(I.length<12)continue;const s=st(take(R[k],I),I),h=st(take(R.SPTR,I),I),al=alphaOf(k,I),df=O.tOne(I.map(i=>R[k][i]-R.SPTR[i]));
   rows.push([nm,NAMES[k],span(I),f(s.cagr),f(h.cagr),f(s.cagr-h.cagr),f(df.t),f(s.vol),f(h.vol),f(s.sharpe,3),f(h.sharpe,3),f(s.mdd,1),f(h.mdd,1),f(al.b),f(al.a*1200),f(al.ta),Math.round(s.end*10000),Math.round(h.end*10000)]);}
 console.log(table(['period','strategy','months','%/yr','holding %/yr','difference','t of monthly difference','vol','holding vol','Sharpe','holding Sharpe','worst drop %','holding worst drop %','beta','alpha %/yr','t','10,000 became','holding 10,000 became'],rows)+'\n');}
periodTable('A2a. The three periods of the brief, no costs (an index appears only where it has at least 12 months; worst drop on month-end values)',PER);
periodTable('A2b. Decade by decade, no costs',DEC);
// ---------- A3 same volatility
{console.log('A3. Same volatility as holding. (a) the index scaled to SPTR volatility: scale x index, the rest borrowed at T-bill + 0.5%/yr (or lent at T-bill). Scale fixed from the index\'s whole window (hindsight).');
 console.log('    (b) the other way round: holding diluted with T-bills down to the index volatility, compared with the index itself. No costs.');
 const rows=[];for(const k of IDX){const P=[['whole window',W[k]],...PER.map(([nm,a,b])=>[nm,inP(W[k],a,b)]),...halves(k)];for(const[nm,I]of P){if(I.length<12)continue;const h=st(take(R.SPTR,I),I),L=scale(k),s=st(scaled(k,I),I),m=st(mixed(k,I),I),own=st(take(R[k],I),I);
   rows.push([NAMES[k],nm,f(L),f(s.cagr),f(h.cagr),f(s.cagr-h.cagr),f(s.mdd,1),f(h.mdd,1),f(own.cagr),f(m.cagr),f(own.cagr-m.cagr)]);}}
 console.log(table(['strategy','period','scale','(a) scaled %/yr','holding %/yr','difference','scaled worst drop','holding worst drop','(b) index %/yr','diluted holding %/yr','difference'],rows)+'\n');}
// ---------- A4 haircut
{console.log('A4. Haircut: every month charged 0, 0.05, 0.10 (base) or 0.20% of the account for trading the option. Holding is charged nothing. Each index over its own window.');
 const rows=[];for(const k of IDX){const I=W[k],h0=st(take(R.SPTR,I),I);for(const h of HAIR){const s=st(take(R[k],I,h),I),al=alphaOf(k,I,h);rows.push([NAMES[k],(h*100).toFixed(2),f(s.cagr),f(h0.cagr),f(s.cagr-h0.cagr),f(s.sharpe,3),f(h0.sharpe,3),f(al.a*1200),f(al.ta),Math.round(s.end*10000),Math.round(h0.end*10000)]);}}
 console.log(table(['strategy','haircut %/mo','%/yr','holding %/yr','difference','Sharpe','holding Sharpe','alpha %/yr','t','10,000 became','holding 10,000 became'],rows)+'\n');
 if(S.PBP&&R.BXM){const p=R.PBP,I=W.BXM.filter(i=>p[i]===p[i]);if(I.length>=24){const a=st(take(p,I),I),b=st(take(R.BXM,I),I),d=O.tOne(I.map(i=>R.BXM[i]-p[i]));
   console.log(`Real-fund check: PBP (a buy-write fund that tracks BXM; dividends included) ${span(I)}: fund ${f(a.cagr)}%/yr, BXM index ${f(b.cagr)}%/yr, gap ${f(b.cagr-a.cagr)}%/yr = ${f(d.m*100,3)}% a month (t ${f(d.t)}). Base haircut assumed here: ${(BASE*100).toFixed(2)}% a month.\n`);}}}
// ---------- A5 tests and pass marks
{console.log('A5. The ten tests and the pass marks, judged AFTER the base haircut of 0.10% a month. Halves = first and second half of each index\'s own window.');
 const rows=[];for(const k of IDX){const I=W[k],[[n1,D],[n2,Cf]]=halves(k),hd=st(take(R.SPTR,D),D),hc=st(take(R.SPTR,Cf),Cf);
  const raw=O.tOne(I.map(i=>R[k][i]-R.SPTR[i])),net=O.tOne(I.map(i=>R[k][i]-BASE-R.SPTR[i])),a0=alphaOf(k,I),a=alphaOf(k,I,BASE),ad=alphaOf(k,D,BASE),ac=alphaOf(k,Cf,BASE);
  const sd_=st(take(R[k],D,BASE),D),sc=st(take(R[k],Cf,BASE),Cf),ld=st(scaled(k,D,BASE),D),lc=st(scaled(k,Cf,BASE),Cf);
  const more=sd_.cagr>hd.cagr&&sc.cagr>hc.cagr,risk=ad.a>0&&ac.a>0&&a.ta>=3&&ld.cagr>hd.cagr&&lc.cagr>hc.cagr;
  rows.push([NAMES[k],M[D[D.length-1]].ym,f(raw.m*1200),f(raw.t),f(net.m*1200),f(net.t),f(a0.a*1200),f(a0.ta),f(a.a*1200),f(a.ta),f(ad.a*1200)+' ('+f(ad.ta,1)+')',f(ac.a*1200)+' ('+f(ac.ta,1)+')',f(sd_.cagr-hd.cagr),f(sc.cagr-hc.cagr),f(ld.cagr-hd.cagr),f(lc.cagr-hc.cagr),more?'PASS':'FAIL',risk?'PASS':'FAIL']);}
 console.log(table(['strategy','first half ends','minus SPTR %/yr (mean)','t','same, net','t','alpha %/yr','t','alpha net','t','net alpha 1st half (t)','net alpha 2nd half (t)','net %/yr minus SPTR 1st','2nd','scaled net minus SPTR 1st','2nd','MORE MONEY','BETTER FOR RISK'],rows));
 console.log('("scaled" = at SPTR volatility, see A3. MORE MONEY = net return per year above holding in both halves. BETTER FOR RISK = net alpha positive in both halves, t >= 3 on the whole window, and scaled net return above holding in both halves.)\n');}
// ---------- A6 each index over its own full history, including months before SPTR starts (price index: NO DIVIDENDS)
{console.log('A6. Each index over its whole own history, including months before SPTR exists. The price index (GSPC) has NO dividends, so it understates holding; shown only for the months SPTR does not cover.');
 const rows=[];for(const k of IDX){const I=[];for(let i=1;i<M.length;i++)if(R[k][i]===R[k][i])I.push(i);const s=st(take(R[k],I),I),g=st(take(R.GSPC,I),I);
  rows.push([NAMES[k],span(I),f(s.cagr),f(s.vol),f(s.sharpe,3),f(s.mdd,1),f(s.worst,1)+' '+M[I[s.worstAt]].ym,f(g.cagr),f(g.vol),f(g.mdd,1),f(g.worst,1)+' '+M[I[g.worstAt]].ym]);}
 console.log(table(['strategy','months','%/yr','vol','Sharpe','worst drop % (month-end)','worst month','price index %/yr (no dividends)','vol','worst drop','worst month'],rows)+'\n');}
