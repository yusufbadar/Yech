'use strict';
// node fetch_splits.js : stores Yahoo's split events for the two panels, dated up to 2016-12-31 only, in $YQ_DATA/splits_to_2016.json.
// The request itself stops at 2017-01-01 00:00 UTC, so no later bar is even downloaded. No key, no login.
const fs = require('fs'), path = require('path'), L = require('./lib.js');
const sl = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const out = {}, bad = []; const syms = [...L.PANELS.etf, ...L.PANELS.stock];
  for (const s of syms) {
    let done = false;
    for (let k = 0; k < 4 && !done; k++) {
      try {
        const x = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(s)}?period1=0&period2=1483228800&interval=1d&events=split`, { headers: { 'User-Agent': 'Mozilla/5.0' } });
        if (x.status === 404) break; if (!x.ok) { await sl(3000 * (k + 1)); continue; }
        const j = (await x.json()).chart.result[0], g = j.meta.gmtoffset || 0, ev = (j.events && j.events.splits) || {}; const a = [];
        for (const key in ev) { const e = ev[key], d = new Date((e.date + g) * 1000), ymd = d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); if (ymd <= 20161231 && e.denominator > 0) a.push([ymd, e.numerator / e.denominator]); }
        a.sort((p, q) => p[0] - q[0]); out[s] = a; done = true;
      } catch (e) { await sl(1500); }
    }
    if (!done) bad.push(s); await sl(150);
  }
  fs.writeFileSync(path.join(process.env.YQ_DATA, 'splits_to_2016.json'), JSON.stringify(out));
  console.log('symbols', Object.keys(out).length, 'splits', Object.values(out).reduce((a, b) => a + b.length, 0), 'failed', bad.join(' ') || 'none');
})();
