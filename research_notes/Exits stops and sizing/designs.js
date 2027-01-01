// The complete, fixed list of exit designs. Written with PLAN.md, before any price was loaded.
// 'N' as a time cap means "the base horizon of the entry" (random 20, dip 5, trend 60 bars); it is resolved in lib.js.
// Fields: cap (bars held, then sell at the next open), stop {t:'p' percent | 'a' ATR14 multiples, v}, trail {t:'p' % off highest high | 'a' ATR14 off close | 'c' chandelier ATR22 off highest high, v},
//         tgt (final profit target in R), half (sell half at this many R), be (move stop to entry after this many R), beAfterHalf, ma {n, dir:'below'|'above'}
// R (the risk unit) = distance from entry to the initial stop; when a design has no hard stop R = 2 x ATR14.
const D = [];
const add = (id, group, words, spec) => D.push({ id, group, words, ...spec });
const STOPS = [['p2', { t: 'p', v: 2 }, '2% stop'], ['p5', { t: 'p', v: 5 }, '5% stop'], ['p8', { t: 'p', v: 8 }, '8% stop'], ['p10', { t: 'p', v: 10 }, '10% stop'], ['p15', { t: 'p', v: 15 }, '15% stop'],
  ['a1', { t: 'a', v: 1 }, '1-ATR stop'], ['a2', { t: 'a', v: 2 }, '2-ATR stop'], ['a3', { t: 'a', v: 3 }, '3-ATR stop'], ['a4', { t: 'a', v: 4 }, '4-ATR stop']];
const S = Object.fromEntries(STOPS.map(([k, s, w]) => [k, { s, w }]));

// 1. time exits alone (120 and 250 are only yardsticks for designs that hold long)
for (const n of [3, 5, 10, 20, 60, 120, 250]) add(`T${n}`, 'time', `sell after ${n} days, no stop`, { cap: n });
// 2. hard stop plus time exit (the 'N' column is "the stop by itself against the base exit")
for (const [k, s, w] of STOPS) for (const n of [3, 5, 10, 20, 60]) add(`S_${k}_T${n}`, 'stop+time', `${w}, else sell after ${n} days`, { cap: n, stop: s });
// 3. profit target alone (no stop; R = 2 ATR)
for (const m of [1, 2, 3]) add(`G${m}R_TN`, 'target', `target at ${m}R (R = 2 ATR), no stop, else sell after N days`, { cap: 'N', tgt: m });
// 4. stop plus target: with the base time exit, and as a bare bracket (250-day safety cap only)
for (const k of ['a1', 'a2', 'a3', 'p5', 'p10']) for (const m of [1, 2, 3]) for (const c of ['N', 250])
  add(`S_${k}_G${m}R_T${c}`, c === 'N' ? 'stop+target+time' : 'bracket only', `${S[k].w}, target at ${m}R, ${c === 'N' ? 'else sell after N days' : 'no time exit'}`, { cap: c, stop: S[k].s, tgt: m });
// 5. break-even: after +1R the stop moves to the entry price
for (const k of ['a2', 'p5']) {
  add(`S_${k}_BE_TN`, 'break-even', `${S[k].w}, moved to entry after +1R, else sell after N days`, { cap: 'N', stop: S[k].s, be: 1 });
  add(`S_${k}_BE_G2R_TN`, 'break-even', `${S[k].w}, moved to entry after +1R, target 2R, else sell after N days`, { cap: 'N', stop: S[k].s, be: 1, tgt: 2 });
}
// 6. scale out: sell half at +1R
for (const k of ['a2', 'p5']) {
  add(`S_${k}_H1R_TN`, 'scale-out', `${S[k].w}, sell half at +1R, rest after N days`, { cap: 'N', stop: S[k].s, half: 1 });
  add(`S_${k}_H1R_BE_TN`, 'scale-out', `${S[k].w}, sell half at +1R then stop to entry, rest after N days`, { cap: 'N', stop: S[k].s, half: 1, beAfterHalf: true });
  add(`S_${k}_H1R_G3R_TN`, 'scale-out', `${S[k].w}, sell half at +1R, rest at 3R, else after N days`, { cap: 'N', stop: S[k].s, half: 1, tgt: 3 });
}
// 7. trailing stops: capped at the base horizon, and "alone" (250-day safety cap)
const TR = [['p', 5, '5% trailing stop'], ['p', 10, '10% trailing stop'], ['p', 15, '15% trailing stop'], ['a', 2, '2-ATR trailing stop'], ['a', 3, '3-ATR trailing stop'], ['a', 4, '4-ATR trailing stop'],
  ['c', 2, 'chandelier 2 ATR'], ['c', 3, 'chandelier 3 ATR'], ['c', 4, 'chandelier 4 ATR']];
for (const [t, v, w] of TR) for (const c of ['N', 250]) add(`TR_${t}${v}_T${c}`, c === 'N' ? 'trail+time' : 'trail alone', `${w}${c === 'N' ? ', else sell after N days' : ', no time exit'}`, { cap: c, trail: { t, v } });
// 8. moving-average exits (decided at the close, sold at the next open)
for (const n of [5, 10, 20, 50]) add(`MA${n}_below`, n <= 10 ? 'short average' : 'average trail', `sell after a close below the ${n}-day average (once price has closed above it)`, { cap: 250, ma: { n, dir: 'below' } });
add('MA5_above', 'short average', 'sell after the first close above the 5-day average, at most 20 days', { cap: 20, ma: { n: 5, dir: 'above' } });

const BASE_N = { random: 20, dip: 5, trend: 60 };
// resolve 'N' for an entry type; returns copies with numeric caps and the index of the base design
function forEntry(entry) { const N = BASE_N[entry]; const L = D.map(d => ({ ...d, cap: d.cap === 'N' ? N : d.cap, capIsN: d.cap === 'N' })); return { list: L, base: L.findIndex(d => d.id === `T${N}`), N }; }
module.exports = { D, BASE_N, forEntry };
if (require.main === module) { const g = {}; for (const d of D) g[d.group] = (g[d.group] || 0) + 1; console.log(D.length, 'designs', g); for (const d of D) console.log(d.id.padEnd(20), d.words); }
