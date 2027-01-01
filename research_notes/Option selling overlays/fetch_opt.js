// node fetch_opt.js <dataDir>
// Extra series for this topic, written in the same file format as "Quant ideas backtest/fetch.js".
//  A) Yahoo chart endpoint (same method as fetch.js) for the index symbols that are not in universe.js
//  B) Cboe's free history files (no key) for the strategy benchmark indexes and the volatility indexes
// YQ_END (default 20161231) is applied IN MEMORY: rows after it are never written to disk and never printed.
const fs=require('fs'),D=process.argv[2],END=+(process.env.YQ_END||20161231);
if(!D){console.error('usage: node fetch_opt.js <dataDir>');process.exit(1);}
const YAHOO='^GSPC ^IRX ^VIX ^SP500TR ^BXM ^PUT ^BXMD ^CLL ^PPUT ^VXO PBP XLF XLK XLE XLV XLI XLP XLY XLU XLB'.split(' ');
const CBOE='BXM PUT BXMD CLL PPUT VIX VXO'.split(' ');
const sl=ms=>new Promise(r=>setTimeout(r,ms)),file=s=>`${D}/${s.replace(/[^\w-]/g,'_')}.json`;
async function yahoo(s){const f=file(s);if(fs.existsSync(f))return'have';
 for(let k=0;k<4;k++){try{const now=Math.floor(Date.now()/1000);
   const x=await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(s)}?period1=0&period2=${now}&interval=1d&events=div%2Csplit`,{headers:{'User-Agent':'Mozilla/5.0'}});
   if(x.status===404)return'404';if(!x.ok){await sl(3000*(k+1));continue;}
   const j=(await x.json()).chart.result[0],Q=j.indicators.quote[0],A=(j.indicators.adjclose||[{}])[0].adjclose||[],T=j.timestamp||[],g=j.meta.gmtoffset||0,o=[];
   for(let t=0;t<T.length;t++){const a=Q.open[t],h=Q.high[t],l=Q.low[t],e=Q.close[t];if(e==null||!(e>0))continue;const op=a>0?a:e,ad=A[t]>0?A[t]:e;
    const d=new Date((T[t]+g)*1000),ymd=d.getUTCFullYear()*10000+(d.getUTCMonth()+1)*100+d.getUTCDate();if(ymd>END)continue;
    o.push([ymd,op,Math.max(h>0?h:e,op,e),Math.min(l>0?l:e,op,e),e,ad,Q.volume[t]||0]);}
   if(!o.length)return'empty';fs.writeFileSync(f,JSON.stringify({c:'index',s,src:'yahoo',b:o}));return'ok '+o.length;}catch(e){await sl(1500);}}
 return'failed';}
// Cboe files: first column is the date (MM/DD/YYYY or YYYY-MM-DD); a CLOSE column if present, else the last numeric column, is the value
function ymdOf(t){let m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(t);if(m)return +m[3]*10000+ +m[1]*100+ +m[2];m=/^(\d{4})-(\d{2})-(\d{2})/.exec(t);return m?+m[1]*10000+ +m[2]*100+ +m[3]:0;}
async function cboe(n){const s='CBOE_'+n,f=file(s);if(fs.existsSync(f))return'have';
 for(let k=0;k<3;k++){try{const x=await fetch(`https://cdn.cboe.com/api/global/us_indices/daily_prices/${n}_History.csv`,{headers:{'User-Agent':'Mozilla/5.0'}});
   if(x.status===404||x.status===403)return String(x.status);if(!x.ok){await sl(3000*(k+1));continue;}
   const L=(await x.text()).split(/\r?\n/).map(r=>r.split(',').map(c=>c.trim().replace(/^"|"$/g,'')));let hd=L.findIndex(r=>/date/i.test(r[0]||''));if(hd<0)hd=0;
   const H=L[hd].map(c=>c.toUpperCase());const ci=H.indexOf('CLOSE'),oi=H.indexOf('OPEN'),hi=H.indexOf('HIGH'),li=H.indexOf('LOW'),o=[];
   for(let i=hd+1;i<L.length;i++){const r=L[i],ymd=ymdOf(r[0]||'');if(!ymd||ymd>END)continue;const e=+(ci>=0?r[ci]:r[r.length-1]);if(!(e>0))continue;
    const op=oi>=0&&+r[oi]>0?+r[oi]:e,h=hi>=0&&+r[hi]>0?+r[hi]:e,l=li>=0&&+r[li]>0?+r[li]:e;o.push([ymd,op,Math.max(h,op,e),Math.min(l,op,e),e,e,0]);}
   o.sort((a,b)=>a[0]-b[0]);if(!o.length)return'empty';fs.writeFileSync(f,JSON.stringify({c:'index',s,src:'cboe',b:o}));return'ok '+o.length;}catch(e){await sl(1500);}}
 return'failed';}
(async()=>{fs.mkdirSync(D,{recursive:true});
 for(const s of YAHOO){console.log('yahoo',s.padEnd(9),await yahoo(s));await sl(200);}
 for(const n of CBOE){console.log('cboe ',n.padEnd(9),await cboe(n));await sl(200);}})();
