// node selftest.js : hand-made bars where each definition must fire on a known bar. No market data needed.
'use strict';
const X = require('./lib.js');
let fail = 0; const eq = (name, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) fail++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: fired on bars ${JSON.stringify(got)}${ok ? '' : ', wanted ' + JSON.stringify(want)}`); };
const on = a => { const r = []; for (let i = 0; i < a.length; i++) if (a[i]) r.push(i); return r; };
// flat market: 30 bars 100..101 with range 1 (so AR = 1), then the pattern
function mkBars(tail) { const b = []; for (let i = 0; i < 30; i++) b.push([100.4, 101, 100, 100.6]); for (const x of tail) b.push(x); const n = b.length; return { n, d: Int32Array.from(b, (_, i) => 20000103 + i), o: Float64Array.from(b, x => x[0]), h: Float64Array.from(b, x => x[1]), l: Float64Array.from(b, x => x[2]), c: Float64Array.from(b, x => x[3]) }; }
const run = (tail, sgn = 1) => X.side(mkBars(tail), X.DEF, sgn, 'W', null).S; // 'W' = no weekly context needed
{ // sweep: bar 30 dips under the 20-bar low (100) and closes back above it
  const S = run([[100.5, 100.8, 99.5, 100.3]]); eq('SW20', on(S.SW20), [30]); eq('LOW20', on(S.LOW20), [30]); eq('LOWTOP20 (close in top half)', on(S.LOWTOP20), [30]);
  const S2 = run([[100.5, 100.8, 99.5, 99.8]]); eq('no sweep when the close stays below', on(S2.SW20), []); eq('but still a new low', on(S2.LOW20), [30]);
}
{ // bullish gap on bar 32: low 102.2 above the high of bar 30 (101.5). Return into it on bar 34.
  const S = run([[100.6, 101.5, 100.5, 101.4], [101.4, 103, 100.9, 102.9], [102.9, 103.5, 102.2, 103.3], [103.3, 103.8, 102.9, 103.6], [103.6, 103.7, 101.9, 102.5]]);
  eq('FVG', on(S.FVG), [32]); eq('FVGTAP (first touch, closes inside or above)', on(S.FVGTAP), [34]);
}
{ // bearish gap on bar 32 (high 98.8 below the low of bar 30, 99.5), then bar 34 closes above the top of the gap (99.5): inverse gap
  const S = run([[100.4, 100.6, 99.5, 99.6], [99.6, 99.6, 98, 98.1], [98.1, 98.8, 98.05, 98.5], [98.5, 99.2, 98.3, 99.0], [99.0, 100.2, 98.9, 100.0]]);
  eq('IFVG', on(S.IFVG), [34]);
  // new lows on bars 30 and 31 but never a close back above the old low: no sweep, so no combination
  eq('SW20>IFVG needs a sweep', on(S['SW20>IFVG']), []);
}
{ // sweep, then inverse gap: bars 30-32 make a bearish gap (top 100.1), bars 32-33 sweep the low, bar 34 closes back through the gap
  const S = run([[100.4, 100.6, 100.1, 100.2], [100.2, 100.2, 99.2, 99.3], [99.3, 99.9, 99.0, 99.6], [99.6, 99.7, 98.5, 99.2], [99.2, 100.6, 99.1, 100.5]]);
  eq('sweeps of the 20-bar low (bars 32 and 33 both dip under the prior low and close back above)', on(S.SW20), [32, 33]); eq('IFVG', on(S.IFVG), [34]); eq('SW20>IFVG', on(S['SW20>IFVG']), [34]);
}
{ // pivot timing: swing low on bar 32 is only known at the close of bar 35. A sweep of it can fire on bar 36 at the earliest.
  const tail = [[100.5, 100.9, 100.2, 100.4], [100.4, 100.6, 99.8, 100.0], [100.0, 100.3, 99.0, 100.1], [100.1, 100.8, 99.9, 100.6], [100.6, 101.2, 100.3, 101.0], [101.0, 101.4, 100.6, 101.2], [101.2, 101.3, 98.8, 99.4]];
  const S = run(tail); eq('SWPV (sweep of the confirmed swing low at 99.0)', on(S.SWPV), [36]);
  const S3 = run(tail.slice(0, 5).concat([[101.0, 101.1, 98.8, 99.4]])); eq('no SWPV while the swing low is not yet confirmed', on(S3.SWPV), []);
}
{ // displacement: range 2.5 with AR 1, close in the top quarter
  const S = run([[100.5, 103, 100.5, 102.8]]); eq('DISP', on(S.DISP), [30]); eq('mirror: no bearish displacement', on(run([[100.5, 103, 100.5, 102.8]], -1).DISP), []);
}
{ // mirror: the upside-down sweep is a sweep of the 20-bar high
  eq('SW20 mirror (sweep of the high)', on(run([[100.5, 101.6, 100.2, 100.7]], -1).SW20), [30]);
}
console.log(fail ? `${fail} FAILED` : 'all definitions fire where they should'); process.exitCode = fail ? 1 : 0;
