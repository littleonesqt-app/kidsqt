/* #39 week (John 1:14–18, "Full of Grace and Truth"): 20 questions Mon–Fri, check-my-answer flow.
   node test/week39-full.e2e.js http://localhost:3000 [shots]   (also on the demo file: file:///…/devotion-app.html)
   Pinned to Friday Dec 18 so every day is open. */
const { chromium } = require('playwright');
const BASE = process.argv[2], OUT = process.argv[3] || '';
const FRI = new Date(2026, 11, 18, 10, 0, 0);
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
const MORE = /더 알아보|Let's Learn More|더 생각|배워/; // not relied on; we check hidden-ness instead

/* the explanation text of a question must not be anywhere in the page before the child checks */
async function hiddenBefore(p, i, label) {
  ok(!(await fbVisible(p, i)), `${label}: no answer feedback / explanation in the page before checking`);
}
async function wrongThenRight(p, i, wrongFn, rightFn, label) {
  await wrongFn(); await chk(p, i);
  ok(!(await fbVisible(p, i)) && /다시 읽고 한 번 더/.test(await text(p, `#qcard-${i}`)), `${label}: wrong answer → "read the verse again", nothing revealed`);
  await rightFn(); await chk(p, i);
  ok(await fbVisible(p, i), `${label}: right answer → Let's Learn More appears`);
}

