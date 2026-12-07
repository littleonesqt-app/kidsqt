/* The whole #38 week works like #31: each day's QT → celebration → calendar flower, Friday gift, thank-you flower +
   sticker, memory star + sticker. Pinned to Friday Dec 4 so every day is open to a child.
   node test/week38-full.e2e.js http://localhost:3000 [shots]     (also works on the demo file: file:///…/devotion-app.html) */
const { chromium } = require('playwright');
const BASE = process.argv[2], OUT = process.argv[3] || '';
const FRI = new Date(2026, 11, 11, 10, 0, 0);
let fails = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
const text = async (p, s) => ((await p.textContent(s)) || '').replace(/\s+/g, ' ').trim();
const navTo = async (p, v) => { await p.evaluate(v => document.querySelector('nav [data-v="' + v + '"]').click(), v); await p.waitForTimeout(150); };
const input = async (p, sel, v) => { await p.fill(sel, v); await p.evaluate(s => document.querySelector(s).dispatchEvent(new Event('input', { bubbles: true })), sel); };
const shot = async (p, n) => { if (OUT) await p.screenshot({ path: `${OUT}/${n}.png` }); };

const ANSWER = {
  '2026-12-7': async p => {
    await p.click('[data-a=qm][data-v="0:0"]'); await p.click('[data-a=qm][data-v="0:1"]');
    ok(!!(await p.$('#qcard-0 img[src$="crown.webp"]')) && !!(await p.$('#qcard-0 img[src$="robe.webp"]')), 'Monday Q1: crown and robe pictures are shown');
    await p.click('[data-a=qs][data-v="1:0"]');
    ok((await p.isVisible('#qfb-1')) && /조금 더 생각해 보아요/.test(await text(p, '#qfb-1')), 'Monday Q2: "Think a little more!" after choosing');
    await p.click('[data-a=qm][data-v="2:0"]'); await input(p, '#qt-3', '예수님, 왜 구유에 오셨어요?');
  },
  '2026-12-8': async p => {
    await p.click('[data-a=qw][data-v="0:1"]'); await p.click('[data-a=qw][data-v="0:0"]');
    await p.click('[data-a=qs][data-v="1:2"]');
    for (const j of [0, 1, 2]) await p.click(`[data-a=qo][data-v="2:${j}"]`);
    ok(!(await p.isVisible('#qfb-2')), 'Tuesday Q3: wrong order (cross, crown, baby) is not accepted');
    for (const j of [2, 1, 0]) await p.click(`[data-a=qo][data-v="2:${j}"]`);
    for (const j of [1, 2, 0]) await p.click(`[data-a=qo][data-v="2:${j}"]`);
    ok(await p.isVisible('#qfb-2'), 'Tuesday Q3: right order (God, human, cross) is accepted');
    await p.click('[data-a=qs][data-v="3:1"]');
    await p.click('[data-a=ql][data-v="4:0"]'); await p.click('[data-a=qr][data-v="4:1"]');
    await p.click('[data-a=ql][data-v="4:1"]'); await p.click('[data-a=qr][data-v="4:0"]');
    ok(/예수 그리스도는 주님이세요/.test(await text(p, '#foundcard')), 'Tuesday: "What we discovered today" card after the questions');
  },
  '2026-12-9': async p => {
    await p.click('[data-a=qs][data-v="0:1"]'); await p.click('[data-a=qs][data-v="1:2"]'); await input(p, '#qt-2', '우리를 사랑하시기 때문이에요');
    ok(!!(await p.$('#qcard-3 img[src$="down.webp"]')), 'Wednesday Q4: the two staircase pictures are shown');
    await p.click('[data-a=qs][data-v="3:1"]'); await p.click('[data-a=qs][data-v="4:1"]');
  },
  '2026-12-10': async p => {
    await p.click('[data-a=qs][data-v="0:1"]'); await p.click('[data-a=qs][data-v="1:1"]');
    await p.click('[data-a=qm][data-v="2:0"]');
    ok(!(await p.isVisible('#qfb-2')), 'Thursday Q3: pride alone is not the answer');
    await p.click('[data-a=qm][data-v="2:0"]'); await p.click('[data-a=qm][data-v="2:1"]'); await p.click('[data-a=qm][data-v="2:2"]');
    ok((await p.isVisible('#qfb-2')) && /겸손과 순종을 귀하게/.test(await text(p, '#qfb-2')), 'Thursday Q3: humility + obedience → "Let\'s learn more"');
    await p.click('#qcard-3 [data-a=qx]');
  },
  '2026-12-11': async p => {
    ok(/스스로 낮아지신 왕/.test(await text(p, '#confcard')) && /가장 높으신 왕이세요/.test(await text(p, '#praycard')), 'Friday: "Remember This!" and the prayer are shown');
    for (const j of [0, 1, 3, 4, 5]) await p.click(`[data-a=qm][data-v="0:${j}"]`);
    await p.click('[data-a=qm][data-v="1:0"]'); await p.click('[data-a=qs][data-v="2:0"]');
  }
};

