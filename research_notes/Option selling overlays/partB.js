// node partB.js : timing. One observation per option cycle (roll-day close to next roll-day close). Signal read at the close of the day BEFORE the roll day.
'use strict';
const O=require('./ol.js'),G=require('./sig.js'),{f,table}=O;const S=O.series(),C=O.cal(),T=C.length,cs=O.cash(),RL=O.rolls(),K=RL.length-1;
const BASE=.001,SHIFTS=[7,19,37,61,97,139];
console.log('=== PART B: timing ===\n');
if(!S.SPTR||!S.VIX||!S.BXM||!S.PUT){console.log('MISSING SERIES (need SPTR, VIX, BXM, PUT): part B cannot run');process.exit(0);}
// ---- cycle returns. lag=1 moves every trade one trading day later (ONE BAR LATE).
function cyc(a,lag=0){const o=new Float64Array(K).fill(NaN);if(!a)return o;for(let k=0;k<K;k++){const u=RL[k]+lag,v=RL[k+1]+lag;if(v<T&&u>=a.dailyFrom&&u>=a.first)o[k]=a.x[v]/a.x[u]-1;}return o;}
function rfc(lag=0){const o=new Float64Array(K).fill(NaN);for(let k=0;k<K;k++){const u=RL[k]+lag,v=RL[k+1]+lag;if(v>=T)continue;let g=1;for(let t=u+1;t<=v;t++)g*=1+cs[t];o[k]=g-1;}return o;}
const mk=lag=>({SPTR:cyc(S.SPTR,lag),BXM:cyc(S.BXM,lag),BXMD:cyc(S.BXMD,lag),PUT:cyc(S.PUT,lag),RF:rfc(lag)});
const R0=mk(0),R1=mk(1),date=k=>C[RL[k]];
const sub=(a,b)=>a.map((v,k)=>v-b[k]);
// hedged targets: beta from the FIRST HALF of the target's own sample only (PLAN amendment 1)
function betaDisc(y){const X=[],Y=[];for(let k=0;k<K;k++)if(y[k]===y[k]&&R0.SPTR[k]===R0.SPTR[k]){X.push(R0.SPTR[k]-R0.RF[k]);Y.push(y[k]-R0.RF[k]);}const h=O.halfSplit(X.length);return O.ols(Y.slice(0,h),X.slice(0,h)).b;}
const bBXM=betaDisc(R0.BXM),bPUT=betaDisc(R0.PUT);
const hedge=(R,y,b)=>y.map((v,k)=>(v-R.RF[k])-b*(R.SPTR[k]-R.RF[k]));
const targets=R=>[['T1','BXM - SPTR',sub(R.BXM,R.SPTR)],['T2','BXMD - SPTR',sub(R.BXMD,R.SPTR)],['T3','PUT - SPTR',sub(R.PUT,R.SPTR)],['T4','PUT - T-bill',sub(R.PUT,R.RF)],['T5','hedged BXM',hedge(R,R.BXM,bBXM)],['T6','hedged PUT',hedge(R,R.PUT,bPUT)]];
const TG=targets(R0),TG1=targets(R1);   // TG1: every return measured one trading day later
console.log(`Option cycles: ${K}, first roll day ${date(0)}, last roll day ${C[RL[K]]}. Betas for the hedged targets (first half of each sample): BXM ${f(bBXM)}, PUT ${f(bPUT)}.`);
for(const[id,nm,y]of TG){const k0=y.findIndex(v=>v===v),n=y.filter(v=>v===v).length,m=O.tOne(Array.from(y).filter(v=>v===v));console.log(`  ${id} ${nm.padEnd(12)} cycles ${n} from ${k0<0?'n/a':date(k0)}; average ${f(m.m*1200)}%/yr (t ${f(m.t)}) over all its cycles`);}
// ---- signals, sampled the day before each roll
const D={vix:S.VIX.x,gs:S.GSPC.x,sect:S.SECT},SG=G.build(D);
const atRoll=a=>{const o=new Float64Array(K).fill(NaN);for(let k=0;k<K;k++)o[k]=a[RL[k]-1];return o;};
const SC={};for(const id in SG)SC[id]=atRoll(SG[id]);
const DEFS=G.DEFS.filter(d=>SG[d[0]]);
// one test: cycles where both the signal and the target exist, split at the midpoint of that list (PLAN amendment 1)
function tst(sig,y){const ks=[];for(let k=0;k<K;k++)if(sig[k]===sig[k]&&y[k]===y[k])ks.push(k);const h=O.halfSplit(ks.length),g=J=>{const on=[],off=[];for(const k of J)(sig[k]?on:off).push(y[k]);return O.welch(on,off);};
 return{all:g(ks),disc:g(ks.slice(0,h)),conf:g(ks.slice(h)),from:ks.length?date(ks[0]):0,mid:ks.length>1?date(ks[h]):0,n:ks.length};}
