// 1. rebuild from the written rule and compare weights day by day. 2. look-ahead: Q.leak on their builds + my own truncation test.
const L=require('./tmp_sk_trend_lib.js'),Q=L.Q,M=require('./fam/trend.js');const C=Q.cal(),T=C.length;
function cmp(name,A,B){let n=0,bad=0,mx=0,first=null;const syms=new Set([...Object.keys(A),...Object.keys(B)]);for(const s of syms){const a=A[s]||[],b=B[s]||[];for(let t=0;t<T;t++){n++;const d=Math.abs((a[t]||0)-(b[t]||0));if(d>1e-9){bad++;if(d>mx)mx=d;if(!first)first=[s,C[t],a[t],b[t]];}}}
 console.log(name.padEnd(40),'cells',n,'differ',bad,'max diff',mx.toFixed(6),first?JSON.stringify(first):'');}
// frozen candidates (ETF only, fixed tenth each), my build uses the slow obvious mean
cmp('trend10_volsized mine vs theirs',L.build(L.ETF10,{sized:true,slow:true}),M.candidates[0].build());
cmp('trend10_equal mine vs theirs',L.build(L.ETF10,{slow:true}),M.candidates[1].build());
cmp('trend_spy_200 mine vs theirs',L.build(['SPY'],{slow:true}),M.candidates[2].build());
cmp('long-history sized twin',L.build(L.SLOTS,{sized:true,avail:true}),M.research.trendSized());
cmp('long-history hold sized twin',L.build(L.SLOTS,{sized:true,avail:true,always:true}),M.research.holdSized());
// leak test with the engine on THEIR builds
for(const c of M.candidates)console.log('Q.leak',c.name,JSON.stringify(Q.leak(c.build,8)));
console.log('Q.leak long sized',JSON.stringify(Q.leak(M.research.trendSized,8)));
// my own truncation test: wipe every bar after the cut myself and rebuild; weights up to the cut must not move
{const full=L.build(L.SLOTS,{sized:true,avail:true});let bad=0,chk=0;for(const frac of [.25,.4,.55,.7,.85,.95,.999]){const c=Math.floor(T*frac),part=L.build(L.SLOTS,{sized:true,avail:true,cutAt:c});for(const s in full)for(let t=0;t<=c;t++){chk++;if(Math.abs(full[s][t]-part[s][t])>1e-12)bad++;}}console.log('own truncation test (mine, all history)',chk,'checked',bad,'mismatches');}
// their build under a different truncation: call their build while aligned() data is cut by the engine at 12 random cuts, compare all days <= cut (leak() only checks the last 300)
{let seed=12345;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};const r=Q.leak(M.candidates[0].build,25);console.log('Q.leak k=25 volsized',JSON.stringify(r));}
// first live day of each ETF in the frozen module, exposure and when all ten slots are live
{const W=M.candidates[0].build();let s='';for(const e of L.ETF10){let t=0;while(t<T&&!(W[e][t]>0))t++;s+=`${e} ${C[t]}  `;}console.log('first day with a position:',s);
 let g=0,mxg=0,n=0,over=0;for(let t=0;t<T;t++)if(C[t]>=20070101){let x=0;for(const e of L.ETF10)x+=W[e][t];g+=x;n++;if(x>mxg)mxg=x;if(x>1)over++;}console.log('2007+ avg gross',(g/n).toFixed(2),'max',mxg.toFixed(2),'days above 100%',(over/n*100).toFixed(1)+'%');
 // average weight by slot 2007+
 console.log('avg weight by ETF 2007+:',L.ETF10.map(e=>{let x=0,k=0;for(let t=0;t<T;t++)if(C[t]>=20070101){x+=W[e][t];k++;}return e+' '+(x/k).toFixed(3);}).join(' '));}
