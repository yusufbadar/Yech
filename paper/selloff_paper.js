#!/usr/bin/env node
// PAPER TRADING ONLY. Tests the "sell-off day" rule on an Alpaca paper account.
// Dry run by default. Orders are sent only with --send.
'use strict';

const fs = require('fs');
const path = require('path');

const PAPER = 'https://paper-api.alpaca.markets';
const DATA = 'https://data.alpaca.markets';
const ALLOWED_HOSTS = Object.freeze([PAPER, DATA]);

const SECTORS = ['XLF', 'XLK', 'XLE', 'XLV', 'XLI', 'XLP', 'XLY', 'XLU', 'XLB'];
const NEAR_LOW = 0.20;
const MIN_COUNT = 7;
const HOLD_DAYS = 3;
const LOG = path.join(__dirname, 'log.csv');

function parseArgs(argv) {
  const o = { send: false, symbol: 'SPY', notional: 10000, history: 0 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--send') o.send = true;
    else if (a === '--symbol') o.symbol = String(argv[++i] || '').toUpperCase();
    else if (a === '--notional') o.notional = Number(argv[++i]);
    else if (a === '--history') o.history = Number(argv[++i]);
    else throw new Error(`Unknown option: ${a}`);
  }
  if (!['SPY', 'QQQ'].includes(o.symbol)) throw new Error('--symbol must be SPY or QQQ');
  if (!(o.notional > 0) || !Number.isFinite(o.notional)) throw new Error('--notional must be a positive number');
  if (!Number.isInteger(o.history) || o.history < 0) throw new Error('--history must be a whole number of days');
  if (o.history && o.send) throw new Error('--history places no orders; do not combine it with --send');
  return o;
}

