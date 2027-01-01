// Engine self-test on hand-made bars (no market data): proves each fill rule in PLAN.md does what it says. node selftest.js
const L = require('./lib.js');
let bad = 0, n = 0; const eq = (name, got, want, tol = 1e-9) => { n++; if (!(Math.abs(got - want) <= tol)) { bad++; console.log('FAIL', name, 'got', got, 'want', want); } };
// 20 warm-up bars: open 100, high 101, low 99, close 100 -> ATR14 = ATR22 = 2. Then the bars given as [o,h,l,c].
function mk(bars, cost = 0) { const W = 22, T = W + bars.length, M = { sym: 'X', cls: 'etf', cost, o: new Float64Array(T), h: new Float64Array(T), l: new Float64Array(T), c: new Float64Array(T), ok: new Uint8Array(T).fill(1) };
  for (let t = 0; t < W; t++) { M.o[t] = 100; M.h[t] = 101; M.l[t] = 99; M.c[t] = 100; } bars.forEach((b, i) => { [M.o[W + i], M.h[W + i], M.l[W + i], M.c[W + i]] = b; }); return [L.finish(M), W]; }
const run = (bars, spec, o = {}) => { const [M, e] = mk(bars, o.cost || 0), sink = new Float64Array(M.T), cs = new Float64Array(M.T), r = L.simulate(M, e, L.compile({ id: 't', cap: 250, ...spec }), 1, !!o.optim, 1, sink, cs); let s = 0; for (const v of sink) s += v; return { ret: r[0], days: r[1], sum: s, M }; };
const flat = (k, p = 100) => Array.from({ length: k }, () => [p, p + 0.5, p - 0.5, p]);
let r;
r = mk(flat(3)); eq('ATR14 of warm-up', r[0].atr14[21], 2); eq('ATR22 of warm-up', r[0].atr22[21], 2);
// 1 time exit: bought at the open of bar 0, sold at the open of bar 3
r = run([[100, 101, 99, 100], [100, 103, 100, 102], [102, 104, 101, 103], [105, 106, 104, 105], [105, 105, 105, 105]], { cap: 3 }); eq('time exit price', r.ret, 0.05); eq('time exit days', r.days, 3); eq('daily profit adds up', r.sum, r.ret);
// 2 stop touched inside the bar: filled at the stop
r = run([[100, 101, 99, 100], [99, 99.5, 94, 96], [96, 97, 95, 96]], { stop: { t: 'p', v: 5 } }); eq('stop fill at stop', r.ret, -0.05); eq('stop days', r.days, 2);
// 3 gap through the stop: filled at the open, not at the stop
r = run([[100, 101, 99, 100], [90, 92, 88, 91], [91, 92, 90, 91]], { stop: { t: 'p', v: 5 } }); eq('gap fills at open', r.ret, -0.10);
// 4 stop and target inside one bar: stop first (main), target first (optimistic bound). 2-ATR stop = 96, 1R target = 104
const both = [[100, 100.5, 99.5, 100], [100, 105, 95, 100], [100, 101, 99, 100]];
r = run(both, { stop: { t: 'a', v: 2 }, tgt: 1 }); eq('both in bar, pessimistic', r.ret, -0.04);
r = run(both, { stop: { t: 'a', v: 2 }, tgt: 1 }, { optim: true }); eq('both in bar, optimistic', r.ret, 0.04);
// 5 open above the target: filled at the open
r = run([[100, 101, 99, 100], [107, 108, 106, 107]], { stop: { t: 'a', v: 2 }, tgt: 1 }); eq('target gap fills at open', r.ret, 0.07);
// 6 target alone uses R = 2 ATR = 4
r = run([[100, 101, 99, 100], [100, 108.5, 100, 108], [108, 109, 107, 108]], { tgt: 2 }); eq('target alone at 2R', r.ret, 0.08);
// 7 break-even: +1R (104) reached on bar 1, stop is at entry from bar 2; on bar 1 itself the old stop (96) still rules
r = run([[100, 101, 99, 100], [100, 104.5, 97, 103], [103, 103, 99, 101], [101, 102, 100, 101]], { stop: { t: 'a', v: 2 }, be: 1 }); eq('break-even exit at entry', r.ret, 0); eq('break-even day', r.days, 3);
r = run([[100, 101, 99, 100], [100, 103.9, 97, 103], [103, 103, 99, 101], [101, 102, 100, 101], [101, 101, 101, 101]], { stop: { t: 'a', v: 2 }, be: 1, cap: 4 }); eq('no break-even before +1R', r.ret, 0.01);
// 8 scale out: half at 104, rest sold by time at 110
r = run([[100, 101, 99, 100], [100, 105, 100, 105], [105, 106, 104, 105], [110, 110, 110, 110]], { stop: { t: 'a', v: 2 }, half: 1, cap: 3 }); eq('scale-out', r.ret, 0.5 * 0.04 + 0.5 * 0.10); eq('scale-out profit adds up', r.sum, r.ret);
// 9 scale out, then stop to entry, rest stopped at entry
r = run([[100, 101, 99, 100], [100, 105, 100, 105], [105, 106, 99, 100], [100, 100, 100, 100]], { stop: { t: 'a', v: 2 }, half: 1, beAfterHalf: true }); eq('scale-out + break-even', r.ret, 0.02);
// 10 scale out and stop in one bar: pessimistic = whole position stopped; optimistic = half at target, half at stop
r = run(both, { stop: { t: 'a', v: 2 }, half: 1 }); eq('scale-out both, pessimistic', r.ret, -0.04);
r = run(both, { stop: { t: 'a', v: 2 }, half: 1 }, { optim: true }); eq('scale-out both, optimistic', r.ret, 0);
// 11 10% trailing stop off the highest high, moved only at the close: high 120 -> stop 108 from the next bar
r = run([[100, 101, 99, 100], [100, 120, 100, 118], [118, 119, 107, 110], [110, 110, 110, 110]], { trail: { t: 'p', v: 10 } }); eq('trailing stop', r.ret, 0.08);
// 12 trailing stop above the next open: sold at the open
r = run([[100, 101, 99, 100], [100, 120, 100, 105], [104, 106, 103, 105]], { trail: { t: 'p', v: 10 } }); eq('trailing stop gapped', r.ret, 0.04);
// 13 the trailing level does not act inside the bar that set it
r = run([[100, 120, 99, 100], [100, 101, 99.5, 100], [100, 100, 100, 100]], { trail: { t: 'p', v: 10 }, cap: 1 }); eq('no intrabar trail', r.ret, 0); eq('exit at open, days', r.days, 1);
// 14 ATR trail off the close: close 110 on bar 1 with ATR about 2.6 -> stop about 104.7; check it fires on bar 2 at that level
{ const bars = [[100, 101, 99, 100], [100, 111, 100, 110], [110, 110.5, 100, 101], [101, 101, 101, 101]], [M, e] = mk(bars); const lvl = 110 - 2 * M.atr14[e + 1]; r = run(bars, { trail: { t: 'a', v: 2 } }); eq('ATR trail level', r.ret, lvl / 100 - 1); }
// 15 chandelier: highest high 111 - 2 x ATR22
{ const bars = [[100, 101, 99, 100], [100, 111, 100, 110], [110, 110.5, 100, 101], [101, 101, 101, 101]], [M, e] = mk(bars); const lvl = 111 - 2 * M.atr22[e + 1]; r = run(bars, { trail: { t: 'c', v: 2 } }); eq('chandelier level', r.ret, lvl / 100 - 1); }
// 16 average exit: the close before entry (100) is at the 5-day average (100) so it is armed; first close below the average sells at the next open
r = run([[100, 103, 100, 102], [102, 104, 102, 104], [104, 104, 97, 98], [97, 98, 96, 97], [97, 97, 97, 97]], { ma: { n: 5, dir: 'below' } }); eq('close below average -> next open', r.ret, -0.03); eq('average exit days', r.days, 3);
// 17 not armed while price has not yet closed above the average (dip entry): falls first, no exit until it has closed above and then below
{ const pre = flat(1, 100); const bars = [[90, 91, 89, 90], [90, 91, 89, 90], [90, 91, 89, 90], [90, 99, 90, 98], [98, 98, 91, 92], [92, 93, 91, 92], [92, 92, 92, 92]]; const [M, e0] = mk([...pre, ...bars]);
  const sink = new Float64Array(M.T), cs = new Float64Array(M.T); M.c[e0] = 95; L.finish(M); const rr = L.simulate(M, e0 + 1, L.compile({ id: 't', cap: 250, ma: { n: 5, dir: 'below' } }), 1, false, 1, sink, cs); eq('average exit waits to be armed', rr[1], 6); }