const sgn=v=>v>0?'+':v<0?'-':'?';
const winner=r=>Math.abs(r.all.t)>=2&&r.disc.diff===r.disc.diff&&r.conf.diff===r.conf.diff&&Math.sign(r.disc.diff)===Math.sign(r.all.diff)&&Math.sign(r.conf.diff)===Math.sign(r.all.diff);
function shift(sig,s){const idx=[];for(let k=0;k<K;k++)if(sig[k]===sig[k])idx.push(k);const o=new Float64Array(K).fill(NaN),n=idx.length;for(let j=0;j<n;j++)o[idx[j]]=sig[idx[(j+s)%n]];return o;}
// ---- B-1 samples
{const rows=[];for(const[id,fam,main,words]of DEFS){const s=SC[id];let n=0,on=0,k0=-1;for(let k=0;k<K;k++)if(s[k]===s[k]){if(k0<0)k0=k;n++;on+=s[k];}rows.push([id,main?'MAIN':'',words,n,k0<0?'':date(k0),n?f(on/n*100,0)+'%':'']);}
 console.log('\nB-1. Signals: cycles with a defined value, first one, share of cycles in which the signal is ON');console.log(table(['id','','signal','cycles','first','on'],rows));}
// ---- B-2 main tests
const RES={},RES1={};for(const[id,fam]of DEFS)for(let j=0;j<TG.length;j++){RES[id+TG[j][0]]=tst(SC[id],TG[j][2]);RES1[id+TG[j][0]]=tst(SC[id],TG1[j][2]);}
{const rows=[];for(const[id,fam,main,words]of DEFS)if(main)for(const[tid,nm]of TG){const r=RES[id+tid];const nb=DEFS.filter(d=>d[1]===fam&&!d[2]).map(d=>RES[d[0]+tid].all.diff),agree=nb.filter(v=>Math.sign(v)===Math.sign(r.all.diff)).length;
   const pass=Math.abs(r.all.t)>=3.5&&winner(r)&&agree===nb.length;
   rows.push([id,nm,r.from,r.mid,r.all.na,r.all.nb,f(r.all.ma*100,3),f(r.all.mb*100,3),f(r.all.diff*1200,2),f(r.all.t),f(r.disc.t)+' ('+r.disc.na+')',f(r.conf.t)+' ('+r.conf.na+')',f(RES1[id+tid].all.t),agree+'/'+nb.length,pass?'PASS':'FAIL']);}
 console.log('\nB-2. The 24 main tests. Mean of the target per cycle when the signal is ON against OFF. "difference %/yr" = (on - off) x 12. Halves split at the midpoint of each test\'s own cycles ("2nd half from").');
 console.log('     Pass needs |t| >= 3.5 on the whole sample, same sign in both halves, all neighbours same sign. "(n)" = cycles with the signal on in that half. "late" = every return measured one trading day later.');
 console.log(table(['signal','target','from','2nd half from','on','off','mean on %','mean off %','difference %/yr','t all','t 1st half (on)','t 2nd half (on)','t all, late','neighbours agree','verdict'],rows));}
// ---- B-3 neighbours
{const rows=[];for(const[id,fam,main,words]of DEFS)rows.push([id+(main?' MAIN':''),words,...TG.map(([tid])=>{const r=RES[id+tid];return f(r.all.t)+' '+sgn(r.disc.diff)+sgn(r.conf.diff);})]);
 console.log('\nB-3. Every setting: t on the whole sample, then the sign of the effect in the discovery half and in the confirmation half');console.log(table(['id','signal',...TG.map(t=>t[0]+' '+t[1])],rows));}
