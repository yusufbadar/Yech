const E=require('./eng.js'),L=E.L;const cls=process.argv[2].split(',');const T0=Date.UTC(1995,0,1)/1e3,T1=Date.UTC(2017,0,1)/1e3;
const ds=L.all.filter(a=>cls.includes(a[0])).map(a=>L.load('1d',a[1])).filter(d=>d&&d.n>300).map(E.prep).map(d=>({d,dr:E.drift(d,T0,T1)})).filter(o=>o.dr!==null);
const V=[];for(const dir of [1,-1])for(const Lb of [5,10,20,40,-10,-20,-50])for(const s of (Lb<0?[.1,.2,.3,.4,.5]:[.05,.1,.2,.4]))for(const tf of [0,1,2,3]){
 if(Lb>0){
 for(const r of [1,.5])for(const xr of [.5,.25])if(xr<r)V.push({fam:'T',Lb,s,r,ex:'A',xr,tf,dir,stop:0});
 for(const r of [2,1,.5,.25]){V.push({fam:'B',Lb,s,r,ex:'A',xr:r/2,tf,dir,stop:4});V.push({fam:'B',Lb,s,r,ex:'N',maxb:10,tf,dir,stop:4});}
 for(const r of [2,1,.5,.25]){V.push({fam:'X',Lb,s,r,ex:'A',xr:.5,tf,dir,stop:4});V.push({fam:'X',Lb,s,r,ex:'N',maxb:10,tf,dir,stop:4});}
 V.push({fam:'U',Lb,s,r:0,ex:'N',maxb:10,tf,dir,stop:4});
 }
 for(const r of (Lb<0?[2,1]:[8,4,2,1]))for(const xr of [r/2])for(const ex of ['B','5'])V.push({fam:'O',Lb,s,r,ex,xr,tf,dir,stop:4,maxb:10});}
const out=V.map(v=>({v,p:E.pool(ds.map(({d,dr})=>({d,dr,dir:v.dir,tr:E.run(d,v,T0,T1)})))}));
require('fs').writeFileSync(`../dev_${cls.join('_')}.json`,JSON.stringify(out));
const f=o=>`${o.v.fam}${o.v.dir>0?'L':'S'} Lb${o.v.Lb} s${o.v.s} r${o.v.r} ex${o.v.ex}${o.v.xr??''} mb${o.v.maxb||0} tf${o.v.tf} | n${o.p.n} win${(o.p.win*100).toFixed(0)} pf${o.p.pf.toFixed(2)} avg${(o.p.avg*100).toFixed(2)}% ex${(o.p.ex*100).toFixed(2)}% t${o.p.t.toFixed(1)} bars${o.p.bars.toFixed(0)}`;
console.log(cls.join(),ds.length,'symbols',V.length,'variants');
for(const fam of 'TBXUO')for(const dir of[1,-1]){const q=out.filter(o=>o.v.fam===fam&&o.v.dir===dir&&o.p.n>100);const pos=q.filter(o=>o.p.ex>0).length;q.sort((a,b)=>b.p.t-a.p.t);console.log(`-- ${fam}${dir>0?'L':'S'} share of variants beating drift ${(pos/q.length*100).toFixed(0)}%, median t ${q[q.length>>1]?.p.t.toFixed(1)}`);q.slice(0,2).forEach(o=>console.log('  ',f(o)));}
