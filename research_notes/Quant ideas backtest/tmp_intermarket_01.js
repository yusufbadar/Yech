// First scan: standard-form signals, long history. Target = VFINX (S&P 500 fund, since 1980) and SPY.
const L=require('./tmp_intermarket_lib.js');const {Q,X,ratio,diff,above,below,up,down,not,ev}=L;
const tnx=X('^TNX'),irx=X('^IRX'),dxy=X('DX-Y.NYB');
const slope=diff('^TNX','^IRX');
const sigs={
 curve_pos:L.bin(t=>slope[t]===slope[t]?slope[t]>0:NaN),
 curve_gt1:L.bin(t=>slope[t]===slope[t]?slope[t]>1:NaN),
 curve_steepening250:up(slope,250),
 tbill_below250:below(irx,250),
 tbill_down250:down(irx,250),
 tnx_below250:below(tnx,250),
 tnx_below120:below(tnx,120),
 tnx_down60:down(tnx,60),
 tnx_down20:down(tnx,20),
 dxy_below200:below(dxy,200),
 dxy_above200:above(dxy,200),
 hy_above200:above(X('VWEHX'),200),
 hy_above100:above(X('VWEHX'),100),
 hy_above50:above(X('VWEHX'),50),
 hyVsCorp_above200:above(ratio('VWEHX','VWESX'),200),
 hyVsCorp_above100:above(ratio('VWEHX','VWESX'),100),
 small_above200:above(ratio('NAESX','VFINX'),200),
 small_above100:above(ratio('NAESX','VFINX'),100),
 small_below200:below(ratio('NAESX','VFINX'),200),
 lt_bond_above200:above(X('VUSTX'),200),
 lt_bond_up250:up(X('VUSTX'),250),
 corp_above200:above(X('VWESX'),200),
 intl_above200:above(X('VTRIX'),200),
 n225_above200:above(X('^N225'),200),
 ftse_above200:above(X('^FTSE'),200),
 own_above200:above(X('VFINX'),200),
};
for(const sym of ['VFINX']){for(const k in sigs){ev(k,{},sigs[k],sym,{from:19810601});}}
console.log('--- same, common window 1993-02 on SPY');
for(const k in sigs){ev(k,{},sigs[k],'SPY',{from:19930301});}