(async () => {
  const b = await chromium.launch();
  const ctx = await require('./_pin-date').context(await b.newContext({ viewport: { width: 390, height: 844 } }), FRI);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(BASE); await p.waitForTimeout(600);
  if (await p.$('form[data-form=login]')) {
    const u = 'w37' + String(Date.now()).slice(-8);
    await p.click('[data-a=authMode][data-v=signup]');
    await p.fill('#f-username', u); await p.fill('#f-password', 'week38-ok'); await p.fill('#f-password2', 'week38-ok');
    await p.click('form[data-form=signup] button[type=submit]'); await p.waitForSelector('.rcode');
    await p.click('[data-a=rcAck]'); await p.click('[data-a=rcDone]');
  }
  if (await p.$('[data-a=obNext]')) { await p.click('[data-a=obNext]'); await p.click('[data-a=start]'); await p.click('[data-a=start]'); }
  await p.waitForSelector('.daygrid');
  ok((await text(p, 'main')).includes('12월 2주'), 'week 12월 2주');

  console.log('\nEach day: QT → celebration → calendar flower');
  for (const [k, answer] of Object.entries(ANSWER)) {
    await navTo(p, 'home'); await p.click(`.daycard[data-v="${k}"]`); await p.waitForSelector('#qcard-0');
    await answer(p); await p.waitForTimeout(250);
    if (!(await p.$('[data-a=celCal]'))) { await p.click('[data-a=finish]'); await p.waitForTimeout(150); if (await p.$('[data-a=finish][data-v=force]')) await p.click('[data-a=finish][data-v=force]'); }
    await p.waitForTimeout(300);
    const cel = !!(await p.$('[data-a=celCal]'));
    if (cel) await p.click('[data-a=celCal]'); await p.waitForTimeout(500);
    const cell = await p.evaluate(k => { const m = k.split('-'); const d = +m[2]; const b = [...document.querySelectorAll('.cday')].find(x => new RegExp(+m[1] + '월 ' + d + '일').test(x.getAttribute('aria-label') || '')); return b ? { lab: b.getAttribute('aria-label'), cls: b.querySelector('.c').className, flower: !!b.querySelector('.smile-new,svg') } : null; }, k);
    ok(cel && cell && /done/.test(cell.cls) && cell.flower, `${k}: celebration, calendar shows the flower (${cell && cell.lab})`);
  }
  await shot(p, 'w32_calendar');
  const gift = await p.$('[data-a=gift]');
  ok(!!gift, 'Friday: the gift is ready on the calendar');
  if (gift) { await gift.click(); await p.waitForTimeout(400); }
  ok(!!(await p.$('#giftpick')) && (await p.$$('#giftpick [data-a=giftSel]')).length >= 2, 'the gift screen asks to pick ONE item');
  ok(!!(await p.$('[data-a=giftConfirm][aria-disabled=true]')), 'cannot confirm before choosing');
  const gid = await p.$eval('#giftpick [data-a=giftSel]', e => e.getAttribute('data-v'));
  /* this week's gift has two categories (gloves and hats): pick items until the confirm button opens */
  for (let i = 0; i < 40 && (await p.$('[data-a=giftConfirm][aria-disabled=true]')); i++) { await p.click(`#giftpick [data-a=giftSel] >> nth=${i}`); await p.waitForTimeout(120); }
  await shot(p, 'w32_giftpick');
  await p.click('[data-a=giftConfirm]'); await p.waitForTimeout(400);
  ok(!(await p.$('#giftpick')) && /선물/.test(await text(p, 'main')), 'gift claimed (wardrobe / gift message)');
  const tiles = await p.$$eval('#wardrobe .tile', t => ({ n: t.length, locked: t.filter(x => x.classList.contains('locked')).length }));
  ok(tiles.locked >= tiles.n - 3 && tiles.locked < tiles.n - 1, /* the shirt slot also holds free starter shirts */ 'only the chosen item (' + gid + ') is unlocked in the wardrobe, the others stay locked (' + tiles.locked + '/' + tiles.n + ' locked)');

  console.log('\nThank-you note → flower and sticker');
  await navTo(p, 'thanks');
  await input(p, '[data-note$="-fri"]', '친구가 생겨서 감사해요'); await p.click('[data-a=noteDone][data-v$="-fri"]'); await p.waitForTimeout(2600);
  ok(!!(await p.$('[id$="-fri"].nstk svg, #stk-2026-12-7-fri svg')), 'Friday note: sticker on the note');
  ok((await text(p, '#stkbanner')).includes('1'), 'this week has 1 sticker');

  console.log('\nMemory practice → star and sticker');
  await navTo(p, 'home'); await p.click('.memcard [data-a=memOpen]'); await p.waitForSelector('.mempage');
  ok((await text(p, '.mempage')).includes('빌립보서 2:8'), 'practice uses Philippians 2:8');
  await p.click('[data-a=memDay][data-v=wed]'); await p.waitForTimeout(150); await p.click('[data-a=memFinish][data-v=wed]'); await p.waitForTimeout(400);
  ok(await p.$$eval('.mtab[data-v=wed] svg', e => e.length) > 0, 'Wednesday star');
  await p.click('#backfix .backbtn'); await p.waitForTimeout(200);
  await navTo(p, 'profile');
  ok(/감사 1 · 암송 1/.test(await text(p, 'main')), 'Profile stickers: thanks 1 · memory 1');

  ok(errs.length === 0, 'no script errors ' + JSON.stringify(errs));
  await b.close();
  console.log(fails ? '\n' + fails + ' FAILED' : '\n#38 full week: all checks passed');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
