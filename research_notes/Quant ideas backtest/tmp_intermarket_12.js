// Composite of three intermarket votes for stocks: curve flatter than a year ago, semis leading, copper/gold higher than a year ago.
const L=require('./tmp_intermarket_lib.js');const {Q,X,ratio,diff,above,below,up,down,not,ev,bin,delay,T,C,per,z0}=L;
const lagx=s=>delay(X(s),1);const slope=diff('^TNX','^IRX');const hg=lagx('HG=F'),gc=lagx('GC=F');const hggc=new Float64Array(T);for(let t=0;t<T;t++)hggc[t]=hg[t]/gc[t];
const v1=down(slope,250),v2=above(ratio('SMH','SPY'),200),v3=up(hggc,250);
const vote=(arr,need)=>{const w=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++){let s=0,ok=true;for(const a of arr){if(!(a[t]===a[t])){ok=false;break;}s+=a[t];}if(ok)w[t]=need?(s>=need?1:0):s/arr.length;}return w;};
const P=[[20010901,20071231],[20080101,20121231],[20130101,20161231]];
function row(name,sig,sym,from){const e=ev(name,{},sig,sym,{quiet:true,from});const trend=Q.run({[sym]:z0(above(X(sym),200))},{from:e.from});const at=Q.alpha(e.r,trend);
 console.log(`${name.padEnd(22)} ${sym} ${e.from} ${Q.fmt(e.s)} | hold ${e.hs.cagr}% Sh ${e.hs.sharpe} dd ${e.hs.maxdd} | a ${e.al.alphaYr} t ${e.al.t} b ${e.al.beta} | 2x ${e.r2.sharpe} | x${e.r.exposure.toFixed(2)} to ${e.r.turnover.toFixed(1)} | own200 Sh ${Q.stats(trend).sharpe}, alpha vs own200 ${at.alphaYr} t ${at.t} || ${per(e.r,P)}`);return e;}
for(const sym of ['SPY','QQQ','IWM','EEM','EFA']){console.log('== '+sym+' hold: '+per(Q.hold(sym,{from:20010901}),P));
 row('votes/3',vote([v1,v2,v3]),sym,20010901);row('2 of 3',vote([v1,v2,v3],2),sym,20010901);row('any 1 of 3',vote([v1,v2,v3],1),sym,20010901);row('curve+semis /2',vote([v1,v2]),sym,20010901);row('curve+cugold /2',vote([v1,v3]),sym,20010901);row('semis+cugold /2',vote([v2,v3]),sym,20010901);}
// signal overlap
let n=0,c12=0,c13=0,c23=0;for(let t=0;t<T;t++){if(C[t]<20010901||!(v1[t]===v1[t]&&v2[t]===v2[t]&&v3[t]===v3[t]))continue;n++;c12+=v1[t]===v2[t];c13+=v1[t]===v3[t];c23+=v2[t]===v3[t];}console.log('agreement share: curve-semis',(c12/n).toFixed(2),'curve-cugold',(c13/n).toFixed(2),'semis-cugold',(c23/n).toFixed(2));