// 18 first close above the 5-day average
r = run([[95, 96, 94, 95], [95, 96, 94, 95], [95, 102, 95, 101], [103, 103, 103, 103]], { ma: { n: 5, dir: 'above' }, cap: 20 }); eq('first close above average', r.ret, 103 / 95 - 1, 1e-12);
// 18b close-only stop: the low goes through 95 on bar 1 but the close does not -> no exit; close below on bar 2 -> sold at the open of bar 3
r = run([[100, 101, 99, 100], [99, 99.5, 94, 96], [96, 97, 93, 94], [93.5, 94, 93, 93], [93, 93, 93, 93]], { stop: { t: 'p', v: 5, close: true } }); eq('close-only stop', r.ret, -0.065); eq('close-only stop days', r.days, 3);
// 19 costs: 0.1% per side on entry and on exit value
r = run([[100, 101, 99, 100], [100, 100, 100, 100], [110, 110, 110, 110]], { cap: 2 }, { cost: 0.001 }); eq('costs', r.ret, 0.10 - 0.001 - 0.001 * 1.10);
// 20 T-bill charge only while held: 2 closes held at 0.01% a day
{ const [M, e] = mk([[100, 101, 99, 100], [100, 100, 100, 100], [110, 110, 110, 110]]), sink = new Float64Array(M.T), cs = new Float64Array(M.T).fill(1e-4); const rr = L.simulate(M, e, L.compile({ id: 't', cap: 2 }), 1, false, 0.5, sink, cs); let s = 0; for (const v of sink) s += v; eq('stake and T-bill charge', s, 0.5 * (0.10 - 2e-4)); eq('trade return unchanged', rr[0], 0.10); }
// 21 data ends while in the trade: sold at the last close
r = run([[100, 101, 99, 100], [100, 106, 100, 105]], { cap: 10 }); eq('data end', r.ret, 0.05);
// 22 adding to winners: second unit at +1R = 104, all sold at 110 after 3 bars: 0.10 + (110/104 - 1)
{ const [M, e] = mk([[100, 101, 99, 100], [100, 105, 100, 105], [105, 106, 104, 105], [110, 110, 110, 110]]), sink = new Float64Array(M.T), cs = new Float64Array(M.T); const rr = L.simulateAdd(M, e, 3, 1, 1, 1, 1, sink, cs); let s = 0; for (const v of sink) s += v; eq('add to winner', rr[0], 0.10 + 110 / 104 - 1, 1e-12); eq('add profit adds up', s, rr[0], 1e-12); }
// 23 adding to losers: units at 96 and 92 (gap open at 91 fills at 91), sold at 95
{ const [M, e] = mk([[100, 101, 95, 96], [91, 93, 90, 92], [92, 93, 91, 92], [95, 95, 95, 95]]), cs = new Float64Array(M.T); const rr = L.simulateAdd(M, e, 3, -1, 2, 1, 1, null, cs); eq('add to loser', rr[0], -0.05 + (95 / 96 - 1) + (95 / 91 - 1), 1e-12); }
// 24 no add when the level is not reached
{ const [M, e] = mk([[100, 101, 99, 100], [100, 103, 97, 100], [102, 102, 102, 102]]), cs = new Float64Array(M.T); const rr = L.simulateAdd(M, e, 2, 1, 2, 1, 1, null, cs); eq('no add', rr[0], 0.02); }
// 25 Newey-West t of a constant-plus-noise series is finite and signed
eq('nwT sign', Math.sign(L.nwT(Float64Array.from({ length: 500 }, (_, i) => 1 + ((i * 7919) % 13 - 6) / 10))), 1);
console.log(bad ? `${bad} of ${n} checks FAILED` : `all ${n} engine checks passed`); process.exit(bad ? 1 : 0);
