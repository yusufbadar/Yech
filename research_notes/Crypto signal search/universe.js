// Candidate coins: large in 2017-2018 (from memory of the early-2018 leaderboard), NOT chosen for being large today.
// The panel rule (PLAN.md section 2) is applied to this list mechanically in cq.js: first daily bar on or before
// 2018-06-30 and at least 900 real daily bars up to 2020-12-31. Performance is never used.
const CANDIDATES = 'BTC ETH XRP BCH LTC EOS XLM ADA TRX IOTA NEO DASH XMR ETC ZEC XEM QTUM OMG BTG LSK VET XTZ ZRX BAT'.split(' ');
// Exchange tickers. A list means the venue renamed the ticker; the later one takes over the day after the earlier one's last bar.
// BCH only: the ticker followed the "Bitcoin Cash" name through the 2018 and 2020 forks (no change of units).
const TICKERS = {
  bitfinex: { BTC: ['tBTCUSD'], ETH: ['tETHUSD'], XRP: ['tXRPUSD'], BCH: ['tBCHUSD', 'tBABUSD', 'tBCHN:USD'], LTC: ['tLTCUSD'], EOS: ['tEOSUSD'],
    XLM: ['tXLMUSD'], ADA: ['tADAUSD'], TRX: ['tTRXUSD'], IOTA: ['tIOTUSD'], NEO: ['tNEOUSD'], DASH: ['tDSHUSD'], XMR: ['tXMRUSD'], ETC: ['tETCUSD'],
    ZEC: ['tZECUSD'], XEM: ['tXEMUSD'], QTUM: ['tQTMUSD'], OMG: ['tOMGUSD'], BTG: ['tBTGUSD'], LSK: ['tLSKUSD'], VET: ['tVETUSD'], XTZ: ['tXTZUSD'],
    ZRX: ['tZRXUSD'], BAT: ['tBATUSD'] },
  binance: { BTC: ['BTCUSDT'], ETH: ['ETHUSDT'], XRP: ['XRPUSDT'], BCH: ['BCCUSDT', 'BCHABCUSDT', 'BCHUSDT'], LTC: ['LTCUSDT'], EOS: ['EOSUSDT'],
    XLM: ['XLMUSDT'], ADA: ['ADAUSDT'], TRX: ['TRXUSDT'], IOTA: ['IOTAUSDT'], NEO: ['NEOUSDT'], DASH: ['DASHUSDT'], XMR: ['XMRUSDT'], ETC: ['ETCUSDT'],
    ZEC: ['ZECUSDT'], XEM: ['XEMUSDT'], QTUM: ['QTUMUSDT'], OMG: ['OMGUSDT'], BTG: ['BTGUSDT'], LSK: ['LSKUSDT'], VET: ['VETUSDT'], XTZ: ['XTZUSDT'],
    ZRX: ['ZRXUSDT'], BAT: ['BATUSDT'] },
  coinbase: { BTC: ['BTC-USD'], ETH: ['ETH-USD'], XRP: ['XRP-USD'], BCH: ['BCH-USD'], LTC: ['LTC-USD'], EOS: ['EOS-USD'], XLM: ['XLM-USD'], ADA: ['ADA-USD'],
    DASH: ['DASH-USD'], ETC: ['ETC-USD'], ZEC: ['ZEC-USD'], OMG: ['OMG-USD'], XTZ: ['XTZ-USD'], ZRX: ['ZRX-USD'], BAT: ['BAT-USD'] },
};
module.exports = { CANDIDATES, TICKERS, FIRST_BY: 20180630, MIN_BARS: 900 };
