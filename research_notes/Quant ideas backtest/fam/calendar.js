// Family "calendar": calendar and event effects. Frozen candidates, best first.
// Everything here is decided from DATES ONLY (the exchange calendar and the Federal Reserve's published meeting schedule in fomc_dates.json).
// No price is read to make a decision, so nothing can peek. Weights are decided at the close of day t and traded at the next open by the engine.
// Each build() asks the engine for its calendar again every time it is called (no cache of engine data is kept here).
const Q=require('../yq.js');
const FOMC=new Set(require('./fomc_dates.json').scheduled);

// ---- plain date arithmetic (the same things a Pine script can compute)
const ymd=d=>[Math.floor(d/10000),Math.floor(d/100)%100,d%100];
const toD=d=>{const[y,m,x]=ymd(d);return new Date(Date.UTC(y,m-1,x));};
const fromD=D=>D.getUTCFullYear()*10000+(D.getUTCMonth()+1)*100+D.getUTCDate();
const dow=d=>toD(d).getUTCDay();
const addDays=(d,n)=>{const D=toD(d);D.setUTCDate(D.getUTCDate()+n);return fromD(D);};
function nth(y,m,wd,n){if(n>0){const f=new Date(Date.UTC(y,m-1,1)).getUTCDay();return y*10000+m*100+1+((wd-f+7)%7)+7*(n-1);}
 const L=new Date(Date.UTC(y,m,0)),ld=L.getUTCDate();return y*10000+m*100+ld-((L.getUTCDay()-wd+7)%7);}
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return y*10000+mo*100+da;}
// NYSE full-day holidays by rule. Only used to name the one to three sessions AFTER the last bar, so the weight on the last bar can be set.
const HC={};function holidays(y){if(HC[y])return HC[y];const s=new Set();const obs=(d,satToFri)=>{const w=dow(d);if(w===0)return addDays(d,1);if(w===6)return satToFri?addDays(d,-1):null;return d;};
 const add=d=>{if(d)s.add(d);};add(obs(y*10000+101,false));if(y>=1998)add(nth(y,1,1,3));add(nth(y,2,1,3));add(addDays(easter(y),-2));add(nth(y,5,1,-1));if(y>=2022)add(obs(y*10000+619,true));
 add(obs(y*10000+704,true));add(nth(y,9,1,1));add(nth(y,11,4,4));add(obs(y*10000+1225,true));return HC[y]=s;}
const isTD=d=>{const w=dow(d);return w>=1&&w<=5&&!holidays(Math.floor(d/10000)).has(d);};
const nextTD=d=>{let x=addDays(d,1);while(!isTD(x))x=addDays(x,1);return x;};

// sessions(): the engine's trading days plus the next three trading days by rule -> {T, D}
function sessions(){const C=Q.cal(),T=C.length,D=new Array(T+3);for(let t=0;t<T;t++)D[t]=C[t];let d=C[T-1];for(let k=0;k<3;k++){d=nextTD(d);D[T+k]=d;}return{T,D};}
// "be in the market during session u" masks, u = 0..T (T = the session after the last bar)
// pre-FOMC window: the session before a scheduled statement day, and the statement day itself
function fomcWindow(){const{T,D}=sessions(),H=new Uint8Array(T+1);for(let u=0;u<=T;u++)H[u]=FOMC.has(D[u])||FOMC.has(D[u+1])?1:0;return H;}
// winter half-year: sessions dated November to April
function winter(){const{T,D}=sessions(),H=new Uint8Array(T+1);for(let u=0;u<=T;u++){const m=Math.floor(D[u]/100)%100;H[u]=m>=11||m<=4?1:0;}return H;}
// FOMC cycle "even weeks": k = sessions since the last scheduled statement day (0 on the day); the session before a statement day is k=-1.
// In the market when floor((k+1)/5) is even: k = -1..3, 9..13, 19..23, 29..33, 39..43
function evenWeeks(){const{T,D}=sessions(),H=new Uint8Array(T+1);let last=-1;for(let u=0;u<=T;u++){if(FOMC.has(D[u]))last=u;if(last<0)continue;let k=u-last;if(FOMC.has(D[u+1]))k=-1;H[u]=Math.floor((k+1)/5)%2===0?1:0;}return H;}
// the weight decided at the close of day t is for session t+1
const toW=H=>{const T=H.length-1,w=new Float64Array(T);for(let t=0;t<T;t++)w[t]=H[t+1];return w;};
const orMask=(A,B)=>A.map((v,i)=>v||B[i]?1:0);
const rest=w=>w.map(v=>1-v);

const candidates=[
 {name:'calendar_fomc_window_SPY',
  text:'Trade SPY. Uses the Federal Reserve\'s published schedule of FOMC meetings (fam/fomc_dates.json: the statement day of each scheduled meeting; unscheduled meetings are ignored). Be 100% in SPY for two sessions per meeting: buy at the open of the trading day BEFORE the statement day (so the order is placed at the close two trading days before it) and sell at the open of the trading day AFTER the statement day. In cash the rest of the time (about 16 days in the market per year).',
  traded:['SPY'],build:()=>({SPY:toW(fomcWindow())})},
 {name:'calendar_winter_or_fomc_SPY',
  text:'Trade SPY. Be 100% in SPY on every session dated November through April (buy at the open of the first trading day of November, i.e. order placed at the close of the last trading day of October; sell at the open of the first trading day of May). From May through October stay in cash, except for the two-session pre-FOMC window of each scheduled meeting (the trading day before the statement day and the statement day itself), when you are 100% in SPY as in calendar_fomc_window_SPY. No borrowing.',
  traded:['SPY'],build:()=>({SPY:toW(orMask(winter(),fomcWindow()))})},
 {name:'calendar_winter_or_fomc_SPY_else_IEF',
  text:'Two symbols, whole account always invested. Same SPY rule as calendar_winter_or_fomc_SPY (100% SPY on sessions dated November-April and on the two-session pre-FOMC windows). Whenever the rule is not in SPY, hold 100% IEF (7-10 year Treasuries) instead of cash. Switches happen at the next open.',
  traded:['SPY','IEF'],build:()=>{const s=toW(orMask(winter(),fomcWindow()));return{SPY:s,IEF:rest(s)};}},
 {name:'calendar_fomc_evenweeks_SPY',
  text:'Trade SPY. PUBLISHED PATTERN THAT COULD NOT BE CHECKED OUT OF SAMPLE ON THE DEV DATA (the paper\'s sample is 1994-2016). Count trading days since the last scheduled FOMC statement day (day 0 = the statement day; the trading day before a statement day counts as day -1 of the new cycle). Be 100% in SPY on days -1 to 3, 9 to 13, 19 to 23 and 29 to 33 (the "even weeks" 0, 2, 4, 6 of the FOMC cycle; rule: floor((day+1)/5) is even), in cash on the other days. Orders are placed at the close of the day before each block starts or ends and fill at the next open.',
  traded:['SPY'],build:()=>({SPY:toW(evenWeeks())})}
];
module.exports={candidates,fomcWindow,winter,evenWeeks,sessions,toW,nextTD,isTD};
