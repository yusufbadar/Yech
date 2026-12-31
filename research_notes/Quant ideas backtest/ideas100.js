// 105 ideas, each written as text + code together. `node ideas100.js list` prints the list (done BEFORE the first run). `node ideas100.js` tests them on dev data.
const Q=require('./yq.js');const C=Q.cal(),T=C.length;const A=s=>Q.aligned(s);const {washout}=require('./fam/mine.js');
const dret=a=>{const r=new Float64Array(T).fill(NaN);for(let t=1;t<T;t++)r[t]=a.x[t]/a.x[t-1]-1;return r;};
const memo={};const M=(k,f)=>memo[k]||(memo[k]=f());
const r1=s=>M('r'+s,()=>dret(A(s))),vol=s=>M('v'+s,()=>Q.std(r1(s),60)),ru=s=>M('u'+s,()=>{const r=r1(s),v=vol(s),o=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++)o[t]=r[t]/v[t];return o;});
const rn=(s,n)=>M('n'+s+n,()=>Q.ret(A(s).x,n)),run_=(s,n)=>M('nu'+s+n,()=>{const r=rn(s,n),v=vol(s),o=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++)o[t]=r[t]/(v[t]*Math.sqrt(n));return o;});
const ibs=s=>M('i'+s,()=>{const a=A(s),r=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++){const g=a.h[t]-a.l[t];if(a.ok[t]&&g>0)r[t]=(a.x[t]-a.l[t])/g;}return r;});
const sma=(s,n)=>M('m'+s+n,()=>Q.sma(A(s).x,n)),hiN=(s,n)=>M('h'+s+n,()=>Q.hi(A(s).x,n)),loN=(s,n)=>M('l'+s+n,()=>Q.lo(A(s).x,n));
const volu=s=>M('vo'+s,()=>{const D=Q.load(s),m=new Map();for(let i=0;i<D.n;i++)m.set(D.d[i],D.v[i]);const v=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++)if(m.has(C[t]))v[t]=m.get(C[t]);const a=Q.sma(v,20),o=new Float64Array(T).fill(NaN);for(let t=1;t<T;t++)o[t]=v[t]/a[t-1];return o;});
const ratio=(a,b)=>M('q'+a+b,()=>{const x=A(a).x,y=A(b).x,o=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++)o[t]=x[t]/y[t];return o;});
// rk(a,n)[t] = share of the previous n values that are below a[t] (0..1)
const rk=(key,a,n=250)=>M('k'+key+n,()=>{const o=new Float64Array(T).fill(NaN);for(let t=n;t<T;t++){if(a[t]!==a[t])continue;let b=0,k=0;for(let j=t-n;j<t;j++)if(a[j]===a[j]){k++;if(a[j]<a[t])b++;}if(k>=n*.8)o[t]=b/k;}return o;});
const chg=(key,a,n)=>M('c'+key+n,()=>Q.ret(a,n));
const SECT='XLF XLK XLE XLV XLI XLP XLY XLU XLB'.split(' ');const W=washout();
const cntS=(t,f)=>{let k=0;for(const s of SECT)if(f(s,t))k++;return k;};
const range=s=>M('g'+s,()=>{const a=A(s),o=new Float64Array(T);for(let t=0;t<T;t++)o[t]=a.h[t]-a.l[t];return o;}),avgRange=s=>M('ag'+s,()=>Q.sma(range(s),20));
const dow=new Int8Array(T),dom=new Int8Array(T),tdm=new Int16Array(T),left=new Int16Array(T),mon=new Int8Array(T);
for(let t=0;t<T;t++){const y=Math.floor(C[t]/10000),m=Math.floor(C[t]/100)%100,d=C[t]%100;dow[t]=new Date(Date.UTC(y,m-1,d)).getUTCDay();dom[t]=d;mon[t]=m;tdm[t]=t&&Math.floor(C[t-1]/100)===Math.floor(C[t]/100)?tdm[t-1]+1:1;}
for(let t=T-1;t>=0;t--)left[t]=t<T-1&&Math.floor(C[t+1]/100)===Math.floor(C[t]/100)?left[t+1]+1:0;
const spy=A('SPY'),vix=A('^VIX');const S='SPY';
const since=(f)=>{const o=new Int32Array(T);for(let t=1;t<T;t++)o[t]=f(t)?o[t-1]+1:0;return o;};
const below200=since(t=>spy.x[t]<sma(S,200)[t]),above200=since(t=>spy.x[t]>=sma(S,200)[t]);
const rv20=M('rv',()=>{const s=Q.std(r1(S),20),o=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++)o[t]=s[t]*Math.sqrt(252)*100;return o;});
const vrp=M('vrp',()=>{const o=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++)o[t]=vix.x[t]-rv20[t];return o;});
const sectDisp=M('sd',()=>{const o=new Float64Array(T).fill(NaN);for(let t=1;t<T;t++){let s=0,q=0,k=0;for(const x of SECT){const r=r1(x)[t];if(r===r){s+=r;q+=r*r;k++;}}if(k===9){const m=s/k;o[t]=Math.sqrt(q/k-m*m);}}return o;});
const corrSB=M('csb',()=>{const a=r1(S),b=r1('TLT'),o=new Float64Array(T).fill(NaN);for(let t=20;t<T;t++){let sa=0,sb=0,k=0;for(let j=t-19;j<=t;j++)if(a[j]===a[j]&&b[j]===b[j]){sa+=a[j];sb+=b[j];k++;}if(k<18)continue;sa/=k;sb/=k;let xy=0,xx=0,yy=0;for(let j=t-19;j<=t;j++)if(a[j]===a[j]&&b[j]===b[j]){xy+=(a[j]-sa)*(b[j]-sb);xx+=(a[j]-sa)**2;yy+=(b[j]-sb)**2;}o[t]=xy/Math.sqrt(xx*yy);}return o;});
const curve=M('cv',()=>{const a=A('^TNX').x,b=A('^IRX').x,o=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++)o[t]=a[t]-b[t];return o;});
const dcurve=M('dcv',()=>{const o=new Float64Array(T).fill(NaN);for(let t=20;t<T;t++)o[t]=curve[t]-curve[t-20];return o;});
const mtd=M('mtd',()=>{const o=new Float64Array(T).fill(NaN);let base=NaN;for(let t=1;t<T;t++){if(tdm[t]===1)base=spy.x[t-1];o[t]=spy.x[t]/base-1;}return o;});
const dd250=M('dd',()=>{const h=hiN(S,250),o=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++)o[t]=spy.x[t]/h[t]-1;return o;});
const upDays=(s,n)=>M('ud'+s+n,()=>{const r=r1(s),o=new Int8Array(T);for(let t=n;t<T;t++){let k=0;for(let j=0;j<n;j++)if(r[t-j]>0)k++;o[t]=k;}return o;});
const avgIbsS=M('ais',()=>{const o=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++){let s=0,k=0;for(const x of SECT){const i=ibs(x)[t];if(i===i){s+=i;k++;}}if(k===9)o[t]=s/9;}return o;});
const above10=M('a10',()=>{const o=new Int8Array(T);for(let t=0;t<T;t++)o[t]=cntS(t,(s,t)=>A(s).x[t]>sma(s,10)[t]);return o;});
const above200S=M('a200',()=>{const o=new Int8Array(T);for(let t=0;t<T;t++)o[t]=cntS(t,(s,t)=>A(s).x[t]>sma(s,200)[t]);return o;});
const defLead=M('dl',()=>{const o=new Float64Array(T).fill(NaN);for(let t=20;t<T;t++)o[t]=(rn('XLU',20)[t]+rn('XLP',20)[t])-(rn('XLY',20)[t]+rn('XLK',20)[t]);return o;});
const quiet10=since(t=>Math.abs(r1(S)[t])<.01);
const rawV=(()=>{const D=Q.load('SPY'),m=new Map();for(let i=0;i<D.n;i++)m.set(D.d[i],D.v[i]);const v=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++)if(m.has(C[t]))v[t]=m.get(C[t]);return v;})();
const I=[];const idea=(id,text,tgt,k,from,f)=>I.push({id,text,tgt,k,from,f});
const F0=19940301,FS=19991201;
// ---------- A: agreement and breadth
idea('A01','Washout day and VIX up more than 10% the same day',S,3,FS,t=>W[t]&&r1('^VIX')[t]>.10);
idea('A02','Washout day on volume 1.5x the 20-day average or more',S,3,FS,t=>W[t]&&volu(S)[t]>=1.5);
idea('A03','Washout day on below-average volume',S,3,FS,t=>W[t]&&volu(S)[t]<1);
idea('A04','Deep washout: the 9 sectors close on average in the bottom 10% of their range',S,3,FS,t=>avgIbsS[t]<.1);
idea('A05','Narrow selling: SPY down more than half a normal day, yet 3 or more sectors close up',S,5,FS,t=>ru(S)[t]<-.5&&cntS(t,(s,t)=>r1(s)[t]>0)>=3);
idea('A06','Narrow rally: SPY up more than half a normal day, yet 4 or more sectors close down',S,5,FS,t=>ru(S)[t]>.5&&cntS(t,(s,t)=>r1(s)[t]<0)>=4);
idea('A07','Sectors scatter: spread between sector returns in the top 10% of the last year',S,5,FS,t=>rk('sd',sectDisp)[t]>.9);
idea('A08','Sectors move as one: spread between sector returns in the bottom 10% of the last year',S,5,FS,t=>rk('sd',sectDisp)[t]<.1);
idea('A09','Breadth thrust: 2 or fewer sectors above their 10-day average, then 8 or more within 10 days',S,20,FS,t=>{if(above10[t]<8)return false;for(let j=1;j<=10;j++)if(above10[t-j]<=2)return true;return false;});
idea('A10','All 9 sectors above their 200-day average',S,20,FS,t=>above200S[t]===9);
idea('A11','2 or fewer sectors above their 200-day average',S,20,FS,t=>above200S[t]<=2);
idea('A12','Defensive leadership: utilities + staples beat tech + discretionary over 20 days by a top-10% margin',S,20,FS,t=>rk('dl',defLead)[t]>.9);
idea('A13','Cyclical leadership: the same margin in the bottom 10%',S,20,FS,t=>rk('dl',defLead)[t]<.1);
idea('A14','Only the defensives wash out: XLU, XLP, XLV close in their bottom 20% while SPY closes in its top half',S,5,FS,t=>ibs('XLU')[t]<.2&&ibs('XLP')[t]<.2&&ibs('XLV')[t]<.2&&ibs(S)[t]>.5);
idea('A15','Financials crack first: XLF 5-day move below -2 normal units while SPY is up over 5 days',S,10,FS,t=>run_('XLF',5)[t]<-2&&rn(S,5)[t]>0);
idea('A16','Chips lead: SMH/SPY at a 60-day high','QQQ',20,20010901,t=>ratio('SMH',S)[t]>=Q.hi(ratio('SMH',S),60)[t]);
idea('A17','Chips crack: SMH/SPY at a 60-day low while QQQ is within 3% of its 60-day high','QQQ',20,20010901,t=>ratio('SMH',S)[t]<=Q.lo(ratio('SMH',S),60)[t]&&A('QQQ').x[t]>=hiN('QQQ',60)[t]*.97);
idea('A18','Calm washout: washout day with SPY above its 200-day average and VIX under 20',S,3,FS,t=>W[t]&&spy.x[t]>sma(S,200)[t]&&vix.x[t]<20);
idea('A19','Third washout day within 10 days',S,10,FS,t=>{if(!W[t])return false;let k=0;for(let j=0;j<10;j++)if(W[t-j])k++;return k>=3;});
idea('A20','Confirmed turn: the day after a washout, 7 of 9 sectors close in their top 20%',S,5,FS,t=>W[t-1]&&cntS(t,(s,t)=>ibs(s)[t]>.8)>=7);
// ---------- B: volatility
const ts=ratio('^VIX','^VIX3M'),FV=20070901;
idea('B01','VIX above 3-month VIX (near-term fear higher than later fear)',S,5,FV,t=>ts[t]>1);
idea('B02','VIX drops back below 3-month VIX after 3+ days above',S,20,FV,t=>ts[t]<1&&ts[t-1]>1&&ts[t-2]>1&&ts[t-3]>1);
idea('B03','VIX below 80% of 3-month VIX (very calm front)',S,20,FV,t=>ts[t]<.8);
idea('B04','VIX jumps more than 15% in a day',S,5,F0,t=>r1('^VIX')[t]>.15);
idea('B05','VIX falls more than 10% in a day',S,5,F0,t=>r1('^VIX')[t]<-.10);
idea('B06','VIX at a 250-day low',S,20,F0,t=>vix.x[t]<=loN('^VIX',250)[t]);
idea('B07','VIX 25% above its 10-day average while SPY is above its 200-day average',S,5,F0,t=>vix.x[t]>1.25*sma('^VIX',10)[t]&&spy.x[t]>sma(S,200)[t]);
idea('B08','VVIX in its top 10% of the year while VIX is below its yearly middle',S,10,20080601,t=>rk('vv',A('^VVIX').x)[t]>.9&&rk('vx',vix.x)[t]<.5);
idea('B09','Insurance cheap: VIX minus 20-day realized volatility in the bottom 10% of the year',S,20,F0,t=>rk('vrp',vrp)[t]<.1);
idea('B10','Insurance dear: VIX minus 20-day realized volatility in the top 10% of the year',S,20,F0,t=>rk('vrp',vrp)[t]>.9);
idea('B11','VIX falls 3 days running while SPY also falls over those 3 days',S,5,F0,t=>upDays('^VIX',3)[t]===0&&rn(S,3)[t]<0);
idea('B12','VIX rises 3 days running while SPY also rises over those 3 days',S,5,F0,t=>upDays('^VIX',3)[t]===3&&rn(S,3)[t]>0);
idea('B13','9-day VIX more than 10% above VIX',S,3,20120101,t=>ratio('^VIX9D','^VIX')[t]>1.1);
idea('B14','VIX closes back under 30 after closing above it',S,20,F0,t=>vix.x[t]<30&&vix.x[t-1]>=30);
idea('B15','SPY 10-day realized volatility at a 250-day low',S,10,F0,t=>{const s=M('rv10',()=>Q.std(r1(S),10));return s[t]<=Q.lo(s,250)[t];});
idea('B16','Fear spike rejected: VIX trades 10% above yesterday\'s close but closes below it',S,3,F0,t=>vix.h[t]>1.1*vix.x[t-1]&&vix.x[t]<vix.x[t-1]);
idea('B17','Tech fear jumps: VXN/VIX 5-day change in the top 5% of the year','QQQ',5,20020601,t=>rk('vxr5',chg('vxr',ratio('^VXN','^VIX'),5))[t]>.95);
// ---------- C: across markets
const FT=20030901,FG=20051201;
idea('C01','Stocks and long bonds both jump: TLT up 1.5+ normal days and SPY up',S,5,FT,t=>ru('TLT')[t]>1.5&&r1(S)[t]>0);
idea('C02','Gold up 1.5+ normal days while SPY is down 1+',S,5,FG,t=>ru('GLD')[t]>1.5&&ru(S)[t]<-1);
idea('C03','Gold down 1.5+ normal days while the dollar is up 1+','GLD',5,FG,t=>ru('GLD')[t]<-1.5&&ru('DX-Y.NYB')[t]>1);
idea('C04','Oil down 2+ normal days',S,5,20011001,t=>ru('CL=F')[t]<-2);
idea('C05','Oil down 2+ normal days','XLE',5,20011001,t=>ru('CL=F')[t]<-2);
idea('C06','Copper at a 60-day high',S,20,20011001,t=>A('HG=F').x[t]>=hiN('HG=F',60)[t]);
idea('C07','Copper against gold: 20-day change of the ratio in the bottom 10% of the year',S,20,20020101,t=>rk('cg',chg('cg',ratio('HG=F','GC=F'),20))[t]<.1);
idea('C08','Emerging markets lag: EEM/SPY at a 60-day low',S,20,20040901,t=>ratio('EEM',S)[t]<=Q.lo(ratio('EEM',S),60)[t]);
idea('C09','Yield curve steepens fast: 20-day change of 10-year minus 3-month yield in the top 10% of the year',S,20,F0,t=>rk('dcv',dcurve)[t]>.9);
idea('C10','10-year yield up 2+ normal units in 5 days',S,5,F0,t=>run_('^TNX',5)[t]>2);
idea('C11','10-year yield up 2+ normal units in 5 days','TLT',5,FT,t=>run_('^TNX',5)[t]>2);
idea('C12','10-year yield at a 250-day high','TLT',20,FT,t=>A('^TNX').x[t]>=hiN('^TNX',250)[t]);
idea('C13','Stocks and bonds moving together: 20-day correlation of SPY and TLT above +0.3',S,20,FT,t=>corrSB[t]>.3);
idea('C14','Dollar at a 60-day high','EEM',20,20040901,t=>A('DX-Y.NYB').x[t]>=hiN('DX-Y.NYB',60)[t]);
idea('C15','Japan down 2+ normal days while SPY closes up',S,3,F0,t=>ru('^N225')[t]<-2&&A('^N225').ok[t]&&r1(S)[t]>0);
idea('C16','Europe leads: DAX 5-day return minus SPY 5-day return in the top 10% of the year',S,5,F0,t=>rk('ge',M('ge',()=>{const o=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++)o[t]=rn('^GDAXI',5)[t]-rn(S,5)[t];return o;}))[t]>.9);
idea('C17','Stocks and long bonds both at 60-day highs on the same day',S,20,FT,t=>spy.x[t]>=hiN(S,60)[t]&&A('TLT').x[t]>=hiN('TLT',60)[t]);
idea('C18','Junk bonds fall 3 days running while SPY rises over those 3 days',S,5,20080601,t=>upDays('HYG',3)[t]===0&&rn(S,3)[t]>0);
idea('C19','Everything-up day: SPY, TLT and GLD all up more than half a normal day',S,5,FG,t=>ru(S)[t]>.5&&ru('TLT')[t]>.5&&ru('GLD')[t]>.5);
idea('C20','Yen surge: dollar-yen down 1.5+ normal days',S,5,19980101,t=>ru('USDJPY=X')[t]<-1.5&&A('USDJPY=X').ok[t]);
// ---------- D: price action
const rg=range(S),ag=avgRange(S),on=M('on',()=>{const o=new Float64Array(T).fill(NaN);for(let t=1;t<T;t++)o[t]=spy.o[t]/spy.x[t-1]-1;return o;}),idr=M('id',()=>{const o=new Float64Array(T).fill(NaN);for(let t=1;t<T;t++)o[t]=spy.x[t]/spy.o[t]-1;return o;});
idea('D01','3 down closes in a row, above the 200-day average',S,3,F0,t=>upDays(S,3)[t]===0&&spy.x[t]>sma(S,200)[t]);
idea('D02','Inside day right after a drop of 1+ normal day',S,3,F0,t=>spy.h[t]<spy.h[t-1]&&spy.l[t]>spy.l[t-1]&&ru(S)[t-1]<-1);
idea('D03','Outside day that closes above yesterday\'s high',S,5,F0,t=>spy.h[t]>spy.h[t-1]&&spy.l[t]<spy.l[t-1]&&spy.x[t]>spy.h[t-1]);
idea('D04','Close in the bottom 10% of the range on volume 1.5x average',S,3,F0,t=>ibs(S)[t]<.1&&volu(S)[t]>=1.5);
idea('D05','Down day that closes in the top 10% of its range',S,3,F0,t=>r1(S)[t]<0&&ibs(S)[t]>.9);
idea('D06','Gap up of 1+ normal day that closes below the open',S,3,F0,t=>on[t]>vol(S)[t-1]&&spy.x[t]<spy.o[t]);
idea('D07','New 250-day closing high',S,20,F0,t=>spy.x[t]>=hiN(S,250)[t]);
idea('D08','First close above the 200-day average after 20+ days below',S,20,F0,t=>spy.x[t]>=sma(S,200)[t]&&below200[t-1]>=20);
idea('D09','First close below the 200-day average after 60+ days above',S,20,F0,t=>spy.x[t]<sma(S,200)[t]&&above200[t-1]>=60);
idea('D10','More than 10% above the 200-day average',S,20,F0,t=>spy.x[t]>1.1*sma(S,200)[t]);
idea('D11','5-day drop of 2+ normal units, above the 200-day average',S,5,F0,t=>run_(S,5)[t]<-2&&spy.x[t]>sma(S,200)[t]);
idea('D12','5-day drop of 2+ normal units, below the 200-day average',S,5,F0,t=>run_(S,5)[t]<-2&&spy.x[t]<sma(S,200)[t]);
idea('D13','Up day on the lowest volume in 20 days',S,3,F0,t=>{if(!(r1(S)[t]>0))return false;const v=rawV;if(!(v[t]>0))return false;for(let j=1;j<20;j++)if(v[t-j]<=v[t])return false;return true;});
idea('D14','Range twice the 20-day average, close in the top half',S,5,F0,t=>rg[t]>2*ag[t-1]&&ibs(S)[t]>.5);
idea('D15','Range twice the 20-day average, close in the bottom half',S,5,F0,t=>rg[t]>2*ag[t-1]&&ibs(S)[t]<=.5);
idea('D16','Calm broken: first drop of 1%+ after 10+ days without a 1% move',S,5,F0,t=>r1(S)[t]<-.01&&quiet10[t-1]>=10);
idea('D17','Big reversal day: opens down 1+ normal day, then rallies 1+ from the open',S,5,F0,t=>on[t]<-vol(S)[t-1]&&idr[t]>vol(S)[t-1]);
idea('D18','Up 7 of the last 8 days',S,5,F0,t=>upDays(S,8)[t]>=7);
idea('D19','Closes above the previous day\'s high 3 days running',S,3,F0,t=>spy.x[t]>spy.h[t-1]&&spy.x[t-1]>spy.h[t-2]&&spy.x[t-2]>spy.h[t-3]);
idea('D20','20-day closing low that still closes in the top 30% of its range',S,5,F0,t=>spy.x[t]<=loN(S,20)[t]&&ibs(S)[t]>.7);
idea('D21','Last day of a month that lost more than 5%',S,20,F0,t=>left[t]===0&&mtd[t]<-.05);
idea('D22','First close 10% below the 250-day high (after 60 days without one)',S,20,F0,t=>{if(!(dd250[t]<=-.10))return false;for(let j=1;j<=60;j++)if(dd250[t-j]<=-.10)return false;return true;});
// ---------- E: calendar mixes
idea('E01','Turn of the month starts (5th-last day) with SPY BELOW its 20-day average',S,7,F0,t=>left[t]===4&&spy.x[t]<sma(S,20)[t]);
idea('E02','Turn of the month starts (5th-last day) with SPY ABOVE its 20-day average',S,7,F0,t=>left[t]===4&&spy.x[t]>=sma(S,20)[t]);
idea('E03','Friday drop of 1+ normal day (what does Monday do?)',S,1,F0,t=>dow[t]===5&&ru(S)[t]<-1);
idea('E04','Friday gain of 1+ normal day (what does Monday do?)',S,1,F0,t=>dow[t]===5&&ru(S)[t]>1);
idea('E05','Friday before options-expiry week',S,5,F0,t=>dow[t]===5&&dom[t]>=8&&dom[t]<=14);
idea('E06','Last trading day of a quarter',S,3,F0,t=>left[t]===0&&mon[t]%3===0);
idea('E07','First trading day of the month falls more than half a normal day',S,20,F0,t=>tdm[t]===1&&ru(S)[t]<-.5);
idea('E08','Monday close after 3 down days (turnaround Tuesday)',S,1,F0,t=>dow[t]===1&&upDays(S,3)[t]===0);
idea('E09','Month up more than 4% with 5 days left (rebalancers must sell stocks)',S,5,F0,t=>left[t]===4&&mtd[t]>.04);
idea('E10','Month down more than 4% with 5 days left (rebalancers must buy stocks)',S,5,F0,t=>left[t]===4&&mtd[t]<-.04);
// ---------- F: other things to trade
idea('F01','Metals agree: GLD closes in its bottom 10%, GDX and SLV in their bottom 20%','GLD',3,20070101,t=>ibs('GLD')[t]<.1&&ibs('GDX')[t]<.2&&ibs('SLV')[t]<.2);
idea('F02','Gold at a 60-day high on a day the dollar is also up','GLD',10,FG,t=>A('GLD').x[t]>=hiN('GLD',60)[t]&&r1('DX-Y.NYB')[t]>0);
idea('F03','Long bonds drop 2+ normal units in 5 days','TLT',5,FT,t=>run_('TLT',5)[t]<-2);
idea('F04','Flight to safety: TLT up on a day SPY drops 1.5+ normal days','TLT',5,FT,t=>r1('TLT')[t]>0&&ru(S)[t]<-1.5);
idea('F05','Energy agrees: XLE and USO both close in their bottom 20%','XLE',3,20070501,t=>ibs('XLE')[t]<.2&&ibs('USO')[t]<.2);
idea('F06','Inflation fear rising: TIP/IEF 20-day change in the top 10% of the year','GLD',20,FG,t=>rk('ti',chg('ti',ratio('TIP','IEF'),20))[t]>.9);
idea('F07','Emerging washout: EEM, FXI and EWZ all close in their bottom 20%','EEM',3,20051101,t=>ibs('EEM')[t]<.2&&ibs('FXI')[t]<.2&&ibs('EWZ')[t]<.2);
idea('F08','Small caps only: IWM closes in its bottom 10% while SPY closes above its bottom 30%','IWM',3,20010901,t=>ibs('IWM')[t]<.1&&ibs(S)[t]>.3);
idea('F09','Tech agrees: QQQ, XLK and SMH all close in their bottom 20%','QQQ',3,20010901,t=>ibs('QQQ')[t]<.2&&ibs('XLK')[t]<.2&&ibs('SMH')[t]<.2);
idea('F10','Bank stress: KRE and XLF close in their bottom 20% after XLF lost 5%+ in 5 days','XLF',5,20070901,t=>ibs('KRE')[t]<.2&&ibs('XLF')[t]<.2&&rn('XLF',5)[t]<-.05);
// ---------- G: single stocks, pooled over the stock list (excess over each stock's own normal)
const G=[];const stock=(id,text,k,f)=>G.push({id,text,k,f});
stock('G01','Stock gaps down 2%+ and closes in its bottom 20%, above its 200-day average, on a NON-washout day',3,(p,t)=>!W[t]&&p.o[t]/p.x[t-1]-1<-.02&&p.ib[t]<.2&&p.x[t]>p.m200[t]);
stock('G02','Stock up 5%+ on a washout day (strong on a weak day)',10,(p,t)=>W[t]&&p.r[t]>.05);
stock('G03','Stock at a 250-day high on a day SPY falls 1+ normal day',20,(p,t)=>p.x[t]>=p.h250[t]&&ru(S)[t]<-1);
stock('G04','Stock down 5%+ on a day SPY is up half a normal day or more',5,(p,t)=>p.r[t]<-.05&&ru(S)[t]>.5);
stock('G05','Stock closes in its bottom 20% three days running',3,(p,t)=>p.ib[t]<.2&&p.ib[t-1]<.2&&p.ib[t-2]<.2);
stock('G06','Stock volume 3x average with a close in the top 20% of its range',10,(p,t)=>p.vu[t]>=3&&p.ib[t]>.8);
if(process.argv[2]==='list'){for(const i of I)console.log(`${i.id}  ${i.text}. Then: next ${i.k} day${i.k>1?'s':''} of ${i.tgt}.`);for(const g of G)console.log(`${g.id}  ${g.text}. Then: next ${g.k} days of that stock against its own normal.`);process.exit(0);}
// ---------- testing
const fwd=(a,k)=>{const r=new Float64Array(T).fill(NaN);for(let t=0;t+k<T;t++)if(a.o[t+1]>0&&a.x[t+k]>0)r[t]=a.x[t+k]/a.o[t+1]-1;return r;};
const tst=E=>{const n=E.length;if(n<10)return{n,t:NaN};let s=0,q=0,w=0;for(const x of E){s+=x;q+=x*x;if(x>0)w++;}const m=s/n,sd=Math.sqrt(q/n-m*m);return{n,m,sd,win:w/n};};
function study(sig,tgt,k,from){const a=A(tgt),f=fwd(a,k);let bs=0,bn=0;const ev=[];let last=-1e9;for(let t=261;t<T;t++){if(C[t]<from||f[t]!==f[t])continue;bs+=f[t];bn++;if(sig[t]&&t-last>=k){ev.push([C[t],f[t]]);last=t;}}
 const base=bs/bn,tt=E=>{const s=tst(E.map(e=>e[1]));return s.n<10?NaN:(s.m-base)/(s.sd/Math.sqrt(s.n));};const s=tst(ev.map(e=>e[1])),mid=ev.length?ev[ev.length>>1][0]:0;
 return{n:ev.length,avg:s.m,base,win:s.win,t:tt(ev),t1:tt(ev.filter(e=>e[0]<mid)),t2:tt(ev.filter(e=>e[0]>=mid))};}
