// mine_intraday.js : machine search for intraday rules on 5-minute bars, following PLAN.md.
//   node mine_intraday.js            (self-checks, real search, 7 luck slides, 5 random runs)
// Only DISCOVER (2016-2019) and CONFIRM (2020-2022) are ever in memory: yi.js does not read later days.
'use strict';
const fs = require('fs');
const path = require('path');
const yi = require('./yi.js');
const { NB, REC, O, H, L, C, V, PMH, PML } = yi;
if (yi.UNLOCKED) { console.error('YI_SET=lock is set: this search must never see the locked years. Stopping.'); process.exit(1); }

// ---------------------------------------------------------------- settings (all fixed before any result)
const DEC = [5, 17, 41, 65, 71];                       // decision bar index: closes at 10:00, 11:00, 13:00, 15:00, 15:30
const DEC_NAME = ['10:00', '11:00', '13:00', '15:00', '15:30'];
const TRAIL = 60, TR_LO = 11, TR_HI = 48;              // trailing window: "low" = below the 12th lowest, "high" = above the 12th highest of the prior 60 full days
const RV_DAYS = 20, RV_LO = 0.7, RV_HI = 1.5;          // relative volume vs prior 20 full days, fixed cut-offs
const POS_LO = 0.2, POS_HI = 0.8;                      // position inside a range, fixed cut-offs
const BREADTH_MIN = 6;                                 // at least 6 of the 9 sector funds
const D_T = 4, D_DAYS = 150, C_T = 2.5;                // the bars from PLAN.md
const COST = { funds: 0.0002, stocks: 0.0004 };        // per side
const SLIDES = [100, 200, 300, 400, 500, 600, 700];
const RANDOM_SEEDS = [11, 22, 33, 44, 55];
const BAD = { XLF: new Set([20160919, 20160920]) };    // XLF spun off its real-estate stocks on 2016-09-19; the data shows a fake -17.7% gap

const OWN = ['gapLo', 'gapHi', 'f30Lo', 'f30Hi', 'retLo', 'retHi', 'posLo', 'posHi', 'vwapLo', 'vwapHi', 'rvolLo', 'rvolHi',
  'belowPmLow', 'abovePmHigh', 'belowYLow', 'aboveYHigh', 'yRetLo', 'yRetHi', 'yPosLo', 'yPosHi'];
const NOWN = OWN.length;                               // 20
const CNAME = OWN.concat(OWN.map(s => 'SPY.' + s), ['sectorsAtLows', 'sectorsAtHighs']);
const NC = CNAME.length;                               // 42
const WORDS = {
  gapLo: 'overnight gap is LOW', gapHi: 'overnight gap is HIGH',
  f30Lo: 'first-30-minute return is LOW', f30Hi: 'first-30-minute return is HIGH',
  retLo: 'return since the open is LOW', retHi: 'return since the open is HIGH',
  posLo: 'price is in the bottom 20% of today\'s range so far', posHi: 'price is in the top 20% of today\'s range so far',
  vwapLo: 'price is unusually far BELOW today\'s average traded price (VWAP)', vwapHi: 'price is unusually far ABOVE today\'s average traded price (VWAP)',
  rvolLo: 'volume so far is under 0.7x normal', rvolHi: 'volume so far is over 1.5x normal',
  belowPmLow: 'price is below the pre-market low', abovePmHigh: 'price is above the pre-market high',
  belowYLow: 'price is below yesterday\'s low', aboveYHigh: 'price is above yesterday\'s high',
  yRetLo: 'yesterday\'s return was LOW', yRetHi: 'yesterday\'s return was HIGH',
  yPosLo: 'yesterday closed in the bottom 20% of its range', yPosHi: 'yesterday closed in the top 20% of its range',
  sectorsAtLows: 'at least 6 of the 9 sector funds sit in the bottom 20% of their day\'s range', sectorsAtHighs: 'at least 6 of the 9 sector funds sit in the top 20% of their day\'s range'
};
function condWords(c) { const n = CNAME[c]; return n.startsWith('SPY.') ? 'SPY: ' + WORDS[n.slice(4)] : (c < NOWN ? 'this market: ' + WORDS[n] : WORDS[n]); }

