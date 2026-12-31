// 1. rebuild from the text and compare day by day with their module; 2. look-ahead tests
const K=require('./tmp_sk_xsec_lib.js'),Q=K.Q,M=require('./fam/xsec.js');const C=Q.cal(),T=C.length;
const theirs=M.candidates[0].build(),mineF=K.mom1(),mine=K.clean(mineF);
let cells=0,diff=0,maxd=0,firstDiff=null;const syms=new Set([...Object.keys(theirs),...Object.keys(mine)]);
for(const s of syms){const a=theirs[s]||[],b=mine[s]||[];for(let t=0;t<T;t++){cells++;const d=Math.abs((a[t]||0)-(b[t]||0));if(d>1e-12){diff++;if(d>maxd)maxd=d;if(!firstDiff)firstDiff=[s,C[t],a[t],b[t]];}}}
console.log('REBUILD vs THEIRS: symbols',syms.size,'cells',cells,'different',diff,'max abs diff',maxd,firstDiff||'');
const B=M.benchmark(),Bm=K.ew();let bd=0;for(const s in B)for(let t=0;t<T;t++)if(Math.abs(B[s][t]-(Bm[s]?Bm[s][t]:0))>1e-12)bd++;console.log('benchmark cells different',bd);
const from=19820101,r=Q.run(mine,{from}),b=Q.run(Bm,{from});console.log(K.line('rebuild top10 1982-2016',r,b));console.log(K.perLines(r,b));console.log('turnover',r.turnover.toFixed(2),'exposure',r.exposure.toFixed(3));
Q.logTrial('sk_xsec','rebuild top10',{from},Q.stats(r));
// own-bar (Pine-like) momentum instead of calendar forward-filled
const own=K.clean(K.mom1({own:true}));let od=0,oc=0;for(const s in mine)for(let t=0;t<T;t++){oc++;if(Math.abs(mine[s][t]-own[s][t])>1e-12)od++;}console.log('own-bar momentum version: cells different',od,'of',oc);
// engine leak test on theirs
console.log('Q.leak theirs C1',JSON.stringify(Q.leak(M.candidates[0].build,8)),'C2',JSON.stringify(Q.leak(M.candidates[1].build,8)));
// my own truncation test: rebuild with only bars <= cut, compare weights on [cut-400,cut] with their full build
let chk=0,bad=0;for(const f of [.25,.33,.41,.52,.6,.68,.77,.85,.93,.99]){const c=Math.floor(T*f),part=K.clean(K.mom1({cutT:c}));for(const s in theirs)for(let t=Math.max(0,c-400);t<=c;t++){chk++;if(Math.abs(theirs[s][t]-(part[s]?part[s][t]:0))>1e-12)bad++;}}
console.log('own truncation test (10 cuts, my rebuild on truncated bars vs their full build): checked',chk,'mismatches',bad);
// decision timing: every weight change must happen on the first trading day of a month
let chg=0,off=0;for(const s in theirs)for(let t=1;t<T;t++)if(theirs[s][t]!==theirs[s][t-1]){chg++;if(Math.floor(C[t]/100)===Math.floor(C[t-1]/100))off++;}console.log('weight changes',chg,'not on a first-of-month bar',off);
// does the decision bar use its own close?  momentum at t uses x[t-21] and x[t-252] only, so the newest bar used is 21 days old. check correlation of pick with same-day return
const pk=mineF._picks;console.log('decisions',pk.length,'first with picks',pk.find(p=>p.names.length).d,'qualifying then',pk.find(p=>p.names.length).nq);
// dividend-adjusted data caveat: how many names; name frequency
const cnt={};for(const p of pk)if(p.d>=19820101)for(const n of p.names)cnt[n]=(cnt[n]||0)+1;const tot=pk.filter(p=>p.d>=19820101&&p.names.length).length;
console.log('months',tot,'share of months each name is held (top 25):',Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,25).map(([n,c])=>`${n} ${(c/tot*100).toFixed(0)}%`).join(', '));
