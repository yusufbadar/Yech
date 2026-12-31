// 1. independent rebuild vs their weights, day by day. 2. own truncation test + Q.leak on theirs and mine.
const S=require('./tmp_sk_rotation_lib.js'),{Q}=S,F=require('./fam/rotation.js');
const C=Q.cal(),T=C.length;console.log('set',Q.SET,'calendar',C[0],C[T-1],T);
const CAN=['SPY','EFA','EEM','AGG'];
const mine=[{risky:['SPY'],canary:CAN,safe:'IEF'},{risky:['SPY','EFA','EEM'],canary:CAN,safe:'IEF',pick:'top1'},{risky:['SPY'],canary:CAN,safe:null}];
for(const s of ['SPY','EFA','EEM','AGG','IEF']){const D=Q.load(s);let miss=0;const set=new Set(D.d);for(let t=0;t<T;t++)if(C[t]>=D.d[0]&&!set.has(C[t]))miss++;console.log(s,'first',D.d[0],'last',D.d[D.n-1],'calendar days without a bar',miss);}
F.candidates.forEach((c,i)=>{const A=c.build();for(const src of ['aligned','own']){const B=S.gateSk({...mine[i],src});let n=0,bad=0,mx=0,first=null;
  for(const s of new Set([...Object.keys(A),...Object.keys(B)])){const a=A[s]||[],b=B[s]||[];for(let t=0;t<T;t++){n++;const d=Math.abs((a[t]||0)-(b[t]||0));if(d>1e-9){bad++;if(!first)first=[s,C[t],a[t],b[t]];}if(d>mx)mx=d;}}
  const ra=Q.stats(Q.run(A,{from:20041001})),rb=Q.stats(Q.run(B,{from:20041001}));
  console.log(c.name,'| my rebuild ('+src+'): cells',n,'different',bad,'max diff',mx.toExponential(2),first?JSON.stringify(first):'','| theirs',Q.fmt(ra),'| mine',Q.fmt(rb));}
 // own truncation test: rebuild with prices blanked after the cut, weights up to the cut must be identical
 let chk=0,bd=0;for(let i2=0;i2<12;i2++){const cutAt=Math.floor(T*(.72+.27*i2/12));const full=S.gateSk({...mine[i]}),part=S.gateSk({...mine[i],cutAt});for(const s in full)for(let t=0;t<=cutAt;t++){chk++;if(Math.abs(full[s][t]-part[s][t])>1e-12)bd++;}}
 console.log('   own truncation test (mine): checked',chk,'mismatches',bd);
 console.log('   Q.leak theirs',JSON.stringify(Q.leak(c.build,12)),' Q.leak mine',JSON.stringify(Q.leak(()=>S.gateSk({...mine[i]}),12)));});
// does Q.leak look where the weights are non-zero? cut points used and the weight activity near them
const W=F.candidates[0].build();for(let i=0;i<8;i++){const c=Math.floor(T*(.3+.65*i/8));let nz=0;for(let t=Math.max(0,c-300);t<=c;t++)if(W.SPY[t]>0||W.IEF[t]>0)nz++;console.log('leak cut',i,C[c],'non-zero weight days in the checked 300-day window',nz);}