// ---------------------------------------------------------------- load
const ALL = yi.FUNDS.concat(yi.STOCKS);
const S = {}; for (const sym of ALL) S[sym] = yi.loadSym(sym);
const days = S.SPY.days, N = days.length;
for (const sym of ALL) { if (S[sym].days.length !== N) throw new Error(sym + ' has a different day count'); for (let d = 0; d < N; d++) if (S[sym].days[d] !== days[d]) throw new Error(sym + ' calendar differs'); }
if (days[N - 1] >= yi.LOCK_FROM) throw new Error('LOCK BREACH');
const period = new Int8Array(N); for (let d = 0; d < N; d++) period[d] = yi.periodOf(days[d]);
const nb = {}; for (const sym of ALL) { nb[sym] = new Uint8Array(N); for (let d = 0; d < N; d++) nb[sym][d] = yi.validBars(S[sym], d); }
const halfDay = new Uint8Array(N), dayOK = new Uint8Array(N);
const droppedHalf = [], droppedSpy = [];
for (let d = 0; d < N; d++) {
  let short = 0; for (const sym of ALL) if (nb[sym][d] < 70) short++;
  if (short >= 10) { halfDay[d] = 1; droppedHalf.push(days[d]); }
  else if (nb.SPY[d] !== NB) droppedSpy.push(days[d]);
  dayOK[d] = (!halfDay[d] && nb.SPY[d] === NB) ? 1 : 0;
}
const valid = {}; let nValidSymDays = 0, nHoleSymDays = 0;
for (const sym of ALL) { valid[sym] = new Uint8Array(N); for (let d = 0; d < N; d++) { const ok = dayOK[d] && nb[sym][d] === NB && !(BAD[sym] && BAD[sym].has(days[d])); valid[sym][d] = ok ? 1 : 0; if (ok) nValidSymDays++; else if (dayOK[d]) nHoleSymDays++; } }
console.log('days loaded', N, days[0], '..', days[N - 1], ' (nothing from 2023 on is in memory)');
console.log('half days dropped for every market (' + droppedHalf.length + '):', droppedHalf.join(' '));
console.log('days dropped because SPY has a hole (' + droppedSpy.length + '):', droppedSpy.join(' '));
console.log('usable days', dayOK.reduce((a, b) => a + b, 0), ' usable market-days', nValidSymDays, ' market-days dropped for holes on usable days', nHoleSymDays);

// daily summary (open/high/low/close of each day, half days cut at 13:00) for "yesterday" features
const daily = {};
for (const sym of ALL) {
  const a = S[sym].a, dC = new Float64Array(N).fill(NaN), dH = new Float64Array(N).fill(NaN), dL = new Float64Array(N).fill(NaN);
  for (let d = 0; d < N; d++) {
    const o = d * REC, lim = halfDay[d] ? 42 : NB; let hi = -Infinity, lo = Infinity, cl = NaN;
    for (let i = 0; i < lim; i++) { const c = a[o + C + i]; if (!(c > 0)) continue; if (a[o + H + i] > hi) hi = a[o + H + i]; if (a[o + L + i] < lo) lo = a[o + L + i]; cl = c; }
    if (cl > 0) { dC[d] = cl; dH[d] = hi; dL[d] = lo; }
  }
  daily[sym] = { dC, dH, dL };
}

