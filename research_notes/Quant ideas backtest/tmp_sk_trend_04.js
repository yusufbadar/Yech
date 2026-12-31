// Luck: (a) trial count, (b) null = each market's real on/off spells in shuffled order (same time in market, same number of switches), same sizing.
const fs=require('fs');const L=require('./tmp_sk_trend_lib.js'),Q=L.Q,{sub}=L;const C=Q.cal(),T=C.length;
{const R=fs.readFileSync('trials.log','utf8').trim().split('\n').map(l=>{try{return JSON.parse(l)}catch(e){return null}}).filter(z=>z&&z.family==='trend');
 const grp={};for(const z of R){const k=/^single/.test(z.name)?'single-market':/^(B|C1|C2|F|struct|wide|other|placebo)/.test(z.name)?'basket':/^C3|rawcheck/.test(z.name)?'spy/us':'misc';(grp[k]=grp[k]||[]).push(z);}
 for(const k in grp){const s=grp[k].map(z=>z.sharpe).filter(v=>typeof v==='number').sort((a,b)=>a-b);console.log('trials',k.padEnd(14),grp[k].length,'Sharpe min/median/max',s[0],s[s.length>>1],s[s.length-1]);}
 const b=grp.basket.filter(z=>typeof z.sharpe==='number'&&z.n>6000).sort((x,y)=>y.sharpe-x.sharpe);console.log('long-history basket trials:',b.length,'| at or above 0.65:',b.filter(z=>z.sharpe>=0.65).length,'| top 6:',b.slice(0,6).map(z=>z.name+' '+JSON.stringify(z.params)+' '+z.sharpe).join(' ; '));}
let seed=20161231;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
// shuffle spells: keep first defined day, alternate on/off spells with lengths drawn from the real spells of each kind, random starting kind kept the same
function spellShuffle(sym,s){let t0=0;while(t0<s.length&&s[t0]!==s[t0])t0++;if(t0>=s.length)return s;const on=[],off=[];let cur=s[t0],len=0;const first=cur;for(let t=t0;t<s.length;t++){if(s[t]===cur)len++;else{(cur===1?on:off).push(len);cur=s[t];len=1;}}(cur===1?on:off).push(len);
 shuf(on);shuf(off);const o=new Float64Array(s.length).fill(NaN);let t=t0,k=rnd()<.5?1:0,i=0,j=0; // random starting kind
 while(t<s.length&&(i<on.length||j<off.length)){let n;if(k===1&&i<on.length)n=on[i++];else if(k===0&&j<off.length)n=off[j++];else{k=1-k;continue;}for(let q=0;q<n&&t<s.length;q++)o[t++]=k;k=1-k;}return o;}
function circ(sym,s){let t0=0;while(t0<s.length&&s[t0]!==s[t0])t0++;const len=s.length-t0;if(len<600)return s;const k=252+Math.floor(rnd()*(len-504)),o=new Float64Array(s.length).fill(NaN);for(let i=0;i<len;i++)o[t0+i]=s[t0+(i+k)%len];return o;}
function nullTest(tag,slots,o,from,reps,bench){const real=Q.run(L.build(slots,o),{from}),twin=Q.run(L.build(slots,{...o,always:true}),{from}),rs=Q.stats(real),ra=Q.alpha(real,twin),rb=bench?Q.alpha(real,bench):null;
 for(const [nm,hook] of [['spell-shuffle',spellShuffle],['circular shift',circ]]){const sh=[],al=[],dd=[],ab=[];let ex=0,to=0;for(let i=0;i<reps;i++){const r=Q.run(L.build(slots,{...o,hook}),{from}),st=Q.stats(r);sh.push(st.sharpe);al.push(Q.alpha(r,twin).alphaYr);dd.push(st.maxdd);if(bench)ab.push(Q.alpha(r,bench).t);ex+=r.exposure;to+=r.turnover;}
  const q=(a,p)=>a.slice().sort((x,y)=>x-y)[Math.floor(p*(a.length-1))];
  console.log(`${tag} | ${nm} x${reps}: real Sharpe ${rs.sharpe} (exposure ${real.exposure.toFixed(2)}, turnover ${real.turnover.toFixed(1)}; null avg ${ (ex/reps).toFixed(2)}, ${(to/reps).toFixed(1)}) | null Sharpe 5/50/95%: ${q(sh,.05)}/${q(sh,.5)}/${q(sh,.95)} | null >= real: ${sh.filter(v=>v>=rs.sharpe).length} | real alpha vs twin ${ra.alphaYr}%, null >= : ${al.filter(v=>v>=ra.alphaYr).length} (null median ${q(al,.5)}) | real dd ${rs.maxdd}, null shallower: ${dd.filter(v=>v>=rs.maxdd).length} (median ${q(dd,.5)})`+(bench?` | real alpha-t vs bench ${rb.t}, null >=: ${ab.filter(v=>v>=rb.t).length}`:''));}
 Q.logTrial('trend_skeptic_null',tag,{reps},rs);}
const mix=(a,b,from)=>{const W={[a]:new Float64Array(T),[b]:new Float64Array(T)},x=Q.aligned(a),y=Q.aligned(b);for(let t=0;t<T;t++){W[a][t]=x.x[t]>0?.6:0;W[b][t]=y.x[t]>0?.4:0;}return Q.run(W,{from});};
nullTest('sized long 1987-06+',L.SLOTS,{sized:true,avail:true},19870601,300,mix('VFINX','VUSTX',19870601));
nullTest('equal long 1987-06+',L.SLOTS,{avail:true},19870601,300,mix('VFINX','VUSTX',19870601));
nullTest('sized ETF-only 2007+',L.ETF10,{sized:true},20070101,300,mix('SPY','IEF',20070101));
nullTest('SPY 1994+',['SPY'],{},19940201,500,Q.hold('SPY',{from:19940201}));
nullTest('VFINX 1981+',['VFINX'],{},19810101,500,Q.hold('VFINX',{from:19810101}));
// the early years the author left out (1981 to 1987-05): where does the big t from a 1981 start come from?
{const o={sized:true,avail:true},r=Q.run(L.build(L.SLOTS,o),{from:19810101}),h=Q.run(L.build(L.SLOTS,{...o,always:true}),{from:19810101});for(const [a,b] of [[19810101,19870531],[19810101,19891231],[19900101,19991231]]){const x=sub(r,a,b),y=sub(h,a,b);console.log(`sized basket ${a}-${b}: trend ${L.f1(Q.stats(x))} | twin ${L.f1(Q.stats(y))} | alpha ${Q.alpha(x,y).alphaYr}% t ${Q.alpha(x,y).t}`);}
 const W=L.build(L.SLOTS,o);let s='';for(const k in W){let t=0;while(t<T&&!(W[k][t]>0))t++;if(t<T)s+=`${k} ${C[t]} `;}console.log('first position by symbol:',s);}
