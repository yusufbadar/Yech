// node run_locked.js <from yyyymmdd> <to yyyymmdd>
// Runs exactly the frozen rules of RESULTS.md on the given date range and prints the same figures as the research tables.
// Researchers: only ranges up to 20161231 (the loader hides later bars anyway).
// Coordinator, once:  YQ_SET=lock YQ_DATA=<folder with full-history bars> node run_locked.js 20170101 20261231
const L=require('./lib.js'),M=require('./sim.js');const Q=L.Q;
const from=+process.argv[2],to=+process.argv[3];if(!(from>19000000&&to>=from)){console.error('usage: node run_locked.js <from yyyymmdd> <to yyyymmdd>');process.exit(1);}
const P=[[from,to],[99999998,99999999]],pc=v=>isFinite(v)?(v*100).toFixed(2):'na',f1=v=>isFinite(v)?v.toFixed(1):'na';
console.log(`# Frozen rules on ${from} to ${to} (data set: ${Q.SET}; last bar loaded: ${L.C[L.T-1]})\n`);
const GS={stock:L.group('stock'),etf:L.group('etf')};
const sigOf=(G,rule,prm)=>G.S.map(r=>M.RULES[rule](r,prm).sig);
function ev(label,G,sig,mode,h){const m=L.measure(G,sig,mode,h,P);console.log(`| ${label} | ${m.nt[0]} | ${m.ne[0]} | ${pc(m.N.th[0])} | ${f1(m.N.t[0])} | ${pc(m.B.th[0])} | ${f1(m.B.t[0])} | ${pc(m.X.th[0])} |`);}
const EH='| measurement | trades | signal days | against own normal % | t | against group basket % | t | raw % |\n|---|---|---|---|---|---|---|---|';
function books(G,rows){const ben=M.book(G,'hold',{}, {from,to});process.stdout.write(M.HEAD+M.row(M.line('hold the whole group equally',ben,ben)));for(const [name,fn] of rows)process.stdout.write(M.row(M.line(name,fn({from,to}),ben)));}
{const G=GS.stock,s=sigOf(G,'R1');console.log('## R1  STAY OUT. Stocks. Open at least 3 volatilities below the previous close -> out from that close to the next close.\n(Expected from 2000-2016: about -0.45% the next day against normal.)\n');console.log(EH);
 ev('R1 as frozen: gap-day close to next close',G,s,'close',1);ev('one bar late: next open to next close',G,s,'open',1);ev('neighbour: 2 days',G,s,'close',2);ev('neighbour: threshold 2.5',G,sigOf(G,'R1',{thr:2.5}),'close',1);ev('neighbour: threshold 4',G,sigOf(G,'R1',{thr:4}),'close',1);
 console.log('\nTraded: every stock held equally, except out for that one day.\n');books(G,[['R1, normal cost',o=>M.book(G,'R1',{},o)],['R1, double cost',o=>M.book(G,'R1',{},{...o,costMult:2})],['R1, no cost (a buyer who waits a day)',o=>M.book(G,'R1',{},{...o,costMult:0})],['R1 one bar late (sell next open, back the open after)',o=>M.book(G,'R1late',{},o)]]);}
{const G=GS.stock,s=sigOf(G,'R2');console.log('\n## R2  NOT RECOMMENDED (failed the one-bar-late and cost marks; frozen only to see whether the opening-print effect persists).\nStocks. Open 1 to 2 volatilities below the previous close -> buy that open, sell that close.\n(Expected: small positive at the printed open, nothing left after double cost.)\n');console.log(EH);
 ev('R2 as frozen: open to close',G,s,'same',1);ev('one bar late: that close to next close',G,s,'close',1);ev('neighbour: gaps 0.5 to 1',G,sigOf(G,'R2',{lo:.5,hi:1}),'same',1);
 console.log('\nTraded: each day the account is split equally among the signalling stocks; cash otherwise.\n');books(G,[['R2, normal cost',o=>M.dayBook(G,'R2',{},o)],['R2, double cost',o=>M.dayBook(G,'R2',{},{...o,costMult:2})],['R2, normal cost + 0.05% slip at the open',o=>M.dayBook(G,'R2',{},{...o,slip:.0005})]]);}
{const G=GS.etf,s=sigOf(G,'R3');console.log('\n## R3  NOT RECOMMENDED (failed the one-bar-late and sub-period checks; frozen only to see whether anything is left).\nETFs. Open at least 3 volatilities above the previous close -> do not hold from that open to that close.\n(Expected: about zero, as in 2013-2016.)\n');console.log(EH);
 ev('R3 as frozen: open to close',G,s,'same',1);ev('one bar late: that close to next close',G,s,'close',1);ev('neighbour: threshold 2.5',G,sigOf(G,'R3',{thr:2.5}),'same',1);
 console.log('\nTraded: every ETF held equally, except sold at that open and bought back at that close.\n');books(G,[['R3, normal cost',o=>M.book(G,'R3',{},o)],['R3, double cost',o=>M.book(G,'R3',{},{...o,costMult:2})]]);}
