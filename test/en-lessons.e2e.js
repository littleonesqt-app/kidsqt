/* English mode: lesson cards (questions, options, activity, confession) must not show Korean text. */
const { chromium } = require('playwright');
const { context } = require('./_pin-date');
(async () => {
  const b = await chromium.launch(); let fails = 0;
  for (const [pin, days] of [[new Date(2026, 10, 13, 10), ['11-9', '11-10', '11-11', '11-12', '11-13']], [new Date(2026, 10, 20, 10), ['11-16', '11-17', '11-18', '11-19', '11-20']], [new Date(2026, 10, 27, 10), ['11-23', '11-24', '11-25', '11-26', '11-27']], [new Date(2026, 11, 4, 10), ['11-30', '12-1', '12-2', '12-3', '12-4']], [new Date(2026, 11, 11, 10), ['12-7', '12-8', '12-9', '12-10', '12-11']], [new Date(2026, 11, 18, 10), ['12-14', '12-15', '12-16', '12-17', '12-18']], [new Date(2026, 11, 25, 10), ['12-21', '12-22', '12-23', '12-24', '12-25']]]) {
    const ctx = await context(await b.newContext({ viewport: { width: 390, height: 844 } }), pin);
    const p = await ctx.newPage();
    await p.goto('file://' + require('path').resolve(__dirname, '../demo/devotion-app.html')); await p.waitForTimeout(500);
    if (await p.$('[data-a=obNext]')) { await p.click('[data-a=obNext]'); await p.click('[data-a=start]'); await p.click('[data-a=start]'); }
    await p.waitForSelector('.daygrid'); await p.getByText('English', { exact: true }).first().click(); await p.waitForTimeout(300);
    for (let i = 0; i < 4; i++) {   // Home, Bible (with the storybook), Thanks, Parents: no Korean text
      await p.locator('nav button').nth(i).click(); await p.waitForTimeout(300);
      if (i === 1) { await p.click('[data-a=bkOpen]'); await p.waitForTimeout(400); }
      const bad = await p.evaluate(() => [...new Set(document.body.innerText.split('\n').filter(l => /[가-힣]/.test(l) && l.trim() !== '한국어'))]);
      if (bad.length) { fails++; console.log('  ✗ tab ' + i + ' Korean in English mode:', bad.slice(0, 3)); } else console.log('  ✓ tab ' + i + ' English only');
      if (i === 1) await p.evaluate(() => { const c = document.querySelector('[data-a=bkClose]'); c && c.click(); });
    }
    await p.locator('nav button').nth(0).click(); await p.waitForTimeout(200);
    for (const d of days) {
      await p.click(`.daycard[data-v="2026-${d}"]`); await p.waitForSelector('#qcard-0');
      const bad = await p.evaluate(() => [...document.querySelectorAll('[id^=qcard-],#actcard,#confcard,#foundcard,#praycard')].map(e => e.innerText.split('\n').filter(l => /[가-힣]/.test(l))).flat());
      if (bad.length) { fails++; console.log('  ✗ ' + d + ' Korean in English mode:', bad.slice(0, 3)); } else console.log('  ✓ ' + d + ' English only');
      await p.evaluate(() => document.querySelector('[data-a=go]').click()); await p.waitForSelector('.daygrid');
    }
  }
  await b.close();
  if (fails) { console.log('English lessons: FAILED'); process.exit(1); } console.log('English lessons: all checks passed');
})();