const OTH={SPY:['QQQ','IWM','DIA'],QQQ:['SPY','XLK','IWM'],IWM:['MDY','SPY','QQQ'],GLD:['SLV','GDX','GC=F'],TLT:['IEF','LQD','VUSTX'],EEM:['EFA','FXI','EWZ'],XLE:['XLB','USO','SPY'],XLF:['KRE','SPY','IWM']};
const out=[];
for(const i of I){const sig=new Uint8Array(T);for(let t=261;t<T;t++){let v=false;try{v=!!i.f(t);}catch(e){v=false;}sig[t]=v?1:0;}
 const r=study(sig,i.tgt,i.k,i.from),o=OTH[i.tgt].map(s=>study(sig,s,i.k,Math.max(i.from,20001001)).t);
 const sgn=Math.sign(r.t),agree=o.filter(x=>Math.sign(x)===sgn&&Math.abs(x)>=2).length;
 const pass=Math.abs(r.t)>=3.5&&Math.sign(r.t1)===sgn&&Math.sign(r.t2)===sgn&&Math.abs(r.t1)>=1.5&&Math.abs(r.t2)>=1.5&&agree>=2;
 out.push({...i,...r,o,pass});Q.logTrial('hundred',i.id,{k:i.k,tgt:i.tgt},{t:r.t,n:r.n});}