// ---------------------------------------------------------------- features -> conditions per market, per decision time
function makeTrail() { const h = []; return { test(v) { let r = 0, ok = false; if (h.length === TRAIL) { const s = h.slice().sort((x, y) => x - y); ok = true; if (v < s[TR_LO]) r = -1; else if (v > s[TR_HI]) r = 1; } h.push(v); if (h.length > TRAIL) h.shift(); return ok ? r : 0; } }; }
// own[sym][ki] = Uint8Array(N*20). posAt[sym][ki] = Float32Array(N) range position (for sector breadth).
const own = {}, posAt = {};
for (const sym of ALL) {
  own[sym] = []; posAt[sym] = [];
  const a = S[sym].a, { dC, dH, dL } = daily[sym];
  for (let ki = 0; ki < DEC.length; ki++) {
    const k = DEC[ki], out = new Uint8Array(N * NOWN), pos = new Float32Array(N).fill(NaN);
    const tGap = makeTrail(), tF30 = makeTrail(), tRet = makeTrail(), tVw = makeTrail(), tYr = makeTrail(); const volHist = [];
    for (let d = 2; d < N; d++) {
      if (!valid[sym][d]) continue;
      const o = d * REC, b = d * NOWN;
      let hi = -Infinity, lo = Infinity, cv = 0, cpv = 0;
      for (let i = 0; i <= k; i++) { const h = a[o + H + i], l = a[o + L + i], c = a[o + C + i], v = a[o + V + i]; if (h > hi) hi = h; if (l < lo) lo = l; cv += v; cpv += v * (h + l + c) / 3; }
      const op = a[o + O], ck = a[o + C + k], pc = dC[d - 1], ppc = dC[d - 2];
      // trailing-window features
      if (pc > 0) { const r = tGap.test(op / pc - 1); if (r < 0) out[b + 0] = 1; else if (r > 0) out[b + 1] = 1; }
      { const r = tF30.test(a[o + C + 5] / op - 1); if (r < 0) out[b + 2] = 1; else if (r > 0) out[b + 3] = 1; }
      { const r = tRet.test(ck / op - 1); if (r < 0) out[b + 4] = 1; else if (r > 0) out[b + 5] = 1; }
      if (hi > lo) { const p = (ck - lo) / (hi - lo); pos[d] = p; if (p <= POS_LO) out[b + 6] = 1; else if (p >= POS_HI) out[b + 7] = 1; }
      if (cv > 0) { const r = tVw.test(ck / (cpv / cv) - 1); if (r < 0) out[b + 8] = 1; else if (r > 0) out[b + 9] = 1; }
      if (volHist.length === RV_DAYS) { let m = 0; for (const x of volHist) m += x; m /= RV_DAYS; if (m > 0) { const rv = cv / m; if (rv < RV_LO) out[b + 10] = 1; else if (rv > RV_HI) out[b + 11] = 1; } }
      volHist.push(cv); if (volHist.length > RV_DAYS) volHist.shift();
      const pmh = a[o + PMH], pml = a[o + PML];
      if (pml > 0 && ck < pml) out[b + 12] = 1; if (pmh > 0 && ck > pmh) out[b + 13] = 1;
      if (dL[d - 1] > 0 && ck < dL[d - 1]) out[b + 14] = 1; if (dH[d - 1] > 0 && ck > dH[d - 1]) out[b + 15] = 1;
      if (pc > 0 && ppc > 0) { const r = tYr.test(pc / ppc - 1); if (r < 0) out[b + 16] = 1; else if (r > 0) out[b + 17] = 1; }
      if (dH[d - 1] > dL[d - 1]) { const p = (pc - dL[d - 1]) / (dH[d - 1] - dL[d - 1]); if (p <= POS_LO) out[b + 18] = 1; else if (p >= POS_HI) out[b + 19] = 1; }
    }
    own[sym].push(out); posAt[sym].push(pos);
  }
}
// sector breadth per decision time: [atLows, atHighs] per day (needs all 9 sector funds usable that day)
const breadth = DEC.map((k, ki) => { const lo = new Uint8Array(N), hi = new Uint8Array(N); for (let d = 0; d < N; d++) { let nl = 0, nh = 0, ok = true; for (const s of yi.SECTORS) { const p = posAt[s][ki][d]; if (!valid[s][d] || !(p === p)) { ok = false; break; } if (p <= POS_LO) nl++; else if (p >= POS_HI) nh++; } if (ok) { if (nl >= BREADTH_MIN) lo[d] = 1; if (nh >= BREADTH_MIN) hi[d] = 1; } } return { lo, hi }; });

