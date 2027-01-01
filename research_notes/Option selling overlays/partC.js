// node partC.js : simple model cross-check. Each cycle sell a one-month option on the S&P 500 priced by Black-Scholes with VIX as the volatility.
'use strict';
const O=require('./ol.js'),G=require('./sig.js'),{f,table}=O;const S=O.series(),C=O.cal(),T=C.length,cs=O.cash(),RL=O.rolls(),K=RL.length-1;
console.log('=== PART C: simple model against the benchmark indexes ===\n');
if(!S.SPTR||!S.VIX){console.log('MISSING SERIES (need SPTR and VIX): part C cannot run');process.exit(0);}
const date=k=>C[RL[k]],nan=()=>new Float64Array(K).fill(NaN);
const M1=nan(),M2=nan(),M3=nan(),M4=nan(),SP=nan(),RF=nan(),PC0=nan(),PC2=nan(),PP0=nan(),PP2=nan(),ITM=nan(),SRC=new Array(K).fill('');
const cyc=a=>{const o=nan();if(!a)return o;for(let k=0;k<K;k++){const u=RL[k],v=RL[k+1];if(u>=a.dailyFrom&&u>=a.first)o[k]=a.x[v]/a.x[u]-1;}return o;};
for(let k=0;k<K;k++){const a=RL[k],b=RL[k+1];let v=NaN;if(a>=S.VIX.first&&S.VIX.x[a]>0){v=S.VIX.x[a]/100;SRC[k]='VIX';}else if(S.VXO&&a>=S.VXO.first&&S.VXO.x[a]>0){v=S.VXO.x[a]/100;SRC[k]='VXO';}
 if(!(v>0)||a<S.SPTR.first+252)continue;const s0=S.GSPC.x[a],g=S.GSPC.x[b]/s0,Gt=S.SPTR.x[b]/S.SPTR.x[a],Ty=O.days(C[a],C[b])/365,r=cs[a]*252;
 const q=Math.log((S.SPTR.x[a]/S.SPTR.x[a-252])/(S.GSPC.x[a]/S.GSPC.x[a-252]));let rf=1;for(let t=a+1;t<=b;t++)rf*=1+cs[t];rf-=1;
 const c0=O.bs(1,1,Ty,r,q,v,true),c2=O.bs(1,1.02,Ty,r,q,v,true),p0=O.bs(1,1,Ty,r,q,v,false),p2=O.bs(1,.98,Ty,r,q,v,false);
 M1[k]=(Gt-Math.max(g-1,0))/(1-c0)-1;M2[k]=(Gt-Math.max(g-1.02,0))/(1-c2)-1;           // premium reinvested in the index, as BXM does
 M3[k]=(1+p0)*(1+rf)-Math.max(1-g,0)-1;M4[k]=(1+p2/.98)*(1+rf)-Math.max(.98-g,0)/.98-1; // cash and premium in T-bills, as PUT does
 SP[k]=Gt-1;RF[k]=rf;PC0[k]=c0;PC2[k]=c2;PP0[k]=p0;PP2[k]=p2;ITM[k]=g>1?1:0;}
