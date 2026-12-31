// node fetch_alpaca.js <outdir> SYM [SYM...]   (keys from env APCA_API_KEY_ID / APCA_API_SECRET_KEY; data host only, never the trading host)
const fs=require('fs'),https=require('https');const out=process.argv[2],syms=process.argv.slice(3);
const K=process.env.APCA_API_KEY_ID,S=process.env.APCA_API_SECRET_KEY;if(!K||!S){console.error('no keys in env');process.exit(1);}
const HOST='data.alpaca.markets';
function get(path){return new Promise((res,rej)=>{const r=https.request({host:HOST,path,headers:{'APCA-API-KEY-ID':K,'APCA-API-SECRET-KEY':S,'Accept-Encoding':'gzip'},timeout:60000},m=>{const ch=[];let st=m;if(m.headers['content-encoding']==='gzip'){st=m.pipe(require('zlib').createGunzip());}st.on('data',c=>ch.push(c));st.on('end',()=>res({code:m.statusCode,body:Buffer.concat(ch).toString()}));st.on('error',rej);});r.on('error',rej);r.on('timeout',()=>r.destroy(new Error('timeout')));r.end();});}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
// New York offset in hours for a UTC epoch (seconds): DST from 2nd Sunday of March 07:00 UTC to 1st Sunday of November 06:00 UTC
const dstCache={};function dst(y){if(dstCache[y])return dstCache[y];const nth=(m,n)=>{const d=new Date(Date.UTC(y,m,1));const first=(7-d.getUTCDay())%7+1;return first+7*(n-1);};return dstCache[y]=[Date.UTC(y,2,nth(2,2),7)/1000,Date.UTC(y,10,nth(10,1),6)/1000];}
function etParts(sec){const y=new Date(sec*1000).getUTCFullYear();const[a,b]=dst(y);const off=(sec>=a&&sec<b)?-4:-5;const d=new Date((sec+off*3600)*1000);return{day:d.getUTCFullYear()*10000+(d.getUTCMonth()+1)*100+d.getUTCDate(),min:d.getUTCHours()*60+d.getUTCMinutes()};}
async function one(sym){const f=`${out}/${sym}`;if(fs.existsSync(f+'.json'))return console.log(sym,'cached');const days=new Map();let tok='',pages=0,bars=0;
 for(;;){const p=`/v2/stocks/${encodeURIComponent(sym)}/bars?timeframe=5Min&start=2016-01-01T00:00:00Z&end=2026-12-30T23:00:00Z&limit=10000&adjustment=all&feed=sip&sort=asc`+(tok?'&page_token='+encodeURIComponent(tok):'');
  let r,tries=0;for(;;){try{r=await get(p);}catch(e){r={code:0,body:String(e)};}if(r.code===200)break;if(++tries>8)throw new Error(sym+' http '+r.code+' '+r.body.slice(0,200));await sleep(r.code===429?15000:3000);}
  const j=JSON.parse(r.body);pages++;for(const b of j.bars||[]){const sec=Date.parse(b.t)/1000,{day,min}=etParts(sec);let d=days.get(day);if(!d){d={o:new Float32Array(78),h:new Float32Array(78),l:new Float32Array(78),c:new Float32Array(78),v:new Float32Array(78),pmh:0,pml:0,pmv:0};days.set(day,d);}
   if(min>=570&&min<960){const i=(min-570)/5|0;d.o[i]=b.o;d.h[i]=b.h;d.l[i]=b.l;d.c[i]=b.c;d.v[i]=b.v;bars++;}else if(min<570){if(!d.pmh||b.h>d.pmh)d.pmh=b.h;if(!d.pml||b.l<d.pml)d.pml=b.l;d.pmv+=b.v;}}
  tok=j.next_page_token;if(!tok)break;await sleep(350);}
 const keys=[...days.keys()].sort((a,b)=>a-b).filter(k=>{const d=days.get(k);let n=0;for(let i=0;i<78;i++)if(d.c[i])n++;return n>=1;});
 const n=keys.length,buf=new Float32Array(n*(78*5+3));keys.forEach((k,q)=>{const d=days.get(k),o=q*(78*5+3);buf.set(d.o,o);buf.set(d.h,o+78);buf.set(d.l,o+156);buf.set(d.c,o+234);buf.set(d.v,o+312);buf[o+390]=d.pmh;buf[o+391]=d.pml;buf[o+392]=d.pmv;});
 fs.writeFileSync(f+'.f32',Buffer.from(buf.buffer));fs.writeFileSync(f+'.json',JSON.stringify({sym,days:keys}));console.log(sym,'days',n,'bars',bars,'pages',pages,'first',keys[0],'last',keys[n-1]);}
(async()=>{fs.mkdirSync(out,{recursive:true});const q=syms.slice();await Promise.all([0,1,2].map(async()=>{while(q.length){const s=q.shift();try{await one(s);}catch(e){console.log('FAIL',String(e).slice(0,200));}}}));console.log('ALL DONE');})();
