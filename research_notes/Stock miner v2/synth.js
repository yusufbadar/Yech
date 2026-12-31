// node synth.js <dir> [plant] : MADE-UP random-walk price files (no real prices) to self-test the machinery before real data exists.
// Every stock = a shared market move + its own noise, with overnight and day parts and random volume. Nothing in it is predictable,
// so the miner must find about as much in the "real" run as in the slid runs. With "plant", a stock that falls more than 2 of its
// own standard deviations in a day gets +0.4% added to the NEXT day session (open to close): the miner must find that, with a plus sign.
const fs=require('fs'),S=require('./stocks.js'),dir=process.argv[2],plant=process.argv[3]==='plant';
if(!dir){console.error('usage: node synth.js <dir> [plant]');process.exit(1);}
fs.mkdirSync(dir,{recursive:true});
let seed=12345;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;},gau=()=>{let u=0;for(let i=0;i<12;i++)u+=rnd();return u-6;};
const days=[];for(let d=new Date(Date.UTC(1980,0,1));d<=new Date(Date.UTC(2016,11,31));d=new Date(d.getTime()+864e5)){const w=d.getUTCDay();if(w===0||w===6)continue;days.push(d.getUTCFullYear()*10000+(d.getUTCMonth()+1)*100+d.getUTCDate());}
const n=days.length,mn=new Float64Array(n),md=new Float64Array(n);for(let t=0;t<n;t++){mn[t]=gau()*.004;md[t]=gau()*.008;}
function walk(sym,beta,sig,start,level){const b=[];let px=20+rnd()*60,prevDrop=false;for(let t=start;t<n;t++){
  const on=beta*mn[t]+gau()*sig*.5,idr=beta*md[t]+gau()*sig+(plant&&prevDrop?.004:0)+.0003;const o=px*(1+on),c=o*(1+idr),h=Math.max(o,c)*(1+Math.abs(gau())*sig*.4),l=Math.min(o,c)*(1-Math.abs(gau())*sig*.4);
  prevDrop=level?false:(c/px-1)<-2*Math.sqrt((beta*beta*(.004**2+.008**2))+sig*sig*1.25);
  b.push([days[t],o,h,l,c,c,Math.round(1e6*Math.exp(gau()*.5))]);px=c;}
 fs.writeFileSync(`${dir}/${sym.replace(/[^\w-]/g,'_')}.json`,JSON.stringify({c:'synthetic',s:sym,b}));}
function level(sym,mean,sd){const b=[];let z=0;for(let t=0;t<n;t++){z=.98*z+gau()*.2;const v=Math.max(.05,mean+sd*z);b.push([days[t],v,v*1.01,v*.99,v,v,0]);}fs.writeFileSync(`${dir}/${sym.replace(/[^\w-]/g,'_')}.json`,JSON.stringify({c:'synthetic',s:sym,b}));}
for(const s of ['^GSPC','SPY','^RUT','^N225','^GDAXI','DX-Y.NYB','VWEHX','VFITX',...S.sectors])walk(s,1,.003,0,true);
level('^VIX',20,3);level('^VXN',25,4);level('^TNX',5,.6);level('^IRX',3,.5);
for(const[s]of S.list)walk(s,.6+rnd()*.9,.012+rnd()*.012,Math.floor(rnd()*n*.6),false);
console.log('made-up files written:',fs.readdirSync(dir).length,plant?'(with a planted effect)':'(pure noise)');
