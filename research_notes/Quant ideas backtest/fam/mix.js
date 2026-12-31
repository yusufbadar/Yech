// Family "mix": portfolio construction. Risk parity (inverse-volatility weights), a volatility target with modest leverage, and the fixed "all weather" mix.
// Frozen on dev data (bars up to 2016-12-31). No free settings. Uses only ../yq.js.
// Every build reads prices through Q.aligned() each time it is called (needed by Q.leak). Decide at the close, trade at the next open (the engine does that).
const Q=require('../yq.js');
const VN=60;      // days of daily returns used for every volatility estimate
const TV=0.10;    // yearly volatility target of the levered version
const CAP=2;      // most the whole account may hold: 2x (so at most 1x borrowed on top of your own money)
function rets(x){const T=x.length,r=new Float64Array(T).fill(NaN);for(let t=1;t<T;t++)if(x[t]>0&&x[t-1]>0)r[t]=x[t]/x[t-1]-1;return r;}
// slots: [{syms:[first choice, older stand-in, ...], w}]   w = risk budget (inverse-vol mode) or capital weight (fixed mode)
// mode 'invvol': share_i is proportional to w_i / (standard deviation of the last VN daily returns of i), shares sum to 1
// mode 'fixed' : share_i = w_i / sum(w)
// target: multiply all shares by L = min(CAP, TV / mix volatility), where mix volatility = standard deviation of the last VN daily returns
//         of the mix AT THE NEW SHARES, times sqrt(252)
// Shares are recomputed at the close of the first trading day of each month. Between those days nothing is traded: the shares drift with prices
// (the engine charges its trading cost on that drift too, about 0.05% a year that a real account would not pay: a small conservative error).
// needAll: stay in cash until every slot has VN days of data (the frozen candidates). Without it, missing slots are left out and the rest renormalised (research on old data).
function mix({slots,mode='invvol',target=false,needAll=true,volN=VN,tv=TV,cap=CAP}){const C=Q.cal(),T=C.length;
 const S=slots.map(z=>({w:z.w,syms:z.syms.map(s=>{const a=Q.aligned(s),r=rets(a.x);return{s,r,sd:Q.std(r,volN)};})}));
 const W={};for(const z of S)for(const y of z.syms)W[y.s]=new Float64Array(T);
 let cur=null,key='';
 for(let t=0;t<T;t++){
  const pick=S.map(z=>{for(const y of z.syms)if(y.sd[t]>0)return y;return null;});
  const k=pick.map(p=>p?p.s:'-').join(',');
  const newMonth=t>0&&Math.floor(C[t]/100)!==Math.floor(C[t-1]/100);
  if(newMonth||k!==key){key=k;
   if(needAll&&pick.some(p=>!p))cur=null;
   else{let b=pick.map((p,i)=>p?(mode==='invvol'?S[i].w/p.sd[t]:S[i].w):0),sum=0;for(const v of b)sum+=v;
    if(!(sum>0))cur=null;
    else{b=b.map(v=>v/sum);let L=1;
     if(target){let s=0,q=0,n=0;for(let j=t-volN+1;j<=t;j++){if(j<1)continue;let pr=0,ok=true;for(let i=0;i<b.length;i++)if(b[i]>0){const rr=pick[i].r[j];if(rr!==rr){ok=false;break;}pr+=b[i]*rr;}if(ok){s+=pr;q+=pr*pr;n++;}}
      if(n>=volN*.8){const m=s/n,v=Math.sqrt(Math.max(0,q/n-m*m))*Math.sqrt(252);L=v>0?Math.min(cap,tv/v):0;}else L=1;}
     cur=pick.map((p,i)=>p?{s:p.s,w:b[i]*L}:null);}}}
  else if(cur){ // between monthly resets nothing is traded, so each share drifts with its own price
   let rp=0;const rr=cur.map((c,i)=>{if(!c)return 0;const v=pick[i]&&pick[i].s===c.s?pick[i].r[t]:NaN;return v===v?v:0;});
   for(let i=0;i<cur.length;i++)if(cur[i])rp+=cur[i].w*rr[i];for(let i=0;i<cur.length;i++)if(cur[i])cur[i].w*=(1+rr[i])/(1+rp);}
  if(cur)for(const c of cur)if(c)W[c.s][t]=c.w;}
 return W;}