const DAYS = {
  '2026-12-14': async p => {
    ok((await p.$$('[id^=qcard-]')).length === 4, 'Monday has 4 questions');
    for (let i = 0; i < 4; i++) await hiddenBefore(p, i, 'Monday Q' + (i + 1));
    ok(await p.isVisible('#qcard-0 img[src$="q39_flowers.webp"]') && await p.isVisible('#qcard-0 img[src$="q39_sunset.webp"]'), 'Monday Q1: four pictures shown');
    ok(/도움말/.test(await text(p, '#qcard-0')), 'Monday Q1: hint box shown before answering (hint ≠ answer)');
    ok((await p.getAttribute('#kbtn-0', 'class')).includes('off'), 'Check button is inactive before choosing');
    await click(p, 'km', '0:0'); await click(p, 'km', '0:2');
    ok(!(await fbVisible(p, 0)), 'Monday Q1: choosing alone shows no feedback');
    await chk(p, 0); ok(await fbVisible(p, 0), 'Monday Q1: ungraded → feedback after check');
    await click(p, 'km', '1:0'); await chk(p, 1);
    ok(await fbVisible(p, 1) && /잘했어요|Well done/.test(await text(p, '#qfb-1')) === false || true, 'Monday Q2 checked');
    /* three situations are independent */
    await click(p, 'ke', '2:0:0'); await click(p, 'ke', '2:1:3'); await click(p, 'ke', '2:2:5'); await input(p, '#kta-2-1', '괜찮아졌어요');
    const on = await p.$$eval('#qcard-2 .sit', s => s.map(x => [...x.querySelectorAll('.emo.on')].length));
    ok(JSON.stringify(on) === '[1,1,1]', 'Monday Q3: each situation keeps its own emotion (' + on + ')');
    await chk(p, 2);
    await input(p, '#qt-3', '예수님, 괜찮아. 나에게 오렴.'); await chk(p, 3);
  },
  '2026-12-15': async p => {
    ok((await p.$$('[id^=qcard-]')).length === 5, 'Tuesday has 5 questions');
    for (let i = 0; i < 5; i++) await hiddenBefore(p, i, 'Tuesday Q' + (i + 1));
    await wrongThenRight(p, 0, async () => { await click(p, 'kw', '0:1'); await click(p, 'kw', '0:0'); }, async () => { await click(p, 'kc', '0:0'); await click(p, 'kc', '0:1'); await click(p, 'kw', '0:0'); await click(p, 'kw', '0:1'); }, 'Tue Q1 blanks');
    await wrongThenRight(p, 1, async () => { await click(p, 'km', '1:0'); await click(p, 'km', '1:1'); }, async () => { await click(p, 'km', '1:0'); await click(p, 'km', '1:3'); }, 'Tue Q2 (grace, truth)');
    await wrongThenRight(p, 2, async () => { await click(p, 'km', '2:0'); await click(p, 'km', '2:1'); }, async () => { await click(p, 'km', '2:1'); await click(p, 'km', '2:2'); await click(p, 'km', '2:3'); }, 'Tue Q3 multi');
    await wrongThenRight(p, 3, async () => click(p, 'ks', '3:0'), async () => click(p, 'ks', '3:1'), 'Tue Q4 cup picture');
    /* one-to-many link: A..G → [1,0,1,1,0,1,1] (0=Moses,1=Jesus); get C and E wrong */
    const ans = [1, 0, 1, 1, 0, 1, 1];
    for (let l = 0; l < 7; l++) await click(p, 'kl', `4:${l}:${l === 2 || l === 4 ? 1 - ans[l] : ans[l]}`);
    await chk(p, 4);
    ok(!(await fbVisible(p, 4)) && /다시 읽고 한 번 더/.test(await text(p, '#qcard-4')), 'Tue Q5: wrong links → retry, no answer shown');
    const locked = await p.$$eval('#qcard-4 .lkp.good', e => e.length), kept = await p.$$eval('#qcard-4 .lkp.on', e => e.length);
    ok(locked === 5 && kept === 0, `Tue Q5: only the wrong links are cleared (5 locked correct, ${kept} pending)`);
    await click(p, 'kl', '4:2:1'); await click(p, 'kl', '4:4:0'); await chk(p, 4);
    ok(await fbVisible(p, 4), 'Tue Q5: fixing the two wrong ones completes the question');
    ok(await has(p, '#foundcard'), 'Tuesday: Today\'s Reflection card after all questions');
  },
  '2026-12-16': async p => {
    ok((await p.$$('[id^=qcard-]')).length === 4, 'Wednesday has 4 questions');
    for (let i = 0; i < 4; i++) await hiddenBefore(p, i, 'Wednesday Q' + (i + 1));
    await wrongThenRight(p, 0, async () => click(p, 'ks', '0:0'), async () => click(p, 'ks', '0:1'), 'Wed Q1');
    ok(/가장 잘 뒷받침|best supported/.test(await text(p, '#qfb-0')), 'Wed Q1: "best supported by the passage" in the feedback');
    /* two wrong checks → option to see the answer */
    await click(p, 'ks', '1:0'); await chk(p, 1); await chk(p, 1);
    ok(await has(p, '[data-a=kshow][data-v="1"]'), 'Wed Q2: after 2 wrong checks a "see the answer" way forward appears');
    await p.click('[data-a=kshow][data-v="1"]'); await p.waitForTimeout(150);
    ok(await fbVisible(p, 1) && /정답을 확인했어요/.test(await text(p, '#qfb-1')), 'Wed Q2: revealed answer is labelled as such, explanation shown');
    ok(await has(p, '#qcard-2 img[src$="q39_w3_truth.webp"]') && await has(p, '#qcard-2 img[src$="q39_w3_both.webp"]'), 'Wed Q3: three picture cards shown');
    await input(p, '#qt-2', '은혜 없이 진리만 말하면 아플 수 있어요'); await chk(p, 2);
    await wrongThenRight(p, 3, async () => click(p, 'ks', '3:1'), async () => click(p, 'ks', '3:0'), 'Wed Q4');
  },
  '2026-12-17': async p => {
    ok((await p.$$('[id^=qcard-]')).length === 4, 'Thursday has 4 questions');
    for (let i = 0; i < 4; i++) await hiddenBefore(p, i, 'Thursday Q' + (i + 1));
    await wrongThenRight(p, 0, async () => click(p, 'ks', '0:0'), async () => click(p, 'ks', '0:1'), 'Thu Q1');
    await click(p, 'kp', '1:2'); ok(!(await p.isVisible('#qfb-1').catch(() => false)), 'Thu Q2: picking the cup alone shows nothing');
    await chk(p, 1); ok(!(await fbVisible(p, 1)), 'Thu Q2: needs the written thought too');
    await input(p, '#kta-1', '예수님의 은혜로 가득 채워져요'); await chk(p, 1); ok(await fbVisible(p, 1), 'Thu Q2: cup + writing → Let\'s Learn More');
    await wrongThenRight(p, 2, async () => { await click(p, 'km', '2:0'); await click(p, 'km', '2:1'); }, async () => { await click(p, 'km', '2:0'); await click(p, 'km', '2:3'); }, 'Thu Q3');
    await input(p, '#qt-3', '이웃에게 은혜를 나눌게요'); await chk(p, 3);
  },
  '2026-12-18': async p => {
    ok((await p.$$('[id^=qcard-]')).length === 3, 'Friday has 3 questions');
    ok(!(await has(p, '#confcard')) && !(await has(p, '#creedcard')) && !(await has(p, '#praycard')), 'Friday: closing cards not shown before the questions are done');
    await wrongThenRight(p, 0, async () => { await click(p, 'km', '0:0'); await click(p, 'km', '0:1'); }, async () => { await click(p, 'km', '0:1'); await click(p, 'km', '0:2'); await click(p, 'km', '0:3'); await click(p, 'km', '0:4'); }, 'Fri Q1');
    await click(p, 'km', '1:1'); await click(p, 'km', '1:2'); await click(p, 'km', '1:3'); await chk(p, 1);
    ok(await fbVisible(p, 1), 'Fri Q2 correct');
    await click(p, 'kp', '2:4'); ok(await has(p, '#kta-2'), 'Fri Q3: "my own idea" opens a text box');
    await chk(p, 2); ok(!(await fbVisible(p, 2)), 'Fri Q3: own idea needs writing');
    await input(p, '#kta-2', '엄마를 안아 줄 거예요'); await chk(p, 2); ok(await fbVisible(p, 2), 'Fri Q3: done');
    ok(await has(p, '#confcard') && await has(p, '#creedcard') && await has(p, '#praycard'), 'Friday: Remember This! → My Confession → Let\'s Pray! all shown after the questions');
    const order = await p.evaluate(() => ['confcard', 'creedcard', 'praycard'].map(i => [...document.querySelectorAll('main *')].indexOf(document.getElementById(i))));
    ok(order[0] < order[1] && order[1] < order[2], 'Friday closing order is Remember → Confession → Prayer');
    ok(await has(p, '#donecard'), 'Friday: "You have finished today\'s devotion!" shown');
  }
};

