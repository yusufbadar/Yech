// node fetch_extra.js <dataDir>
// Same method as "Quant ideas backtest/fetch.js" (Yahoo public chart endpoint, dividend-adjusted close), only the symbol list differs.
// YQ_END=20161231 keeps the locked years off the disk: bars after that date are dropped in memory before the file is written.
// Also fetches Ken French's daily market file (history before 1980) and stores it as two price-like series: FF_MKT (total market
// with dividends, compounded) and FF_RF (1-month T-bill, compounded), in the same file format, filtered by the same YQ_END.
const fs = require('fs'), zlib = require('zlib'), D = process.argv[2], END = +(process.env.YQ_END || 99999999);
if (!D) { console.error('usage: node fetch_extra.js <dataDir>'); process.exit(1); }
const EXTRA = '^SP500TR ^XNDX ^IXIC ^SOX SOXX SSO QLD UPRO TQQQ SOXL UWM TNA'.split(' ');
const sl = ms => new Promise(r => setTimeout(r, ms));

// Behind an HTTPS proxy run with NODE_USE_ENV_PROXY=1 (Node 22.21+ / 24+); run_all.sh sets it.
const get = (u, o = {}) => fetch(u, o);

async function yahoo(s) {
  const f = `${D}/${s.replace(/[^\w-]/g, '_')}.json`;
  if (fs.existsSync(f)) return 'have';
  for (let k = 0; k < 4; k++) {
    try {
      const now = Math.floor(Date.now() / 1000);
      const x = await get(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(s)}?period1=0&period2=${now}&interval=1d&events=div%2Csplit`, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      if (x.status === 404) return 'missing (404)';
      if (!x.ok) { await sl(3000 * (k + 1)); continue; }
      const j = (await x.json()).chart.result[0], Q = j.indicators.quote[0], A = (j.indicators.adjclose || [{}])[0].adjclose || [], T = j.timestamp || [], g = j.meta.gmtoffset || 0;
      const o = [];
      for (let t = 0; t < T.length; t++) {
        const a = Q.open[t], h = Q.high[t], l = Q.low[t], e = Q.close[t];
        if (e == null || !(e > 0)) continue;
        const op = a > 0 ? a : e, ad = A[t] > 0 ? A[t] : e;
        const d = new Date((T[t] + g) * 1000), ymd = d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
        if (ymd > END) continue;
        o.push([ymd, op, Math.max(h > 0 ? h : e, op, e), Math.min(l > 0 ? l : e, op, e), e, ad, Q.volume[t] || 0]);
      }
      if (!o.length) return 'empty';
      fs.writeFileSync(f, JSON.stringify({ c: 'extra', s, b: o }));
      return `ok ${o[0][0]}..${o[o.length - 1][0]} (${o.length})`;
    } catch (e) { await sl(1500); }
  }
  return 'FAILED';
}

// minimal zip reader (first file in the archive), no dependencies
function unzipFirst(buf) {
  let e = buf.length - 22; while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--;
  if (e < 0) throw new Error('not a zip');
  const cd = buf.readUInt32LE(e + 16);
  if (buf.readUInt32LE(cd) !== 0x02014b50) throw new Error('bad zip directory');
  const method = buf.readUInt16LE(cd + 10), csize = buf.readUInt32LE(cd + 20), lho = buf.readUInt32LE(cd + 42);
  const n = buf.readUInt16LE(lho + 26), m = buf.readUInt16LE(lho + 28), start = lho + 30 + n + m;
  const raw = buf.subarray(start, start + csize);
  return method === 0 ? raw : zlib.inflateRawSync(raw);
}
async function french() {
  const fm = `${D}/FF_MKT.json`, fr = `${D}/FF_RF.json`;
  if (fs.existsSync(fm) && fs.existsSync(fr)) return 'have';
  try {
    const x = await get('https://mba.tuck.dartmouth.edu/pages/faculty/ken.french/ftp/F-F_Research_Data_Factors_daily_CSV.zip', { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!x.ok) return 'FAILED http ' + x.status;
    const txt = unzipFirst(Buffer.from(await x.arrayBuffer())).toString('latin1');
    let M = 100, R = 100; const bm = [], br = [];
    for (const line of txt.split(/\r?\n/)) {
      const p = line.split(',').map(z => z.trim());
      if (!/^\d{8}$/.test(p[0]) || p.length < 5) continue;
      const ymd = +p[0]; if (ymd > END) continue;                       // locked years never leave memory
      const mktrf = +p[1] / 100, rf = +p[4] / 100; if (!(mktrf === mktrf) || !(rf === rf) || +p[1] <= -99) continue;
      M *= 1 + mktrf + rf; R *= 1 + rf;
      bm.push([ymd, M, M, M, M, M, 0]); br.push([ymd, R, R, R, R, R, 0]);
    }
    if (!bm.length) return 'empty';
    fs.writeFileSync(fm, JSON.stringify({ c: 'extra', s: 'FF_MKT', b: bm }));
    fs.writeFileSync(fr, JSON.stringify({ c: 'extra', s: 'FF_RF', b: br }));
    return `ok ${bm[0][0]}..${bm[bm.length - 1][0]} (${bm.length})`;
  } catch (e) { return 'FAILED ' + e.message; }
}
(async () => {
  for (const s of EXTRA) { console.log(s.padEnd(9), await yahoo(s)); await sl(200); }
  console.log('FF_MKT   ', await french());
})();
