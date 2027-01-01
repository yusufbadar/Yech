// PROXY report days for the years before real dates exist (1994-2002), and a measurement of how good the proxy is.
// Proxy day = inside the company's usual reporting window, the day with the largest |return| / own volatility * sqrt(relative volume).
// The window comes from the company's own real 2003-2016 dates: its median delay from period end, plus or minus 12 calendar days,
// and never later than the 10-Q / 10-K filing. The sign of the move is not used to pick the day.
const fs=require('fs'),path=require('path'),L=require('./lib.js'),{C,T,idx}=L;
const ord=d=>Math.round(Date.UTC(Math.floor(d/10000),Math.floor(d/100)%100-1,d%100)/864e5);
const med=a=>{const b=a.slice().sort((x,y)=>x-y);return b[b.length>>1];};
const START={MRK:{310158:20091103}};
function quarters(s){const f=path.join(L.DD,'sec',s.replace(/[^\w-]/g,'_')+'.json');if(!fs.existsSync(f))return[];
 let rows=JSON.parse(fs.readFileSync(f)).rows.filter(r=>/^(8-K|10-Q|10-K|10-K405)$/.test(r.form));if(!rows.length)return[];
 const st={};for(const r of rows)st[r.cik]=Math.min(st[r.cik]||99999999,r.filed);for(const c in st)st[c]=Math.max(st[c],(START[s]||{})[c]||0);
 const ciks=Object.keys(st).map(Number).sort((a,b)=>st[b]-st[a]);
 rows=rows.filter(r=>{const k=ciks.indexOf(r.cik);return r.filed>=st[r.cik]&&(k===0||r.filed<st[ciks[k-1]]);});
 return rows.filter(r=>r.form!=='8-K'&&r.period).map(r=>({period:r.period,filed:r.filed,k:r.form==='10-Q'?0:1}));}
function pick(s,lo,hi){let best=-1,bs=-1;for(let t=Math.max(lo,s.first+81);t<=hi&&t<T;t++){const c=s.cc[t];if(c!==c)continue;const sg=L.sigma(s,t),rv=L.relvol(s,t);if(!(sg>0)||!(rv>0))continue;const sc=Math.abs(c)/sg*Math.sqrt(rv);if(sc>bs){bs=sc;best=t;}}return best;}
// returns {events:[{s,r}] for 1994-2002, agree:{n,exact,within1}, lagInfo}
function build(P,raw){const real={};for(const e of raw){const i=P.by[e.s];if(i===undefined)continue;const r=L.reactionIndex(e.nyDay,e.nyMin);if(r<0||r>=T)continue;(real[e.s]=real[e.s]||[]).push({period:e.period,k:e.form==='10-Q'?0:1,r});}
 const out=[],ag={n:0,exact:0,within1:0};
 for(const s of P.S){const R=real[s.s];if(!R||R.length<8)continue;const lag=[[],[]];for(const e of R)lag[e.k].push(ord(C[e.r])-ord(e.period));const all=lag[0].concat(lag[1]);
  const Lg=[lag[0].length>=4?med(lag[0]):med(all),lag[1].length>=4?med(lag[1]):med(all)];
  const win=(q)=>{const c=ord(q.period)+Lg[q.k],toYmd=o=>{const d=new Date(o*864e5);return d.getUTCFullYear()*10000+(d.getUTCMonth()+1)*100+d.getUTCDate();};
   const lo=idx(toYmd(c-12)),hi=Math.min(idx(toYmd(c+12)+1)-1,q.filed?idx(q.filed+1)-1:T);return[lo,hi];};
  // agreement on quarters that have a real date
  const realBy=new Map(R.map(e=>[e.period,e.r]));
  for(const q of quarters(s.s)){const[lo,hi]=win(q);if(hi<lo)continue;const rr=realBy.get(q.period);
   if(rr!==undefined&&C[rr]>=20030401){const p=pick(s,lo,hi);if(p<0)continue;ag.n++;if(p===rr)ag.exact++;if(Math.abs(p-rr)<=1)ag.within1++;}
   else if(q.filed>=19940101&&q.filed<20030401){const p=pick(s,lo,hi);if(p>=0&&C[p]>=19940101&&C[p]<=20021231)out.push({s:s.s,r:p});}}}
 return{events:out,agree:ag};}
module.exports={build};
