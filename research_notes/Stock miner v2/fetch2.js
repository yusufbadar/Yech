// node fetch2.js <dataDir> : daily bars for the stocks in stocks.js, the same way ../Quant ideas backtest/fetch.js does it
// (Yahoo's public chart endpoint, same bar format [yyyymmdd, open, high, low, close, adjusted close, volume]).
// YQ_END=20161231 keeps the locked years off the disk; here the request itself also stops at that date, so they are never sent.
const fs=require('fs'),S=require('./stocks.js'),D=process.argv[2],END=+(process.env.YQ_END||99999999);
if(!D){console.error('usage: YQ_END=20161231 node fetch2.js <dataDir>');process.exit(1);}
const sl=ms=>new Promise(r=>setTimeout(r,ms));
const p2=()=>{const now=Math.floor(Date.now()/1000);if(END>=99999999)return now;const y=Math.floor(END/10000),m=Math.floor(END/100)%100,d=END%100;return Math.min(now,Math.floor(Date.UTC(y,m-1,d+1)/1000));};
(async()=>{let ok=0,bad=[];const jobs=S.list.map(z=>z[0]);
 async function w(){while(jobs.length){const s=jobs.shift();const f=`${D}/${s.replace(/[^\w-]/g,'_')}.json`;if(fs.existsSync(f)){ok++;continue;}
  let done=false;for(let k=0;k<4&&!done;k++){try{
    const x=await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(s)}?period1=0&period2=${p2()}&interval=1d&events=div%2Csplit`,{headers:{'User-Agent':'Mozilla/5.0'}});
    if(x.status===404)break; if(!x.ok){await sl(3000*(k+1));continue;}
    const j=(await x.json()).chart.result[0],Q=j.indicators.quote[0],A=(j.indicators.adjclose||[{}])[0].adjclose||[],T=j.timestamp||[],g=j.meta.gmtoffset||0;const o=[];
    for(let t=0;t<T.length;t++){const a=Q.open[t],h=Q.high[t],l=Q.low[t],e=Q.close[t];if(e==null||!(e>0))continue;const op=a>0?a:e,ad=A[t]>0?A[t]:e;
     const d=new Date((T[t]+g)*1000),ymd=d.getUTCFullYear()*10000+(d.getUTCMonth()+1)*100+d.getUTCDate();if(ymd>END)continue;
     o.push([ymd,op,Math.max(h>0?h:e,op,e),Math.min(l>0?l:e,op,e),e,ad,Q.volume[t]||0]);}
    if(o.length){fs.writeFileSync(f,JSON.stringify({c:'stock',s,b:o}));ok++;done=true;}else break;}catch(e){await sl(1500);}}
  if(!done)bad.push(s);await sl(150);}}
 await Promise.all([w(),w(),w()]);console.log('ok',ok,'of',S.list.length,'| not available:',bad.join(', ')||'none');})();