// stocks
{const P=[];for(const s of Q.U.stock){const a=A(s);if(!a)continue;const D=Q.load(s),m=new Map();for(let j=0;j<D.n;j++)m.set(D.d[j],D.v[j]);const v=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++)if(m.has(C[t]))v[t]=m.get(C[t]);const av=Q.sma(v,20),vu=new Float64Array(T).fill(NaN);for(let t=1;t<T;t++)vu[t]=v[t]/av[t-1];
  const ib=new Float64Array(T).fill(NaN);for(let t=0;t<T;t++){const g=a.h[t]-a.l[t];if(a.ok[t]&&g>0)ib[t]=(a.x[t]-a.l[t])/g;}P.push({s,o:a.o,x:a.x,ok:a.ok,r:dret(a),ib,vu,m200:Q.sma(a.x,200),h250:Q.hi(a.x,250)});}
 for(const g of G){const byDay=new Map();let n=0;for(const p of P){const f=fwd({o:p.o,x:p.x},g.k);let bs=0,bn=0;for(let t=261;t<T;t++)if(C[t]>=FS&&f[t]===f[t]&&p.ok[t]){bs+=f[t];bn++;}const base=bs/bn;let last=-1e9;
   for(let t=261;t<T;t++){if(C[t]<FS||f[t]!==f[t]||!p.ok[t]||t-last<g.k)continue;let v=false;try{v=!!g.f(p,t);}catch(e){}if(!v)continue;last=t;n++;const z=byDay.get(t)||[0,0];z[0]+=f[t]-base;z[1]++;byDay.set(t,z);}}
  const d=[...byDay.entries()].sort((a,b)=>a[0]-b[0]).map(([t,z])=>z[0]/z[1]);const tt=E=>{const s=tst(E);return s.n<10?NaN:s.m/(s.sd/Math.sqrt(s.n));};const s=tst(d),h=d.length>>1,t=tt(d),t1=tt(d.slice(0,h)),t2=tt(d.slice(h));
  const pass=Math.abs(t)>=3.5&&Math.sign(t1)===Math.sign(t)&&Math.sign(t2)===Math.sign(t)&&Math.abs(t1)>=1.5&&Math.abs(t2)>=1.5;
  out.push({id:g.id,text:g.text,tgt:'stocks',k:g.k,n,avg:s.m,base:0,t,t1,t2,o:[],pass});Q.logTrial('hundred',g.id,{k:g.k},{t,n});}}
out.sort((a,b)=>Math.abs(b.t||0)-Math.abs(a.t||0));const f1=x=>x===x&&x!==undefined?x.toFixed(1):'-';
for(const r of out)console.log(`${r.pass?'PASS':'    '} ${r.id} ${r.tgt.padEnd(6)} k${String(r.k).padEnd(2)} n${String(r.n).padEnd(5)} avg ${(r.avg*100||0).toFixed(2).padStart(6)}% vs ${(r.base*100).toFixed(2)}%  t ${f1(r.t).padStart(5)} halves ${f1(r.t1)}/${f1(r.t2)} others ${r.o.map(f1).join(',')}  ${r.text.slice(0,70)}`);
console.log('ideas',out.length,'| passed',out.filter(r=>r.pass).length,'| |t|>=3:',out.filter(r=>Math.abs(r.t)>=3).length,'| |t|>=2:',out.filter(r=>Math.abs(r.t)>=2).length,'(by luck alone expect about',(out.length*.0455).toFixed(0),'above 2)');
