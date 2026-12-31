const E=require('./eng.js'),L=E.L;const T0=Date.UTC(+(process.argv[4]||1995),0,1)/1e3,T1=Date.UTC(+(process.argv[5]||2017),0,1)/1e3;
const cls=(process.argv[2]||'stock,etf,index').split(','),dir=+(process.argv[3]||1);
const ds=L.all.filter(a=>cls.includes(a[0])).map(a=>L.load('1d',a[1])).filter(d=>d&&d.n>300).map(E.prep);
const rows=[];
for(const d of ds){const dr=E.drift(d,T0,T1);if(dr===null)continue;const A10=E.getAn(d,-10),A5=E.getAn(d,5),M40=E.getAn(d,40),M20=E.getAn(d,20);
 const v={fam:'P',Lb:-10,s:.1,r:3,ex:'5',tf:0,dir,stop:4,maxb:10};
 for(const[i,j,r]of E.run(d,v,T0,T1)){const k=i-1,sg=dir,c=d.x[k];const PB=sg>0?d.h:d.l,PA=sg>0?d.l:d.h;const hi=(sg>0?A10.hi:A10.lo)[k],h5=(sg>0?A5.hi:A5.lo)[k],m=(sg>0?M40.lo:M40.hi)[k],m2=(sg>0?M20.lo:M20.hi)[k];
  const f={};f.dist=sg*(PB[hi]-c)/d.atr[hi];f.age=k-hi;f.slope=f.dist/f.age;
  f.slope5=h5<0?NaN:sg*(PB[h5]-c)/d.atr[h5]/(k-h5);f.up200=sg*(c-d.s200[k])>0?1:0;
  f.major=m<0?NaN:sg*(c-PA[m])/d.atr[m]/(k-m);      // which major angle price sits on, ATR per bar
  // distance to the nearest up-fan angle from the major low, in ATR (support cluster)
  let near=9;for(const q of [m,m2])if(q>=0)for(const R of[.4,.2,.1,.05,.025]){const y=PA[q]+sg*R*d.atr[q]*(k-q);near=Math.min(near,Math.abs(c-y)/d.atr[k]);}f.near=near;
  let near2=9;for(const q of [m,m2])if(q>=0)for(const R of[.31,.155,.077,.038,.019]){const y=PA[q]+sg*R*d.atr[q]*(k-q);near2=Math.min(near2,Math.abs(c-y)/d.atr[k]);}f.nearFake=near2;
  const q=k-(m<0?0:m);f.tsq=Math.min(...[45,90,144,180,225,270,315,360].map(z=>Math.abs(q-z)));f.tfake=Math.min(...[30,68,117,162,203,247,293,337].map(z=>Math.abs(q-z)));
  // price squared with time: rise from major low (ATR/.1) equals bars elapsed
  f.sq=m<0?NaN:Math.abs(sg*(c-PA[m])/d.atr[m]/.1-q)/q;
  rows.push({f,e:r-dir*(Math.pow(1+dr,j-i)-1),m:Math.floor(d.t[i]/2629800)});}}
const st=a=>{const m={};let s=0;for(const x of a){s+=x.e;m[x.m]=(m[x.m]||0)+x.e;}const M=Object.values(m),u=s/M.length,v=M.reduce((p,z)=>p+(z-u)**2,0)/(M.length-1);return`n${a.length} ex${(100*s/a.length).toFixed(2)}% t${(u/Math.sqrt(v/M.length)).toFixed(1)}`;};
console.log(cls.join(),dir,'all',st(rows));
const B={dist:[3,3.5,4,5,6,99],age:[1,2,3,5,7,10],slope:[0,.4,.6,.8,1.2,2,99],slope5:[-9,.1,.2,.4,.6,.8,9],up200:[0,1,2],major:[-99,-.05,0,.025,.05,.1,.2,99],near:[0,.15,.3,.6,1,99],nearFake:[0,.15,.3,.6,1,99],tsq:[0,3,8,20,999],tfake:[0,3,8,20,999],sq:[0,.1,.25,.5,1,999]};
for(const k in B)console.log(k.padEnd(9),B[k].slice(0,-1).map((lo,i)=>`[${lo}-${B[k][i+1]}) ${st(rows.filter(x=>x.f[k]>=lo&&x.f[k]<B[k][i+1]))}`).join(' | '));
// speed at equal distance
for(const[a,b]of[[3,4],[4,5],[5,7]])console.log('dist',a,b,'fast(age<=3)',st(rows.filter(x=>x.f.dist>=a&&x.f.dist<b&&x.f.age<=3)),'slow(age>=6)',st(rows.filter(x=>x.f.dist>=a&&x.f.dist<b&&x.f.age>=6)));
