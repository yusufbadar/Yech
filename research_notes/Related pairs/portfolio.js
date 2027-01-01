// node portfolio.js -> out/portfolio.md : the rules as an account, against holding. Also the peek test (yq.leak) and a self-check of the scoring code.
// Ten slots of 10% of the account, one per open trade, new signals skipped while all ten are full; idle money earns T-bills (yq.run).
// Rules shown: the reference rule (Z60 k2 LAGGARD) and the strongest near miss of the search (Z20 k1.5 LAGGARD), on all fixed pairs and on rule-chosen pairs.
const fs=require('fs'),path=require('path'),L=require('./pairs_lib.js'),Q=L.Q,C=L.C,T=L.T;
const FROM=+(process.argv[2]||19940103),TO=+(process.argv[3]||20161231);
const PER=[[19940103,20061231],[20070101,20161231]].filter(p=>p[1]>=FROM&&p[0]<=TO);
function tradesOf(panel,fam,N,k,side){return L.panelTrades(panel,fam,N,'real',0,[side])[side+k].slice().sort((a,b)=>a.tE-b.tE);}
// slots: W[sym][t] = share of the account wanted in sym at the close of day t (yq.run buys it at the next open)
function slotW(tr,slots=10){const W={},open=[];let i=0;for(let t=0;t<T;t++){for(let j=open.length-1;j>=0;j--)if(open[j].tX<=t)open.splice(j,1);
  while(i<tr.length&&tr[i].tE<t)i++;while(i<tr.length&&tr[i].tE===t){if(open.length<slots)open.push(tr[i]);i++;}
  for(const x of open){(W[x.X]=W[x.X]||new Float64Array(T))[t]+=1/slots;}}return W;}
function allInW(tr){const W={};for(const x of tr){const w=W[x.X]=W[x.X]||new Float64Array(T);for(let t=x.tE;t<Math.min(x.tX,T);t++)w[t]=1;}return W;}
function eqHold(list){const W={};for(const s of list)W[s]=new Float64Array(T);for(let t=0;t<T;t++){let n=0;for(const s of list)if(L.mk(s).first<=t)n++;if(n)for(const s of list)if(L.mk(s).first<=t)W[s][t]=1/n;}return W;}
const o=[];const w=s=>{o.push(s);};
const line=(lab,r,b1,b2)=>{const st=Q.stats(r),a1=Q.alpha(r,b1),a2=Q.alpha(r,b2);return`| ${lab} | ${st.cagr}% | ${st.vol}% | ${st.sharpe} | ${st.maxdd}% | ${(r.exposure*100).toFixed(0)}% | ${a1.alphaYr}% (t ${a1.t}, beta ${a1.beta}) | ${a2.alphaYr}% (t ${a2.t}, beta ${a2.beta}) |`;};
const sub=(r,a,b)=>{const rr=[],d=[];for(let i=0;i<r.r.length;i++)if(r.d[i]>=a&&r.d[i]<=b){rr.push(r.r[i]);d.push(r.d[i]);}return{r:Float64Array.from(rr),d:Int32Array.from(d),exposure:r.exposure};};
w(`# Rules as an account, ${FROM} to ${TO} (node portfolio.js). Bought at the next open, costs included.\n`);
const RULES=[['Z',60,2,'lag','reference rule Z60 k2 LAGGARD'],['Z',20,1.5,'lag','near miss Z20 k1.5 LAGGARD'],['Z',20,1.5,'lead','mirror Z20 k1.5 LEADER']];
const spy=Q.hold('SPY',{from:FROM,to:TO});
for(const panel of['ALL','G']){const list=L.panelList(panel),bench=Q.run(eqHold(list),{from:FROM,to:TO});
 w(`## Panel ${panel==='ALL'?'ALL (the 41 fixed pairs, both directions)':'G (rule-chosen partner)'}\n`);
 w('| account | return/yr | volatility | Sharpe | worst drop | time invested | alpha vs the list held equally | alpha vs SPY |');w('|---|---|---|---|---|---|---|---|');
 w(line('the list held equally (benchmark)',bench,bench,spy));w(line('SPY held',spy,bench,spy));
 for(const[fam,N,k,side,lab]of RULES){const tr=tradesOf(panel,fam,N,k,side),W=slotW(tr);
  for(const cm of[1,2]){const r=Q.run(W,{from:FROM,to:TO,costMult:cm});w(line(`${lab}, 10 slots, ${cm}x cost`,r,bench,spy));
   if(cm===1){const late=Q.run(W,{from:FROM,to:TO,lag:'close'});w(line(`${lab}, 10 slots, bought at the NEXT close instead of the next open`,late,bench,spy));
    for(const[a,b]of PER){const rs=sub(r,a,b),bs=sub(bench,a,b),ss=sub(spy,a,b);if(rs.r.length>60)w(line(`... ${lab}, ${a}-${b} only`,rs,bs,ss));}
    const sb=Q.stats(bench),sr=Q.stats(r);let mc=0;const cs=Q.cash(),ix=new Map();for(let t=0;t<T;t++)ix.set(C[t],t);for(const d of r.d)mc+=cs[ix.get(d)];mc=mc/r.d.length*252*100;
    w(`| ... ${lab}: at the volatility of the list held equally it would have made about ${(mc+sr.sharpe*sb.vol).toFixed(1)}%/yr against ${(mc+sb.sharpe*sb.vol).toFixed(1)}%/yr for holding | | | | | | | |`);}}}
 w('');}
