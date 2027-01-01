// class -> symbols (Yahoo names). Daily bars, dividend-adjusted.
module.exports={
 // asset-class ETFs: the tradable basket
 etf:'SPY QQQ IWM DIA MDY EFA EEM EWJ VGK FXI EWZ TLT IEF SHY LQD HYG TIP AGG BIL GLD SLV DBC USO UNG VNQ UUP FXE FXY'.split(' '),
 sector:'XLF XLK XLE XLV XLI XLP XLY XLU XLB SMH IBB XBI KRE XHB GDX'.split(' '),
 // old mutual funds: one price a day (open=high=low=close), dividends added back, history to the 1980s-90s.
 // NOT a true total return before 1989: capital-gain payouts are missing, so payout days show fake falls
 // (VFINX 8 late-December days 1980-86, about 25% together; NAESX VTRIX VWEHX worse). See START_HERE.md section 2.
 fund:'VFINX NAESX VUSTX VFITX VFISX VWESX VWEHX VGTSX VEIEX VGSIX VTRIX VEURX VPACX FSAGX PCRIX'.split(' '),
 // not tradable as such: signals and benchmarks
 index:'^GSPC ^NDX ^DJI ^RUT ^VIX ^VIX3M ^VIX9D ^VVIX ^VXN ^TNX ^IRX ^FVX ^TYX DX-Y.NYB ^FTSE ^GDAXI ^N225 ^HSI'.split(' '),
 // Yahoo continuous futures are NOT roll-adjusted: fine as signals, unsafe as returns for CL NG and grains
 future:'ES=F NQ=F GC=F SI=F HG=F CL=F NG=F ZN=F ZB=F ZC=F ZS=F ZW=F KC=F SB=F CT=F'.split(' '),
 forex:'EURUSD=X GBPUSD=X USDJPY=X AUDUSD=X USDCAD=X USDCHF=X NZDUSD=X'.split(' '),
 crypto:'BTC-USD ETH-USD SOL-USD'.split(' '),
 // today's big names only: survivorship bias, results are flattered
 stock:'AAPL MSFT NVDA AMZN GOOGL META TSLA AMD INTC CSCO ORCL IBM QCOM MU TXN ADBE CRM NFLX JPM BAC C WFC GS MS AIG XOM CVX SLB OXY HAL PFE MRK JNJ ABT BMY GILD UNH CVS WMT TGT COST HD LOW MCD SBUX NKE DIS CMCSA T VZ F GM GE BA CAT DE MMM HON UPS FDX KO PEP PG CL MO KHC M KSS GME PYPL SNAP UBER PLTR COIN SHOP BABA NIO RIVN AVGO LLY V MA BRK-B'.split(' ')
};