// ---- B-4 slopes
{const rows=[];for(const[nm,arr]of[['VIX level',D.vix],['VIX minus realised 21d',SG._spread]]){const x=atRoll(arr);for(const[tid,tn,y]of TG){const X=[],Y=[];for(let k=0;k<K;k++)if(x[k]===x[k]&&y[k]===y[k]){X.push(x[k]);Y.push(y[k]);}
   const h=O.halfSplit(X.length),a=O.ols(Y,X,3),d=O.ols(Y.slice(0,h),X.slice(0,h),3),c=O.ols(Y.slice(h),X.slice(h),3);rows.push([nm,tn,a.n,f(a.b*1200,3),f(a.tb),f(a.tbNW),f(d.tb),f(c.tb)]);}}
 console.log('\nB-4. The 12 slope tests: target regressed on the reading at decision time. Slope = %/yr of target per one point of the reading. Halves at the midpoint.');console.log(table(['reading','target','cycles','slope','t','t(NW)','t 1st half','t 2nd half'],rows));}
// ---- B-5 luck check
{const count=(sh,mainOnly)=>{let w=0,big=0,n=0;for(const[id,fam,main]of DEFS){if(mainOnly&&!main)continue;const s=sh?shift(SC[id],sh):SC[id];for(const[tid,,y]of TG){const r=sh?tst(s,y):RES[id+tid];n++;if(winner(r))w++;if(Math.abs(r.all.t)>=3.5)big++;}}return[n,w,big];};
 const rows=[['REAL',...count(0,true),...count(0,false)]];for(const s of SHIFTS)rows.push(['slid by '+s+' cycles',...count(s,true),...count(s,false)]);
 console.log('\nB-5. Luck check. "winner" = |t| >= 2 on the whole sample and the same sign in both halves. Signals slid in time must not produce as many.');
 console.log(table(['run','main tests','winners','|t|>=3.5','all tests','winners','|t|>=3.5'],rows));}
// ---- B-6 picture: average per third of the VIX rank and of the spread rank
{const rows=[];for(const[nm,arr]of[['VIX rank',SG._vixpct],['VIX-minus-realised rank',SG._spreadpct]]){const x=atRoll(arr);for(const[lab,lo,hi]of[['bottom tenth',0,.1],['bottom third',0,1/3],['middle third',1/3,2/3],['top third',2/3,1.01],['top tenth',.9,1.01]]){const row=[nm,lab];let n=0;
    for(const[tid,,y]of TG){const v=[];for(let k=0;k<K;k++)if(x[k]===x[k]&&y[k]===y[k]&&x[k]>=lo&&x[k]<hi)v.push(y[k]);n=v.length;row.push(v.length>2?f(O.mean(v)*1200,1):'n/a');}
    const sp=[];for(let k=0;k<K;k++)if(x[k]===x[k]&&R0.SPTR[k]===R0.SPTR[k]&&x[k]>=lo&&x[k]<hi)sp.push(R0.SPTR[k]-R0.RF[k]);row.push(f(O.mean(sp)*1200,1),n);rows.push(row);}}
 console.log('\nB-6. Picture only (no new test): average target in %/yr (x12) by where the reading stood in its own last 1260 days');console.log(table(['reading','bucket',...TG.map(t=>t[1]),'SPTR - T-bill','cycles'],rows));}
