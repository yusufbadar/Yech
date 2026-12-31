const fs=require('fs'),U=require('./universe.js'),D=process.argv[2];
const sets=[['1d','1d','max'],['1h','1h','730d'],['15m','15m','60d'],['5m','5m','60d']];
const sl=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{let ok=0,bad=[];const jobs=[];
 for(const c in U)for(const s of U[c])for(const[n,i,r]of sets)jobs.push([c,s,n,i,r]);
 async function w(){while(jobs.length){const[c,s,n,i,r]=jobs.shift();const f=`${D}/${n}_${s.replace(/[^\w-]/g,'_')}.json`;if(fs.existsSync(f)){ok++;continue;}
  let done=false;for(let k=0;k<4&&!done;k++){try{const now=Math.floor(Date.now()/1000);
    const q=n==='1d'?`period1=0&period2=${now}`:`range=${r}`;
    const x=await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(s)}?${q}&interval=${i}&includePrePost=false`,{headers:{'User-Agent':'Mozilla/5.0'}});
    if(x.status===404){break;} if(!x.ok){await sl(3000*(k+1));continue;}
    const j=(await x.json()).chart.result[0],Q=j.indicators.quote[0],T=j.timestamp||[];const o=[];
    for(let t=0;t<T.length;t++){const a=Q.open[t],h=Q.high[t],l=Q.low[t],e=Q.close[t];if([a,h,l,e].some(v=>v==null||!(v>0)))continue;o.push([T[t],a,Math.max(h,a,e),Math.min(l,a,e),e,Q.volume[t]||0]);}
    if(o.length){fs.writeFileSync(f,JSON.stringify({c,s,tz:j.meta.exchangeTimezoneName,gmt:j.meta.gmtoffset,b:o}));ok++;done=true;}else break;}catch(e){await sl(1500);}}
  if(!done)bad.push(n+' '+s);await sl(120);}}
 await Promise.all([w(),w(),w(),w()]);console.log('ok',ok,'bad',bad.join(', '));})();
