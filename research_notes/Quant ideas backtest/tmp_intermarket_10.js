// Does the curve signal (and copper/gold) add anything to the plain 200-day trend? Quadrant table of next-day S&P 500 returns (fund, close to close, signal known 1 day before).
const L=require('./tmp_intermarket_lib.js');const {Q,X,ratio,diff,above,below,up,down,not,ev,bin,delay,T,C,per,z0}=L;
const slope=diff('^TNX','^IRX');const lagx=s=>delay(X(s),1);const hg=lagx('HG=F'),gc=lagx('GC=F');const hggc=new Float64Array(T);for(let t=0;t<T;t++)hggc[t]=hg[t]/gc[t];
const cs=Q.cash();
function quad(name,A,B,sym,from,to=99999999){const x=X(sym);const cell={};for(let t=1;t<T-2;t++){if(C[t]<from||C[t]>to)continue;const a=A[t],b=B[t];if(!(a===a&&b===b)||!(x[t+2]>0&&x[t+1]>0))continue;const k=a+''+b;const r=x[t+2]/x[t+1]-1-cs[t+2];(cell[k]=cell[k]||[]).push(r);}
 let o=name+' '+sym+' '+from+': ';for(const k of ['11','10','01','00']){const v=cell[k]||[];const n=v.length;let m=0,q=0;for(const r of v){m+=r;q+=r*r;}m/=n;const sd=Math.sqrt(q/n-m*m);o+=`[A${k[0]} B${k[1]}] n ${n} ex.ret ${(m*252*100).toFixed(1)}%/yr vol ${(sd*Math.sqrt(252)*100).toFixed(0)} t ${(m/sd*Math.sqrt(n)).toFixed(1)}  `;}console.log(o);}
const tr=above(X('VFINX'),200),fl=down(slope,250),cg=up(hggc,250);
console.log('A = S&P above its 200-day average, B = curve flatter than 250 days ago');
quad('trend x flatten',tr,fl,'VFINX',19810601);quad('trend x flatten',tr,fl,'VFINX',19810601,19991231);quad('trend x flatten',tr,fl,'VFINX',20000101,20071231);quad('trend x flatten',tr,fl,'VFINX',20080101);
console.log('A = S&P above its 200-day average, B = copper/gold higher than 250 days ago');
quad('trend x cugold',tr,cg,'VFINX',20010901);quad('trend x cugold',tr,cg,'VFINX',20010901,20081231);quad('trend x cugold',tr,cg,'VFINX',20090101);
console.log('A = curve flatter, B = copper/gold higher');quad('flatten x cugold',fl,cg,'VFINX',20010901);
// yearly table of the flatten rule vs hold
const e=ev('flatten_250',{},fl,'VFINX',{from:19810601,quiet:true,nolog:true});const yr={};for(let i=0;i<e.r.r.length;i++){const y=Math.floor(e.r.d[i]/10000);yr[y]=yr[y]||[1,1,0,0];yr[y][0]*=1+e.r.r[i];yr[y][1]*=1+e.h.r[i];}
let o='';for(const y in yr)o+=`${y}:${((yr[y][0]-1)*100).toFixed(0)}/${((yr[y][1]-1)*100).toFixed(0)} `;console.log('year rule/hold % : '+o);
