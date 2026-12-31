// Gold when the 10-year yield has fallen: neighbours, other metals, sub-periods, other yield measures.
const L=require('./tmp_intermarket_lib.js');const {Q,X,ratio,diff,above,below,up,down,not,ev,bin,delay,T}=L;
const P=[[19860101,19991231],[20000101,20071231],[20080101,20121231],[20130101,20161231]];
const tnx=X('^TNX'),fvx=X('^FVX'),tyx=X('^TYX'),irx=X('^IRX');
function row(name,sig,syms,opt={}){let s=name.padEnd(18);for(const sym of syms){const e=ev(name,{},sig,sym,{quiet:true,...opt});s+=` | ${sym} ${e.s.sharpe.toFixed(2)}/${e.hs.sharpe.toFixed(2)} t${e.al.t.toFixed(1).padStart(5)}`;}console.log(s);}
const G=['GLD','SLV','GDX','FSAGX'];
console.log('Sharpe rule/hold and alpha t. GLD 2004+, SLV 2006+, GDX 2006+, FSAGX 1986+');
for(const k of [20,40,60,80,100,120,150,180,200,250])row('tnx_down_'+k,down(tnx,k),G);
for(const k of [50,100,150,200,250])row('tnx_below_avg'+k,below(tnx,k),G);
for(const k of [60,120])row('fvx_down_'+k,down(fvx,k),G);
for(const k of [60,120])row('tyx_down_'+k,down(tyx,k),G);
for(const k of [60,120])row('ief_up_'+k,up(X('IEF'),k),G);
for(const k of [60,120])row('tip_up_'+k,up(X('TIP'),k),G);
console.log('--- sub-periods, tnx_down_120 and tnx_down_60');
for(const k of [60,120])for(const sym of ['GLD','FSAGX']){const e=ev('x',{},down(tnx,k),sym,{quiet:true,nolog:true});const h=Q.byPeriod(e.h,P),r=Q.byPeriod(e.r,P);console.log(k,sym,r.map((p,i)=>p.sharpe!==undefined?`${String(p.from).slice(0,4)}-${String(p.to).slice(0,4)} ${p.sharpe}/${h[i].sharpe} (${p.cagr}%/${h[i].cagr}%)`:'').join('  '));}
console.log('--- gold futures front price as a longer gold proxy (signal only, not a return): mean next-day return of GC=F when on vs off');
{const gc=X('GC=F'),ok=L.A('GC=F').ok;for(const k of [60,120]){const s=down(tnx,k);let a=0,na=0,b=0,nb=0;for(let t=300;t<T-3;t++){if(!(gc[t+2]>0&&gc[t+3]>0)||s[t]!==s[t])continue;const r=gc[t+3]/gc[t+2]-1;if(Math.abs(r)>.2)continue;if(s[t]){a+=r;na++;}else{b+=r;nb++;}}console.log(k,'on',(a/na*252*100).toFixed(1)+'%/yr',na,'off',(b/nb*252*100).toFixed(1)+'%/yr',nb);}}
