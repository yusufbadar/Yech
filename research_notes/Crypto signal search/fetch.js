// node fetch.js probe | daily | hourly | second | all     (data goes to ./data or $CQ_DATA, never into git)
// Public market-data endpoints only: no key, no login, nothing personal in any request.
// LOCK: every request ends at 2023-12-31 23:59:59 UTC and any later bar is dropped before it reaches the disk.
// Only run_locked.sh (the coordinator's script) sets CQ_UNLOCK and CQ_END to go further.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const U = require('./universe.js');
const UNLOCK = process.env.CQ_UNLOCK === 'coordinator-opens-locked-years';
const LOCK_TS = Date.UTC(2024, 0, 1) / 1000;                       // first locked second
let END_TS = LOCK_TS;                                               // exclusive end of what may be fetched
if (process.env.CQ_END) {
  const e = +process.env.CQ_END, t = Date.UTC(Math.floor(e / 10000), Math.floor(e / 100) % 100 - 1, e % 100) / 1000 + 86400;
  if (t > LOCK_TS && !UNLOCK) { console.error('REFUSED: CQ_END reaches the locked years'); process.exit(2); }
  END_TS = t;
}
const DD = process.env.CQ_DATA || path.join(__dirname, 'data');
const sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
function get(url) {
  for (let k = 0; k < 5; k++) {
    try {
      const out = execFileSync('curl', ['-sS', '-m', '60', '-H', 'User-Agent: research-script', '-w', '\n%{http_code}', url], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });
      const i = out.lastIndexOf('\n'), code = +out.slice(i + 1), body = out.slice(0, i);
      if (code === 200) return JSON.parse(body);
      if (code === 429 || code >= 500) { sleep(15000 * (k + 1)); continue; }
      return { __err: code, body: body.slice(0, 200) };
    } catch (e) {
      const m = String(e.stderr || e.message);
      if (/403|407/.test(m)) return { __err: 'proxy refused (host not allowed)' };
      sleep(4000 * (k + 1));
    }
  }
  return { __err: 'no answer' };
}
// every adapter returns rows [tsSec (bar start, UTC), o, h, l, c, v] sorted by time, bars in [from, END_TS) only
const SRC = {
  bitfinex(sym, tf, from) {
    const step = tf === '1d' ? 86400 : 3600, key = tf === '1d' ? '1D' : '1h', rows = [];
    let s = from * 1000; const e = END_TS * 1000 - 1;
    while (s < e) {
      const j = get(`https://api-pub.bitfinex.com/v2/candles/trade:${key}:${sym}/hist?sort=1&limit=10000&start=${s}&end=${e}`);
      if (j.__err || !Array.isArray(j)) return rows.length ? rows : j;
      if (!j.length || j[0] === 'error') break;
      for (const z of j) rows.push([z[0] / 1000, z[1], z[3], z[4], z[2], z[5]]);   // bitfinex order: mts, open, close, high, low, volume
      const last = j[j.length - 1][0]; if (j.length < 10000 || last + step * 1000 > e) break; s = last + 1; sleep(2500);
    }
    sleep(2500); return rows;
  },
  binance(sym, tf, from) {
    const step = tf === '1d' ? 86400 : 3600, rows = []; let s = from * 1000; const e = END_TS * 1000 - 1;
    while (s < e) {
      const j = get(`https://data-api.binance.vision/api/v3/klines?symbol=${sym}&interval=${tf}&limit=1000&startTime=${s}&endTime=${e}`);
      if (j.__err || !Array.isArray(j)) return rows.length ? rows : j;
      if (!j.length) break;
      for (const z of j) rows.push([z[0] / 1000, +z[1], +z[2], +z[3], +z[4], +z[5]]);
      const last = j[j.length - 1][0]; if (j.length < 1000) break; s = last + step * 1000; sleep(300);
    }
    return rows;
  },
  bitstamp(sym, tf, from) {
    const step = tf === '1d' ? 86400 : 3600, rows = []; let s = from;
    while (s < END_TS) {
      const e = Math.min(END_TS - 1, s + step * 999);
      const j = get(`https://www.bitstamp.net/api/v2/ohlc/${sym}/?step=${step}&limit=1000&start=${s}&end=${e}`);
      if (j.__err || !j.data) return rows.length ? rows : (j.__err ? j : { __err: 'bad answer' });
      for (const z of j.data.ohlc) rows.push([+z.timestamp, +z.open, +z.high, +z.low, +z.close, +z.volume]);
      s = e + 1; sleep(400);
    }
    return rows;
  },
  coinbase(sym, tf, from) {
    const step = tf === '1d' ? 86400 : 3600, rows = []; let s = from, empty = 0;
    while (s < END_TS) {
      const e = Math.min(END_TS - step, s + step * 299);
      const j = get(`https://api.exchange.coinbase.com/products/${sym}/candles?granularity=${step}&start=${new Date(s * 1000).toISOString()}&end=${new Date(e * 1000).toISOString()}`);
      if (j.__err || !Array.isArray(j)) return rows.length ? rows : (j.__err ? j : { __err: 'bad answer' });
      for (const z of j) rows.push([z[0], z[3], z[2], z[1], z[4], z[5]]);          // coinbase order: time, low, high, open, close, volume
      empty = j.length ? 0 : empty + 1; s = e + step; sleep(250);
    }
    return rows;
  },
};
// the guard every row passes before it is written
function clean(rows) {
  const m = new Map(); let dropped = 0;
  for (const r of rows) { if (!(r[0] < END_TS)) { dropped++; continue; } if (!(r[4] > 0)) continue; m.set(r[0], r); }
  if (dropped) console.log('   dropped', dropped, 'bars at or past the end date (not written, not shown)');
  return [...m.values()].sort((a, b) => a[0] - b[0]);
}
const ymd = ts => { const d = new Date(ts * 1000); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
function pull(source, coin, tickers, tf, from) {
  const dir = path.join(DD, source); fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, `${coin}_${tf}.json`);
  if (fs.existsSync(f)) { const b = JSON.parse(fs.readFileSync(f)).b; console.log(source.padEnd(9), coin.padEnd(5), tf, 'on disk', b.length); return b.length; }
  let all = [], used = [];
  for (const tk of tickers) {                                       // a coin whose ticker was renamed: the later ticker takes over the day after the earlier one's last bar
    const r = SRC[source](tk, tf, from);
    if (r.__err) { console.log(source.padEnd(9), coin.padEnd(5), tf, tk, 'FAILED:', r.__err, r.body || ''); continue; }
    const c = clean(r); if (!c.length) { console.log(source.padEnd(9), coin.padEnd(5), tf, tk, 'no bars'); continue; }
    used.push(`${tk} ${ymd(c[0][0])}-${ymd(c[c.length - 1][0])} n${c.length}`);
    const lastOld = all.length ? all[all.length - 1][0] : -Infinity; all = all.concat(c.filter(z => z[0] > lastOld));   // (a new ticker's first prints are unreliable)
  }
  if (!all.length) return 0;
  fs.writeFileSync(f, JSON.stringify({ source, coin, tf, tickers: used, b: all }));
  console.log(source.padEnd(9), coin.padEnd(5), tf, used.join(' | '));
  return all.length;
}
const cmd = process.argv[2] || 'probe', T0 = Date.UTC(2011, 0, 1) / 1000;
if (cmd === 'probe') {                                              // one tiny request per source, on January 2019, to learn which hosts answer
  const a = Date.UTC(2019, 0, 1) / 1000, saveEnd = END_TS; END_TS = a + 5 * 86400;
  for (const [src, tk] of [['bitfinex', 'tBTCUSD'], ['binance', 'BTCUSDT'], ['bitstamp', 'btcusd'], ['coinbase', 'BTC-USD']]) {
    const r = SRC[src](tk, '1d', a); console.log(src.padEnd(9), r.__err ? 'BLOCKED: ' + r.__err : 'ok, ' + r.length + ' bars, close on 2019-01-01 = ' + (r[0] || [])[4]);
  }
  END_TS = saveEnd;
}
if (cmd === 'daily' || cmd === 'all') { for (const c of U.CANDIDATES) pull('bitfinex', c, U.TICKERS.bitfinex[c] || [], '1d', T0); }
if (cmd === 'second' || cmd === 'all') {
  for (const c of U.CANDIDATES) pull('binance', c, U.TICKERS.binance[c] || [], '1d', T0);
  pull('bitstamp', 'BTC', ['btcusd'], '1d', T0);
}
if (cmd === 'coinbase') { for (const c of U.CANDIDATES) pull('coinbase', c, U.TICKERS.coinbase[c] || [], '1d', Date.UTC(2015, 0, 1) / 1000); }
if (cmd === 'hourly' || cmd === 'all') {
  const src = process.argv[3] || 'bitfinex';
  for (const c of U.CANDIDATES) { const f = path.join(DD, src, `${c}_1d.json`); if (!fs.existsSync(f)) continue; pull(src, c, U.TICKERS[src][c] || [], '1h', JSON.parse(fs.readFileSync(f)).b[0][0]); }
}