// ---------------------------------------------------------------- panels: returns, normal returns, masks
function exitsFor(k) { const e = []; const entry = k + 1; if (entry + 5 < NB - 1) e.push({ bar: entry + 5, name: '+30 min' }); if (entry + 11 < NB - 1) e.push({ bar: entry + 11, name: '+60 min' }); e.push({ bar: NB - 1, name: '16:00' }); return e; }
function buildPanel(name, syms) {
  const M = syms.length; if (M > 31) throw new Error('panel too wide for a 32-bit mask');
  const vm = new Uint32Array(N);
  for (let d = 0; d < N; d++) { let mk = 0; for (let m = 0; m < M; m++) if (valid[syms[m]][d]) mk |= (1 << m); vm[d] = mk >>> 0; }
  const slots = [];
  for (let ki = 0; ki < DEC.length; ki++) {
    const k = DEC[ki], exits = exitsFor(k);
    const ex = exits.map(() => new Float64Array(N * M)), raw = exits.map(() => new Float64Array(N * M));
    const normal = exits.map(() => [new Float64Array(M), new Float64Array(M)]);
    for (let x = 0; x < exits.length; x++) for (let m = 0; m < M; m++) {
      const a = S[syms[m]].a, sum = [0, 0], cnt = [0, 0];
      for (let d = 0; d < N; d++) { if (!valid[syms[m]][d]) continue; const o = d * REC; const r = a[o + C + exits[x].bar] / a[o + O + k + 1] - 1; raw[x][d * M + m] = r; sum[period[d]] += r; cnt[period[d]]++; }
      for (let p = 0; p < 2; p++) normal[x][p][m] = sum[p] / cnt[p];
      for (let d = 0; d < N; d++) if (valid[syms[m]][d]) ex[x][d * M + m] = raw[x][d * M + m] - normal[x][period[d]][m];
    }
    // real condition masks
    const masks = []; for (let c = 0; c < NC; c++) masks.push(new Uint32Array(N));
    for (let d = 0; d < N; d++) {
      if (!vm[d]) continue;
      for (let m = 0; m < M; m++) { if (!((vm[d] >>> m) & 1)) continue; const o = own[syms[m]][ki], b = d * NOWN; for (let c = 0; c < NOWN; c++) if (o[b + c]) masks[c][d] |= (1 << m); }
      const so = own.SPY[ki], b = d * NOWN; for (let c = 0; c < NOWN; c++) if (so[b + c]) masks[NOWN + c][d] = vm[d];
      if (breadth[ki].lo[d]) masks[2 * NOWN][d] = vm[d]; if (breadth[ki].hi[d]) masks[2 * NOWN + 1][d] = vm[d];
    }
    // active conditions: at 10:00 the first-30-minute return IS the return since the open, so keep only one of them
    const active = []; for (let c = 0; c < NC; c++) { if (ki === 0 && (c === 2 || c === 3 || c === NOWN + 2 || c === NOWN + 3)) continue; active.push(c); }
    // leaked mask for the self-check: "today's 16:00 close ends above the price at decision time" (known only after the fact)
    const leak = new Uint32Array(N);
    for (let d = 0; d < N; d++) for (let m = 0; m < M; m++) if ((vm[d] >>> m) & 1) { const a = S[syms[m]].a, o = d * REC; if (a[o + C + NB - 1] > a[o + C + k]) leak[d] |= (1 << m); }
    slots.push({ ki, k, exits, ex, raw, masks, active, leak });
  }
  return { name, syms, M, vm, slots, cost: COST[name] };
}

