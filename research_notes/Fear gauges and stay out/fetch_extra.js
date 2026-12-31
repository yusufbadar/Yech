// node fetch_extra.js <dataDir> : the two things the shared fetch.js does not bring.
//  1. ^SKEW from the same Yahoo endpoint. The request itself stops at END, so later bars never leave the server.
//  2. CBOE put/call ratio history (public CSV files, no key). Rows after END are dropped before anything is written.
// Files are written in the shared format {c,s,b:[[ymd,o,h,l,c,adj,vol]]} so yq.js can load them.
// Behind a proxy, run with NODE_USE_ENV_PROXY=1 (run_all.sh does).
const fs=require('fs'),D=process.argv[2],END=+(process.env.YQ_END||20161231);
if(!D){console.error('usage: node fetch_extra.js <dataDir>');process.exit(1);}
if(END>20161231&&process.env.YQ_SET!=='lock'){console.error('refusing: YQ_END after 2016-12-31 without YQ_SET=lock');process.exit(1);}
const sl=ms=>new Promise(r=>setTimeout(r,ms));
const endSec=Math.floor(Date.UTC(Math.floor(END/10000),Math.floor(END/100)%100-1,END%100,23,59,59)/1000);
async function yahoo(s){const f=`${D}/${s.replace(/[^\w-]/g,'_')}.json`;if(fs.existsSync(f))return'have';
 for(let k=0;k<4;k++){try{const x=await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(s)}?period1=0&period2=${endSec}&interval=1d`,{headers:{'User-Agent':'Mozilla/5.0'}});
   if(x.status===404)return'404';if(!x.ok){await sl(3000*(k+1));continue;}
   const j=(await x.json()).chart.result[0],Q=j.indicators.quote[0],T=j.timestamp||[],g=j.meta.gmtoffset||0,o=[];
   for(let t=0;t<T.length;t++){const e=Q.close[t];if(e==null||!(e>0))continue;const d=new Date((T[t]+g)*1000),ymd=d.getUTCFullYear()*10000+(d.getUTCMonth()+1)*100+d.getUTCDate();if(ymd>END)continue;
    const op=Q.open[t]>0?Q.open[t]:e;o.push([ymd,op,Math.max(Q.high[t]>0?Q.high[t]:e,op,e),Math.min(Q.low[t]>0?Q.low[t]:e,op,e),e,e,0]);}
   if(!o.length)return'empty';fs.writeFileSync(f,JSON.stringify({c:'index',s,b:o}));return`ok ${o[0][0]}-${o[o.length-1][0]} n=${o.length}`;}catch(e){await sl(1500);}}
 return'failed';}
// CBOE csv: some header lines, then DATE,CALLS,PUTS,TOTAL,P/C Ratio with dates as m/d/yyyy
async function cboe(name,file){const f=`${D}/${name}.json`;if(fs.existsSync(f))return'have';
 try{const x=await fetch(`https://cdn.cboe.com/resources/options/volume_and_call_put_ratios/${file}`,{headers:{'User-Agent':'Mozilla/5.0'}});if(!x.ok)return'http '+x.status;
  const o=[];for(const line of (await x.text()).split(/\r?\n/)){const p=line.split(',');const m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec((p[0]||'').trim());if(!m)continue;
   const ymd=+m[3]*10000+ +m[1]*100+ +m[2];if(ymd>END)continue;const v=parseFloat(p[p.length-1]);if(!(v>0))continue;o.push([ymd,v,v,v,v,v,0]);}
  o.sort((a,b)=>a[0]-b[0]);if(!o.length)return'no rows';fs.writeFileSync(f,JSON.stringify({c:'index',s:name,b:o}));return`ok ${o[0][0]}-${o[o.length-1][0]} n=${o.length}`;}catch(e){return'failed '+e.message;}}
(async()=>{console.log('^SKEW',await yahoo('^SKEW'));
 console.log('PC_TOTAL',await cboe('PC_TOTAL','totalpc.csv'));
 console.log('PC_EQUITY',await cboe('PC_EQUITY','equitypc.csv'));})();