// ---- B-7 tradable versions of the four main signals
{console.log('\nB-7. Tradable versions. Costs: base = 0.10% per cycle with an option sold, plus 0.03% per side when a rule moves between stock and T-bills; double = twice both.');
 console.log('     "late" = base costs, every switch one trading day after the roll day. "scaled" = at SPTR volatility (scale from the whole sample; borrowing at T-bill + 0.5%).');
 const rows=[];
 // one rule over the cycles in which its signal and the series it needs all exist. opt = BXM, BXMD or PUT; other = what is held when no option is sold.
 function series(opt,other,sig,inv,R,h,c){const r=[],rf=[],sp=[],dts=[];let sold=0,prev=null;for(let k=0;k<K;k++){const s=sig[k];if(s!==s||R.SPTR[k]!==R.SPTR[k]||R[opt][k]!==R[opt][k])continue;const on=other===null?false:(inv?!s:!!s);let v;
   if(on){v=R[opt][k]-h;sold++;}else v=other==='RF'?R.RF[k]:R.SPTR[k];if(opt==='PUT'&&other==='SPTR'&&prev!==null&&prev!==on)v-=c;prev=on;r.push(v);rf.push(R.RF[k]);sp.push(R.SPTR[k]);dts.push(date(k));}return{r,rf,sp,dts,sold:sold/r.length};}
 function line(label,opt,other,sig,inv){const z=series(opt,other,sig,inv,R0,0,0),b=series(opt,other,sig,inv,R0,BASE,.0003),d=series(opt,other,sig,inv,R0,2*BASE,.0006),l=series(opt,other,sig,inv,R1,BASE,.0003);
  const sz=O.pstats(z.r,z.rf),sb=O.pstats(b.r,b.rf),sd_=O.pstats(d.r,d.rf),sl=O.pstats(l.r,l.rf),hs=O.pstats(b.sp,b.rf);
  const al=O.ols(b.r.map((v,i)=>v-b.rf[i]),b.sp.map((v,i)=>v-b.rf[i]),3);const L=hs.vol/sb.vol,sc=O.pstats(b.r.map((v,i)=>L*v-(L-1)*(b.rf[i]+(L>1?.005/12:0))),b.rf);
  const hh=O.halfSplit(b.r.length),half=(u,v)=>v-u>5?O.pstats(b.r.slice(u,v),b.rf.slice(u,v)).cagr:NaN;
  rows.push([label,b.r.length,b.dts[0],f(b.sold*100,0)+'%',f(sz.cagr),f(sb.cagr),f(sd_.cagr),f(sl.cagr),f(sb.vol),f(sb.sharpe,3),f(sb.mdd,1),other===null?'':f(al.a*1200)+' ('+f(al.ta,1)+')',f(sc.cagr),f(half(0,hh)),f(half(hh,b.r.length))]);}
 for(const[id,fam,main,words]of DEFS){if(!main)continue;const s=SC[id],inv=id==='B4',say=inv?'except when':'only when',all=s.map(v=>v===v?1:NaN);
  for(const opt of['BXMD','BXM']){line(`[${id}] hold SPTR (cycles of the ${opt} rules)`,opt,null,s,false);line(`[${id}] always sell the call (${opt})`,opt,'SPTR',all,false);line(`[${id}] ${opt} call ${say} ${id}, else just hold`,opt,'SPTR',s,inv);}
  line(`[${id}] hold SPTR (cycles of the PUT rules)`,'PUT',null,s,false);line(`[${id}] always sell the put (PUT)`,'PUT','RF',all,false);line(`[${id}] put ${say} ${id}, else T-bills`,'PUT','RF',s,inv);line(`[${id}] put ${say} ${id}, else hold SPTR`,'PUT','SPTR',s,inv);}
 console.log(table(['rule','cycles','from','option sold','%/yr no cost','base','double','late','vol','Sharpe','worst drop %','alpha %/yr (t)','scaled %/yr','%/yr 1st half','%/yr 2nd half'],rows));
 console.log('(Each rule runs over the cycles in which its signal and its series exist: BXMD rules from 1992, PUT rules from 1996, BXM rules from 2002. Worst drop on cycle-end values, base costs. Halves = first and second half of each rule\'s own cycles.)');}
// ---- B-8 peek test
{const p=G.peek(D,8);console.log(`\nB-8. Peek test: all ${Object.keys(SG).length} signal series rebuilt on data cut at 8 dates: ${p.checked} values compared, mismatches ${p.mismatches} (must be 0).`);
 const cheat=Dx=>{const o=new Float64Array(Dx.vix.length).fill(NaN);for(let t=0;t<o.length-1;t++)o[t]=Dx.vix[t+1]>Dx.vix[t]?1:0;return{cheat:o};},pc=G.peek(D,8,cheat);
 console.log(`      Control: a signal that deliberately looks one day ahead gives ${pc.mismatches} mismatches (must be above 0, proving the test can catch a peek).`);}
