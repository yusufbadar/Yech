// Downloads the official Pine Script documentation pages and checks that every sentence quoted in doc_quotes.json
// is still there, word for word. Prints the quotes as a markdown page (run_all.sh saves it as pine_doc_quotes.md).
// Needs network access to www.tradingview.com. Without it, it says so and exits with code 2. It sends nothing but the page request.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const quotes = JSON.parse(fs.readFileSync(path.join(__dirname, 'doc_quotes.json'), 'utf8'));
const BASE = 'https://www.tradingview.com/pine-script-docs/';
const ent = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&#x27;': "'", '&nbsp;': ' ', '&rarr;': '→' };
const squash = s => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\s\u200b\u00a0]+/g, '');
const pages = {};
let blocked = false;
for (const q of quotes) {
  if (pages[q.page] !== undefined) continue;
  try {
    const html = execFileSync('curl', ['-sS', '--compressed', '-m', '60', BASE + q.page + '/'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ')
      .replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(+d)).replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCodePoint(parseInt(h, 16)))
      .replace(/&[a-z]+;|&#x27;|&#39;/g, m => ent[m] || m);
    pages[q.page] = squash(text);
  } catch (e) { pages[q.page] = null; blocked = true; }
}
let bad = 0;
const out = ['# Pine Script documentation: the sentences this audit relies on', '',
  'Produced by `checks/doc_quotes.js`, which downloads each page and checks the sentence is there word for word.',
  'Source: ' + BASE + '<page>/', ''];
out.push('| Id | What it settles | Page | Sentence | Found on the page today |', '|---|---|---|---|---|');
for (const q of quotes) {
  const pg = pages[q.page];
  const ok = pg === null ? 'page not reachable' : pg.includes(squash(q.quote)) ? 'yes' : 'NO';
  if (ok === 'NO') bad++;
  out.push('| ' + [q.id, q.about, '`' + q.page + '`', '"' + q.quote + '"', ok].join(' | ') + ' |');
}
out.push('', 'Not settled by these pages, so the findings that depend on them are marked SUSPECTED in `AUDIT.md`:', '',
  '- How `request.security` lines up daily bars of a symbol whose session or time zone differs from the chart\'s.',
  '- What `time_close("1D")` and `session.islastbar_regular` return on a shortened (13:00 close) session.',
  '- At what price `strategy.close_all(immediately = true)` fills on a historical bar.',
  '- Whether `slippage` is added to stop orders as well as market orders (`checks/nq_cost_points.js` assumes it is).');
console.log(out.join('\n'));
if (bad) { console.error(bad + ' quote(s) not found'); process.exit(1); }
if (blocked) { console.error('some pages were not reachable'); process.exit(2); }
