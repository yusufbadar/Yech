const E=require('./eng.js'),L=E.L;const T0=Date.UTC(1995,0,1)/1e3,T1=Date.UTC(2017,0,1)/1e3;const mode=process.argv[2];
const get=(cs)=>L.all.filter(a=>cs.includes(a[0])).map(a=>L.load('1d',a[1])).filter(d=>d&&d.n>300);
const B={fam:'O',Lb:5,s:.1,r:4,ex:'5',dir:1,stop:4,maxb:10,mL:30,mq:.1};
const go=(ds,v,a=T0,b=T1)=>E.fin(E.acc(ds.map(d=>({d,dr:d.dr,dir:v.dir,tr:E.run(d,v,a,b)}))));
const pr=(ds,a=T0,b=T1)=>ds.map(E.prep).filter(d=>(d.dr=E.drift(d,a,b))!==null);
if(mode==='exit'){const ds=pr(get(['etf','stock','index']));for(const r of[4,8]){console.log('entry slope',r/10);
 for(const[n,o]of Object.entries({base:{},'stop none':{stop:0},'stop 2':{stop:2},'stop 3':{stop:3},'stop 6':{stop:6},'max 5':{maxb:5},'max 20':{maxb:20},'exit prev high':{ex:'H'},'exit 2x1 or lost 1x1':{ex:'G',xr:2,gx:1},'exit 2x1 or lost 1x2':{ex:'G',xr:2,gx:.5},'exit 1x1 or lost 1x2':{ex:'G',xr:1,gx:.5},'sma5 or lost 1x1':{ex:'5M',gx:1},'sma5 or lost 1x2':{ex:'5M',gx:.5},'hold 5':{ex:'N',maxb:5},'hold 20':{ex:'N',maxb:20}}))console.log('  ',n.padEnd(22),E.fmt(go(ds,{...B,r,...o})));}}
if(mode==='class'){for(const c of['etf','stock','index','future','forex']){const ds=pr(get([c]));for(const dir of[1,-1])for(const r of[4,8])console.log(c,dir>0?'long ':'short',r+'x1',E.fmt(go(ds,{...B,r,dir})));}}
if(mode==='year'){const ds=pr(get(['etf','stock','index']));for(let y=1995;y<2017;y+=2){console.log(y,E.fmt(go(ds,B,Date.UTC(y,0,1)/1e3,Date.UTC(y+2,0,1)/1e3)));}}
if(mode==='week'){for(const c of['etf','stock','index','future']){const ds=pr(get([c]).map(L.weekly));for(const dir of[1,-1])for(const r of[4,8])console.log('1W',c,dir>0?'long ':'short',r+'x1',E.fmt(go(ds,{...B,r,dir})));}}
if(mode==='book'){ // textbook Gann rules, long
 for(const c of['stock','etf','index','future','forex']){const ds=pr(get([c]));
 for(const[n,v]of Object.entries({'bounce off 1x1':{fam:'B',Lb:30,s:.1,r:1,ex:'A',xr:.5,dir:1,stop:4},'close over down 1x1':{fam:'X',Lb:30,s:.1,r:1,ex:'A',xr:1,dir:1,stop:4},'stay above 1x1':{fam:'T',Lb:30,s:.1,r:1,ex:'A',xr:1,dir:1,stop:0},'cross angle, next angle':{fam:'U',Lb:30,s:.1,r:0,ex:'N',maxb:10,dir:1,stop:4}}))console.log(c,n.padEnd(24),E.fmt(go(ds,v)));}}
