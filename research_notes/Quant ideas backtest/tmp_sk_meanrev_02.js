// 2. Look-ahead: (a) engine leak on their builds; (b) my own truncation test: poison every bar after a cut with random garbage (in place), rebuild THEIR weights, compare the whole history up to the cut.
const L=require('./tmp_sk_meanrev_lib.js'),{Q,C,T}=L;const M=require('./fam/meanrev.js');
for(const c of M.candidates)console.log('engine leak',c.name,JSON.stringify(Q.leak(c.build,16)));
const R=L.rng(7);let i0=0;while(C[i0]<19990401)i0++;
for(const c of M.candidates){const full=c.build();const keep={};for(const s of c.traded){const a=Q.aligned(s);keep[s]={o:a.o.slice(),h:a.h.slice(),l:a.l.slice(),x:a.x.slice(),ok:a.ok.slice()};}
 let bad=0,chk=0;for(let k=0;k<40;k++){const cutI=i0+Math.floor(R()*(T-1-i0));
  for(const s of c.traded){const a=Q.aligned(s);for(let t=cutI+1;t<T;t++){const g=a.x[cutI]*(0.3+2*R());a.x[t]=g;a.o[t]=g*(.9+.2*R());a.h[t]=g*1.3;a.l[t]=g*.6;a.ok[t]=1;}}
  const part=c.build();for(const s of c.traded){for(let t=0;t<=cutI;t++){chk++;if(Math.abs(full[s][t]-part[s][t])>1e-12)bad++;}}
  for(const s of c.traded){const a=Q.aligned(s),kp=keep[s];a.o.set(kp.o);a.h.set(kp.h);a.l.set(kp.l);a.x.set(kp.x);a.ok.set(kp.ok);}}
 console.log('my truncation',c.name,'checked',chk,'mismatches',bad);}
// (c) does the W at day t only feed returns from open t+1? Sanity on the engine with a 1-day impulse on SPY
{const a=Q.aligned('SPY');let t=0;while(C[t]<20100104)t++;const w=new Float64Array(T);w[t]=1;const r=Q.run({SPY:w},{from:20100101,to:20100115,costMult:0,financing:false});
 console.log('impulse on',C[t],'returns:',Array.from(r.d).map((d,i)=>d+':'+(r.r[i]*100).toFixed(3)).join(' '),'| open(t+1)->close(t+1) =',((a.x[t+1]/a.o[t+1]-1)*100).toFixed(3),'next open/close',((a.o[t+2]/a.x[t+1]-1)*100).toFixed(3));}
// (d) Is the signal measurable before the close? how often does the entry decision flip if the close moves by +-0.1%? (tells how exact the close print must be)
{const B=L.bars('SPY');const ibs=L.ibsOf(B),r2=L.rsiCompact(B.c,2);let n=0,frag=0;for(let i=2;i<B.n;i++){if(C[B.idx[i]]<20000101)continue;const sig=ibs[i]<.2&&r2[i]<20;if(!sig)continue;n++;const c2=B.c[i]*1.001;const ib2=(c2-B.l[i])/(Math.max(B.h[i],c2)-B.l[i]);if(!(ib2<.2))frag++;}
 console.log('SPY entry signals since 2000:',n,'of which lost if the close were 0.1% higher:',frag);}