// ---------------------------------------------------------------- scoring
// One number per day = average excess return of all markets in the signal that day. Returns stats per exit per period.
function scoreMask(panel, slot, getMask) {
  const M = panel.M, X = slot.exits.length;
  const n = new Float64Array(X * 2), s = new Float64Array(X * 2), ss = new Float64Array(X * 2), sr = new Float64Array(X * 2), tr = new Float64Array(2);
  const dayCount = [0, 0];
  for (let d = 0; d < N; d++) {
    let mk = getMask(d); if (!mk) continue;
    const p = period[d]; let cnt = 0; const acc = [0, 0, 0], accr = [0, 0, 0];
    while (mk) { const low = mk & -mk, m = 31 - Math.clz32(low); mk ^= low; cnt++; const i = d * M + m; for (let x = 0; x < X; x++) { acc[x] += slot.ex[x][i]; accr[x] += slot.raw[x][i]; } }
    tr[p] += cnt; dayCount[p]++;
    for (let x = 0; x < X; x++) { const v = acc[x] / cnt, j = x * 2 + p; n[j]++; s[j] += v; ss[j] += v * v; sr[j] += accr[x] / cnt; }
  }
  const out = [];
  for (let x = 0; x < X; x++) { const r = []; for (let p = 0; p < 2; p++) { const j = x * 2 + p, nn = n[j], mean = nn ? s[j] / nn : 0; const va = nn > 1 ? (ss[j] - nn * mean * mean) / (nn - 1) : 0; const t = (nn > 1 && va > 0) ? mean / Math.sqrt(va / nn) : 0; r.push({ days: nn, mean, t, rawMean: nn ? sr[j] / nn : 0, trades: tr[p] }); } out.push(r); }
  return out;
}
function judge(st, cost) {   // st = [discover, confirm] stats for one exit
  const D = st[0], Cf = st[1]; const sign = D.mean >= 0 ? 1 : -1; const rt = 2 * cost;
  const dpass = Math.abs(D.t) >= D_T && D.days >= D_DAYS;
  const cpass = dpass && Cf.t * sign >= C_T;
  const c1 = cpass && D.mean * sign > rt && Cf.mean * sign > rt;
  const c2 = cpass && D.mean * sign > 2 * rt && Cf.mean * sign > 2 * rt;
  return { sign, dpass, cpass, c1, c2 };
}
// the whole pipeline for one panel. maskSource(slot) -> array of NC Uint32Array(N); slide = days to slide the signals.
function pipeline(panel, maskSource, slide, keep) {
  const cnt = { tested: 0, enoughDays: 0, t3: 0, dpass: 0, cpass: 0, clear1: 0, winners: 0, maxAbsT: 0, sdT: 0 }; const recs = []; let sq = 0;
  for (const slot of panel.slots) {
    const src = maskSource(slot), sm = [];
    for (let c = 0; c < NC; c++) { const m = new Uint32Array(N), b = src[c]; for (let d = 0; d < N; d++) m[d] = b[(d + slide) % N] & panel.vm[d]; sm.push(m); }
    const act = slot.active;
    const doRule = (a, b) => {
      const A = sm[a], B = b < 0 ? null : sm[b];
      const st = scoreMask(panel, slot, B ? (d => A[d] & B[d]) : (d => A[d]));
      for (let x = 0; x < slot.exits.length; x++) {
        cnt.tested++; const j = judge(st[x], panel.cost); if (st[x][0].days >= D_DAYS) { const at = Math.abs(st[x][0].t); cnt.enoughDays++; sq += at * at; if (at >= 3) cnt.t3++; if (at > cnt.maxAbsT) cnt.maxAbsT = at; }
        if (j.dpass) cnt.dpass++; if (j.cpass) cnt.cpass++; if (j.c1) cnt.clear1++; if (j.c2) cnt.winners++;
        if (keep && st[x][0].days >= D_DAYS && Math.abs(st[x][0].t) >= 3.5) recs.push({ panel: panel.name, time: DEC_NAME[slot.ki], exit: slot.exits[x].name, a, b, side: j.sign > 0 ? 'LONG' : 'SHORT', D: st[x][0], C: st[x][1], dpass: j.dpass, cpass: j.cpass, c1: j.c1, c2: j.c2 });
      }
    };
    for (let i = 0; i < act.length; i++) doRule(act[i], -1);
    for (let i = 0; i < act.length; i++) for (let j = i + 1; j < act.length; j++) { if ((act[i] >> 1) === (act[j] >> 1)) continue; doRule(act[i], act[j]); }
  }
  cnt.sdT = Math.sqrt(sq / Math.max(1, cnt.enoughDays));
  return { cnt, recs };
}
function randomSource(panel, seed) {   // same shape as the real conditions: 20 per-market coin flips + 22 whole-market coin flips, each true 20% of the time
  return slot => { const r = yi.rng(seed * 1000 + slot.ki * 7 + (panel.name === 'funds' ? 1 : 2)); const ms = []; for (let c = 0; c < NC; c++) { const m = new Uint32Array(N); for (let d = 0; d < N; d++) { if (c < NOWN) { let mk = 0; for (let q = 0; q < panel.M; q++) if (r() < 0.2) mk |= (1 << q); m[d] = (mk & panel.vm[d]) >>> 0; } else m[d] = r() < 0.2 ? panel.vm[d] : 0; } ms.push(m); } return ms; };
}
const pct = v => (v * 100).toFixed(3) + '%';
function ruleWords(r) { return 'At ' + r.time + ' New York, if [' + condWords(r.a) + ']' + (r.b >= 0 ? ' AND [' + condWords(r.b) + ']' : '') + ', go ' + r.side + ' at the open of the next 5-minute bar, exit at ' + (r.exit === '16:00' ? 'the 16:00 close' : r.exit + ' after entry (bar close)') + '.'; }

