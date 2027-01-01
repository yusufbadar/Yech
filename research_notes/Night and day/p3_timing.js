// node p3_timing.js : part 3a and 3b. The twelve half-days after a signal, then the same thing as trades in money terms.
const N=require('./nd.js');const{Q,C,T,PANELS,SHIFTS,washout,down3,slide,eventSplit,SEG,pass,runHalf,positions,holdPos,summary,bp,f2}=N;
const p=N.writer('p3_timing.txt');const S=N.stages(),t0=N.ti(S[0][0]),two=S.length>1;
const have=s=>!!Q.load(s),EQ=PANELS.EQETF.filter(have),ST=PANELS.STOCK.filter(have);
function cases(){const w=washout();const one=s=>[[s],[w]],own=P=>[P,P.map(s=>down3(s))];
 return[['W  washout -> SPY',...one('SPY')],['W  washout -> QQQ',...one('QQQ')],['W  washout -> IWM',...one('IWM')],['W  washout -> EQETF panel',EQ,EQ.map(()=>w)],['W  washout -> STOCK panel',ST,ST.map(()=>w)],
  ['D3 3 down days, uptrend -> SPY',...own(['SPY'])],['D3 3 down days, uptrend -> QQQ',...own(['QQQ'])],['D3 3 down days, uptrend -> IWM',...own(['IWM'])],['D3 each member -> EQETF panel',...own(EQ)],['D3 each member -> STOCK panel',...own(ST)]];}
const KEY=[0,1,2,6,10];   // raw N1 D1 N2 N4 N6
p('=== PART 3a / 3b. Entry and exit timing: the twelve half-days after a signal known at the close of day s ===');
p('N1 = close s -> open s+1, D1 = open s+1 -> close s+1, N2 = close s+1 -> open s+2, ... basis points.');
p('raw = what you earn in that half-day (nights net of the T-bill day). excess = raw minus that market\'s normal same half-day (like with like). One number per signal day.');
p('Buy at close s instead of open s+1 gains N1. Buy at open s+1 instead of close s+1 gains D1. For a k-day exit, selling at open s+k+1 instead of close s+k gains N(k+1).');
p('Key statistics (50): raw N1 D1 N2 N4 N6. Pass: |t| 3.5 in A, same sign and 2.5 in B. Soft 3.0 / 2.0.  A =',S[0][2],' B =',two?S[1][2]:'-','\n');
const CS=cases(),all=[];let strict=0,soft=0,nstat=0;
for(const[name,P,sigs]of CS){const E=eventSplit(P,sigs);p(name);p('  leg | A: n   raw bp     t   excess bp    t  | B: n   raw bp     t   excess bp    t  | key verdict');
 E.forEach((per,j)=>{const a=per[0],b=per[1]||per[0];nstat++;const key=KEY.includes(j),ok=key&&pass(a.raw,b.raw),sf=key&&pass(a.raw,b.raw,3,2);if(ok)strict++;if(sf)soft++;all.push({name,seg:SEG(j),key,a,b,ok,sf});
  const f=x=>String(x.raw.n).padStart(5)+bp(x.raw.m,9)+f2(x.raw.t,7)+bp(x.ex.m,10)+f2(x.ex.t,7);p('  '+SEG(j).padEnd(3),'|',f(a),' |',f(b),' |',key?(ok?'PASS':sf?'soft':'fail'):'');});
 // whole-trade view: sum of legs for the three entries with exit at the close of s+3
 const sum=(st,from,to)=>{let s=0;for(let j=from;j<=to;j++)s+=E[j][st].raw.m;return s;};
 for(let st=0;st<S.length;st++)p(`  ${S[st][2]}: close s -> close s+3 ${bp(sum(st,0,5),7)} bp | open s+1 -> close s+3 ${bp(sum(st,1,5),7)} bp | close s+1 -> close s+3 ${bp(sum(st,2,5),7)} bp   (sum of average legs, before costs)`);p('');}
