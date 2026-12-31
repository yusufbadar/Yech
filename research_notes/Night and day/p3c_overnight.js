// node p3c_overnight.js : part 3c. Overnight only, daytime only, or just hold: SPY, QQQ, IWM. Break-even cost per side.
const N=require('./nd.js');const{Q,C,T,runHalf,holdPos,summary,f2}=N;
const p=N.writer('p3c_overnight.txt');const S=N.stages(),ALL=[S[0][0],S[S.length-1][1],'WHOLE '+S[0][0]+'-'+S[S.length-1][1]];
const ones=()=>new Float64Array(T).fill(1),zeros=()=>new Float64Array(T);
const STR={'overnight only':()=>({pn:ones(),pd:zeros()}),'daytime only':()=>({pn:zeros(),pd:ones()})};
// bisection on the cost per side (as a fraction) so that f(cost) = 0; f must fall as cost rises
function solve(f){let lo=-.01,hi=.01;if(!(f(lo)>0)||!(f(hi)<0))return NaN;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(f(m)>0)lo=m;else hi=m;}return(lo+hi)/2;}
p('=== PART 3c. Hold SPY, QQQ or IWM only overnight, only in the daytime, or all the time ===');
p('Overnight only = buy every close, sell every next open (2 sides a day). Daytime only = buy every open, sell every close. Cost 3 bp a side at 1x.');
p('T-bill interest is earned on cash held overnight: the daytime-only holder gets it, the overnight-only holder does not. Dividends land overnight.');
p('Break-even cost per side (bp): (i) strategy return = holding\'s return, (ii) strategy Sharpe = holding\'s Sharpe, (iii) strategy return = T-bills. Negative = loses even with free trading.\n');
const out=[];
for(const s of['SPY','QQQ','IWM']){if(!Q.load(s))continue;const verdict={};
 for(const[a,b,nm]of[...S,ALL]){const hp=holdPos(),H=runHalf(s,hp.pn,hp.pd,{from:a,to:b}),hs=summary(H);if(!hs){p(s,nm,'no data');continue;}
  const cs=Q.cash();let eq=1;for(const d of H.d)eq*=1+cs[N.IDX.get(d)];const tb=(Math.pow(eq,252/H.r.length)-1)*100;
  p(`${s} ${nm} (${H.d[0]} to ${H.d[H.d.length-1]}, ${H.r.length} days, unreliable-open days ${H.badDays})`);
  p('  strategy         cost |   %/yr    vol  Sharpe  worstDD  alpha%/yr (t)   beta');
  p('  '+'hold'.padEnd(16),'  - ','|',f2(hs.cagr,7,2),f2(hs.vol,6),f2(hs.sharpe,7,2),f2(hs.maxdd,8),'   T-bills over the window:',f2(tb,5,2)+'%/yr');
  for(const sn in STR){const{pn,pd}=STR[sn]();const R=cm=>runHalf(s,pn,pd,{from:a,to:b,costMult:cm}),st=cm=>summary(R(cm),H);const row={s,period:nm,strategy:sn,hold:hs};
   for(const cm of[0,1,2]){const x=st(cm);row['x'+cm]=x;p('  '+sn.padEnd(16),(cm+'x').padStart(4),'|',f2(x.cagr,7,2),f2(x.vol,6),f2(x.sharpe,7,2),f2(x.maxdd,8),f2(x.alphaYr,8,2),'('+f2(x.alphaT,5,2)+')',f2(x.beta,6,2));}
   const at=c=>summary(runHalf(s,pn,pd,{from:a,to:b,cost:c}));
   row.beRet=solve(c=>at(c).cagr-hs.cagr)*1e4;row.beSharpe=solve(c=>at(c).sharpe-hs.sharpe)*1e4;row.beCash=solve(c=>at(c).cagr-tb)*1e4;
   p('  '+sn.padEnd(16),'break-even cost per side: (i) match holding\'s return',f2(row.beRet,6,2),'bp | (ii) match holding\'s Sharpe',f2(row.beSharpe,6,2),'bp | (iii) match T-bills',f2(row.beCash,6,2),'bp');
   if(nm!==ALL[2])(verdict[sn]=verdict[sn]||[]).push([row.x1.cagr>hs.cagr,row.x1.sharpe>hs.sharpe&&row.x1.alphaT>=2]);out.push(row);}p('');}
 for(const sn in verdict){const v=verdict[sn],ok=v.every(z=>z[0])||v.every(z=>z[1]);p(`  ${s} ${sn}: beats holding at 1x cost (higher return in every test period, or higher Sharpe with alpha t >= 2 in every test period)? ${ok?'PASS':'FAIL'}  (higher return: ${v.map(z=>z[0]?'yes':'no').join(', ')}; Sharpe+alpha: ${v.map(z=>z[1]?'yes':'no').join(', ')})`);}p('');}
require('fs').writeFileSync(require('path').join(N.OUT,'p3c_overnight.json'),JSON.stringify(out));
p.save();
