// node fetch.js <dataDir> : daily bars from Yahoo's public chart endpoint, with the dividend-adjusted close
const fs=require('fs'),U=require('./universe.js'),D=process.argv[2],END=+(process.env.YQ_END||99999999); // YQ_END=20161231 keeps locked years off the disk
const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{let ok=0,bad=[];const jobs=[];for(const c in U)for(const s of U[c])jobs.push([c,s]);
 async function w(){while(jobs.length){const[c,s]=jobs.shift();const f=`${D}/${s.replace(/[^\w-]/g,'_')}.json`;if(fs.existsSync(f)){ok++;continue;}
  let done=false;for(let k=0;k<4&&!done;k++){try{const now=Math.floor(Date.now()/1000);
    const x=await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(s)}?period1=0&period2=${now}&interval=1d&events=div%2Csplit`,{headers:{'User-Agent':'Mozilla/5.0'}});
    if(x.status===404)break; if(!x.ok){await sl(3000*(k+1));continue;}
    const j=(await x.json()).chart.result[0],Q=j.indicators.quote[0],A=(j.indicators.adjclose||[{}])[0].adjclose||[],T=j.timestamp||[],g=j.meta.gmtoffset||0;const o=[];
    for(let t=0;t<T.length;t++){const a=Q.open[t],h=Q.high[t],l=Q.low[t],e=Q.close[t];if(e==null||!(e>0))continue;const op=a>0?a:e,ad=A[t]>0?A[t]:e;
     const d=new Date((T[t]+g)*1000),ymd=d.getUTCFullYear()*10000+(d.getUTCMonth()+1)*100+d.getUTCDate();if(ymd>END)continue;
     o.push([ymd,op,Math.max(h>0?h:e,op,e),Math.min(l>0?l:e,op,e),e,ad,Q.volume[t]||0]);}
    if(o.length){fs.writeFileSync(f,JSON.stringify({c,s,b:o}));ok++;done=true;}else break;}catch(e){await sl(1500);}}
  if(!done)bad.push(s);await sl(150);}}
 await Promise.all([w(),w(),w()]);console.log('ok',ok,'bad',bad.join(', '));})();