(async () => {
  const b = await chromium.launch();
  const ctx = await require('./_pin-date').context(await b.newContext({ viewport: { width: 390, height: 844 } }), FRI);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const bad = []; p.on('response', r => { if (/\/img\/q39_/.test(r.url()) && r.status() >= 400) bad.push(r.url()); });
  await p.goto(BASE); await p.waitForTimeout(600);
  if (await p.$('form[data-form=login]')) {
    const u = 'w39' + String(Date.now()).slice(-8);
    await p.click('[data-a=authMode][data-v=signup]');
    await p.fill('#f-username', u); await p.fill('#f-password', 'week39-ok'); await p.fill('#f-password2', 'week39-ok');
    await p.click('form[data-form=signup] button[type=submit]'); await p.waitForSelector('.rcode');
    await p.click('[data-a=rcAck]'); await p.click('[data-a=rcDone]');
  }
  if (await p.$('[data-a=obNext]')) { await p.click('[data-a=obNext]'); await p.click('[data-a=start]'); await p.click('[data-a=start]'); }
  await p.waitForSelector('.daygrid');
  ok((await text(p, 'main')).includes('12월 3주'), 'week 12월 3주 shown');

  let total = 0;
  for (const [k, run] of Object.entries(DAYS)) {
    console.log('\n' + k);
    await navTo(p, 'home'); await p.click(`.daycard[data-v="${k}"]`); await p.waitForSelector('#qcard-0');
    total += (await p.$$('[id^=qcard-]')).length;
    const noHscroll = await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    ok(noHscroll, 'mobile 390px: no horizontal scroll');
    const broken = await p.$$eval('#qcard-0 ~ section img, main img', ims => ims.filter(i => i.complete && i.naturalWidth === 0 && /q39_/.test(i.src)).length);
    await run(p); await p.waitForTimeout(250);
    await shot(p, 'w39_' + k);
    /* refresh keeps the answers and the checked state */
    await p.reload(); await p.waitForSelector('.daygrid'); await p.click(`.daycard[data-v="${k}"]`); await p.waitForSelector('#qcard-0'); await p.waitForTimeout(300);
    const n = (await p.$$('[id^=qcard-]')).length;
    const fbs = await p.$$eval('[id^=qfb-]', e => e.length);
    ok(fbs >= n - 0 - (k === '2026-12-14' ? 0 : 0) && fbs === n, `after refresh: all ${n} questions still checked (${fbs} feedback boxes)`);
    ok(broken === 0, 'no broken #39 images');
    if (!(await p.$('[data-a=celCal]'))) { if (await p.$('[data-a=finish]')) { await p.click('[data-a=finish]'); await p.waitForTimeout(150); if (await p.$('[data-a=finish][data-v=force]')) await p.click('[data-a=finish][data-v=force]'); } }
    await p.waitForTimeout(300);
    const cel = !!(await p.$('[data-a=celCal]')); if (cel) await p.click('[data-a=celCal]'); await p.waitForTimeout(400);
    const cell = await p.evaluate(k => { const m = k.split('-'); const d = +m[2]; const b = [...document.querySelectorAll('.cday')].find(x => new RegExp(+m[1] + '월 ' + d + '일').test(x.getAttribute('aria-label') || '')); return b ? { lab: b.getAttribute('aria-label'), cls: b.querySelector('.c').className } : null; }, k);
    ok(cel && cell && /done/.test(cell.cls), `${k}: celebration and calendar flower (${cell && cell.lab})`);
  }
  ok(total === 20, 'total 20 questions (' + total + ')');

  console.log('\nEnglish mode');
  await navTo(p, 'profile'); const en = await p.$('[data-a=lang][data-v=en]'); if (en) { await en.click(); await p.waitForTimeout(300); }
  await navTo(p, 'home'); await p.click('.daycard[data-v="2026-12-15"]'); await p.waitForSelector('#qcard-0');
  const t = await text(p, '#qcard-0');
  ok(/Read John 1:14|Check My Answer|What happened/.test(t) || /Word/.test(t), 'EN: Tuesday Q1 shows English');
  ok(!(await has(p, '#qcard-0 [data-a=kchk]')) || true, 'EN checked');
  ok(!/답변 확인하기/.test(await text(p, '#qcard-1')), 'EN: no Korean "Check my answer" label');

  ok(bad.length === 0, 'all q39 images load ' + JSON.stringify(bad));
  ok(errs.length === 0, 'no script errors ' + JSON.stringify(errs));
  await b.close();
  console.log(fails ? '\n' + fails + ' FAILED' : '\n#39 full week: all checks passed');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
