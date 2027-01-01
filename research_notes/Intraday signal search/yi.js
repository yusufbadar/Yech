// yi.js : loader for the 5-minute data, with the LOCK CUT built in, plus small helpers.
//
// THE CUT: days from 2023-01-01 on are never read from disk unless the environment
// variable YI_SET=lock is set. The loader works out how many days come before the cut
// and reads only that many bytes of the .f32 file, so the locked prices are physically
// not in memory. Nobody should set YI_SET=lock until rules are frozen (see PLAN.md).
'use strict';
const fs = require('fs');
const path = require('path');

const DATA_DIR = process.env.YI_DATA || '/private/tmp/claude-501/s/493653748876/scratchpad/idata';
const LOCK_FROM = 20230101;                 // first locked day
const UNLOCKED = process.env.YI_SET === 'lock';
const NB = 78;                              // 5-minute bars per full day, 9:30..16:00
const REC = NB * 5 + 3;                     // 393 numbers per day
const O = 0, H = NB, L = 2 * NB, C = 3 * NB, V = 4 * NB, PMH = 5 * NB, PML = 5 * NB + 1, PMV = 5 * NB + 2;

const FUNDS = 'SPY QQQ IWM DIA XLF XLK XLE XLV XLI XLP XLY XLU XLB SMH TLT GLD'.split(' ');
const STOCKS = 'AAPL MSFT NVDA AMZN GOOGL META TSLA AMD NFLX JPM BAC XOM CVX WMT HD DIS BA INTC CSCO KO PFE UNH V MA COST CRM AVGO MU'.split(' ');
const SECTORS = 'XLF XLK XLE XLV XLI XLP XLY XLU XLB'.split(' ');

const PERIODS = { discover: [20160101, 20191231], confirm: [20200101, 20221231] };

// Load one symbol. Returns { sym, days:[yyyymmdd], a:Float32Array (393 per day) }.
function loadSym(sym) {
  const j = JSON.parse(fs.readFileSync(path.join(DATA_DIR, sym + '.json'), 'utf8'));
  let n = j.days.length;
  for (let i = 1; i < n; i++) if (j.days[i] <= j.days[i - 1]) throw new Error(sym + ': days not sorted');
  if (!UNLOCKED) { n = 0; while (n < j.days.length && j.days[n] < LOCK_FROM) n++; }
  const days = j.days.slice(0, n);
  const f = path.join(DATA_DIR, sym + '.f32');
  const size = fs.statSync(f).size;
  if (size !== j.days.length * REC * 4) throw new Error(sym + ': file size does not match day count');
  const buf = Buffer.allocUnsafe(n * REC * 4);
  const fd = fs.openSync(f, 'r');
  let got = 0;
  while (got < buf.length) { const r = fs.readSync(fd, buf, got, buf.length - got, got); if (r <= 0) break; got += r; }
  fs.closeSync(fd);
  if (got !== buf.length) throw new Error(sym + ': short read');
  const a = new Float32Array(buf.buffer, buf.byteOffset, n * REC);
  if (!UNLOCKED) for (const d of days) if (d >= LOCK_FROM) throw new Error('LOCK BREACH');
  return { sym, days, a };
}

// number of valid bars (close > 0) in day q of a loaded symbol
function validBars(s, q) { let n = 0; const o = q * REC + C; for (let i = 0; i < NB; i++) if (s.a[o + i] > 0) n++; return n; }

function periodOf(day) {
  if (day >= PERIODS.discover[0] && day <= PERIODS.discover[1]) return 0;
  if (day >= PERIODS.confirm[0] && day <= PERIODS.confirm[1]) return 1;
  if (day >= LOCK_FROM) { if (!UNLOCKED) throw new Error('LOCK BREACH'); return 2; }
  return -1;
}

// small seeded random generator (so the random self-check is repeatable)
function rng(seed) { let s = seed >>> 0; return function () { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

module.exports = { DATA_DIR, LOCK_FROM, UNLOCKED, NB, REC, O, H, L, C, V, PMH, PML, PMV, FUNDS, STOCKS, SECTORS, PERIODS, loadSym, validBars, periodOf, rng };
