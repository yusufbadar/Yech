// One-time locked-years report for Book v1.  Dev dry run: node lock_book1.js 19990101 20161231   |   Lock: YQ_SET=lock node lock_book1.js 20170101 20261231
const Q=require('./yq.js'),B1=require('./book1.js'),M=require('./fam/mine.js'),MR=require('./fam/meanrev.js');const T=Q.cal().length,C=Q.cal();
const from=+process.argv[2],to=+process.argv[3],o={from,to};const f=s=>Q.fmt(Q.stats(s));
const mixW=(ws)=>()=>{const W={};for(const[s,k]of ws){const a=Q.aligned(s),w=new Float64Array(T);for(let t=0;t<T;t++)w[t]=a.x[t]>0?k:0;W[s]=w;}return W;};
const scale=(b,k)=>()=>{const W=b();for(const s in W)for(let t=0;t<T;t++)W[s][t]*=k;return W;};
const spy=Q.run(mixW([['SPY',1]])(),o),s6040=Q.run(mixW([['SPY',.6],['IEF',.4]])(),o),hq=Q.run(B1.holdW(['SPY','QQQ'])(),o);
console.log(`=== ${from}..${to}  (${Q.stats(spy).total!==undefined?'':''}calendar ends ${C[T-1]})`);
console.log('hold SPY        ',f(spy));console.log('hold 60/40      ',f(s6040));console.log('hold SPY+QQQ    ',f(hq));
const bk=B1.build(1,['SPY','QQQ']),r=Q.run(bk(),o),S=Q.stats(r),SS=Q.stats(spy),S6=Q.stats(s6040);
console.log('BOOK v1         ',f(r),'| expo',r.exposure.toFixed(2),'| alpha vs SPY',JSON.stringify(Q.alpha(r,spy)),'| alpha vs SPY+QQQ',JSON.stringify(Q.alpha(r,hq)));
const k=Math.min(2,SS.vol/S.vol),rs=Q.run(scale(bk,k)(),o),S2=Q.stats(rs),r2=Q.run(bk(),{...o,costMult:2}),SC=Q.stats(r2);
console.log(`BOOK x${k.toFixed(2)} (SPY's volatility)`,f(rs));console.log('BOOK 2x costs   ',f(r2));
console.log('P1 Sharpe above SPY and 60/40:',S.sharpe>SS.sharpe&&S.sharpe>S6.sharpe?'PASS':'FAIL',`(${S.sharpe} vs ${SS.sharpe} and ${S6.sharpe})`);
console.log('P2 alpha vs SPY t>=2:',Q.alpha(r,spy).t>=2?'PASS':'FAIL');console.log('P3 more per year than SPY at SPY vol:',S2.cagr>SS.cagr?'PASS':'FAIL',`(${S2.cagr} vs ${SS.cagr})`);
console.log('P4 smaller worst drop at that scale:',S2.maxdd>SS.maxdd?'PASS':'FAIL',`(${S2.maxdd} vs ${SS.maxdd})`);console.log('P5 P1 at double costs:',SC.sharpe>SS.sharpe&&SC.sharpe>S6.sharpe?'PASS':'FAIL');
console.log('by year:',Q.byPeriod(r,[...Array(Math.floor(to/10000)-Math.floor(from/10000)+1)].map((_,i)=>{const y=Math.floor(from/10000)+i;return[y*10000+101,y*10000+1231];})).map((p,i)=>`${String(p.from).slice(0,4)} ${p.cagr}`).join(' | '));
console.log('SPY by year:',Q.byPeriod(spy,[...Array(Math.floor(to/10000)-Math.floor(from/10000)+1)].map((_,i)=>{const y=Math.floor(from/10000)+i;return[y*10000+101,y*10000+1231];})).map((p,i)=>`${String(p.from).slice(0,4)} ${p.cagr}`).join(' | '));
console.log('--- parts');
const part=(nm,b,hs)=>{const x=Q.run(b(),o),h=Q.run(B1.holdW(hs)(),o);console.log(nm.padEnd(26),f(x),'| expo',x.exposure.toFixed(2),'| hold',Q.stats(h).cagr+'%/yr Sh '+Q.stats(h).sharpe+' DD '+Q.stats(h).maxdd,'| alpha t',Q.alpha(x,h).t);};
part('V1 SPY',B1.build(1,['SPY']),['SPY']);part('V1 QQQ',B1.build(1,['QQQ']),['QQQ']);part('V2 SPY+QQQ',B1.build(2,['SPY','QQQ']),['SPY','QQQ']);
part('two-check dip SPY+QQQ',MR.candidates[0].build,['SPY','QQQ']);for(const c of M.candidates)part(c.name,c.build,c.traded);
const tr=s=>()=>{const a=Q.aligned(s),sm=Q.sma(a.x,200),w=new Float64Array(T);let up=0;for(let t=0;t<T;t++){if(a.x[t]>sm[t]*1.02)up=1;else if(a.x[t]<sm[t]*.98)up=0;w[t]=up;}return{[s]:w};};part('200-day band alone SPY',tr('SPY'),['SPY']);
for(const s of'IWM DIA MDY XLF XLK XLE XLV XLI XLP XLY XLU XLB EFA EEM'.split(' '))part('V1 '+s,B1.build(1,[s]),[s]);
let n=0,ds=0,dc=0,dd=0,win=0;for(const s of Q.U.stock){try{const x=Q.stats(Q.run(B1.build(1,[s])(),o)),h=Q.stats(Q.run(B1.holdW([s])(),o));if(!(h.vol>0))continue;n++;ds+=x.sharpe-h.sharpe;dc+=x.cagr-h.cagr;dd+=x.maxdd-h.maxdd;if(x.sharpe>h.sharpe)win++;}catch(e){}}
console.log(`V1 on ${n} stocks (survivors): Sharpe ${(ds/n).toFixed(2)} vs hold on average, return ${(dc/n).toFixed(1)}%/yr vs hold, worst drop ${(dd/n).toFixed(0)} points shallower, better Sharpe in ${win} of ${n}`);
