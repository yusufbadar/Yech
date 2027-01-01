// Every signal of PLAN.md section 3, built on one symbol's own bars. A signal on bar j uses bars <= j only
// (gap signals use the open of bar j and nothing later of that day, except the volume split, which is used only for trades bought at that close).
const L=require('./lib.js');const {rmax,rmin,rmean,rstd}=L;
const LOOK=[20,55,100,250],HA=[1,3,5,10,20,60],HB=[1,2,3,5,10];
const NEAR=[['within2',.98,9],['2to10',.90,.98],['10to25',.75,.90],['over25',0,.75]];
const GBIN=[['0.5-1',.5,1],['1-2',1,2],['2-3',2,3],['3+',3,1e9]];
// prm lets the neighbour checks change one setting at a time; defaults are the planned settings
const DEF={volMult:1.5,tight:.35,failDays:3,gapVolWin:20,trendWin:20,lookMult:1,gbin:GBIN};
// build(G, prm) -> {name: [Uint8Array per symbol]}
function build(G,prm={}){const P={...DEF,...prm},mk=G.mkt,out={};const put=(name,i,arr)=>{(out[name]||(out[name]=new Array(G.S.length)))[i]=arr;};
 G.S.forEach((r,i)=>{const n=r.n,x=r.x,z=()=>new Uint8Array(n);
  const rng=new Float64Array(n);for(let j=0;j<n;j++)rng[j]=(r.h[j]-r.l[j])/x[j];
  const v50=rmean(r.v,50),nr4=rmin(rng,4),nr7=rmin(rng,7),h10=rmax(r.h,10),l10=rmin(r.l,10),h60=rmax(r.h,60),l60=rmin(r.l,60);
  const cond={},fresh={},level={};
  for(const L0 of LOOK){const Lk=Math.round(L0*P.lookMult),hc=rmax(x,Lk),hh=rmax(r.h,Lk);
   for(const ty of ['C','H']){const c=z(),f=z(),ref=ty==='C'?hc:hh;for(let j=Lk;j<n;j++){c[j]=x[j]>ref[j-1]?1:0;f[j]=c[j]&&!c[j-1]?1:0;}
    cond[ty+L0]=c;fresh[ty+L0]=f;put(`A1.${ty}${L0}`,i,f);}
   level[L0]=hc;}
  // A2 nearness to the 52-week high
  const h250=rmax(r.h,250);for(const [nm,lo,hi] of NEAR){const s=z();for(let j=249;j<n;j++){const q=x[j]/h250[j];s[j]=q>=lo&&q<hi?1:0;}put(`A2.near.${nm}`,i,s);}
  // A3 first new 250-day closing high after a drought
  for(const D of [63,126]){const s=z(),c=cond.C250;let lastHit=-1e9;for(let j=250;j<n;j++){if(c[j]){if(j-lastHit>D)s[j]=1;lastHit=j;}}put(`A3.drought${D}`,i,s);}
  // A4 quality filters on the fresh close breakouts
  const F={VOL:z(),NR4:z(),NR7:z(),TIGHT:z(),MKT:z(),RS3:z(),RS6:z()};
  for(let j=130;j<n;j++){const t=r.pos[j];
   F.VOL[j]=r.v[j]>=P.volMult*v50[j-1]?1:0;
   F.NR4[j]=rng[j-1]<=nr4[j-1]?1:0;F.NR7[j]=rng[j-1]<=nr7[j-1]?1:0;
   F.TIGHT[j]=(h10[j-1]-l10[j-1])/(h60[j-1]-l60[j-1])<=P.tight?1:0;
   F.MKT[j]=t>=0&&mk.up[t]===1?1:0;
   F.RS3[j]=t>=0&&x[j]/x[j-63]-1>mk.r63[t]?1:0;F.RS6[j]=t>=0&&x[j]/x[j-126]-1>mk.r126[t]?1:0;}
  for(const L0 of LOOK)for(const f in F){const on=z(),off=z(),b=fresh['C'+L0];for(let j=0;j<n;j++)if(b[j]){if(F[f][j])on[j]=1;else off[j]=1;}put(`A4.C${L0}.${f}.on`,i,on);put(`A4.C${L0}.${f}.off`,i,off);}
  // A5 failed and held breakouts
  for(const L0 of LOOK){const fail=z(),held=z(),b=fresh['C'+L0],hc=level[L0],K=P.failDays;
   for(let j=0;j<n;j++){if(!b[j])continue;const lev=hc[j-1];let f=-1;for(let k=1;k<=K&&j+k<n;k++)if(x[j+k]<lev){f=j+k;break;}if(f>=0)fail[f]=1;else if(j+K<n)held[j+K]=1;}
   put(`A5.C${L0}.FAIL`,i,fail);put(`A5.C${L0}.HELD`,i,held);}
  // B gaps, sized by the stock's own daily volatility
  const sd=rstd(r.cc,P.gapVolWin),W=P.trendWin;const G0={};for(const dir of ['up','dn'])for(const [nm] of P.gbin)for(const c of ['all','with','against','hivol','normvol'])G0[`${dir}.${nm}.${c}`]=z();
  for(let j=Math.max(52,W+2);j<n;j++){if(!r.openOK[j]||!(sd[j-1]>0))continue;const zs=r.gap[j]/sd[j-1],a=Math.abs(zs);if(a<.5)continue;const dir=zs>0?'up':'dn';
   let nm=null;for(const [q,lo,hi] of P.gbin)if(a>=lo&&a<hi)nm=q;if(nm===null)continue;const trendUp=x[j-1]>x[j-1-W],withT=(dir==='up')===trendUp,hv=r.v[j]>=P.volMult*v50[j-1];
   G0[`${dir}.${nm}.all`][j]=1;G0[`${dir}.${nm}.${withT?'with':'against'}`][j]=1;G0[`${dir}.${nm}.${hv?'hivol':'normvol'}`][j]=1;}
  for(const k in G0)put('B.'+k,i,G0[k]);
 });
 return out;}
// tests(): the planned list of counted cells -> [{id,family,sig,mode,h,part}]
function tests(){const t=[];
 for(const ty of ['C','H'])for(const L0 of LOOK)for(const h of HA)t.push({family:'A1',sig:`A1.${ty}${L0}`,mode:'open',h});
 for(const [nm] of NEAR)for(const h of HA)t.push({family:'A2',sig:`A2.near.${nm}`,mode:'open',h});
 for(const D of [63,126])for(const h of HA)t.push({family:'A3',sig:`A3.drought${D}`,mode:'open',h});
 for(const L0 of LOOK)for(const f of ['VOL','NR4','NR7','TIGHT','MKT','RS3','RS6'])for(const h of HA)t.push({family:'A4',sig:`A4.C${L0}.${f}.on`,mode:'open',h});
 for(const L0 of LOOK)for(const k of ['FAIL','HELD'])for(const h of HA)t.push({family:'A5',sig:`A5.C${L0}.${k}`,mode:'open',h});
 for(const dir of ['up','dn'])for(const [nm] of GBIN)for(const c of ['all','with','against'])t.push({family:'B1',sig:`B.${dir}.${nm}.${c}`,mode:'same',h:1});
 for(const dir of ['up','dn'])for(const [nm] of GBIN)for(const c of ['all','with','against','hivol','normvol'])for(const h of HB)t.push({family:'B3',sig:`B.${dir}.${nm}.${c}`,mode:'close',h});
 for(const q of t){q.part=q.family[0];q.id=`${q.sig}|${q.mode}|${q.h}`;}return t;}
module.exports={build,tests,LOOK,HA,HB,NEAR,GBIN,DEF};