const X={BXM:cyc(S.BXM),BXMD:cyc(S.BXMD),PUT:cyc(S.PUT)};
const k0=M1.findIndex(v=>v===v),nV=SRC.filter(s=>s==='VXO').length;console.log(`Model cycles: ${M1.filter(v=>v===v).length}, first ${date(k0)}. Volatility input: VIX${nV?`, and VXO for the ${nV} cycles before VIX starts (labelled where it matters)`:' only'}.`);
const avg=a=>O.mean(Array.from(a).filter(v=>v===v));
console.log(`Average model premium per cycle, % of the index: ATM call ${f(avg(PC0)*100)}, 2% OTM call ${f(avg(PC2)*100)}, ATM put ${f(avg(PP0)*100)}, 2% OTM put ${f(avg(PP2)*100)}. Share of cycles the index finished higher: ${f(avg(ITM)*100,0)}%.\n`);
// ---- C-1 model against index, cycle by cycle
{const rows=[];for(const[nm,m,ix]of[['M1 buy-write ATM','M1','BXM'],['M2 buy-write 2% OTM','M2','BXMD'],['M3 put-write ATM','M3','PUT'],['M4 put-write 2% OTM','M4','PUT']]){const mm={M1,M2,M3,M4}[m];
  for(const[pn,lo,hi]of[['all',0,99999999],['to 1999',0,19991231],['2000-2007',20000101,20071231],['2008-2016',20080101,20161231],['2017 on',20170101,99999999]]){const a=[],b=[],rf=[];for(let k=0;k<K;k++)if(mm[k]===mm[k]&&X[ix][k]===X[ix][k]&&date(k)>=lo&&date(k)<=hi){a.push(mm[k]);b.push(X[ix][k]);rf.push(RF[k]);}
   if(a.length<12)continue;const sa=O.pstats(a,rf),sb=O.pstats(b,rf),d=a.map((v,i)=>v-b[i]),ma=O.mean(a),mb=O.mean(b);let cv=0;for(let i=0;i<a.length;i++)cv+=(a[i]-ma)*(b[i]-mb);const cor=cv/(a.length-1)/O.sd(a)/O.sd(b),td=O.tOne(d);
   rows.push([nm,ix,pn,a.length,f(cor,3),f(sa.cagr),f(sb.cagr),f(td.m*1200),f(td.t),f(O.sd(d)*Math.sqrt(12)*100),f(sa.vol),f(sb.vol),f(sa.mdd,1),f(sb.mdd,1)]);}}
 console.log('C-1. Model against the published index over the same cycles (no costs in either)');
 console.log(table(['model','index','period','cycles','correlation','model %/yr','index %/yr','model - index %/yr','t','tracking error %/yr','model vol','index vol','model worst drop','index worst drop'],rows));}
// ---- C-2 what the option alone did in the model
{const ov=[['ATM call sold against the index (M1 - SPTR)',M1.map((v,k)=>v-SP[k])],['2% OTM call sold (M2 - SPTR)',M2.map((v,k)=>v-SP[k])],['ATM put sold on cash (M3 - T-bill)',M3.map((v,k)=>v-RF[k])],['2% OTM put sold on cash (M4 - T-bill)',M4.map((v,k)=>v-RF[k])]];
 const rows=[];for(const[nm,y]of ov)for(const[pn,lo,hi]of[['all',0,99999999],['to 1999',0,19991231],['2000-2007',20000101,20071231],['2008-2016',20080101,20161231],['2017 on',20170101,99999999]]){const v=[];for(let k=0;k<K;k++)if(y[k]===y[k]&&date(k)>=lo&&date(k)<=hi)v.push(y[k]);if(v.length<12)continue;const t=O.tOne(v);
   rows.push([nm,pn,v.length,f(t.m*1200),f(t.t),f(Math.min(...v)*100,1),f(Math.max(...v)*100,1),f(v.filter(z=>z>0).length/v.length*100,0)+'%']);}
 console.log('\nC-2. What the option leg added in the model, per period');console.log(table(['overlay','period','cycles','%/yr','t','worst cycle %','best cycle %','cycles won'],rows));
 // ---- C-3 the four main signals on the model overlays (8 cross-check tests)
 const SG=G.build({vix:S.VIX.x,gs:S.GSPC.x,sect:S.SECT}),rows2=[];
 for(const[id,fam,main,words]of G.DEFS){if(!main||!SG[id])continue;for(const[nm,y]of[ov[0],ov[2]]){const ks=[];for(let k=0;k<K;k++){const s=SG[id][RL[k]-1];if(s===s&&y[k]===y[k])ks.push(k);}const h=O.halfSplit(ks.length),g=J=>{const on=[],off=[];for(const k of J)(SG[id][RL[k]-1]?on:off).push(y[k]);return O.welch(on,off);};
   const a=g(ks),d=g(ks.slice(0,h)),c=g(ks.slice(h));rows2.push([id,words,nm,date(ks[0]),a.na,a.nb,f(a.ma*100,3),f(a.mb*100,3),f(a.diff*1200),f(a.t),f(d.t),f(c.t)]);}
  const pm=(on)=>{const v=[];for(let k=0;k<K;k++){const s=SG[id][RL[k]-1];if(s===s&&!!s===on&&PC0[k]===PC0[k])v.push(PC0[k]);}return O.mean(v)*100;};rows2.push([id,'','(model ATM call premium, % of index: on '+f(pm(true))+', off '+f(pm(false))+')','','','','','','','','','']);}
 console.log('\nC-3. Cross-check of the four main signals on the model overlays (8 tests). Same reading: mean ON minus mean OFF.');
 console.log(table(['signal','','model overlay','from','on','off','mean on %','mean off %','difference %/yr','t all','t 1st half','t 2nd half'],rows2));}
