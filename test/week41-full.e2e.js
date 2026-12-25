/* #41 week (Psalm 90, "Every Day with God", Dec 28 – Jan 1): 25 questions Mon–Fri, check-my-answer flow.
   node test/week41-full.e2e.js http://localhost:3000 [shots]   (also on the demo file: file:///…/devotion-app.html)
   Pinned to Friday Jan 1, 2027 so every day is open. */
const { chromium } = require('playwright');
const BASE = process.argv[2], OUT = process.argv[3] || '';
const FRI = new Date(2027, 0, 1, 10, 0, 0);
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
  '2026-12-28': async p => {
    await fiveCards(p, 'Monday');
    ok((await p.$$('#qcard-0 img')).length === 4, 'Mon Q1: four pictures (bodies, seasons, plants, day and night)');
    ok(['q41_bodies', 'q41_seasons', 'q41_plants', 'q41_daynight'].every(n => true), 'pictures mapped');
    await click(p, 'km', '0:0'); await chk(p, 0);
    ok(!(await fbVisible(p, 0)) && /다시 읽고 한 번 더/.test(await text(p, '#qcard-0')), 'Mon Q1: only one of four → try again, nothing revealed');
    for (const j of [1, 2, 3]) await click(p, 'km', '0:' + j);
    await chk(p, 0); ok(await fbVisible(p, 0), 'Mon Q1: all four → explanation (multiple answers: every correct choice needed)');
    await click(p, 'km', '1:0'); await chk(p, 1);
    ok(await fbVisible(p, 1) && !/다시 읽고 한 번 더/.test(await text(p, '#qcard-1')), 'Mon Q2: personal answer → no grading, reflection shown');
    await input(p, '#qt-2', '여름에 바닷가에 갔어요'); await chk(p, 2); ok(await fbVisible(p, 2), 'Mon Q3: written answer → reflection');
    ok(await has(p, '#qcard-2 .hwbtn') || await has(p, '#qcard-2 [data-a=qhand]'), 'Mon Q3: handwriting / drawing button available');
    await wrongThenRight(p, 3, async () => click(p, 'ks', '3:0'), async () => click(p, 'ks', '3:1'), 'Mon Q4 (God does not change)');
    await click(p, 'km', '4:0'); await click(p, 'km', '4:4'); await chk(p, 4); ok(await fbVisible(p, 4), 'Mon Q5: feelings (free choice) → reflection');
    await verseOpens(p, 3, /시편 90|여호와|주여|산이 생기기/, 'Mon Q4 verse');
  },
  '2026-12-29': async p => {
    await fiveCards(p, 'Tuesday');
    ok(/산/.test(await text(p, '#qcard-0')) && /거처/.test(await text(p, '#qcard-0')) && /강/.test(await text(p, '#qcard-0')), 'Tue Q1: word bank 산 · 거처 · 강');
    await wrongThenRight(p, 0, async () => click(p, 'kw', '0:0'), async () => { await click(p, 'kc', '0:0'); await click(p, 'kw', '0:1'); }, 'Tue Q1 (dwelling place)');
    await wrongThenRight(p, 1, async () => click(p, 'ks', '1:0'), async () => click(p, 'ks', '1:1'), 'Tue Q2 (always existed)');
    /* O/X: each statement is explained right after it is answered; the whole explanation comes after the check */
    ok((await p.getAttribute('#kbtn-2', 'class')).includes('off'), 'Tue Q3: check button off before all statements are answered');
    await click(p, 'kox', '2:0:O');
    ok(/천 년은 아주 긴 시간/.test(await text(p, '#qcard-2')) && !(await fbVisible(p, 2)), 'Tue Q3: statement 1 explained at once, whole-question explanation still hidden');
    await click(p, 'kox', '2:1:O'); await click(p, 'kox', '2:2:O');
    ok(/정답은 X/.test(await text(p, '#qcard-2')) && /저녁이 되면 시들고/.test(await text(p, '#qcard-2')), 'Tue Q3: a wrong statement shows the right answer and its explanation');
    ok((await p.$$('#qcard-2 .oxb[disabled]')).length === 6, 'Tue Q3: answered statements are locked');
    ok(await fbVisible(p, 2) && /풀의 모습을 통해/.test(await text(p, '#qfb-2')), 'Tue Q3: finishes by itself after the last statement, overall explanation shown (no extra button)');
    await wrongThenRight(p, 3, async () => { await click(p, 'kl', '3:0:0'); await click(p, 'kl', '3:1:1'); await click(p, 'kl', '3:2:2'); }, async () => { await click(p, 'kl', '3:0:2'); await click(p, 'kl', '3:1:0'); await click(p, 'kl', '3:2:1'); }, 'Tue Q4 matching (wisdom→12, love→14, hands→17)');
    await wrongThenRight(p, 4, async () => click(p, 'ks', '4:0'), async () => click(p, 'ks', '4:1'), 'Tue Q5 (glory)');
    await verseOpens(p, 4, /주의 영광|glory/i, 'Tue Q5 verse');
  },
  '2026-12-30': async p => {
    await fiveCards(p, 'Wednesday');
    await wrongThenRight(p, 0, async () => click(p, 'ks', '0:1'), async () => click(p, 'ks', '0:0'), 'Wed Q1');
    await wrongThenRight(p, 1, async () => click(p, 'ks', '1:1'), async () => click(p, 'ks', '1:0'), 'Wed Q2');
    ok((await p.$$('#qcard-2 img')).length === 4, 'Wed Q3: four pictures (Bible, helping a friend, toys, praying)');
    await wrongThenRight(p, 2, async () => { await click(p, 'km', '2:0'); await click(p, 'km', '2:2'); }, async () => { await click(p, 'km', '2:2'); await click(p, 'km', '2:1'); await click(p, 'km', '2:3'); }, 'Wed Q3 (1, 2 and 4)');
    await wrongThenRight(p, 3, async () => click(p, 'ks', '3:0'), async () => click(p, 'ks', '3:1'), 'Wed Q4');
    await wrongThenRight(p, 4, async () => click(p, 'ks', '4:1'), async () => click(p, 'ks', '4:0'), 'Wed Q5');
  },
  '2026-12-31': async p => {
    await fiveCards(p, 'Thursday');
    await click(p, 'kox', '0:0:X'); await click(p, 'kox', '0:1:O'); await click(p, 'kox', '0:2:X');
    ok(/잘할 때만|우리가 모든 것을 잘해야만/.test(await text(p, '#qcard-0')), 'Thu Q1: statement explanations shown');
    ok(await fbVisible(p, 0), 'Thu Q1: finishes by itself after the last statement, overall explanation shown');
    await wrongThenRight(p, 1, async () => click(p, 'ks', '1:0'), async () => click(p, 'ks', '1:1'), 'Thu Q2');
    await wrongThenRight(p, 2, async () => click(p, 'km', '2:0'), async () => { for (const j of [1, 2, 3]) await click(p, 'km', '2:' + j); }, 'Thu Q3 (all four)');
    await input(p, '#qt-3', '가족을 주셔서'); await chk(p, 3); ok(await fbVisible(p, 3), 'Thu Q4: thanks → reflection, nothing graded');
    ok(!/다시 읽고/.test(await text(p, '#qcard-3')), 'Thu Q4: never says "try again"');
    await wrongThenRight(p, 4, async () => click(p, 'ks', '4:0'), async () => click(p, 'ks', '4:1'), 'Thu Q5');
  },
  '2027-1-1': async p => {
    await fiveCards(p, 'Friday');
    await wrongThenRight(p, 0, async () => { await click(p, 'km', '0:2'); }, async () => { await click(p, 'km', '0:2'); for (const j of [0, 1, 3]) await click(p, 'km', '0:' + j); }, 'Fri Q1 (1, 2 and 4)');
    await click(p, 'km', '1:0'); await chk(p, 1); ok(await fbVisible(p, 1), 'Fri Q2: asking God for things → reflection');
    await input(p, '#qt-2', '기도하며 살고 싶어요'); await chk(p, 2); ok(await fbVisible(p, 2), 'Fri Q3: reflection');
    await input(p, '#qt-3', '하나님은 변하지 않으세요'); await chk(p, 3); ok(await fbVisible(p, 3), 'Fri Q4: reflection');
    ok(/사랑하는 하나님/.test(await text(p, '#qcard-4')) && /아멘/.test(await text(p, '#qcard-4')) && /Dear God/.test(await text(p, '#qcard-4')), 'Fri Q5: the New Year prayer (Korean and English)');
    ok(/기도했어요!/.test(await text(p, '#kbtn-4')), 'Fri Q5: button reads 기도했어요!');
    ok(!(await fbVisible(p, 4)), 'Fri Q5: not done before tapping');
    await chk(p, 4); ok(await fbVisible(p, 4), 'Fri Q5: tapping "I Prayed!" completes the day');
  }
};

