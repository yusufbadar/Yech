// check_outliers.js : list extreme 5-minute moves, overnight gaps and long wicks, to spot bad prints (pre-2023 days only).
// node check_outliers.js
const yi=require('./yi.js');const {NB,REC,O,H,L,C,V}=yi;
for(const sym of yi.FUNDS.concat(yi.STOCKS)){const s=yi.loadSym(sym);const ev=[];let pc=0;
for(let q=0;q<s.days.length;q++){const o=q*REC;let prev=0,last=0;
 if(pc>0&&s.a[o+O]>0){const g=s.a[o+O]/pc-1;if(Math.abs(g)>0.10||(yi.FUNDS.includes(sym)&&Math.abs(g)>0.07))ev.push(s.days[q]+' GAP '+(g*100).toFixed(1)+'% pc='+pc.toFixed(2)+' o='+s.a[o+O].toFixed(2)+' c0='+s.a[o+C].toFixed(2));}
 for(let i=0;i<NB;i++){const c=s.a[o+C+i];if(!(c>0))continue;if(prev>0){const r=c/prev-1;const lim=yi.FUNDS.includes(sym)?0.03:0.05;if(Math.abs(r)>lim){const nx=i+1<NB?s.a[o+C+i+1]:0;ev.push(s.days[q]+' bar'+i+' '+(r*100).toFixed(1)+'% prev='+prev.toFixed(2)+' c='+c.toFixed(2)+' next='+nx.toFixed(2)+' h='+s.a[o+H+i].toFixed(2)+' l='+s.a[o+L+i].toFixed(2));}}
  // high/low spikes far from close
  const hi=s.a[o+H+i],lo=s.a[o+L+i];if(hi/c-1>0.05||1-lo/c>0.05)ev.push(s.days[q]+' bar'+i+' WICK h='+hi.toFixed(2)+' l='+lo.toFixed(2)+' c='+c.toFixed(2));
  prev=c;last=c;}
 if(last>0)pc=last;}
 if(ev.length)console.log(sym,ev.length,'\n  '+ev.slice(0,12).join('\n  '));}
