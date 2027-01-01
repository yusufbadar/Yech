// node leak.js : peek test. Rebuild every flag on shortened data; flags up to the cut must not change. Mismatches must be 0.
const L=require('./lib.js'),fs=require('fs');fs.mkdirSync(__dirname+'/out',{recursive:true});
const cutD=(D,c)=>({n:c,d:D.d.subarray(0,c),o:D.o.subarray(0,c),h:D.h.subarray(0,c),l:D.l.subarray(0,c),x:D.x.subarray(0,c),v:D.v.subarray(0,c)});
function check(D,cls,s,mk){const full=(mk||L.build)(D,cls,s);let chk=0,bad=0;
 for(let i=0;i<6;i++){const c=Math.floor(D.n*(.3+.65*i/6));if(c<100)continue;const part=(mk||L.build)(cutD(D,c),cls,s);
  const cmp=(a,b)=>{for(let t=Math.max(0,c-300);t<c;t++){chk++;if(a[t]!==b[t])bad++;}};
  full.pat.forEach((a,p)=>cmp(a,part.pat[p]));full.ctx.forEach((a,k)=>cmp(a,part.ctx[k]));cmp(full.clean,part.clean);for(let m=1;m<=3;m++)cmp(full.bk[m],part.bk[m]);}
 return{chk,bad};}
if(require.main===module){let chk=0,bad=0,n=0;for(const cls in L.CLASSES)for(const s of L.CLASSES[cls]){const D=L.Q.load(s);if(!D||D.n<300)continue;const r=check(D,cls,s);chk+=r.chk;bad+=r.bad;n++;}
 const line=`peek test: ${n} markets, ${chk} flag values rebuilt on shortened data, mismatches ${bad}`;console.log(line);fs.writeFileSync(__dirname+'/out/leak.txt',line+'\n');if(bad)process.exit(1);}
module.exports={check,cutD};
