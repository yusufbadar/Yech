const E=require('./eng.js'),L=E.L,fs=require('fs');const c=process.argv[2],part=+process.argv[3]||0,parts=+process.argv[4]||1;const T0=Date.UTC(1995,0,1)/1e3,T1=Date.UTC(2017,0,1)/1e3;
const ds=L.all.filter(a=>a[0]===c).filter((_,i)=>i%parts===part).map(a=>L.load('1d',a[1])).filter(d=>d&&d.n>300).map(E.prep).map(d=>({d,dr:E.drift(d,T0,T1)})).filter(o=>o.dr!==null);
const V=[];for(const dir of[1,-1])for(const Lb of[3,5,8,12,-10,-20])for(const tf of[0,1,3,4]){
 for(const q of[.2,.3,.4,.6,.8,1.1])for(const ex of['5','B'])V.push({fam:'O',Lb,s:.1,r:q*10,ex,xr:q*5,tf,dir,stop:4,maxb:10});
 for(const r of[2,3,4,5,6])V.push({fam:'P',Lb,s:.1,r,ex:'5',tf,dir,stop:4,maxb:10});}
fs.writeFileSync(`../s2_${c}_${part}.json`,JSON.stringify(V.map(v=>({v,a:E.acc(ds.map(({d,dr})=>({d,dr,dir:v.dir,tr:E.run(d,v,T0,T1)})))}))));
