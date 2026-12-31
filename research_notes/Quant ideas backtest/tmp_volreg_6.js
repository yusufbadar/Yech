const L=require('./tmp_volreg_lib.js');const {Q,C,T,A}=L;
const run=(name,p,w,sym,from,opt)=>L.ev('volreg',name,p,{[sym]:w},sym,from,opt);
const ratio=(a,b)=>{const x=A(a).x,y=A(b).x,r=new Float64Array(T);for(let t=0;t<T;t++)r[t]=x[t]/y[t];return r;};
const vix=A('^VIX').x,v3=A('^VIX3M').x;
const sig=(sym)=>{const rH=ratio('HYG','IEF'),mH=Q.sma(rH,200),rF=ratio('VWEHX','VFITX'),mF=Q.sma(rF,200),rL=ratio('LQD','IEF'),mL=Q.sma(rL,200),rv20=L.rv(A(sym).x,20);
 return{cr:L.bin(t=>rH[t]>mH[t]),crF:L.bin(t=>rF[t]>mF[t]),crL:L.bin(t=>rL[t]>mL[t]),ts:L.bin(t=>vix[t]<v3[t]),vrp:L.bin(t=>rv20[t]<vix[t]+5),vt:Float64Array.from(rv20,v=>v>0?Math.min(1,15/v):0),vt2:Float64Array.from(rv20,v=>v>0?Math.min(2,15/v):0)};};
const comb=(f)=>{const w=new Float64Array(T);for(let t=0;t<T;t++)w[t]=f(t);return w;};
for(const sym of ['SPY','QQQ','IWM']){const s=sig(sym);const F=20080601;console.log('=====',sym,'common period from',F);
 run('cr(HYG/IEF>200)',{},s.cr,sym,F);run('crF(VWEHX/VFITX>200)',{},s.crF,sym,F);run('crL(LQD/IEF>200)',{},s.crL,sym,F);run('ts(VIX<VIX3M)',{},s.ts,sym,F);run('vrp(RV20<VIX+5)',{},s.vrp,sym,F);run('vt(15/RV20 cap1)',{},s.vt,sym,F);
 run('cr AND ts',{},comb(t=>s.cr[t]*s.ts[t]),sym,F);run('cr OR ts',{},comb(t=>Math.max(s.cr[t],s.ts[t])),sym,F);run('avg(cr,ts)',{},comb(t=>(s.cr[t]+s.ts[t])/2),sym,F);
 run('avg(cr,ts,vrp)',{},comb(t=>(s.cr[t]+s.ts[t]+s.vrp[t])/3),sym,F);run('2of3(cr,ts,vrp)',{},comb(t=>(s.cr[t]+s.ts[t]+s.vrp[t])>=2?1:0),sym,F);
 run('cr*vt',{},comb(t=>s.cr[t]*s.vt[t]),sym,F);run('cr AND vrp',{},comb(t=>s.cr[t]*s.vrp[t]),sym,F);run('cr OR vrp... (cr or ts) and vrp',{},comb(t=>Math.max(s.cr[t],s.ts[t])*s.vrp[t]),sym,F);
 run('avg(cr,crL)',{},comb(t=>(s.cr[t]+s.crL[t])/2),sym,F);
 const F2=sym==='SPY'?19940101:sym==='QQQ'?20000101:20010101;console.log('--- long period from',F2);
 run('crF',{},s.crF,sym,F2);run('vrp',{},s.vrp,sym,F2);run('vt',{},s.vt,sym,F2);run('crF AND vrp',{},comb(t=>s.crF[t]*s.vrp[t]),sym,F2);run('crF*vt',{},comb(t=>s.crF[t]*s.vt[t]),sym,F2);run('crF*vt2',{},comb(t=>s.crF[t]*s.vt2[t]),sym,F2);run('avg(crF,vrp)',{},comb(t=>(s.crF[t]+s.vrp[t])/2),sym,F2);run('vrp*vt',{},comb(t=>s.vrp[t]*s.vt[t]),sym,F2);
 run('half+half crF',{},comb(t=>.5+.5*s.crF[t]),sym,F2);}