const one=(list)=>list.map(([s,w])=>({syms:s.split('|'),w}));
const RP3=[['SPY',2],['TLT',2],['GLD',1],['DBC',1]];                       // risk budgets: stocks 1/3, long Treasuries 1/3, gold 1/6, commodities 1/6
const AW=[['SPY',.30],['TLT',.40],['IEF',.15],['GLD',.075],['DBC',.075]];  // the published fixed "all weather" capital weights
const SB=[['SPY',1],['TLT',1]];
const candidates=[
 {name:'mix_rp3_1x',
  text:'Four ETFs held together, no borrowing: SPY, TLT, GLD, DBC. On the first trading day of each month, at the close, measure each ETF\'s volatility = standard deviation of its last 60 daily returns (dividend-adjusted closes). '+
   'Raw size = risk budget / volatility, with risk budgets SPY 2, TLT 2, GLD 1, DBC 1 (stocks, bonds and real assets each carry about a third of the risk). Share of the account in each ETF = its raw size / the sum of the four raw sizes (the shares add up to 100%). '+
   'Trade to those shares at the next open and hold them until the next month. Cash until all four ETFs have 60 days of data.',
  traded:['SPY','TLT','GLD','DBC'],build:()=>mix({slots:one(RP3),mode:'invvol'})},
 {name:'mix_rp3_tv10_cap2',
  text:'Same four ETFs and the same monthly inverse-volatility shares as mix_rp3_1x, then scaled to a 10% volatility target. '+
   'After computing the four shares, compute the mix volatility = standard deviation of the last 60 daily returns of (sum of share x that ETF\'s daily return, using the NEW shares on all 60 days) x sqrt(252). '+
   'Leverage L = min(2, 0.10 / mix volatility). Hold share x L of the account in each ETF (total up to 200%; the part above 100% is borrowed). Recomputed on the first trading day of each month at the close, traded at the next open.',
  traded:['SPY','TLT','GLD','DBC'],build:()=>mix({slots:one(RP3),mode:'invvol',target:true})},
 {name:'mix_allweather_fixed',
  text:'The published fixed "all weather" mix, no settings to tune and no borrowing: 30% SPY, 40% TLT, 15% IEF, 7.5% GLD, 7.5% DBC of the account, put back to those shares monthly. Cash until all five ETFs have 60 days of data.',
  traded:['SPY','TLT','IEF','GLD','DBC'],build:()=>mix({slots:one(AW),mode:'fixed'})},
 {name:'mix_spy_tlt_invvol',
  text:'Two ETFs, no borrowing: SPY and TLT. On the first trading day of each month, at the close, share of SPY = (1/volSPY) / (1/volSPY + 1/volTLT) and TLT gets the rest, where vol = standard deviation of the last 60 daily returns (dividend-adjusted closes). Trade at the next open, hold until next month. '+
   'This is the longest-tested part of the family (30 years with old funds) and also the one that leans hardest on bonds.',
  traded:['SPY','TLT'],build:()=>mix({slots:one(SB),mode:'invvol'})},
];
// Long-history twins used in the research (old mutual funds stand in before each ETF existed, missing slots left out). Not candidates.
const research={mix,one,RP3,AW,SB,
 rp3Long:(target=false)=>mix({slots:one([['SPY|VFINX',2],['TLT|VUSTX',2],['GLD',1],['DBC|PCRIX',1]]),mode:'invvol',target,needAll:false}),
 awLong:()=>mix({slots:one([['SPY|VFINX',.30],['TLT|VUSTX',.40],['IEF|VFITX',.15],['GLD',.075],['DBC|PCRIX',.075]]),mode:'fixed',needAll:false}),
 sbLong:()=>mix({slots:one([['SPY|VFINX',1],['TLT|VUSTX',1]]),mode:'invvol',needAll:false}),
 sixtyForty:()=>mix({slots:one([['SPY',.6],['IEF',.4]]),mode:'fixed'}),
 sixtyFortyLong:()=>mix({slots:one([['SPY|VFINX',.6],['IEF|VFITX|VUSTX',.4]]),mode:'fixed',needAll:false})};
module.exports={candidates,research};