// ---------------------------------------------------------------- run
const panels = [buildPanel('funds', yi.FUNDS), buildPanel('stocks', yi.STOCKS)];
const summary = { command: 'node mine_intraday.js', days: N, firstDay: days[0], lastDay: days[N - 1], usableDays: dayOK.reduce((a, b) => a + b, 0), droppedHalf, droppedSpy, panels: {} };

console.log('\n=== SELF-CHECKS ===');
let selfOK = true; summary.self = { leak: [], always: [], random: [] };
for (const panel of panels) {
  for (const slot of panel.slots) {
    const xi = slot.exits.length - 1;   // exit at 16:00
    const st = scoreMask(panel, slot, d => slot.leak[d])[xi], j = judge(st, panel.cost);
    const al = scoreMask(panel, slot, d => panel.vm[d])[xi];
    console.log(`leak  ${panel.name.padEnd(6)} ${DEC_NAME[slot.ki]} -> 16:00  discover t=${st[0].t.toFixed(1)} (${st[0].days} days, avg ${pct(st[0].mean)})  confirm t=${st[1].t.toFixed(1)} (avg ${pct(st[1].mean)})  counted as winner: ${j.c2}   | always-on rule t: discover ${al[0].t.toFixed(2)} confirm ${al[1].t.toFixed(2)}`);
    summary.self.leak.push({ panel: panel.name, time: DEC_NAME[slot.ki], tD: st[0].t, tC: st[1].t, winner: j.c2 });
    summary.self.always.push({ panel: panel.name, time: DEC_NAME[slot.ki], tD: al[0].t, tC: al[1].t });
    if (!j.c2) selfOK = false; if (Math.abs(al[0].t) > 1 || Math.abs(al[1].t) > 1) selfOK = false;
  }
}
let rndWinners = 0;
for (const seed of RANDOM_SEEDS) { const row = { seed }; for (const panel of panels) { const r = pipeline(panel, randomSource(panel, seed), 0, false); row[panel.name] = r.cnt; rndWinners += r.cnt.winners; }
  console.log(`random features, seed ${seed}:  ` + ['funds', 'stocks'].map(q => `${q} tested ${row[q].tested} with>=150 days ${row[q].enoughDays} spread-of-t ${row[q].sdT.toFixed(2)} biggest|t| ${row[q].maxAbsT.toFixed(2)} |t|>=3: ${row[q].t3} pass-discovery ${row[q].dpass} pass-confirm ${row[q].cpass} winners ${row[q].winners}`).join(' | ')); summary.self.random.push(row); }
