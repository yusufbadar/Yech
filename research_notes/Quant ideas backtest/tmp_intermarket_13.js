// Robustness of the three-vote composite on SPY: neighbours of every setting, one-day delay, placebo, single votes on the same window.
const L=require('./tmp_intermarket_lib.js');const {Q,X,ratio,diff,above,below,up,down,not,ev,bin,delay,T,C,per,z0,placebo}=L;
const lagx=s=>delay(X(s),1);const slope=diff('^TNX','^IRX');const hg=lagx('HG=F'),gc=lagx('GC=F');const hggc=new Float64Array(T);for(let t=0;t<T;t++)hggc[t]=hg[t]/gc[t];
const sm=ratio('SMH','SPY');
const vote=(arr)=>{const w=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++){let s=0,ok=true;for(const a of arr){if(!(a[t]===a[t])){ok=false;break;}s+=a[t];}if(ok)w[t]=s/arr.length;}return w;};
const from=20020301; // common start for all neighbours (longest lookback 375 from late 2000)
const H=Q.hold('SPY',{from});console.log('hold SPY',from,Q.fmt(Q.stats(H)));
const curve={120:down(slope,120),180:down(slope,180),250:down(slope,250),375:down(slope,375)};
const semis={avg100:above(sm,100),avg200:above(sm,200),avg250:above(sm,250),up120:up(sm,120),up250:up(sm,250)};
const cug={120:up(hggc,120),180:up(hggc,180),250:up(hggc,250),375:up(hggc,375),avg200:above(hggc,200)};
console.log('--- single votes on the common window (Sharpe, alpha t)');
for(const [n,g] of [['curve',curve],['semis',semis],['cugold',cug]]){let o=n+': ';for(const k in g){const e=ev(`single_${n}_${k}`,{},g[k],'SPY',{from,quiet:true});o+=`${k} ${e.s.sharpe.toFixed(2)} t${e.al.t.toFixed(1)}  `;}console.log(o);}
console.log('--- votes/3 across neighbours: Sharpe (alpha t). rows curve, cols cugold; one block per semis setting');
const all=[];for(const s in semis){console.log('semis '+s);for(const c in curve){let o=('curve '+c).padEnd(11);for(const g in cug){const e=ev('votes3_nb',{c,s,g},vote([curve[c],semis[s],cug[g]]),'SPY',{from,quiet:true});all.push(e.s.sharpe);o+=`${g}: ${e.s.sharpe.toFixed(2)} (${e.al.t.toFixed(1)})  `;}console.log(o);}}
all.sort((a,b)=>a-b);console.log('neighbour Sharpe: min',all[0],'median',all[Math.floor(all.length/2)],'max',all[all.length-1],'n',all.length);
const base=vote([curve[250],semis.avg200,cug[250]]);
for(const d of [1,2,5]){const e=ev('votes3_delay'+d,{d},delay(base,d),'SPY',{from,quiet:true});console.log('delay',d,'days:',Q.fmt(e.s),'alpha t',e.al.t);}
const W={SPY:z0(base)};console.log('placebo (500 circular shifts of the weight series):',JSON.stringify(placebo(W,from,500,7)));
const any=new Float64Array(T);for(let t=0;t<T;t++)any[t]=base[t]>0?1:0;console.log('placebo any-1-of-3:',JSON.stringify(placebo({SPY:any},from,500,11)));