async function request(base, route, { params, method = 'GET', body, allow404 = false } = {}) {
  if (!ALLOWED_HOSTS.includes(base)) throw new Error(`Blocked host: ${base}`);
  const url = new URL(route, base);
  if (!ALLOWED_HOSTS.includes(url.origin)) throw new Error(`Blocked host: ${url.origin}`);
  for (const [k, v] of Object.entries(params || {})) url.searchParams.set(k, v);

  const key = process.env.APCA_API_KEY_ID;
  const secret = process.env.APCA_API_SECRET_KEY;
  if (!key || !secret) throw new Error('Set APCA_API_KEY_ID and APCA_API_SECRET_KEY (paper keys).');

  const res = await fetch(url, {
    method,
    redirect: 'error', // never follow a redirect to another host
    signal: AbortSignal.timeout(30000),
    headers: {
      'APCA-API-KEY-ID': key,
      'APCA-API-SECRET-KEY': secret,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 404 && allow404) return null;
  const text = await res.text();
  if (!res.ok) {
    const err = new Error(`${method} ${url.pathname} failed: ${res.status} ${text.slice(0, 200)}`);
    err.status = res.status;
    throw err;
  }
  return JSON.parse(text);
}

const dayString = (d) => d.toISOString().slice(0, 10);
const addDays = (day, n) => dayString(new Date(Date.parse(`${day}T00:00:00Z`) + n * 86400000));

// Trading days that are completely over, oldest first, plus the market clock.
async function finishedDays(count) {
  const clock = await request(PAPER, '/v2/clock');
  // Alpaca's clock timestamp is in New York time, e.g. 2026-01-05T17:00:00-05:00
  const today = clock.timestamp.slice(0, 10);
  const nowHHMM = clock.timestamp.slice(11, 16);
  const calendar = await request(PAPER, '/v2/calendar', {
    params: { start: addDays(today, -Math.ceil(count * 1.6) - 20), end: today },
  });
  const days = calendar
    .filter((c) => {
      if (c.date < today) return true;
      if (c.date > today || clock.is_open) return false;
      // today counts only 15 minutes after the close (so the daily bar is settled)
      const [h, m] = c.close.split(':').map(Number);
      const t = h * 60 + m + 15;
      const ready = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
      return nowHHMM >= ready;
    })
    .map((c) => c.date)
    .slice(-count);
  if (days.length < count) throw new Error(`Calendar returned only ${days.length} finished days`);
  return { days, clock };
}

async function fetchBars(days, feed) {
  const bars = Object.fromEntries(SECTORS.map((s) => [s, new Map()]));
  let token;
  do {
    const page = await request(DATA, '/v2/stocks/bars', {
      params: {
        symbols: SECTORS.join(','),
        timeframe: '1Day',
        start: days[0],
        // a date-only end means midnight UTC, which would drop the last day's bar
        end: endStamp(days[days.length - 1]),
        adjustment: 'all',
        feed,
        limit: 10000,
        ...(token ? { page_token: token } : {}),
      },
    });
    for (const [sym, list] of Object.entries(page.bars || {})) {
      for (const b of list) bars[sym].set(b.t.slice(0, 10), b);
    }
    token = page.next_page_token;
  } while (token);
  return bars;
}

// Late enough to include the day's bar, but not in the future / inside the last 16 minutes
// (free data plans refuse very recent SIP data).
function endStamp(day) {
  const late = Date.parse(`${day}T23:59:59Z`);
  return new Date(Math.min(late, Date.now() - 16 * 60000)).toISOString();
}

async function getBars(days) {
  try {
    return { bars: await fetchBars(days, 'sip'), feed: 'sip' };
  } catch (e) {
    if (e.status !== 403 && e.status !== 422) throw e;
    return { bars: await fetchBars(days, 'iex'), feed: 'iex' };
  }
}

// One row per day: how many sectors closed near their low. Refuses to guess on missing data.
function countDays(days, bars) {
  return days.map((date) => {
    let count = 0;
    for (const s of SECTORS) {
      const b = bars[s].get(date);
      if (!b) throw new Error(`Missing ${s} bar for ${date}; not deciding on incomplete data.`);
      if (b.h > b.l && (b.c - b.l) / (b.h - b.l) < NEAR_LOW) count++;
    }
    return { date, count, selloff: count >= MIN_COUNT };
  });
}

// Long for the next open if any of the last HOLD_DAYS days (ending at index i) was a sell-off day.
const wantLong = (rows, i) => rows.slice(Math.max(0, i - HOLD_DAYS + 1), i + 1).some((r) => r.selloff);

async function history(n) {
  // extra days in front so we know whether the rule was already holding
  const first = HOLD_DAYS + 1;
  const { days } = await finishedDays(n + HOLD_DAYS + 1);
  const { bars, feed } = await getBars(days);
  const rows = countDays(days, bars);
  const selloffs = rows.slice(first).filter((r) => r.selloff);
  const buys = [];
  // A buy happens at the open after day i when the target turns from FLAT to LONG.
  // Only buys whose open falls inside the last N days are counted.
  for (let i = first - 1; i < rows.length - 1; i++) {
    if (wantLong(rows, i) && !wantLong(rows, i - 1)) buys.push(rows[i + 1].date);
  }
  const last = rows.length - 1;
  console.log(`History: last ${n} finished days, ${rows[first].date} to ${rows[last].date} (feed: ${feed})`);
  console.log(`Sell-off days: ${selloffs.length}`);
  for (const r of selloffs) console.log(`  ${r.date}  count ${r.count}`);
  console.log(`Buys (at the open of): ${buys.length}`);
  for (const d of buys) console.log(`  ${d}`);
  if (wantLong(rows, last) && !wantLong(rows, last - 1)) console.log('Plus one buy due at the next open.');
}

function buildOrder(target, position, openOrders, account, lastClose, opts) {
  if (openOrders.length) return { action: 'none: open order already exists' };
  const qty = position ? Number(position.qty) : 0;
  const base = { symbol: opts.symbol, type: 'market', time_in_force: 'opg' };
  if (target === 'LONG' && qty === 0) {
    const money = Math.min(opts.notional, Math.max(0, Number(account.cash)));
    const shares = Math.floor(money / lastClose);
    if (shares < 1) return { action: 'none: not enough cash for one share' };
    return { action: `buy ${shares}`, order: { ...base, side: 'buy', qty: String(shares) } };
  }
  if (target === 'FLAT' && qty > 0) {
    return { action: `sell ${position.qty}`, order: { ...base, side: 'sell', qty: position.qty } };
  }
  if (qty < 0) return { action: 'none: short position found, fix it by hand' };
  return { action: 'none: position already matches' };
}

async function lastCloseOf(symbol, day, feed) {
  const page = await request(DATA, '/v2/stocks/bars', {
    params: { symbols: symbol, timeframe: '1Day', start: day, end: endStamp(day), adjustment: 'raw', feed },
  });
  const bar = (page.bars?.[symbol] || []).find((b) => b.t.slice(0, 10) === day);
  if (!bar) throw new Error(`Missing ${symbol} bar for ${day}`);
  return bar.c;
}

function log(line) {
  if (!fs.existsSync(LOG)) fs.writeFileSync(LOG, 'date,count,target,position,action\n');
  fs.appendFileSync(LOG, `${line}\n`);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.history) return history(opts.history);

  const { days, clock } = await finishedDays(15);
  const { bars, feed } = await getBars(days);
  const rows = countDays(days, bars);

  console.log(`PAPER test, ${opts.send ? 'SEND mode' : 'DRY RUN'} (feed: ${feed})`);
  console.log('date        near-low  sell-off');
  for (const r of rows.slice(-10)) {
    console.log(`${r.date}  ${`${r.count}/9`.padEnd(8)}  ${r.selloff ? 'YES' : 'no'}`);
  }

  const latest = rows[rows.length - 1];
  const target = wantLong(rows, rows.length - 1) ? 'LONG' : 'FLAT';
  console.log(`\nTarget for the next open after ${latest.date}: ${target}`);

  const account = await request(PAPER, '/v2/account');
  const position = await request(PAPER, `/v2/positions/${opts.symbol}`, { allow404: true });
  const openOrders = await request(PAPER, '/v2/orders', {
    params: { status: 'open', symbols: opts.symbol, limit: 50 },
  });
  const held = position ? position.qty : '0';
  console.log(`${opts.symbol} position: ${held} shares; open orders: ${openOrders.length}`);

  const lastClose = await lastCloseOf(opts.symbol, latest.date, feed);
  const plan = buildOrder(target, position, openOrders, account, lastClose, opts);
  let action = plan.action;

  if (!plan.order) {
    console.log(`Action: ${action}`);
  } else if (!opts.send) {
    console.log(`DRY RUN, nothing sent. Would send: ${JSON.stringify(plan.order)}`);
    action = `dry-run ${action}`;
  } else if (clock.is_open) {
    // "opg" orders belong to the next opening auction; do not send them mid-session
    console.log('Market is open: not sending. Run after 16:15 New York or before the open.');
    action = `not sent (market open) ${action}`;
  } else {
    const sent = await request(PAPER, '/v2/orders', { method: 'POST', body: plan.order });
    console.log(`Sent to PAPER account: id ${sent.id}, status ${sent.status}`);
    action = `sent ${action} (${sent.status})`;
  }

  log([latest.date, latest.count, target, held, `${opts.symbol} ${action}`].join(','));
}

main().catch((e) => {
  console.error(`Error: ${e.message}`);
  process.exitCode = 1;
});
