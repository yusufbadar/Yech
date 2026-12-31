const E=require('./eng.js'),L=E.L,fs=require('fs');const tf=process.argv[2];const Y=y=>Date.UTC(y,0,1)/1e3;const A=['1d','1w'].includes(tf)?Y(2017):0,Z=4e9;
const src={'1d':['1d'],'1w':['1d',L.weekly],'4h':['1h',L.h4],'1h':['1h'],'15m':['15m'],'5m':['5m']}[tf];
const base={fam:'O',Lb:5,s:.1,r:4,ex:'5',dir:1,stop:4,maxb:10,mL:30,mq:.1};
const get=c=>L.all.filter(a=>a[0]===c).map(a=>L.load(src[0],a[1])).filter(Boolean).map(d=>{d.n--;for(const k of 'tohlx')d[k]=d[k].slice(0,d.n);return src[1]?src[1](d):d;}).filter(d=>d.n>320).map(E.prep).filter(d=>(d.dr=E.drift(d,A,Z))!==null);
const go=(ds,v)=>E.acc(ds.map(d=>({d,dr:d.dr,dir:v.dir,tr:E.run(d,v,A,Z)})));
const res={};for(const c of['stock','etf','index','future','forex','crypto']){const ds=get(c);res[c]={};
 for(const[n,v]of Object.entries({'long 4x1':base,'long 8x1':{...base,r:8},'short 4x1':{...base,dir:-1},'short 8x1':{...base,r:8,dir:-1},
  'BOOK bounce 1x1':{fam:'B',Lb:30,s:.1,r:1,ex:'A',xr:.5,dir:1,stop:4},'BOOK break down 1x1':{fam:'X',Lb:30,s:.1,r:1,ex:'A',xr:1,dir:1,stop:4},'BOOK hold above 1x1':{fam:'T',Lb:30,s:.1,r:1,ex:'A',xr:1,dir:1,stop:0},'BOOK next angle':{fam:'U',Lb:30,s:.1,r:0,ex:'N',maxb:10,dir:1,stop:4},
  'PLACEBO dip, no 1x1 filter':{...base,mL:0},'PLACEBO dip + 200-day':{...base,mL:0,tf:1},'PLACEBO dip + momentum':{...base,mL:0,mom:40,mk:4}}))res[c][n]=go(ds,v);
 res[c]._n=ds.length;res[c]._sym=ds.map(d=>({s:d.s,from:new Date(d.t[0]*1e3).toISOString().slice(0,10),p:E.fin(go([d],base))}));}
fs.writeFileSync(`../lock_${tf}.json`,JSON.stringify(res));
const out=(n,a)=>console.log(`${tf} ${n.padEnd(34)} ${E.fmt(E.fin(a))}`);
for(const n of Object.keys(res.stock).filter(k=>k[0]!=='_'))out('EQUITY '+n,E.merge(['stock','etf','index'].map(c=>res[c][n])));
for(const c in res)for(const n of['long 4x1','long 8x1','short 4x1','short 8x1'])out(c+'('+res[c]._n+') '+n,res[c][n]);
