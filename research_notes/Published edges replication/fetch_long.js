// node fetch_long.js <dataDir> : the shared fetch.js asks Yahoo for bars from 1970 on. The plan needs the S&P 500 index and the
// T-bill rate from 1953, so this asks for the same two series from 1950 on and saves them next to the others as *_LONG.json.
// Same endpoint, same bar format, same YQ_END lock (default 20161231 here: locked years never reach the disk).
const fs=require('fs'),D=process.argv[2],END=+(process.env.YQ_END||20161231);
const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{for(const [s,name] of [['^GSPC','_GSPC_LONG'],['^IRX','_IRX_LONG']]){const f=`${D}/${name}.json`;if(fs.existsSync(f)){console.log('have',name);continue;}
  let done=false;for(let k=0;k<4&&!done;k++){try{const now=Math.floor(Date.now()/1000);
    const x=await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(s)}?period1=-631152000&period2=${now}&interval=1d&events=div%2Csplit`,{headers:{'User-Agent':'Mozilla/5.0'}});
    if(!x.ok){await sl(3000*(k+1));continue;}
    const j=(await x.json()).chart.result[0],Q=j.indicators.quote[0],A=(j.indicators.adjclose||[{}])[0].adjclose||[],T=j.timestamp||[],g=j.meta.gmtoffset||0;const o=[];
    for(let t=0;t<T.length;t++){const a=Q.open[t],h=Q.high[t],l=Q.low[t],e=Q.close[t];if(e==null||!(e>0))continue;const op=a>0?a:e,ad=A[t]>0?A[t]:e;
     const d=new Date((T[t]+g)*1000),ymd=d.getUTCFullYear()*10000+(d.getUTCMonth()+1)*100+d.getUTCDate();if(ymd>END)continue;
     o.push([ymd,op,Math.max(h>0?h:e,op,e),Math.min(l>0?l:e,op,e),e,ad,Q.volume[t]||0]);}
    if(o.length){fs.writeFileSync(f,JSON.stringify({c:'index',s,b:o}));console.log('ok',name,o[0][0],o[o.length-1][0],o.length);done=true;}}catch(e){await sl(1500);}}
  if(!done)console.log('FAILED',name);}})();
