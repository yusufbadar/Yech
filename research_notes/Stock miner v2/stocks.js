// Candidate panel for the stock miner v2: about 330 large and mid-size US stocks, each with the old SPDR sector fund it is compared with.
// SURVIVORS: every name here is a company that is still listed and sizeable today. Companies that went bust, were bought or shrank
// (Lehman, Enron, WorldCom, Washington Mutual, Sun, Yahoo...) are missing, so raw returns on this list are flattered.
// The miner keeps only names whose price history starts before 2005-01-01 (see lib2.js panel()).
// Telecom is filed under XLK and property under XLF, as those funds held them before 2016.
const S={
 XLK:'AAPL MSFT NVDA INTC CSCO ORCL IBM QCOM MU TXN ADBE AMD AMAT LRCX KLAC ADI MCHP INTU ADP PAYX CTSH ADSK SNPS CDNS HPQ GLW APH STX WDC NTAP AKAM VRSN SWKS TER MSI ACN FIS GPN JKHY TYL FFIV TRMB ZBRA ON MRVL CRM GOOGL IT T VZ',
 XLF:'JPM BAC C WFC GS MS AIG AXP USB PNC BK STT SCHW BLK COF MET PRU AFL ALL TRV CB PGR MMC AON HIG LNC PFG BEN TROW NTRS KEY FITB RF HBAN MTB BRK-B MCO SPGI CME TFC SPG PLD PSA EQR AVB VTR WELL O AMT BXP',
 XLE:'XOM CVX COP SLB OXY HAL EOG DVN APA VLO WMB OKE BKR NOV FTI MUR EQT RRC CTRA HP RIG EPD',
 XLV:'PFE MRK JNJ ABT BMY GILD UNH LLY AMGN BIIB REGN VRTX MDT SYK BSX BDX BAX ZBH TMO A CI HUM ELV CNC MCK CAH COR LH DGX WAT MTD RVTY IDXX ISRG EW RMD HOLX STE UHS ILMN',
 XLI:'GE BA CAT DE MMM HON UPS FDX LMT RTX GD NOC EMR ETN ITW PH ROK DOV CMI PCAR UNP CSX NSC LUV WM RSG CTAS FAST GWW SWK TXT TT MAS LHX ROP AME DHR EFX RHI EXPD CHRW JBHT ODFL URI CPRT J PWR',
 XLP:'KO PEP PG CL MO WMT COST KMB GIS CPB CAG SJM HSY MKC HRL TSN ADM SYY KR CVS CLX CHD EL STZ TAP BF-B MNST MDLZ',
 XLY:'AMZN HD LOW MCD SBUX NKE DIS CMCSA F TGT TJX ROST BBY DLTR ORLY AZO M KSS YUM DRI MAR CCL RCL HAS WHR LEN DHI PHM NVR TOL MHK RL TPR VFC PVH GPC LKQ KMX BWA GRMN BKNG NFLX EBAY OMC IPG TSCO WSM GME',
 XLU:'NEE DUK SO D EXC AEP XEL ED PEG EIX PCG SRE WEC ES DTE ETR FE PPL AEE CMS CNP NI',
 XLB:'LIN APD SHW ECL PPG DD NEM FCX NUE STLD IP PKG BALL AVY EMN FMC ALB MOS VMC MLM IFF'
};
const list=[],seen=new Set();
for(const sec in S)for(const s of S[sec].split(' ')){if(seen.has(s))throw new Error('duplicate '+s);seen.add(s);list.push([s,sec]);}
module.exports={list,sectors:Object.keys(S)};
if(require.main===module)console.log(list.length,'candidates;',Object.keys(S).map(k=>k+' '+S[k].split(' ').length).join(', '));
