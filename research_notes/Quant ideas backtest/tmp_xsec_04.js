const L=require('./tmp_xsec_lib.js'),Q=L.Q;
const syms=L.STOCKS,B=L.ew(syms);const F=19820101;
// 1) is momentum alpha just the high-volatility-survivor effect? regress on EW and on the high-vol quintile
function reg2(y,x1,x2){const n=y.length,cs=0;const m=a=>a.reduce((s,v)=>s+v,0)/n;const my=m(y),m1=m(x1),m2=m(x2);let s11=0,s22=0,s12=0,s1y=0,s2y=0;for(let i=0;i<n;i++){const a=x1[i]-m1,b=x2[i]-m2,c=y[i]-my;s11+=a*a;s22+=b*b;s12+=a*b;s1y+=a*c;s2y+=b*c;}
 const det=s11*s22-s12*s12,b1=(s22*s1y-s12*s2y)/det,b2=(s11*s2y-s12*s1y)/det,al=my-b1*m1-b2*m2;let se=0;for(let i=0;i<n;i++)se+=(y[i]-al-b1*x1[i]-b2*x2[i])**2;const s2=se/(n-3);const va=s2*(1/n+(m1*m1*s22+m2*m2*s11-2*m1*m2*s12)/det);return{b1:+b1.toFixed(2),b2:+b2.toFixed(2),alphaYr:+(al*25200).toFixed(2),t:+(al/Math.sqrt(va)).toFixed(2)};}
const C=Q.cal(),cs=Q.cash(),idx=new Map();C.forEach((d,t)=>idx.set(d,t));
const ex=r=>Array.from(r.r,(v,i)=>v-cs[idx.get(r.d[i])]);
for(const from of [F,20000101]){const m=Q.run(L.build({syms,scores:[{kind:'mom'}],frac:.2}),{from}),e=Q.run(B,{from}),hv=Q.run(L.build({syms,scores:[{kind:'lowvol'}],frac:.2,bottom:true}),{from});
 console.log('from',from,'mom top0.2 on EW + hi-vol quintile:',JSON.stringify(reg2(ex(m),ex(e),ex(hv))));}
// 2) winners minus losers spread (dollar neutral, each side top/bottom quintile)
{const Wt=L.build({syms,scores:[{kind:'mom'}],frac:.2}),Wb=L.build({syms,scores:[{kind:'mom'}],frac:.2,bottom:true});const W={};for(const s of syms){W[s]=new Float64Array(C.length);for(let t=0;t<C.length;t++)W[s][t]=Wt[s][t]-Wb[s][t];}
 const r=Q.run(W,{from:F,financing:false});console.log('winners minus losers (no cash):',Q.fmt(Q.stats(r.r)));for(const [a,b] of [[19820101,19991231],[20000101,20071231],[20080101,20161231]]){const rr=[];for(let i=0;i<r.r.length;i++)if(r.d[i]>=a&&r.d[i]<=b)rr.push(r.r[i]);const s=Q.stats(Float64Array.from(rr));console.log('   ',a,b,s.cagr+'%/yr','Sh',s.sharpe,'t',s.t,'DD',s.maxdd);}}
// 3) modes: tranche vs month-end vs fixed 21-day offsets vs daily hysteresis; 2x cost; 1-day delay
const base={syms,scores:[{kind:'mom'}],N:10};
const show=(nm,p,o={})=>{const x=L.rep(nm,L.build(p),B,{from:F,...o});console.log(x.line);Q.logTrial('xsec','stocks '+nm,{p:{...p,syms:undefined},o},x.st);return x;};
console.log('--- modes, N=10');show('tranche21',base);show('tranche21 2x cost',base,{cm:2});show('tranche21 delay1',{...base,delay:1});show('tranche21 delay5',{...base,delay:5});show('month-end',{...base,mode:'month'});show('month-end 2x',{...base,mode:'month'},{cm:2});
let offs=[];for(const off of [0,4,8,12,16,20]){const x=L.rep('every21 off'+off,L.build({...base,mode:'every',off}),B,{from:F});offs.push(`${off}:${x.al.alphaYr}(${x.al.t})`);}console.log('every-21-days by offset, alpha (t):',offs.join('  '));
for(const buf of [0,3,5,10]){show(`daily hyst enter<=10 exit>${10+buf}`,{...base,mode:'hyst',buf});}
show('daily hyst buf5 2x cost',{...base,mode:'hyst',buf:5},{cm:2});show('daily hyst buf5 delay1',{...base,mode:'hyst',buf:5,delay:1});
