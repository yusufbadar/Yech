// node locked.js FROM TO   (yyyymmdd). Runs the FROZEN statements of RESULTS.md on a date range, nothing else. Called by run_locked.sh.
// Everything below was fixed on data up to 2016-12-31: the haircut, the scale factors, the betas, the signal settings. Earlier bars are warm-up only.
'use strict';
const FROM=+process.argv[2],TO=+process.argv[3];if(!(FROM>19000000)||!(TO>=FROM)){console.error('usage: node locked.js FROM TO (yyyymmdd)');process.exit(1);}
if(+(process.env.OL_END||20161231)<TO){console.error('OL_END is earlier than TO: use run_locked.sh, which sets it');process.exit(1);}
const O=require('./ol.js'),G=require('./sig.js'),{f,table}=O;const S=O.series(),C=O.cal(),T=C.length,cs=O.cash(),{M,R,RF}=O.monthly(),RL=O.rolls(),K=RL.length-1;
const BASE=.001;                                                        // frozen haircut: 0.10% of the account per month with an option traded
const SCALE={BXM:1.34,BXMD:1.16,PUT:1.41,CLL:1.45,PPUT:1.21};           // frozen: holding's volatility / index volatility, development data (partA A3)
const BETA={BXM:.67,PUT:.52};                                           // frozen: betas for the hedged targets (partB)
console.log(`=== FROZEN STATEMENTS on ${FROM} .. ${TO} ===\n`);console.log(O.inventory());
// ---------- F1: "none of the five beats holding after the haircut"
{const rows=[];for(const k of['BXM','BXMD','PUT','CLL','PPUT']){if(!R[k]||!R.SPTR)continue;const I=[];for(let i=1;i<M.length;i++)if(M[i].ym>=Math.floor(FROM/100)&&M[i].ym<=Math.floor(TO/100)&&R[k][i]===R[k][i]&&R.SPTR[i]===R.SPTR[i])I.push(i);if(I.length<12){rows.push([k,I.length,'too few months']);continue;}
  const rf=I.map(i=>RF[i]),h=O.pstats(I.map(i=>R.SPTR[i]),rf),g=O.pstats(I.map(i=>R[k][i]),rf),n=O.pstats(I.map(i=>R[k][i]-BASE),rf),al=O.ols(I.map(i=>R[k][i]-BASE-RF[i]),I.map(i=>R.SPTR[i]-RF[i]),3),L=SCALE[k],sc=O.pstats(I.map(i=>L*(R[k][i]-BASE)-(L-1)*(RF[i]+.005/12)),rf);
  rows.push([k,I.length,M[I[0]].ym+'..'+M[I[I.length-1]].ym,f(h.cagr),f(g.cagr),f(n.cagr),f(n.cagr-h.cagr),f(n.vol),f(h.vol),f(n.sharpe,3),f(h.sharpe,3),f(n.mdd,1),f(h.mdd,1),f(al.b),f(al.a*1200),f(al.ta),f(sc.cagr),f(sc.cagr-h.cagr),n.cagr>h.cagr?'BEAT holding (statement wrong here)':'did not beat holding (statement holds)']);}
 console.log('F1. STAY WITH HOLDING. Statement frozen in 2016: after a haircut of 0.10% a month, none of the five option indexes makes more per year than holding, and none has a net alpha with t >= 3.');
 console.log(table(['index','months','span','holding %/yr','index %/yr no cost','index %/yr net','net minus holding','vol','holding vol','Sharpe net','holding Sharpe','worst drop %','holding worst drop %','beta','net alpha %/yr','t','scaled net %/yr','scaled minus holding','more money?'],rows)+'\n');}