// ---- C-4 MODEL as a stand-in for the at-the-money indexes in the years they do not cover (PLAN amendments 1 and 2). Not used for any pass mark.
{const rows=[];for(const[nm,mm,ix]of[['MODEL buy-write ATM (M1)',M1,'BXM'],['MODEL buy-write 2% OTM (M2)',M2,'BXMD'],['MODEL put-write ATM (M3)',M3,'PUT'],['MODEL put-write 2% OTM (M4)',M4,'PUT']]){
  const dd=[];for(let k=0;k<K;k++)if(mm[k]===mm[k]&&X[ix][k]===X[ix][k])dd.push(mm[k]-X[ix][k]);const bias=O.mean(dd)*1200;   // how much the model runs above the real index, %/yr, on all overlapping cycles
  for(const[pn,lo,hi]of[['all',0,99999999],['1990s',0,19991231],['2000s',20000101,20091231],['2010-2016',20100101,20161231],['2000-2007',20000101,20071231],['2008-2016',20080101,20161231],['2017 on',20170101,99999999]]){
   const a=[],b=[],rf=[];for(let k=0;k<K;k++)if(mm[k]===mm[k]&&date(k)>=lo&&date(k)<=hi){a.push(mm[k]);b.push(SP[k]);rf.push(RF[k]);}if(a.length<12)continue;
   const sa=O.pstats(a,rf),sb=O.pstats(b,rf),al=O.ols(a.map((v,i)=>v-rf[i]),b.map((v,i)=>v-rf[i]),3),adj=O.pstats(a.map(v=>v-bias/1200),rf),al2=O.ols(a.map((v,i)=>v-bias/1200-rf[i]),b.map((v,i)=>v-rf[i]),3);
   rows.push([nm,pn,a.length,f(sa.cagr),f(sb.cagr),f(sa.cagr-sb.cagr),f(bias)+' vs '+ix,f(adj.cagr),f(adj.cagr-sb.cagr),f(sa.vol),f(sb.vol),f(adj.sharpe,3),f(sb.sharpe,3),f(sa.mdd,1),f(sb.mdd,1),f(al.b),f(al.a*1200),f(al.ta),f(al2.a*1200),f(al2.ta)]);}}
 console.log('\nC-4. MODEL series against holding, per period and decade (cycle returns). A stand-in for BXM before 2002 and PUT before 1996; it is a model, not an index.');
 console.log('     "overstatement" = how far the model ran above the real index per year where both exist; "corrected" columns subtract it every cycle (a rough fix: the true gap may differ by year).');
 console.log(table(['series','period','cycles','raw %/yr','holding %/yr','raw difference','measured overstatement %/yr','corrected %/yr','corrected minus holding','vol','holding vol','corrected Sharpe','holding Sharpe','worst drop % (raw)','holding worst drop %','beta','raw alpha %/yr','t','corrected alpha %/yr','t'],rows));}
console.log(`
Known weaknesses of this model (PLAN.md section 4):
 - one volatility for every strike (no skew): out-of-the-money calls are priced too high, out-of-the-money puts too low;
 - VIX is a blend of all strikes around 30 days, not the at-the-money one-month volatility, and is usually above it;
 - closing prices on the roll day, not the real settlement (opening) and sale (midday average) prices the indexes use;
 - European, cash-settled index options. A small account trades SPY or XSP options: SPY options can be exercised early (mostly just before a dividend), deliver shares, and trade in 100-share lots;
 - no costs, no taxes.`);
