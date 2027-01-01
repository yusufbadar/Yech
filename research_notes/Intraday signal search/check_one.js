// check_one.js : recompute ONE rule from scratch in a slow, separate way and compare with the miner's log.
// Rule checked: stocks, 11:00, [this market: price unusually far ABOVE VWAP] AND [SPY: price above yesterday's high], long, exit +60 min.
// node check_one.js      (the miner's log line for this rule says: days 266/212, t 4.38/1.57)
'use strict';
const yi = require('./yi.js'); const { NB, REC, O, H, L, C, V } = yi;
const K = 17, ENTRY = 18, EXIT = 29;               // decision bar closes 11:00; enter open of next bar; exit close 60 minutes later
const load = {}; for (const s of yi.FUNDS.concat(yi.STOCKS)) load[s] = yi.loadSym(s);
const days = load.SPY.days, N = days.length;
const bars = (s, d) => yi.validBars(load[s], d);
const half = d => { let n = 0; for (const s in load) if (bars(s, d) < 70) n++; return n >= 10; };
const usable = d => !half(d) && bars('SPY', d) === NB;
const ok = (s, d) => usable(d) && bars(s, d) === NB;
const px = (s, d, f, i) => load[s].a[d * REC + f + i];
function dayHigh(s, d) { const lim = half(d) ? 42 : NB; let h = -1; for (let i = 0; i < lim; i++) if (px(s, d, C, i) > 0) h = Math.max(h, px(s, d, H, i)); return h; }
// SPY condition per day
const spyAbove = d => d > 0 && ok('SPY', d) && px('SPY', d, C, K) > dayHigh('SPY', d - 1);
const per = d => days[d] <= 20191231 ? 0 : 1;
// per stock: vwap distance at 11:00, trailing 60 full days, "high" = above the 12th highest
const sig = {}, ret = {}, base = {};
for (const s of yi.STOCKS) {
  sig[s] = new Array(N).fill(false); ret[s] = new Array(N).fill(null); const hist = []; const sum = [0, 0], cnt = [0, 0];
  for (let d = 2; d < N; d++) {
    if (!ok(s, d)) continue;
    let pv = 0, vv = 0; for (let i = 0; i <= K; i++) { const v = px(s, d, V, i); vv += v; pv += v * (px(s, d, H, i) + px(s, d, L, i) + px(s, d, C, i)) / 3; }
    const dist = px(s, d, C, K) / (pv / vv) - 1;
    if (hist.length >= 60) { const last = hist.slice(-60).sort((a, b) => b - a); if (dist > last[11]) sig[s][d] = true; }
    hist.push(dist);
    const r = px(s, d, C, EXIT) / px(s, d, O, ENTRY) - 1; ret[s][d] = r; sum[per(d)] += r; cnt[per(d)]++;
  }
  base[s] = [sum[0] / cnt[0], sum[1] / cnt[1]];
}
const daily = [[], []];
for (let d = 2; d < N; d++) { if (!spyAbove(d)) continue; let a = 0, n = 0; for (const s of yi.STOCKS) if (sig[s][d] && ret[s][d] !== null) { a += ret[s][d] - base[s][per(d)]; n++; } if (n) daily[per(d)].push(a / n); }
for (const p of [0, 1]) { const x = daily[p], n = x.length, m = x.reduce((a, b) => a + b, 0) / n; const sd = Math.sqrt(x.reduce((a, b) => a + (b - m) * (b - m), 0) / (n - 1)); console.log(p ? 'confirm ' : 'discover', 'days', n, 'avg', (m * 100).toFixed(3) + '%', 't', (m / (sd / Math.sqrt(n))).toFixed(2)); }
