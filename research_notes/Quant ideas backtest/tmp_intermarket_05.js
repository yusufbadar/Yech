// Group B: what predicts bonds? Targets: VUSTX (long treasuries fund, 1986+), VFITX (intermediate, 1991+), TLT, IEF (2002+).
const L=require('./tmp_intermarket_lib.js');const {Q,X,ratio,diff,above,below,up,down,not,ev,bin,delay,T}=L;
const tnx=X('^TNX'),irx=X('^IRX'),tyx=X('^TYX'),slope=diff('^TNX','^IRX');
const lagx=s=>delay(X(s),1); // futures / dollar index are stamped a day early on some days: use yesterday's value
const hg=lagx('HG=F'),cl=lagx('CL=F'),gc=lagx('GC=F');const hggc=new Float64Array(T);for(let t=0;t<T;t++)hggc[t]=hg[t]/gc[t];
const sl=k=>bin(t=>slope[t]===slope[t]?slope[t]>k:NaN);
const sigs={
 slope_gt0:sl(0),slope_gt1:sl(1),slope_gt1p5:sl(1.5),slope_gt2:sl(2),slope_gt2p5:sl(2.5),
 slope_above_avg500:above(slope,500),slope_above_avg1250:above(slope,1250),
 tbill_down250:down(irx,250),tbill_down120:down(irx,120),tbill_down60:down(irx,60),
 tnx_down250:down(tnx,250),tnx_down120:down(tnx,120),tnx_down60:down(tnx,60),tnx_down20:down(tnx,20),
 stocks_below200:below(X('VFINX'),200),stocks_down120:down(X('VFINX'),120),stocks_down20:down(X('VFINX'),20),
 stocks_above200:above(X('VFINX'),200),
 hy_below200:below(X('VWEHX'),200),
 copper_down60:down(hg,60),copper_down120:down(hg,120),copper_down250:down(hg,250),
 cugold_down60:down(hggc,60),cugold_down120:down(hggc,120),cugold_down250:down(hggc,250),cugold_below200:below(hggc,200),
 oil_down60:down(cl,60),oil_down120:down(cl,120),oil_down250:down(cl,250),
};
for(const sym of ['VUSTX','VFITX','TLT','IEF']){console.log('=== '+sym);for(const k in sigs)ev(k,{},sigs[k],sym,{from:sym==='VUSTX'?19870601:0});}