if (rndWinners > 0) selfOK = false;
summary.self.ok = selfOK;
console.log('SELF-CHECKS ' + (selfOK ? 'PASSED: the leaked feature lights up everywhere, the always-on rule earns nothing, random features produce no winner.' : 'FAILED: do not trust anything below.'));

console.log('\n=== REAL SEARCH ===');
const allRecs = [];
for (const panel of panels) {
  const r = pipeline(panel, slot => slot.masks, 0, true); summary.panels[panel.name] = { real: r.cnt, luck: [] }; for (const x of r.recs) allRecs.push(x);
  console.log(`${panel.name}: rules tested ${r.cnt.tested} (each read both ways, long or short = ${2 * r.cnt.tested} ideas)  with>=150 discovery days ${r.cnt.enoughDays}  spread-of-t ${r.cnt.sdT.toFixed(2)}  biggest|t| ${r.cnt.maxAbsT.toFixed(2)}  |t|>=3: ${r.cnt.t3}  pass discovery ${r.cnt.dpass}  also pass confirm ${r.cnt.cpass}  also clear 1x costs ${r.cnt.clear1}  WINNERS (clear 2x costs) ${r.cnt.winners}`);
}
console.log('\n=== LUCK CHECK (signals slid in time, whole pipeline rerun) ===');
for (const sl of SLIDES) { let line = `slide ${sl} days:`; for (const panel of panels) { const r = pipeline(panel, slot => slot.masks, sl, false); summary.panels[panel.name].luck.push(Object.assign({ slide: sl }, r.cnt)); line += `  ${panel.name} spread-of-t ${r.cnt.sdT.toFixed(2)} biggest|t| ${r.cnt.maxAbsT.toFixed(2)} |t|>=3: ${r.cnt.t3} pass-discovery ${r.cnt.dpass} pass-confirm ${r.cnt.cpass} clear-1x ${r.cnt.clear1} winners ${r.cnt.winners} |`; } console.log(line); }
for (const panel of panels) { const lk = summary.panels[panel.name].luck, avg = f => (lk.reduce((a, b) => a + b[f], 0) / lk.length).toFixed(1), mx = f => Math.max(...lk.map(b => b[f])), re = summary.panels[panel.name].real; console.log(`${panel.name}: luck average over ${lk.length} slides: |t|>=3: ${avg('t3')} (max ${mx('t3')}), pass-discovery ${avg('dpass')} (max ${mx('dpass')}), pass-confirm ${avg('cpass')} (max ${mx('cpass')}), winners ${avg('winners')} (max ${mx('winners')})   vs REAL: ${re.t3} / ${re.dpass} / ${re.cpass} / ${re.winners}`); }