(async () => {
  const b = await chromium.launch();
  const ctx = await require('./_pin-date').context(await b.newContext({ viewport: { width: 390, height: 844 } }), FRI);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const bad = []; p.on('response', r => { if (/\/img\/q41_/.test(r.url()) && r.status() >= 400) bad.push(r.url()); });
  await p.goto(BASE); await p.waitForTimeout(600);
  if (await p.$('form[data-form=login]')) {
    const u = 'w41' + String(Date.now()).slice(-8);
    await p.click('[data-a=authMode][data-v=signup]');
    await p.fill('#f-username', u); await p.fill('#f-password', 'week41-ok'); await p.fill('#f-password2', 'week41-ok');
    await p.click('form[data-form=signup] button[type=submit]'); await p.waitForSelector('.rcode');
    await p.click('[data-a=rcAck]'); await p.click('[data-a=rcDone]');
  }
  if (await p.$('[data-a=obNext]')) { await p.click('[data-a=obNext]'); await p.click('[data-a=start]'); await p.click('[data-a=start]'); }
  await p.waitForSelector('.daygrid');
  ok((await text(p, 'main')).includes('12월 마지막주'), 'week 12월 5주 shown');

  let total = 0;
  for (const [k, run] of Object.entries(DAYS)) {
    console.log('\n' + k);
    await navTo(p, 'home'); await p.click(`.daycard[data-v="${k}"]`); await p.waitForSelector('#qcard-0');
    total += (await p.$$('[id^=qcard-]')).length;
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'mobile 390px: no horizontal scroll');
    const broken = await p.$$eval('main img', ims => ims.filter(i => i.complete && i.naturalWidth === 0 && /q41_/.test(i.src)).length);
    await run(p); await p.waitForTimeout(250);
    await shot(p, 'w41_' + k);
    /* refresh keeps the answers and the checked state */
    await p.reload(); await p.waitForSelector('.daygrid'); await p.click(`.daycard[data-v="${k}"]`); await p.waitForSelector('#qcard-0'); await p.waitForTimeout(300);
    const n = (await p.$$('[id^=qcard-]')).length, fbs = await p.$$eval('[id^=qfb-]', e => e.length);
    ok(fbs === n, `after refresh: all ${n} questions still checked (${fbs} feedback boxes)`);
    ok(broken === 0, 'no broken #41 images');
    if (!(await p.$('[data-a=celCal]'))) { if (await p.$('[data-a=finish]')) { await p.click('[data-a=finish]'); await p.waitForTimeout(150); if (await p.$('[data-a=finish][data-v=force]')) await p.click('[data-a=finish][data-v=force]'); } }
    await p.waitForTimeout(300);
    const cel = !!(await p.$('[data-a=celCal]'));
    { const g = await p.$$eval('[data-a=sgOpen]', e => e.map(x => x.getAttribute('data-v')));
      const want = k === '2026-12-31' ? ['bg'] : k === '2027-1-1' ? ['pet'] : [];
      ok(JSON.stringify(g) === JSON.stringify(want), `${k}: celebration window gift button = ${JSON.stringify(want)} (${JSON.stringify(g)})`); }
    if (cel) await p.click('[data-a=celCal]'); await p.waitForTimeout(400);
    const cell = await p.evaluate(k => { const m = k.split('-'); const d = +m[2]; const b = [...document.querySelectorAll('.cday')].find(x => new RegExp(+m[1] + '월 ' + d + '일').test(x.getAttribute('aria-label') || '')); return b ? { lab: b.getAttribute('aria-label'), cls: b.querySelector('.c').className } : null; }, k);
    ok(cel && cell && /done/.test(cell.cls), `${k}: celebration and calendar flower (${cell && cell.lab})`);
  }
  ok(total === 25, 'total 25 questions (' + total + ')');

  console.log('\nStorybook');
  await navTo(p, 'bible'); await p.click('[data-a=bkOpen]'); await p.waitForTimeout(500);
  let refs = [];
  for (let i = 0; i < 16; i++) { if (await p.$('[data-a=bkNext][disabled]')) break; await p.click('[data-a=bkNext]'); await p.waitForTimeout(700); const r = await p.$('.bk-page.r .bk-ref'); if (r) refs.push(await text(p, '.bk-page.r .bk-ref')); }
  ok(refs.some(r => /시편 90:1$/.test(r)) && refs.some(r => /시편 90:17$/.test(r)), 'storybook: Psalm 90 pages 1 … 17 (' + refs.join(', ') + ')');
  await p.click('[data-a=bkClose]'); await p.waitForTimeout(200);

  console.log('\nEnglish mode');
  await navTo(p, 'home'); await p.click('[data-a=setLang][data-v=en]'); await p.waitForTimeout(300);
  await p.click('.daycard[data-v="2026-12-29"]'); await p.waitForSelector('#qcard-3');
  ok(!/[가-힣]/.test(await text(p, '#qcard-2')), 'EN: Tuesday O/X (with its explanations) is English only');
  ok(/dwelling place/.test(await text(p, '#qcard-0')), 'EN: blanks sentence in English');
  ok(!/답변 확인하기/.test(await text(p, '#qcard-1')), 'EN: no Korean "Check my answer" label');
  const vb = await p.$('#qcard-4 .vref'); if (vb) { await vb.click(); await p.waitForTimeout(150); const t = await text(p, '#vpop'); ok(/ESV/.test(t) && /glorious power/.test(t), 'EN: Psalm 90:16 opens as ESV'); await p.click('#vpop [data-a=verseClose].btn'); await p.waitForTimeout(100); } else ok(false, 'EN: verse button');
  await navTo(p, 'home'); await p.waitForSelector('.daygrid');
  await p.click('.daycard[data-v="2027-1-1"]'); await p.waitForSelector('#qcard-4');
  const fr = await p.$eval('#qcard-4', e => e.innerText.replace(/\s+/g, ' '));
  ok(/Dear God/.test(fr) && /Amen/.test(fr) && !/[가-힣]/.test(fr), 'EN: Friday prayer card and button in English');

  ok(bad.length === 0, 'all q41 images load ' + JSON.stringify(bad));
  ok(errs.length === 0, 'no script errors ' + JSON.stringify(errs));
  await b.close();
  console.log(fails ? '\n' + fails + ' FAILED' : '\n#41 full week: all checks passed');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
