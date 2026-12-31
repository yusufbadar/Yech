// relative reversal. R1: hold bottom-K of a group by signal, always invested. R2: sector vs SPY spread, long laggard else cash.
const L=require('./tmp_meanrev_lib.js'),{Q,T,C}=L;
const SEC=['XLF','XLK','XLE','XLV','XLI','XLP','XLY','XLU','XLB'],IDX=['SPY','QQQ','IWM','DIA','MDY'],CTY=['SPY','EFA','EEM','EWJ','VGK','FXI','EWZ'];
function ewHold(syms){const W={};for(const s of syms){const a=Q.aligned(s);W[s]=Float64Array.from(a.x,v=>v>0?1/syms.length:0);}return W;}
function xs(syms,sigName,K,every=1,n=5){const I=syms.map(s=>L.ind(s));const W={};syms.forEach(s=>W[s]=new Float64Array(T));
 const S=I.map(i=>sigName==='ret'?Q.ret(i.x,n):sigName==='rsi2'?i.rsi2:sigName==='ibs'?i.ibs:sigName==='dist'?i.x.map((v,t)=>v/i.s5[t]-1):null);
 let cur=null;for(let t=0;t<T;t++){if(t%every===0||!cur){const ok=[];for(let j=0;j<syms.length;j++)if(S[j][t]===S[j][t]&&I[j].ok[t])ok.push(j);if(ok.length<syms.length){cur=null;continue;}ok.sort((a,b)=>S[a][t]-S[b][t]);cur=ok.slice(0,K);}
  for(const j of cur)W[syms[j]][t]=1/K;}return W;}
const P=[[20000101,20071231],[20080101,20121231],[20130101,20161231]];
function rep(name,W,hb,from){const r=Q.run(W,{from}),st=Q.stats(r),al=Q.alpha(r,hb),r2=Q.stats(Q.run(W,{from,costMult:2})),bp=Q.byPeriod(r,P),hp=Q.byPeriod(hb,P);Q.logTrial('meanrev',name,{},st);
 console.log(`${name.padEnd(30)} ${st.cagr}% vol ${st.vol} Sh ${st.sharpe} dd ${st.maxdd} | 2x Sh ${r2.sharpe} | to ${r.turnover.toFixed(0)} | a ${al.alphaYr} t ${al.t} b ${al.beta} | per Sh ${bp.map(p=>p.sharpe).join(' ')}`);}
for(const[gn,syms,from]of[['SEC',SEC,20000101],['IDX',IDX,20020101],['CTY',CTY,20060101]]){const hb=Q.run(ewHold(syms),{from});console.log(`==== ${gn} EW hold ${Q.fmt(Q.stats(hb))} per ${Q.byPeriod(hb,P).map(p=>p.sharpe).join(' ')}`);
 for(const K of[1,2,3])for(const[sn,n,ev]of[['ret',1,1],['ret',5,1],['ret',5,5],['ret',10,5],['ret',21,5],['ret',21,21],['rsi2',0,1],['ibs',0,1],['dist',0,1]])rep(`${gn} bottom${K} ${sn}${n||''} every${ev}`,xs(syms,sn,K,ev,n),hb,from);}
// R2: sector lagging SPY over n days by more than th% -> long sector until spread closes (rel>0); else cash. basket 1/9 each
function pairW(sym,n,th,exitTh=0,ref='SPY'){const a=L.ind(sym),b=L.ind(ref),ra=Q.ret(a.x,n),rb=Q.ret(b.x,n);return L.pos(t=>a.ok[t]&&ra[t]-rb[t]<-th/100,t=>!(ra[t]-rb[t]<exitTh/100),0);}
{const from=20000101,hb=Q.run(ewHold(SEC),{from});console.log('==== R2 sector vs SPY, long laggard else cash (1/9 each)');
 for(const n of[3,5,10])for(const th of[1,2,3,4]){const W={};for(const s of SEC)W[s]=pairW(s,n,th).map(v=>v/SEC.length);const r=Q.run(W,{from});rep(`pair n${n} th${th} exp ${r.exposure.toFixed(2)}`,W,hb,from);}}