// ---------------------------------------------------------------- report lists
function line(r, cost) { const sg = r.side === 'LONG' ? 1 : -1, rt = 2 * cost; const d = r.D.mean * sg, c = r.C.mean * sg; return `${r.panel.padEnd(6)} ${r.time}->${r.exit.padEnd(7)} ${r.side.padEnd(5)} days ${String(r.D.days).padStart(4)}/${String(r.C.days).padStart(4)}  t ${(r.D.t).toFixed(2).padStart(6)}/${(r.C.t).toFixed(2).padStart(6)}  avg before costs ${pct(d)}/${pct(c)}  after 1x costs ${pct(d - rt)}/${pct(c - rt)}  after 2x ${pct(d - 2 * rt)}/${pct(c - 2 * rt)}  raw(no baseline) ${pct(r.D.rawMean * sg)}/${pct(r.C.rawMean * sg)}  mkts/day ${(r.D.trades / r.D.days).toFixed(1)}/${(r.C.days ? r.C.trades / r.C.days : 0).toFixed(1)}  ${CNAME[r.a]}${r.b >= 0 ? ' & ' + CNAME[r.b] : ''}`; }
const winners = allRecs.filter(r => r.c2);
console.log('\n=== WINNERS (discover/confirm shown as D/C) ===');
if (!winners.length) console.log('none');
winners.sort((x, y) => Math.abs(y.C.t) - Math.abs(x.C.t));
for (const r of winners) { console.log(line(r, COST[r.panel])); console.log('    RULE: ' + ruleWords(r)); }
console.log('\n=== NEAR MISSES: passed discovery and confirm, best 12 per panel by the weaker period\'s average after 1x costs ===');
for (const panel of panels) { const cp = allRecs.filter(r => r.panel === panel.name && r.cpass && !r.c2); const sg = r => (r.side === 'LONG' ? 1 : -1); cp.sort((x, y) => Math.min(y.D.mean * sg(y), y.C.mean * sg(y)) - Math.min(x.D.mean * sg(x), x.C.mean * sg(x))); for (const r of cp.slice(0, 12)) console.log(line(r, panel.cost)); if (!cp.length) console.log(panel.name + ': none'); }
console.log('\n=== STRONGEST IN DISCOVERY (top 12 per panel by |t| in 2016-2019; shown so you can see how they did in confirm) ===');
for (const panel of panels) { const top = allRecs.filter(r => r.panel === panel.name).sort((x, y) => Math.abs(y.D.t) - Math.abs(x.D.t)).slice(0, 12); for (const r of top) console.log(line(r, panel.cost)); }
summary.winners = winners.map(r => Object.assign({}, r, { a: CNAME[r.a], b: r.b >= 0 ? CNAME[r.b] : null, rule: ruleWords(r) }));
summary.strongest = allRecs.filter(r => r.dpass || Math.abs(r.D.t) >= 3.5).map(r => Object.assign({}, r, { a: CNAME[r.a], b: r.b >= 0 ? CNAME[r.b] : null, rule: ruleWords(r) }));
fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });
// every single condition on its own, for anyone who wants to look (discover / confirm)
{ const rows = ['panel\ttime\texit\tcondition\tdaysD\tdaysC\ttD\ttC\tavgD_pct\tavgC_pct\tmarketsPerDayD'];
  for (const panel of panels) for (const slot of panel.slots) for (const c of slot.active) { const st = scoreMask(panel, slot, d => slot.masks[c][d]); for (let x = 0; x < slot.exits.length; x++) rows.push([panel.name, DEC_NAME[slot.ki], slot.exits[x].name, CNAME[c], st[x][0].days, st[x][1].days, st[x][0].t.toFixed(2), st[x][1].t.toFixed(2), (st[x][0].mean * 100).toFixed(4), (st[x][1].mean * 100).toFixed(4), (st[x][0].days ? st[x][0].trades / st[x][0].days : 0).toFixed(1)].join('\t')); }
  fs.writeFileSync(path.join(__dirname, 'out', 'singles.tsv'), rows.join('\n') + '\n'); }
fs.writeFileSync(path.join(__dirname, 'out', 'summary.json'), JSON.stringify(summary, null, 1));
console.log('\nwrote out/summary.json and out/singles.tsv');
