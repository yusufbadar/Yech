// node search.js  -> out/search.json : the whole pre-registered grid (PLAN.md), with placebos and the luck check.
// 6 panels x 15 settings x 2 long-only sides = 180 tests, plus the long-short version of each LAGGARD rule.
const fs=require('fs'),path=require('path'),L=require('./pairs_lib.js');
const P=L.P2,pi=L.periodIndex(P),PF=L.FADE,pif=L.periodIndex(PF);
const LUCK=[300,700,1100,1500,1900,2300],SLID=[300,700,1100,1500,1900];
const pk=s=>({disc:cut(s.per[0]),conf:cut(s.per[1]),all:cut(s.all)}),cut=p=>({n:p.n,t:+p.t.toFixed(3),m:+(p.m*1e4).toFixed(3),nTr:p.nTr,mTr:+((p.mTr||0)*1e4).toFixed(2),hold:+((p.hold||0)).toFixed(2)});
const rows=[],relF={};const t00=Date.now();
for(const panel of L.PANELS){const rel=L.relPieces(L.panelList(panel),P,pi);for(const[fam,N]of L.FAMN){
  const real=L.panelTrades(panel,fam,N),own=L.panelTrades(panel,fam,N,'own'),unrel=L.panelTrades(panel,fam,N,'unrel');
  const slid=SLID.map(sh=>L.panelTrades(panel,fam,N,'slid',sh));
  for(const side of['lag','lead'])for(const k of L.KS){const key=side+k,tr=real[key];const row={panel,fam,N,k,side};
   row.real=pk(L.score(tr,{P,pi}));                       // T1: next open, before cost (the pass/fail number)
   row.t0=pk(L.score(tr,{P,pi,lag:0}));                   // same close
   row.t2=pk(L.score(tr,{P,pi,lag:2}));                   // one bar late
   row.net1=pk(L.score(tr,{P,pi,cm:1}));row.net2=pk(L.score(tr,{P,pi,cm:2}));
   row.t2net2=pk(L.score(tr,{P,pi,lag:2,cm:2}));
   row.vsDip=pk(L.scoreCtrl(tr,panel,fam,N,P,pi));        // P1: excess over the same-sized drop with no partner
   row.own=pk(L.score(own[key],{P,pi}));                  // P1b: the plain dip rule itself
   row.unrel=pk(L.score(unrel[key],{P,pi}));              // P2a: least-correlated partner
   row.slid=slid.map(s=>pk(L.score(s[key],{P,pi})));      // P2b: true partner slid in time
   row.luck=LUCK.map(sh=>{const s=L.score(L.slideTrades(tr,sh),{P,pi});return[+s.per[0].t.toFixed(2),+s.per[1].t.toFixed(2)];});
   const fd=L.score(tr,{P:PF,pi:pif});row.fade=fd.per.map(cut);
   // Appendix 1 (measurement M): against the same list held equally, with its own luck runs and its own same-sized-drop control
   row.rel=pk(L.score(tr,{P,pi,rel}));row.relDip=pk(L.scoreCtrl(tr,panel,fam,N,P,pi,false,rel));row.relOwn=pk(L.score(own[key],{P,pi,rel}));row.relUnrel=pk(L.score(unrel[key],{P,pi,rel}));
   row.relSlid=slid.map(s=>pk(L.score(s[key],{P,pi,rel})));row.relLuck=LUCK.map(sh=>{const s=L.score(L.slideTrades(tr,sh),{P,pi,rel});return[+s.per[0].t.toFixed(2),+s.per[1].t.toFixed(2)];});
   row.relT2=pk(L.score(tr,{P,pi,rel,lag:2}));row.relNet2=pk(L.score(tr,{P,pi,rel,cm:2}));row.relDipPM=pk(L.scoreCtrl(tr,panel,fam,N,P,pi,true,rel)); // one bar late; after 2x cost; control per single market
   // the same-sized-drop control applied to the placebo partners: if they beat it too, beating it says nothing about the partner
   row.relDipUnrel=pk(L.scoreCtrl(unrel[key],panel,fam,N,P,pi,false,rel));row.relDipSlid=slid.map(s=>pk(L.scoreCtrl(s[key],panel,fam,N,P,pi,false,rel)));row.vsDipUnrel=pk(L.scoreCtrl(unrel[key],panel,fam,N,P,pi));
   row.relFade=L.score(tr,{P:PF,pi:pif,rel:relF[panel]||(relF[panel]=L.relPieces(L.panelList(panel),PF,pif))}).per.map(cut);
   if(side==='lag'){row.lsT2=pk(L.score(tr,{P,pi,ls:true,lag:2}));row.lsLuck=LUCK.map(sh=>{const s=L.score(L.slideTrades(tr,sh),{P,pi,ls:true});return[+s.per[0].t.toFixed(2),+s.per[1].t.toFixed(2)];});
    row.ls=pk(L.score(tr,{P,pi,ls:true}));row.lsNet1=pk(L.score(tr,{P,pi,ls:true,cm:1}));row.lsFade=L.score(tr,{P:PF,pi:pif,ls:true}).per.map(cut);}
   rows.push(row);}
  console.error(panel,fam,N,'done',((Date.now()-t00)/1000).toFixed(0)+'s');}}
// descriptive breakdowns for the reference rule (Z, N=60, k=2, LAGGARD) and its LEADER mirror
const brk={};
{const tr=L.panelTrades('B','Z',60);for(const side of['lag','lead']){const a=tr[side+'2'];brk['B '+side+' sector bought']=pk(L.score(a.filter(x=>x.Y==='SPY'),{P,pi}));brk['B '+side+' SPY bought']=pk(L.score(a.filter(x=>x.X==='SPY'),{P,pi}));}
 const g=L.panelTrades('G','Z',60);for(const side of['lag','lead']){const a=g[side+'2'];brk['G '+side+' corr<0.6']=pk(L.score(a.filter(x=>x.c<.6),{P,pi}));brk['G '+side+' corr 0.6-0.8']=pk(L.score(a.filter(x=>x.c>=.6&&x.c<.8),{P,pi}));brk['G '+side+' corr>=0.8']=pk(L.score(a.filter(x=>x.c>=.8),{P,pi}));}
 const all=L.panelTrades('ALL','Z',60).lag2,by={};for(const x of all){const key=x.X+' (partner '+x.Y+')';(by[key]=by[key]||[]).push(x);}brk.byPair={};for(const key in by)brk.byPair[key]=pk(L.score(by[key],{P,pi}));}
fs.mkdirSync(path.join(__dirname,'out'),{recursive:true});fs.writeFileSync(path.join(__dirname,'out','search.json'),JSON.stringify({made:'search.js',periods:P,fade:PF,luckShifts:LUCK,slidShifts:SLID,rows,brk}));
console.log('rows',rows.length,'seconds',((Date.now()-t00)/1000).toFixed(0));
