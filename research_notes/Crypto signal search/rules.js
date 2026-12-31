// rules.js: every rule in PLAN.md section 4 as a function of a panel. A traded rule returns, per coin, a wanted weight for each day
// (decided at that day's close). An event rule returns, per coin, a 0/1 signal at each day's close.
const Q = require('./cq.js');
const each = (P, fn) => P.coins.map((c, i) => fn(c, i));
const W0 = P => new Float64Array(P.T), S0 = P => new Uint8Array(P.T);

// ---- trend
// T1: long while the close is above its n-day average
const T1 = n => P => each(P, c => { const m = Q.sma(c.c, n), w = W0(P); for (let t = 0; t < P.T; t++) w[t] = c.c[t] > m[t] ? 1 : 0; return w; });
// T2: buy when the close is the highest close of n days; sell when it is the lowest close of n/2 days
const T2 = n => P => each(P, c => { const H = Q.hi(c.c, n), L = Q.lo(c.c, Math.max(2, Math.round(n / 2))), w = W0(P); let p = 0;
  for (let t = 0; t < P.T; t++) { if (H[t] === H[t] && c.c[t] >= H[t]) p = 1; else if (L[t] === L[t] && c.c[t] <= L[t]) p = 0; w[t] = p; } return w; });
// T3: long while the close is above the close m days ago
const T3 = m => P => each(P, c => { const w = W0(P); for (let t = m; t < P.T; t++) w[t] = c.c[t] > c.c[t - m] ? 1 : 0; return w; });

// ---- sizing by volatility
// V1: always invested, weight = min(1, target / volatility of the last n days), changed only when the wanted weight moves by more than 0.10
const V1 = (target, n) => P => each(P, c => { const s = Q.std(Q.ret(c.c), n), w = W0(P); let cur = 0;
  for (let t = 0; t < P.T; t++) { if (s[t] > 0) { const want = Math.min(1, target / (s[t] * Math.sqrt(Q.YEAR))); if (Math.abs(want - cur) > .10) cur = want; } w[t] = cur; } return w; });
// V2: T1 (n = 100) sized by V1 (60%, 20 days)
const V2 = () => P => { const a = T1(100)(P), b = V1(.6, 20)(P); return a.map((x, i) => x.map((v, t) => v ? b[i][t] : 0)); };

// ---- dips (signals)
const D1 = (cut = .2) => P => each(P, c => { const b = Q.ibs(c), s = S0(P); for (let t = 0; t < P.T; t++) s[t] = b[t] < cut ? 1 : 0; return s; });
const D2 = () => P => each(P, c => { const r = Q.rsi(c.c, 2), s = S0(P); for (let t = 0; t < P.T; t++) s[t] = c.ok[t] && r[t] < 10 ? 1 : 0; return s; });
const D3 = () => P => each(P, c => { const s = S0(P), x = c.c; for (let t = 3; t < P.T; t++) s[t] = c.ok[t] && x[t] < x[t - 1] && x[t - 1] < x[t - 2] && x[t - 2] < x[t - 3] ? 1 : 0; return s; });
const D4 = () => P => each(P, c => { const k = Q.rank(Q.ret(c.c, 7), 365), s = S0(P); for (let t = 0; t < P.T; t++) s[t] = c.ok[t] && k[t] < .10 ? 1 : 0; return s; });
const D5 = () => P => each(P, c => { const r = Q.ret(c.c), sd = Q.std(r, 30), s = S0(P); for (let t = 1; t < P.T; t++) s[t] = c.ok[t] && sd[t - 1] > 0 && r[t] < -2 * sd[t - 1] ? 1 : 0; return s; });
// trend filter for a signal: keep it only when the close is above the n-day average
const above = (sigFn, n = 100) => P => { const sg = sigFn(P); return each(P, (c, i) => { const m = Q.sma(c.c, n), s = S0(P); for (let t = 0; t < P.T; t++) s[t] = sg[i][t] && c.c[t] > m[t] ? 1 : 0; return s; }); };

// ---- washout: share of alive coins closing in the bottom `cut` of their range is at least `frac` (needs 8 coins alive)
// top = true gives the mirror (melt-up). Returns one market-wide 0/1 array.
function washFlag(P, frac = .7, cut = .2, top = false) {
  const B = P.coins.map(c => Q.ibs(c)), f = S0(P);
  for (let t = 0; t < P.T; t++) { let k = 0, n = 0; for (const b of B) { const v = b[t]; if (v !== v) continue; n++; if (top ? v > 1 - cut : v < cut) k++; } f[t] = n >= 8 && k / n >= frac ? 1 : 0; }
  return f;
}
const all = (P, flag) => P.coins.map(() => flag);

// ---- BTC leading the others
function btcFlags(P) {
  const b = P.coins[P.ix.BTC], r1 = Q.ret(b.c, 1), r7 = Q.ret(b.c, 7), k1 = Q.rank(r1, 365), k7 = Q.rank(r7, 365), mk = (k, fn) => { const s = S0(P); for (let t = 0; t < P.T; t++) s[t] = b.ok[t] && fn(k[t]) ? 1 : 0; return s; };
  return { r1hi: mk(k1, v => v > .8), r1lo: mk(k1, v => v < .2), r7hi: mk(k7, v => v > .8), r7lo: mk(k7, v => v < .2), r1 };
}
// L3: BTC up strongly today and this coin's 1-day return minus BTC's is in the coin's own bottom 20% of the last 365 days
const L3 = () => P => { const B = btcFlags(P); return each(P, c => { const s = S0(P); if (c.s === 'BTC') return s; const r = Q.ret(c.c), d = Q.nan(P.T); for (let t = 0; t < P.T; t++) d[t] = r[t] - B.r1[t]; const k = Q.rank(d, 365); for (let t = 0; t < P.T; t++) s[t] = c.ok[t] && B.r1hi[t] && k[t] < .2 ? 1 : 0; return s; }); };
// L4: hold a coin only while BTC is above BTC's n-day average (own = true: and the coin above its own 100-day average)
const L4 = (n, own = false) => P => { const b = P.coins[P.ix.BTC], mb = Q.sma(b.c, n); return each(P, c => { const m = own ? Q.sma(c.c, 100) : null, w = W0(P); for (let t = 0; t < P.T; t++) w[t] = b.c[t] > mb[t] && (!own || c.c[t] > m[t]) ? 1 : 0; return w; }); };

// ---- calendar
const weekday = (P, t) => { const d = P.cal[t]; return new Date(Date.UTC(Math.floor(d / 10000), Math.floor(d / 100) % 100 - 1, d % 100)).getUTCDay(); };  // 0 = Sunday
// signal at the close of the day BEFORE weekday `wd`, so the position is exactly that weekday (known in advance, no peeking)
const dayBefore = wd => P => { const s = S0(P); for (let t = 0; t < P.T; t++) s[t] = (weekday(P, t) + 1) % 7 === wd ? 1 : 0; return all(P, s); };
// C2: hold only the listed weekdays (weights decided the day before)
const holdDays = days => P => { const w = W0(P); for (let t = 0; t < P.T; t++) w[t] = days.includes((weekday(P, t) + 1) % 7) ? 1 : 0; return all(P, w); };

module.exports = { T1, T2, T3, V1, V2, D1, D2, D3, D4, D5, above, washFlag, all, btcFlags, L3, L4, weekday, dayBefore, holdDays, each };
