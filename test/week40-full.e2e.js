/* #40 week (Revelation 1:12–18, 22:20, "The King Is Coming Again!"): 25 questions Mon–Fri, check-my-answer flow.
   node test/week40-full.e2e.js http://localhost:3000 [shots]   (also on the demo file: file:///…/devotion-app.html)
   Pinned to Friday Dec 25 so every day is open. */
const { chromium } = require('playwright');
const BASE = process.argv[2], OUT = process.argv[3] || '';
const FRI = new Date(2026, 11, 25, 10, 0, 0);
let fails = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
const text = async (p, s) => ((await p.textContent(s)) || '').replace(/\s+/g, ' ').trim();
const navTo = async (p, v) => { await p.evaluate(v => document.querySelector('nav [data-v="' + v + '"]').click(), v); await p.waitForTimeout(150); };
const input = async (p, sel, v) => { await p.fill(sel, v); await p.evaluate(s => document.querySelector(s).dispatchEvent(new Event('input', { bubbles: true })), sel); };
const shot = async (p, n) => { if (OUT) await p.screenshot({ path: `${OUT}/${n}.png`, fullPage: true }); };
const has = async (p, s) => !!(await p.$(s));
const click = async (p, a, v) => { await p.click(`[data-a=${a}][data-v="${v}"]`); await p.waitForTimeout(60); };
const chk = async (p, i) => { await p.click(`#kbtn-${i}`); await p.waitForTimeout(120); };
const fbVisible = async (p, i) => has(p, `#qfb-${i}`);
async function hiddenBefore(p, i, label) { ok(!(await fbVisible(p, i)), `${label}: no feedback / explanation in the page before checking`); }
async function wrongThenRight(p, i, wrongFn, rightFn, label) {
  await wrongFn(); await chk(p, i);
  ok(!(await fbVisible(p, i)) && /다시 읽고 한 번 더/.test(await text(p, `#qcard-${i}`)), `${label}: wrong answer → "read the verse again", nothing revealed`);
  await rightFn(); await chk(p, i);
  ok(await fbVisible(p, i), `${label}: right answer → Let's Learn More appears`);
}
async function verseOpens(p, card, mustHave, label) {
  const b = await p.$(`#qcard-${card} .vref`);
  if (!b) { ok(false, `${label}: no verse button`); return; }
  await b.click(); await p.waitForTimeout(150);
  const t = await text(p, '#vpop');
  ok(mustHave.test(t), `${label}: verse popup opens in place (${t.slice(0, 60)}…)`);
  await p.click('#vpop [data-a=verseClose].btn'); await p.waitForTimeout(100);
  ok(!(await has(p, '#vpop')), `${label}: popup closes, the QT is still there`);
}
const fiveCards = async (p, name) => {
  ok((await p.$$('[id^=qcard-]')).length === 5, name + ' has 5 questions');
  for (let i = 0; i < 5; i++) await hiddenBefore(p, i, name + ' Q' + (i + 1));
};