// per symbol: all-in while a trade is open, against holding that symbol (fixed pairs, both directions)
w('## Per symbol: all-in while a trade is open, cash otherwise, against holding the same symbol\n');
w('| rule | symbols | alpha positive | alpha t >= 2 | alpha t <= -2 | median alpha/yr | median time invested |');w('|---|---|---|---|---|---|---|');
const med=a=>{const b=a.slice().sort((x,y)=>x-y);return b.length?b[Math.floor(b.length/2)]:NaN;};const perSym={};
for(const[fam,N,k,side,lab]of RULES){const tr=tradesOf('ALL',fam,N,k,side),by={};for(const x of tr){const key=x.X+'/'+x.Y;(by[key]=by[key]||[]).push(x);}const al=[],ex=[];perSym[lab]=[];
 for(const key in by){const X=key.split('/')[0],r=Q.run(allInW(by[key]),{from:FROM,to:TO}),h=Q.hold(X,{from:FROM,to:TO});const f=L.mk(X).first,r2=sub(r,C[Math.min(T-1,f+130)],TO),h2=sub(h,C[Math.min(T-1,f+130)],TO);if(r2.r.length<500)continue;const a=Q.alpha(r2,h2);al.push(a);let inv=0;for(const v of allInW(by[key])[X])inv+=v;ex.push(inv/(T-f));perSym[lab].push({pair:key,alphaYr:a.alphaYr,t:a.t,beta:a.beta});}
 w(`| ${lab} | ${al.length} | ${al.filter(a=>a.alphaYr>0).length} | ${al.filter(a=>a.t>=2).length} | ${al.filter(a=>a.t<=-2).length} | ${med(al.map(a=>a.alphaYr)).toFixed(2)}% | ${(med(ex)*100).toFixed(0)}% |`);}
w('\nBy chance alone about 2.5% of symbols would show t >= 2 and 2.5% t <= -2.\n');
// peek test
w('## Peek test (yq.leak: signals rebuilt on data cut short at 8 dates; any difference would mean the rule looks ahead)\n');
for(const panel of['ALL','G'])for(const[fam,N,k,side,lab]of RULES){const lk=Q.leak(()=>{L.reset();return slotW(tradesOf(panel,fam,N,k,side));});L.reset();w(`- ${lab}, panel ${panel}: checked ${lk.checked}, mismatches ${lk.mismatches}`);}
{const lk=Q.leak(()=>{L.reset();const tr=L.panelTrades('ALL','Z',20,'unrel',0,['lag']).lag2;return allInW(tr);});L.reset();w(`- placebo with least-correlated partner (Z20 k2), all-in flags: checked ${lk.checked}, mismatches ${lk.mismatches}`);}
{const cheat=Q.leak(()=>{L.reset();const tr=tradesOf('ALL','Z',60,2,'lag').map(x=>({...x,tE:x.tE-1}));return allInW(tr);});L.reset();w(`- a deliberately cheating copy (entry flagged one day before the signal) must be caught: mismatches ${cheat.mismatches}`);}
// self-check of the scoring code against yq.run: one pair, no cost, no interest. yq.run adds the overnight and the daytime part of a held day,
// my scoring uses the close-to-close return of that day (the two differ by their product), so the check is done both ways.
{const tr=L.genTrades({X:'XLE',Y:'SPY',grp:'B'},'Z',60,['lag']).lag2,W=allInW(tr),r=Q.run(W,{costMult:0,financing:false});let a=0;for(const v of r.r)a+=v;
 const m=L.mk('XLE');let b=0,c=0;for(const x of tr){for(let d=x.tE+1;d<=x.tX+1&&d<T;d++){const kind=d===x.tE+1?'oc':d===x.tX+1&&x.tX<T?'co':'cc';const v=m[kind][d];if(v===v){b+=v;c+=kind==='cc'?m.co[d]+m.oc[d]:v;}}}
 w(`\n## Self-check\n\nXLE bought when it lags SPY (Z60 k2), ${tr.length} trades, no cost: sum of daily returns from yq.run ${(a*100).toFixed(4)}%; sum of my trade pieces with held days split into night + day as yq.run does ${(c*100).toFixed(4)}% (must match); with held days as close-to-close, as scored, ${(b*100).toFixed(4)}%.`);}
fs.mkdirSync(path.join(__dirname,'out'),{recursive:true});const suffix=FROM===19940103&&TO===20161231?'':'_'+FROM+'_'+TO;
fs.writeFileSync(path.join(__dirname,'out','portfolio'+suffix+'.md'),o.join('\n')+'\n');fs.writeFileSync(path.join(__dirname,'out','per_symbol'+suffix+'.json'),JSON.stringify(perSym,null,1));console.log(o.join('\n'));
