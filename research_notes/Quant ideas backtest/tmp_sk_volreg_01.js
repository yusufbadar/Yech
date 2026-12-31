const L=require('./tmp_sk_volreg_lib.js');const {Q,C,T}=L;const F=require('./fam/volreg.js');
// data coverage
for(const s of ['SPY','QQQ','HYG','IEF','LQD','^VIX','^VIX3M','VWEHX','VFITX','VFINX']){const d=Q.load(s);console.log(s.padEnd(7),d.d[0],d.d[d.n-1],d.n);}
// 1. day-by-day comparison: my rebuild vs their module
const cmp=(name,mine,theirs)=>{let diff=0,n=0,first=-1,maxd=0;for(let t=0;t<T;t++){if(mine[t]||theirs[t])n++;const d=Math.abs(mine[t]-theirs[t]);if(d>1e-9){diff++;if(first<0)first=t;if(d>maxd)maxd=d;}}
 let f=0;while(f<T&&!theirs[f])f++;console.log(name,'days with a position',n,'| days that differ',diff,'| first diff',first>=0?C[first]:'none','| max diff',maxd,'| first non-zero weight',C[f]);return diff;};
const their={};for(const c of F.candidates)their[c.name]=c.build()[c.traded[0]];
const mine={volreg_score4_SPY:L.score4('SPY'),volreg_credit2_SPY:L.credit2(),volreg_score4_QQQ:L.score4('QQQ'),volreg_voltarget_SPY:L.volTarget('SPY')};
for(const k in mine)cmp(k,mine[k],their[k]);
// list any differing days for the top candidate
{const a=mine.volreg_score4_SPY,b=their.volreg_score4_SPY;let k=0;for(let t=0;t<T&&k<15;t++)if(Math.abs(a[t]-b[t])>1e-9){console.log('  diff',C[t],'mine',a[t],'theirs',b[t]);k++;}}
// 2a. their leak test with many more cut points
for(const c of F.candidates)console.log('Q.leak k=40',c.name,JSON.stringify(Q.leak(c.build,40)));
// 2b. my own truncation test: rebuild with bars after a cut date removed entirely; weights up to the cut must be identical
{const full=L.score4('SPY');let bad=0,chk=0;for(const cd of [20080915,20081010,20090309,20100506,20110808,20120601,20130620,20140815,20150824,20160211,20160624,20161108]){const part=L.score4('SPY',{cutDate:cd});const c=L.idxOf(cd+1)-1;for(let t=0;t<=c;t++){chk++;if(Math.abs(part[t]-full[t])>1e-9)bad++;}}console.log('my truncation test score4_SPY: checked',chk,'mismatches',bad);}
// 2c. data cleaning in load(): which bars of the inputs does the spike filter drop (it uses the next bar to decide)
const fs=require('fs');const DD=process.env.YQ_DATA||'/private/tmp/claude-501/s/493653748876/scratchpad/qdata';
for(const s of ['SPY','QQQ','HYG','IEF','LQD','^VIX','^VIX3M']){const b=JSON.parse(fs.readFileSync(`${DD}/${s.replace(/[^\w-]/g,'_')}.json`)).b.filter(z=>z[0]<=20161231);const D=Q.load(s);console.log('raw bars',s,b.length,'kept',D.n,'dropped',b.length-D.n);}
// weight distribution and vote on-rates from 2008-02
{const w=mine.volreg_score4_SPY,v=L.votes('SPY');const t0=L.idxOf(20080201);const cnt={};let ch=0;for(let t=t0;t<T;t++){cnt[w[t]]=(cnt[w[t]]||0)+1;if(t>t0&&w[t]!==w[t-1])ch++;}console.log('weight days',cnt,'changes',ch,'per yr',(ch/((T-t0)/252)).toFixed(1));
 for(const k of ['v1','v2','v3','v4']){let s=0,n=0;for(let t=t0;t<T;t++){if(v[k][t]===v[k][t]){s+=v[k][t];n++;}}console.log(k,'on',(s/n).toFixed(3));}}
