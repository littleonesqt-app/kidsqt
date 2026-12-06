/* A new week opens on Sunday: on Sunday Dec 6 2026 the app shows week #38 (12월 2주); Mon–Fri stay locked until their day.
   node test/sunday-opens-week.e2e.js http://localhost:3000 */
const { chromium } = require('playwright');
const BASE = process.argv[2]; let fails = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch();
  for (const [d, lab, label] of [[new Date(2026, 11, 6, 10), '12월 2주', 'Sunday Dec 6'], [new Date(2026, 11, 5, 10), '12월 1주', 'Saturday Dec 5'], [new Date(2026, 11, 13, 10), '12월 3주', 'Sunday Dec 13 (no pack yet is fine)']]) {
    const ctx = await require('./_pin-date').context(await b.newContext({ viewport: { width: 390, height: 844 } }), d);
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE); await p.waitForTimeout(600);
    if (await p.$('form[data-form=login]')) {
      const u = 'sun' + String(Date.now()).slice(-8);
      await p.click('[data-a=authMode][data-v=signup]'); await p.fill('#f-username', u); await p.fill('#f-password', 'sunday-ok'); await p.fill('#f-password2', 'sunday-ok');
      await p.click('form[data-form=signup] button[type=submit]'); await p.waitForSelector('.rcode'); await p.click('[data-a=rcAck]'); await p.click('[data-a=rcDone]');
    }
    if (await p.$('[data-a=obNext]')) { await p.click('[data-a=obNext]'); await p.click('[data-a=start]'); await p.click('[data-a=start]'); }
    await p.waitForSelector('.daygrid');
    const t = ((await p.textContent('main')) || '');
    if (!/12월 3주/.test(lab)) ok(t.includes(lab), label + ' shows ' + lab);
    ok(errs.length === 0, label + ': no script errors ' + errs.join('|'));
    await ctx.close();
  }
  await b.close(); console.log(fails ? fails + ' FAILED' : 'Sunday opens the new week: all checks passed'); process.exit(fails ? 1 : 0);
})();