const DAYS = {
  '2026-12-21': async p => {
    await fiveCards(p, 'Monday');
    ok(await p.isVisible('#qcard-0 img[src$="q40_candle.webp"]') && await p.isVisible('#qcard-0 img[src$="q40_sun.webp"]') && await p.isVisible('#qcard-0 img[src$="q40_moon.webp"]'), 'Mon Q1: candle, sun and moon pictures');
    ok(await p.isVisible('#qcard-1 img[src$="q40_birds.webp"]') && await p.isVisible('#qcard-1 img[src$="q40_waterfall.webp"]') && await p.isVisible('#qcard-1 img[src$="q40_rain.webp"]'), 'Mon Q2: birds, waterfall and rain pictures');
    ok((await p.$$('#qcard-2 img')).length === 4, 'Mon Q3: four John faces');
    ok(await p.isVisible('#qcard-3 img[src$="q40_jesus_hand.webp"]'), 'Mon Q4: picture of Jesus laying His hand on John');
    ok((await p.getAttribute('#kbtn-0', 'class')).includes('off'), 'Check button is inactive before choosing');
    await wrongThenRight(p, 0, async () => click(p, 'ks', '0:0'), async () => click(p, 'ks', '0:1'), 'Mon Q1 (sun)');
    await wrongThenRight(p, 1, async () => click(p, 'ks', '1:0'), async () => click(p, 'ks', '1:1'), 'Mon Q2 (roaring waters)');
    await click(p, 'km', '2:0'); await click(p, 'km', '2:3');
    ok(!(await fbVisible(p, 2)), 'Mon Q3: choosing alone shows nothing');
    await chk(p, 2); ok(await fbVisible(p, 2) && /경외|awe/.test(await text(p, '#qfb-2')), 'Mon Q3: no right/wrong, "awe" explanation after checking');
    ok(!/다시 읽고 한 번 더/.test(await text(p, '#qcard-2')), 'Mon Q3: never says "try again"');
    await chk(p, 3); ok(!(await fbVisible(p, 3)), 'Mon Q4: empty answer is not accepted');
    await input(p, '#qt-3', '마음이 편안해졌을 것 같아요'); await chk(p, 3); ok(await fbVisible(p, 3), 'Mon Q4: written answer → explanation, nothing graded');
    ok(!/정답|다시 읽고/.test(await text(p, '#qfb-3')), 'Mon Q4: the answer is not compared with a model answer');
    await input(p, '#qt-4', '기대돼요'); await chk(p, 4); ok(await fbVisible(p, 4), 'Mon Q5 done');
    await verseOpens(p, 0, /요한계시록 1:16/, 'Mon Q1 verse');
  },
  '2026-12-22': async p => {
    await fiveCards(p, 'Tuesday');
    /* matching: hair→wool, eyes→fire, face→sun */
    await wrongThenRight(p, 0, async () => { await click(p, 'kl', '0:0:0'); await click(p, 'kl', '0:1:1'); await click(p, 'kl', '0:2:2'); }, async () => { await click(p, 'kl', '0:0:2'); await click(p, 'kl', '0:1:0'); await click(p, 'kl', '0:2:1'); }, 'Tue Q1 matching');
    await wrongThenRight(p, 1, async () => click(p, 'ks', '1:0'), async () => click(p, 'ks', '1:1'), 'Tue Q2');
    /* blanks: first / last (words: last, first, beginning) — reversed first, then right; the third word is a distractor */
    ok(/마지막/.test(await text(p, '#qcard-2')) && /처음/.test(await text(p, '#qcard-2')) && /시작/.test(await text(p, '#qcard-2')), 'Tue Q3: word bank has last, first and beginning');
    await wrongThenRight(p, 2, async () => { await click(p, 'kw', '2:0'); await click(p, 'kw', '2:1'); }, async () => { await click(p, 'kc', '2:0'); await click(p, 'kc', '2:1'); await click(p, 'kw', '2:1'); await click(p, 'kw', '2:0'); }, 'Tue Q3 first/last');
    await wrongThenRight(p, 3, async () => click(p, 'ks', '3:0'), async () => click(p, 'ks', '3:1'), 'Tue Q4 keys');
    await wrongThenRight(p, 4, async () => click(p, 'kw', '4:0'), async () => { await click(p, 'kc', '4:0'); await click(p, 'kw', '4:1'); }, 'Tue Q5 coming');
    ok(/오리라/.test(await text(p, '#qcard-4')), 'Tue Q5: "오리라" in the finished sentence');
  },
  '2026-12-23': async p => {
    await fiveCards(p, 'Wednesday');
    await wrongThenRight(p, 0, async () => click(p, 'ks', '0:0'), async () => click(p, 'ks', '0:1'), 'Wed Q1');
    await wrongThenRight(p, 1, async () => click(p, 'ks', '1:1'), async () => click(p, 'ks', '1:0'), 'Wed Q2');
    await wrongThenRight(p, 2, async () => click(p, 'ks', '2:1'), async () => click(p, 'ks', '2:0'), 'Wed Q3');
    await verseOpens(p, 3, /하나님의 장막|눈물/, 'Wed Q4 (Rev 21:3–4)');
    await wrongThenRight(p, 3, async () => { await click(p, 'km', '3:0'); await click(p, 'km', '3:2'); }, async () => { await click(p, 'km', '3:2'); await click(p, 'km', '3:1'); await click(p, 'km', '3:3'); }, 'Wed Q4 (A, B, D)');
    ok(/생각을 돕는 힌트/.test(await text(p, '#qcard-4')) && /죽음을 이기셨어요/.test(await text(p, '#qcard-4')), 'Wed Q5: three hints shown before answering');
    await input(p, '#qt-4', '예수님과 함께 살고 싶어서요'); await chk(p, 4); ok(await fbVisible(p, 4), 'Wed Q5 done');
  },
  '2026-12-24': async p => {
    await fiveCards(p, 'Thursday');
    await wrongThenRight(p, 0, async () => click(p, 'ks', '0:0'), async () => click(p, 'ks', '0:1'), 'Thu Q1');
    await verseOpens(p, 1, /처소|John 14:3|요한복음 14:3/, 'Thu Q2 (John 14:3)');
    await wrongThenRight(p, 1, async () => click(p, 'ks', '1:1'), async () => click(p, 'ks', '1:0'), 'Thu Q2');
    await verseOpens(p, 2, /하나님의 장막|눈물/, 'Thu Q3 (Rev 21:3–4)');
    await wrongThenRight(p, 2, async () => { await click(p, 'km', '2:0'); await click(p, 'km', '2:1'); }, async () => { await click(p, 'km', '2:1'); await click(p, 'km', '2:2'); await click(p, 'km', '2:3'); }, 'Thu Q3 (A, C, D)');
    ok(/하나님은 우리를 너무나 사랑하셔서/.test(await text(p, '#qcard-3')) && /우리를 구원하시다/.test(await text(p, '#qcard-3')), 'Thu Q4: sentence start and the three hints shown');
    await input(p, '#qt-3', '우리와 영원히 함께하기를 원하세요'); await chk(p, 3); ok(await fbVisible(p, 3), 'Thu Q4 done');
    await input(p, '#qt-4', '슬플 때도 예수님이 함께하세요'); await chk(p, 4); ok(await fbVisible(p, 4), 'Thu Q5 done');
  },
  '2026-12-25': async p => {
    await fiveCards(p, 'Friday');
    ok(!(await has(p, '#confcard')) && !(await has(p, '#donecard')), 'Friday: closing card not shown before the questions are done');
    await wrongThenRight(p, 0, async () => { await click(p, 'km', '0:0'); await click(p, 'km', '0:1'); }, async () => { await click(p, 'km', '0:2'); await click(p, 'km', '0:3'); }, 'Fri Q1 (all four)');
    ok(/첫째 주/.test(await text(p, '#qfb-0')) && /넷째 주/.test(await text(p, '#qfb-0')), 'Fri Q1: week-by-week explanation');
    await click(p, 'km', '1:1'); await click(p, 'km', '1:3'); await chk(p, 1);
    ok(await fbVisible(p, 1) && !/다시 읽고|정답/.test(await text(p, '#qfb-1')), 'Fri Q2: feelings, no right or wrong');
    await wrongThenRight(p, 2, async () => { await click(p, 'km', '2:0'); await click(p, 'km', '2:2'); }, async () => { await click(p, 'km', '2:2'); await click(p, 'km', '2:1'); await click(p, 'km', '2:3'); }, 'Fri Q3 (A, B, D)');
    const card = await text(p, '#qcard-3');
    ok(/사랑하는 예수님/.test(card) && /아멘/.test(card) && /우리에게 오셔서 감사해요/.test(card), 'Fri Q4: "Dear Jesus", "Amen" and the four example sentences are shown');
    ok((await p.inputValue('#qt-3')) === '', 'Fri Q4: example sentences are not typed in automatically');
    await input(p, '#qt-3', '예수님, 우리에게 오셔서 감사해요'); await chk(p, 3);
    ok(await fbVisible(p, 3) && /완벽하거나 아름다운/.test(await text(p, '#qfb-3')), 'Fri Q4: reflection message after the prayer');
    ok(!(await has(p, '#confcard')), 'Friday: still not shown with one question left');
    await input(p, '#qt-4', '예수님과 영원히 함께하는 것'); await chk(p, 4);
    ok(await has(p, '#confcard') && /Merry|메리 크리스마스/.test(await text(p, '#confcard')) && /요한계시록 22:20/.test(await text(p, '#confcard')), 'Friday: final screen (More Than a Baby · Amen. Come, Lord Jesus! · Rev 22:20 · Merry Christmas!) after the questions');
    ok(await has(p, '#donecard'), 'Friday: "You have finished today\'s devotion!" shown');
  }
};