p(`Real data: ${nstat} statistics, 50 key. Key strict passes ${strict}, soft passes ${soft}`);
p('\nLuck check: signals slid in time by N days, the same 50 key statistics');
const luck=[];for(const SH of SHIFTS){let ls=0,lf=0;for(const[name,P,sigs]of CS){const E=eventSplit(P,slide(sigs,SH,t0));for(const j of KEY){const a=E[j][0].raw,b=(E[j][1]||E[j][0]).raw;if(pass(a,b))ls++;if(pass(a,b,3,2))lf++;}}luck.push({SH,ls,lf});p(`  slide ${String(SH).padStart(4)}: strict ${ls}, soft ${lf}`);}
p(`Summary: key strict real ${strict} vs luck ${luck.map(l=>l.ls).join(' ')} | soft real ${soft} vs luck ${luck.map(l=>l.lf).join(' ')}`);
// the unconditional baseline: what N and D earn on an ordinary day for the three ETFs (needed to read "raw")
p('\nBaseline, every day (not just signal days): raw night (net of T-bill) and day, bp');
for(const s of['SPY','QQQ','IWM']){if(!have(s))continue;const m=N.market(s),cs=Q.cash();let row='  '+s.padEnd(4);for(const[a,b,nm]of S){const n=[],d=[];for(let t=1;t<T;t++)if(m.use[t]&&C[t]>=a&&C[t]<=b){n.push(m.night[t]-cs[t]);d.push(m.day[t]);}const x=N.ts(n),y=N.ts(d);row+=` | ${nm}: night ${bp(x.m,5)} (t ${f2(x.t,4)}) day ${bp(y.m,5)} (t ${f2(y.t,4)})`;}p(row);}
// ---------- trade tables
p('\n=== Trade tables (description): the same choice in money terms, after costs ===');
p('entry: C0 = close of signal day, O1 = next open, C1 = next close. exit: C = close of day s+k, O = open of day s+k+1. A new signal while in a trade extends it.');
p('Cost 3 bp a side. T-bill interest on cash held overnight. alpha = against holding the same ETF. "net/trade" in bp after 1x cost.');
const rowsT=[];
for(const s of['SPY','QQQ','IWM']){if(!have(s))continue;for(const[sn,sig]of[['W',washout()],['D3',down3(s)]]){
 p(`\n${s} / ${sn}`);for(const[a,b,nm]of S){const H=runHalf(s,holdPos().pn,holdPos().pd,{from:a,to:b}),hs=summary(H);
  p(`  ${nm}: holding ${s}: ${hs.cagr}%/yr vol ${hs.vol} Sharpe ${hs.sharpe} worst drop ${hs.maxdd}% | days with an unreliable open inside the window: ${H.badDays}`);
  p('   entry exit  k | trades net/trade  %/yr   vol  Sharpe  worstDD  time-in  alpha%/yr (t)  | at 2x cost: net/trade  %/yr  Sharpe');
  for(const k of[1,3,5])for(const en of['C0','O1','C1'])for(const ex of['C','O']){if(en==='C1'&&ex==='C'&&k===1)continue;const{pn,pd}=positions(sig,en,ex,k);
   const r1=runHalf(s,pn,pd,{from:a,to:b}),r2=runHalf(s,pn,pd,{from:a,to:b,costMult:2}),s1=summary(r1,H),s2=summary(r2,H);
   rowsT.push({s,sn,period:nm,k,en,ex,trades:r1.trades,netPerTrade:r1.net/r1.trades,s1,netPerTrade2:r2.net/r2.trades,s2});
   p('   '+en.padEnd(5),ex.padEnd(4),String(k).padStart(2),'|',String(r1.trades).padStart(6),bp(r1.net/r1.trades,9),f2(s1.cagr,7,2),f2(s1.vol,6),f2(s1.sharpe,7,2),f2(s1.maxdd,8),f2(100*s1.exposure,7)+'%',f2(s1.alphaYr,8,2),'('+f2(s1.alphaT,5,2)+')',' |',bp(r2.net/r2.trades,19),f2(s2.cagr,7,2),f2(s2.sharpe,7,2));}}}}
require('fs').writeFileSync(require('path').join(N.OUT,'p3_timing.json'),JSON.stringify({stats:all,luck,strict,soft,trades:rowsT}));
p.save();
