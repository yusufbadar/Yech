// node fetch_dates.js <dataDir>
// Report dates from SEC EDGAR (public, no key): for every ticker in list A and list B, the list of its 8-K / 10-Q / 10-K filings.
// YQ_END (default 20161231) keeps later filings off the disk, exactly like fetch.js does for prices.
// Also downloads list B prices from Yahoo (same code path as the shared fetch.js, which only knows universe.js).
// Needs NODE_USE_ENV_PROXY=1 when the machine reaches the internet through a proxy.
const fs=require('fs'),path=require('path');
const U=require('../Quant ideas backtest/universe.js'),X=require('./universe_extra.js');
const D=process.argv[2],END=+(process.env.YQ_END||20161231);
const UA={'User-Agent':'earnings-research-script/1.0 (noreply@example.com)','Accept-Encoding':'gzip, deflate'};
const sl=ms=>new Promise(r=>setTimeout(r,ms));
// Companies whose present-day SEC number starts late because of a merger or re-incorporation: older numbers of the same business.
// Typed from memory; every number is checked by printing the SEC's own company name for it (see sec_names.txt after a run).
const OLD={GOOGL:[1288776],DIS:[1001039],ORCL:[777676],AVGO:[1441634,1649338],MRK:[64978],WBA:[104207],CI:[701221],ACN:[1134538],
 ETN:[31277],MDT:[64670],APA:[6769],BLK:[1364742,1060021],DUK:[30371],
 XOM:[34088],XRX:[108772],AA:[4281],RIG:[1083269],GME:[1157644]};
async function get(u){for(let k=0;k<5;k++){try{const x=await fetch(u,{headers:UA});if(x.status===404)return null;if(x.ok)return await x.json();}catch(e){}await sl(1500*(k+1));}throw new Error('failed '+u);}
const KEEP=/^(8-K|8-K\/A|10-Q|10-K|10-K405|10-KT|10-QT|10-Q\/A|10-K\/A|20-F|40-F|6-K)$/;
const ymd=s=>+s.replace(/-/g,'');
(async()=>{fs.mkdirSync(path.join(D,'sec'),{recursive:true});
 // ---- list B prices
 {const jobs=X.listB.slice(),bad=[];let ok=0;
  async function w(){while(jobs.length){const s=jobs.shift(),f=`${D}/${s.replace(/[^\w-]/g,'_')}.json`;if(fs.existsSync(f)){ok++;continue;}
   let done=false;for(let k=0;k<4&&!done;k++){try{const now=Math.floor(Date.now()/1000);
     const x=await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(s)}?period1=0&period2=${now}&interval=1d&events=div%2Csplit`,{headers:{'User-Agent':'Mozilla/5.0'}});
     if(x.status===404)break;if(!x.ok){await sl(3000*(k+1));continue;}
     const j=(await x.json()).chart.result[0],Q=j.indicators.quote[0],A=(j.indicators.adjclose||[{}])[0].adjclose||[],T=j.timestamp||[],g=j.meta.gmtoffset||0,o=[];
     for(let t=0;t<T.length;t++){const a=Q.open[t],h=Q.high[t],l=Q.low[t],e=Q.close[t];if(e==null||!(e>0))continue;const op=a>0?a:e,ad=A[t]>0?A[t]:e;
      const d=new Date((T[t]+g)*1000),day=d.getUTCFullYear()*10000+(d.getUTCMonth()+1)*100+d.getUTCDate();if(day>END)continue;
      o.push([day,op,Math.max(h>0?h:e,op,e),Math.min(l>0?l:e,op,e),e,ad,Q.volume[t]||0]);}
     if(o.length){fs.writeFileSync(f,JSON.stringify({c:'stock',s,b:o}));ok++;done=true;}else break;}catch(e){await sl(1500);}}
   if(!done)bad.push(s);await sl(150);}}
  await Promise.all([w(),w(),w()]);console.log('list B prices ok',ok,'bad',bad.join(', '));}
 // ---- SEC filing lists
 const tk=await get('https://www.sec.gov/files/company_tickers.json');const CIK={};for(const k in tk)CIK[tk[k].ticker]=tk[k].cik_str;
 const names=[];let n=0;
 for(const s of[...U.stock,...X.listB]){const f=path.join(D,'sec',s.replace(/[^\w-]/g,'_')+'.json');if(fs.existsSync(f)){n++;continue;}
  const c0=CIK[s]||CIK[s.replace('-','')]||CIK[s.replace('-','.')];const ciks=[...(c0?[c0]:[]),...(OLD[s]||[])];const rows=[];
  for(const c of ciks){const p=String(c).padStart(10,'0'),j=await get(`https://data.sec.gov/submissions/CIK${p}.json`);await sl(130);if(!j){names.push(`${s}\t${c}\tNOT FOUND`);continue;}
   names.push(`${s}\t${c}\t${j.name}\t${(j.formerNames||[]).map(z=>z.name).join(' | ')}`);
   const parts=[j.filings.recent];for(const z of j.filings.files||[]){if(ymd(z.filingFrom)>END)continue;parts.push(await get('https://data.sec.gov/submissions/'+z.name));await sl(130);}
   for(const r of parts)for(let i=0;i<r.form.length;i++){if(!KEEP.test(r.form[i])||ymd(r.filingDate[i])>END)continue;
    rows.push({cik:c,form:r.form[i],filed:ymd(r.filingDate[i]),period:r.reportDate[i]?ymd(r.reportDate[i]):0,accepted:r.acceptanceDateTime[i],items:r.items[i]||'',acc:r.accessionNumber[i],doc:r.primaryDocument[i]||''});}}
  rows.sort((a,b)=>a.accepted<b.accepted?-1:1);fs.writeFileSync(f,JSON.stringify({s,ciks,rows}));n++;}
 if(names.length)fs.writeFileSync(path.join(D,'sec','sec_names.txt'),names.join('\n')+'\n');
 console.log('SEC filing lists',n);})();
