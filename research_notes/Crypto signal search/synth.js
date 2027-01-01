// node synth.js : writes MADE-UP prices (random walks with no edge in them) so the code can be checked without real data.
// Refuses to write anywhere except a folder whose name contains "synth", so made-up prices can never mix with real ones.
const fs = require('fs'), path = require('path'), U = require('./universe.js');
const DD = process.env.CQ_DATA || ''; if (!/synth/.test(DD)) { console.error('set CQ_DATA to a folder with "synth" in its name'); process.exit(2); }
let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const gauss = () => { let u = 0; for (let i = 0; i < 12; i++) u += rnd(); return u - 6; };
const H0 = Date.UTC(2015, 0, 1) / 3600000, H1 = Date.UTC(2024, 0, 1) / 3600000, NH = H1 - H0;
const mkt = new Float64Array(NH); let lv = Math.log(.007);
for (let i = 0; i < NH; i++) { lv += .002 * (Math.log(.007) - lv) + .03 * gauss(); mkt[i] = Math.exp(lv) * gauss(); }
const coins = U.CANDIDATES.slice(0, 14);
coins.forEach((s, k) => {
  const startH = k < 2 ? 0 : Math.floor(rnd() * 24 * 365 * 3.2 / 24) * 24, hb = []; let p = 100 * (1 + k), beta = .7 + .6 * rnd();
  for (let i = startH; i < NH; i++) { const r = beta * mkt[i] + .006 * gauss(), o = p, c = p * Math.exp(r), hi = Math.max(o, c) * (1 + .002 * rnd()), lo = Math.min(o, c) * (1 - .002 * rnd()); hb.push([(H0 + i) * 3600, o, hi, lo, c, 100 * rnd()]); p = c; }
  const db = []; let cur = null;
  for (const z of hb) { const d = Math.floor(z[0] / 86400); if (!cur || cur[0] !== d * 86400) { if (cur) db.push(cur); cur = [d * 86400, z[1], z[2], z[3], z[4], 0]; } cur[2] = Math.max(cur[2], z[2]); cur[3] = Math.min(cur[3], z[3]); cur[4] = z[4]; cur[5] += z[5]; }
  db.push(cur);
  for (const src of ['bitfinex', 'binance']) { fs.mkdirSync(path.join(DD, src), { recursive: true }); fs.writeFileSync(path.join(DD, src, `${s}_1d.json`), JSON.stringify({ source: 'SYNTHETIC', coin: s, tf: '1d', b: db })); }
  fs.writeFileSync(path.join(DD, 'bitfinex', `${s}_1h.json`), JSON.stringify({ source: 'SYNTHETIC', coin: s, tf: '1h', b: hb }));
  if (s === 'BTC') { fs.mkdirSync(path.join(DD, 'bitstamp'), { recursive: true }); fs.writeFileSync(path.join(DD, 'bitstamp', 'BTC_1d.json'), JSON.stringify({ source: 'SYNTHETIC', coin: s, tf: '1d', b: db })); }
});
console.log('synthetic data written to', DD, coins.join(' '));