// ---------- cycles
const date=k=>C[RL[k]],inR=k=>date(k)>=FROM&&C[RL[k+1]]<=TO;
const cyc=a=>{const o=new Float64Array(K).fill(NaN);if(!a)return o;for(let k=0;k<K;k++){const u=RL[k],v=RL[k+1];if(u>=a.dailyFrom&&u>=a.first)o[k]=a.x[v]/a.x[u]-1;}return o;};
const X={SPTR:cyc(S.SPTR),BXM:cyc(S.BXM),BXMD:cyc(S.BXMD),PUT:cyc(S.PUT),RF:new Float64Array(K)};for(let k=0;k<K;k++){let g=1;for(let t=RL[k]+1;t<=RL[k+1];t++)g*=1+cs[t];X.RF[k]=g-1;}
if(!S.VIX||!S.SPTR){console.log('VIX or SPTR missing: F2 and F3 cannot run');process.exit(0);}
const SG=G.build({vix:S.VIX.x,gs:S.GSPC.x,sect:S.SECT}),at=id=>{const o=new Float64Array(K).fill(NaN);if(SG[id])for(let k=0;k<K;k++)o[k]=SG[id][RL[k]-1];return o;};
const sub=(a,b)=>a.map((v,k)=>v-b[k]),hedge=(y,b)=>y.map((v,k)=>(v-X.RF[k])-b*(X.SPTR[k]-X.RF[k]));
const TG=[['BXM - SPTR',sub(X.BXM,X.SPTR)],['BXMD - SPTR',sub(X.BXMD,X.SPTR)],['PUT - SPTR',sub(X.PUT,X.SPTR)],['PUT - T-bill',sub(X.PUT,X.RF)],['hedged BXM',hedge(X.BXM,BETA.BXM)],['hedged PUT',hedge(X.PUT,BETA.PUT)]];
// ---------- F2 / F3: the labels
{const rows=[],notes=[];for(const[id,words,claim]of[['B1','PREMIUM RICH: VIX at the close before the roll day in the top third of its previous 1260 closes','2016 reading: PUT - T-bill higher when RICH (t 2.63, did not pass)'],['B4','PREMIUM THIN: VIX in the bottom tenth of its previous 1260 closes','2016 reading: skipping the call when THIN did not help (BXMD - SPTR was higher when THIN, t 1.61)'],['B2','(not frozen, for reference) VIX minus 21-day realised volatility in the top third',''],['B3','(not frozen, for reference) washout day in the last 10 days','']]){const s=at(id);
   for(const[nm,y]of TG){const on=[],off=[];for(let k=0;k<K;k++)if(inR(k)&&s[k]===s[k]&&y[k]===y[k])(s[k]?on:off).push(y[k]);const w=O.welch(on,off);rows.push([id,nm,w.na,w.nb,f(w.ma*100,3),f(w.mb*100,3),f(w.diff*1200),f(w.t)]);}notes.push('  '+id+' = '+words+(claim?'. '+claim:''));}
 console.log('F2 / F3. THE LABELS. Mean of each target per option cycle when the label is ON against OFF, cycles inside the range. No label passed the bar in 2016; the frozen prediction is "no reliable timing".');
 console.log(notes.join('\n'));console.log(table(['signal','target','on','off','mean on %','mean off %','difference %/yr','t'],rows)+'\n');}
// ---------- the tradable versions, base costs
{const rows=[];function line(label,opt,other,sig,inv){const r=[],rf=[],sp=[];let sold=0,prev=null;for(let k=0;k<K;k++){if(!inR(k))continue;const s=sig?sig[k]:1;if(s!==s||X.SPTR[k]!==X.SPTR[k]||X[opt][k]!==X[opt][k])continue;const on=other===null?false:(inv?!s:!!s);let v;
    if(on){v=X[opt][k]-BASE;sold++;}else v=other==='RF'?X.RF[k]:X.SPTR[k];if(opt==='PUT'&&other==='SPTR'&&prev!==null&&prev!==on)v-=.0003;prev=on;r.push(v);rf.push(X.RF[k]);sp.push(X.SPTR[k]);}
   if(r.length<6){rows.push([label,r.length,'too few cycles']);return;}const s=O.pstats(r,rf),h=O.pstats(sp,rf),al=O.ols(r.map((v,i)=>v-rf[i]),sp.map((v,i)=>v-rf[i]),3);rows.push([label,r.length,f(sold/r.length*100,0)+'%',f(s.cagr),f(h.cagr),f(s.cagr-h.cagr),f(s.vol),f(s.sharpe,3),f(h.sharpe,3),f(s.mdd,1),f(h.mdd,1),other===null?'':f(al.a*1200)+' ('+f(al.ta,1)+')']);}
 const b1=at('B1'),b4=at('B4');
 line('hold SPTR','BXMD',null,b1,false);line('always sell the call (BXMD)','BXMD','SPTR',null,false);line('always sell the call (BXM)','BXM','SPTR',null,false);line('BXMD call except when THIN (B4), else just hold','BXMD','SPTR',b4,true);line('BXMD call only when RICH (B1), else just hold','BXMD','SPTR',b1,false);
 line('always sell the put (PUT)','PUT','RF',null,false);line('put only when RICH (B1), else T-bills','PUT','RF',b1,false);line('put except when THIN (B4), else T-bills','PUT','RF',b4,true);
 console.log('Tradable versions inside the range, after the base haircut (0.10% per cycle with an option sold). Cycle returns; worst drop on cycle-end values.');
 console.log(table(['rule','cycles','option sold','%/yr net','holding %/yr','difference','vol','Sharpe','holding Sharpe','worst drop %','holding worst drop %','alpha %/yr (t)'],rows));}