(async () => {
  const b = await chromium.launch();
  const ctx = await require('./_pin-date').context(await b.newContext({ viewport: { width: 390, height: 844 } }), FRI);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const bad = []; p.on('response', r => { if (/\/img\/q40_/.test(r.url()) && r.status() >= 400) bad.push(r.url()); });
  await p.goto(BASE); await p.waitForTimeout(600);
  if (await p.$('form[data-form=login]')) {
    const u = 'w40' + String(Date.now()).slice(-8);
    await p.click('[data-a=authMode][data-v=signup]');
    await p.fill('#f-username', u); await p.fill('#f-password', 'week40-ok'); await p.fill('#f-password2', 'week40-ok');
    await p.click('form[data-form=signup] button[type=submit]'); await p.waitForSelector('.rcode');
    await p.click('[data-a=rcAck]'); await p.click('[data-a=rcDone]');
  }
  if (await p.$('[data-a=obNext]')) { await p.click('[data-a=obNext]'); await p.click('[data-a=start]'); await p.click('[data-a=start]'); }
  await p.waitForSelector('.daygrid');
  ok((await text(p, 'main')).includes('12월 4주'), 'week 12월 4주 shown');

  let total = 0;
  for (const [k, run] of Object.entries(DAYS)) {
    console.log('\n' + k);
    await navTo(p, 'home'); await p.click(`.daycard[data-v="${k}"]`); await p.waitForSelector('#qcard-0');
    total += (await p.$$('[id^=qcard-]')).length;
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'mobile 390px: no horizontal scroll');
    const broken = await p.$$eval('main img', ims => ims.filter(i => i.complete && i.naturalWidth === 0 && /q40_/.test(i.src)).length);
    await run(p); await p.waitForTimeout(250);
    await shot(p, 'w40_' + k);
    /* refresh keeps the answers and the checked state */
    await p.reload(); await p.waitForSelector('.daygrid'); await p.click(`.daycard[data-v="${k}"]`); await p.waitForSelector('#qcard-0'); await p.waitForTimeout(300);
    const n = (await p.$$('[id^=qcard-]')).length, fbs = await p.$$eval('[id^=qfb-]', e => e.length);
    ok(fbs === n, `after refresh: all ${n} questions still checked (${fbs} feedback boxes)`);
    ok(broken === 0, 'no broken #40 images');
    if (!(await p.$('[data-a=celCal]'))) { if (await p.$('[data-a=finish]')) { await p.click('[data-a=finish]'); await p.waitForTimeout(150); if (await p.$('[data-a=finish][data-v=force]')) await p.click('[data-a=finish][data-v=force]'); } }
    await p.waitForTimeout(300);
    const cel = !!(await p.$('[data-a=celCal]')); if (cel) await p.click('[data-a=celCal]'); await p.waitForTimeout(400);
    const cell = await p.evaluate(k => { const m = k.split('-'); const d = +m[2]; const b = [...document.querySelectorAll('.cday')].find(x => new RegExp(+m[1] + '월 ' + d + '일').test(x.getAttribute('aria-label') || '')); return b ? { lab: b.getAttribute('aria-label'), cls: b.querySelector('.c').className } : null; }, k);
    ok(cel && cell && /done/.test(cell.cls), `${k}: celebration and calendar flower (${cell && cell.lab})`);
  }
  ok(total === 25, 'total 25 questions (' + total + ')');

  console.log('\nStorybook and memory verse');
  await navTo(p, 'bible'); await p.click('[data-a=bkOpen]'); await p.waitForTimeout(500);
  let refs = [];
  for (let i = 0; i < 8; i++) { await p.click('[data-a=bkNext]'); await p.waitForTimeout(900); const r = await p.$('.bk-page.r .bk-ref'); if (r) refs.push(await text(p, '.bk-page.r .bk-ref')); }
  ok(refs.includes('요한계시록 1:12') && refs.includes('요한계시록 1:18'), 'storybook: pages 요한계시록 1:12 … 1:18 (' + refs.join(', ') + ')');
  ok(refs.includes('요한계시록 22:20'), 'storybook: the last verse page reads 요한계시록 22:20, not 1:20');
  await p.click('[data-a=bkClose]'); await p.waitForTimeout(200);

  console.log('\nEnglish mode');
  await navTo(p, 'home'); await p.click('[data-a=setLang][data-v=en]'); await p.waitForTimeout(300);
  await p.click('.daycard[data-v="2026-12-23"]'); await p.waitForSelector('#qcard-3');
  ok(!/[가-힣]/.test(await text(p, '#qcard-3')), 'EN: Wednesday Q4 is English only');
  ok(!/답변 확인하기/.test(await text(p, '#qcard-1')), 'EN: no Korean "Check my answer" label');
  const vb = await p.$('#qcard-3 .vref'); if (vb) { await vb.click(); await p.waitForTimeout(150); const t = await text(p, '#vpop'); ok(/ESV/.test(t) && /dwelling place of God is with man/.test(t), 'EN: Revelation 21:3–4 opens as ESV'); await p.click('#vpop [data-a=verseClose].btn'); } else ok(false, 'EN: verse button');
  await navTo(p, 'home'); await p.waitForSelector('.daygrid');
  await p.click('.daycard[data-v="2026-12-25"]'); await p.waitForSelector('#qcard-3');
  const fr = await p.$eval('#qcard-3', e => { const c = e.cloneNode(true); c.querySelectorAll('textarea').forEach(t => t.remove()); return c.innerText.replace(/\s+/g, ' '); });
  ok(/Dear Jesus/.test(fr) && /Amen/.test(fr) && !/[가-힣]/.test(fr), 'EN: Friday prayer card in English (the child\'s own Korean answer aside)');

  ok(bad.length === 0, 'all q40 images load ' + JSON.stringify(bad));
  ok(errs.length === 0, 'no script errors ' + JSON.stringify(errs));
  await b.close();
  console.log(fails ? '\n' + fails + ' FAILED' : '\n#40 full week: all checks passed');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
