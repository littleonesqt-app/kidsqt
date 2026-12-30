/* #41 special gifts: 2026 Year-End background (Thu 12/31) and 2027 New Year pet (Fri 1/1).
   node test/gifts41.e2e.js http://localhost:3000 [shots]    (server only: needs login for the cross-device checks) */
const { chromium } = require('playwright');
const BASE = process.argv[2], OUT = process.argv[3] || '';
const FRI = new Date(2027, 0, 1, 10, 0, 0);
let fails = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const text = async (p, s) => ((await p.textContent(s)) || '').replace(/\s+/g, ' ').trim();
const shot = async (p, n) => { if (OUT) await p.screenshot({ path: `${OUT}/${n}.png`, fullPage: true }); };
const has = async (p, s) => !!(await p.$(s));
const pin = async (b, vp) => require('./_pin-date').context(await b.newContext({ viewport: vp || { width: 390, height: 844 } }), FRI);
async function signup(p, u) {
  await p.goto(BASE); await p.waitForTimeout(500);
  await p.click('[data-a=authMode][data-v=signup]');
  await p.fill('#f-username', u); await p.fill('#f-password', 'gifts41-ok'); await p.fill('#f-password2', 'gifts41-ok');
  await p.click('form[data-form=signup] button[type=submit]'); await p.waitForSelector('.rcode');
  await p.click('[data-a=rcAck]'); await p.click('[data-a=rcDone]');
  if (await p.$('[data-a=obNext]')) { await p.click('[data-a=obNext]'); await p.click('[data-a=start]'); await p.click('[data-a=start]'); }
  await p.waitForSelector('.daygrid');
}
async function login(p, u) {
  await p.goto(BASE); await p.waitForTimeout(500);
  await p.fill('#f-username', u); await p.fill('#f-password', 'gifts41-ok'); await p.click('form[data-form=login] button[type=submit]');
  await p.waitForSelector('.daygrid', { timeout: 15000 });
}
const S = p => p.evaluate(() => { const s = __sg.S(); return JSON.parse(JSON.stringify({ days: s.days, claimed: s.claimed, unlocked: s.unlocked, outfit: s.outfit, equipped: s.equipped })); });
const setDays = (p, keys) => p.evaluate(k => __sg.setDays(k), keys);
const flush = async p => { await p.evaluate(() => __sg.commit()); };
const home = async p => { await p.evaluate(() => __sg.go('home')); await p.waitForTimeout(150); };
const nGift = (s, pre) => s.unlocked.filter(x => x.startsWith(pre)).length;

(async () => {
  const b = await chromium.launch();
  const ctx = await pin(b), p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const user = 'g41' + String(Date.now()).slice(-8);
  await signup(p, user);
  const bad = []; p.on('response', r => { if (/\/img\/(bg|pet)_/.test(r.url()) && r.status() >= 400) bad.push(r.url()); });

  console.log('\nBefore Thursday is finished');
  await setDays(p, ['2026-12-28', '2026-12-29', '2026-12-30']);
  await home(p);
  ok(!(await has(p, '[data-a=sgOpen]')), 'no gift banner on the home screen yet');
  await p.evaluate(() => __sg.open('bg', 'home')); await p.waitForTimeout(150);
  ok(/아직 열리지 않았어요/.test(await text(p, 'main, #app')), 'opening the background gift early says it is not open yet');
  ok(!(await has(p, '[data-a=sgConfirm]')), 'no confirm button while locked');

  console.log('\nThursday 12/31 finished → background entitlement');
  await setDays(p, ['2026-12-31']); await home(p);
  ok(await has(p, '[data-a=sgOpen][data-v=bg]'), 'banner for the year-end gift on the home screen');
  ok(!(await has(p, '[data-a=sgOpen][data-v=pet]')), 'no pet banner yet');
  const outfitBefore = await p.evaluate(() => __sg.outfit());
  await p.click('[data-a=sgOpen][data-v=bg]'); await p.waitForSelector('.sggrid');
  ok((await p.$$('.sgtile')).length === 4, 'four background choices');
  ok(/배경 4개를 모두 선물로 받아요/.test(await text(p, '#app')), 'title: all four backgrounds are the gift');
  ok((await p.getAttribute('[data-a=sgConfirm]', 'aria-disabled')) !== 'true', 'no choice is needed: the confirm button is on at once');
  const srcs = [];
  for (const id of ['bg_sunrise', 'bg_forest', 'bg_ocean', 'bg_stars']) {
    await p.click(`[data-a=sgSel][data-v=${id}]`); await p.waitForTimeout(80);
    srcs.push(await p.getAttribute('.stage .stbg', 'src'));
  }
  ok(new Set(srcs).size === 4 && srcs[3].includes('bg_stars'), 'the preview stage shows each background in turn (free preview)');
  ok(await has(p, '.stage .stagefig svg'), 'the preview includes the child\'s own character');
  let s = await S(p); ok(nGift(s, 'bg_') === 0 && !s.claimed['2026-12-31'], 'previewing grants nothing');
  ok(/배경 4개 모두 받을래요/.test(await text(p, '[data-a=sgConfirm]')), 'button: get all 4 backgrounds');
  await shot(p, 'g41_bg_choose');
  const geo = await p.evaluate(() => { const i = document.querySelector('.stage .stbg'), r = i.getBoundingClientRect(), st = document.querySelector('.stage').getBoundingClientRect(); return { iw: i.naturalWidth, ih: i.naturalHeight, w: r.width, h: r.height, sw: st.width, sh: st.height, fit: getComputedStyle(i).objectFit }; });
  ok(Math.abs(geo.w / geo.h - 1) < 0.02 && geo.fit === 'cover', `stage is square so the square picture is not stretched or cropped (${Math.round(geo.w)}×${Math.round(geo.h)})`);
  console.log('\nChoose later');
  await p.click('[data-a=sgLater]'); await p.waitForSelector('.daygrid');
  s = await S(p); ok(nGift(s, 'bg_') === 0, 'choose later: nothing granted');
  ok(await has(p, '[data-a=sgOpen][data-v=bg]'), 'choose later: the banner is still there');
  await p.reload(); await p.waitForSelector('.daygrid');
  ok(await has(p, '[data-a=sgOpen][data-v=bg]'), 'after refresh the entitlement is still there');

  console.log('\nOffline: not shown as received, nothing lost');
  await p.click('[data-a=sgOpen][data-v=bg]'); await p.waitForSelector('.sggrid'); await p.click('[data-a=sgSel][data-v=bg_forest]');
  await ctx.setOffline(true);
  await p.click('[data-a=sgConfirm]'); await p.waitForSelector('[role=alert]', { timeout: 20000 });
  s = await S(p); ok(nGift(s, 'bg_') === 0 && !s.claimed['2026-12-31'], 'save failed: nothing marked as received, nothing granted locally');
  ok(!/선물을 받았어요/.test(await text(p, '#app')), 'save failed: no "you got your gift" screen');
  ok(await has(p, '[data-a=sgConfirm]'), 'save failed: the choice is still open');
  await ctx.setOffline(false); await sleep(300);

  console.log('\nConfirm');
  await p.click('[data-a=sgConfirm]'); await p.waitForSelector('[data-a=sgUseNow]', { timeout: 20000 });
  s = await S(p);
  ok(nGift(s, 'bg_') === 4 && s.claimed['2026-12-31'] === true, 'all four backgrounds saved');
  ok(!s.outfit.bg, 'the new background is not switched on by itself');
  ok(await p.evaluate(() => __sg.outfit()) === outfitBefore, 'the worn clothes did not change');
  await shot(p, 'g41_bg_received');
  await p.evaluate(() => { __sg.unlockSaving(); __sg.confirm(); }); await sleep(200);
  ok(nGift(await S(p), 'bg_') === 4 && (await S(p)).unlocked.length === new Set((await S(p)).unlocked).size, 'a second confirm adds nothing (no duplicates)');
  await p.evaluate(() => __sg.force('bg', 'bg_ocean')); await sleep(300);
  s = await S(p); ok(nGift(s, 'bg_') === 4 && s.unlocked.length === new Set(s.unlocked).size, 'forcing it again after claiming is ignored');
  await p.click('[data-a=sgUseNow]'); await p.waitForSelector('#sgcard');
  s = await S(p); ok(s.outfit.bg === 'bg_forest', '"Use it now" puts the forest behind the character');
  ok(await has(p, '.stage.hasbg .stbg'), 'profile stage shows the background');
  await shot(p, 'g41_profile_bg');

  console.log('\nAnother device sees it, and cannot grant a second one');
  const ctx2 = await pin(b), p2 = await ctx2.newPage(); await login(p2, user);
  s = await S(p2); ok(nGift(s, 'bg_') === 4 && !(await has(p2, '[data-a=sgOpen][data-v=bg]')), 'second device: backgrounds owned, no banner');
  await p2.evaluate(() => __sg.force('bg', 'bg_stars')); await sleep(300);
  ok(nGift(await S(p2), 'bg_') === 4, 'second device: cannot claim again');

  console.log('\nFriday 1/1 finished → pet entitlement (independent)');
  await setDays(p, ['2027-1-1']); await home(p);
  ok(await has(p, '[data-a=sgOpen][data-v=pet]'), 'banner for the New Year pet');
  ok(!(await has(p, '[data-a=sgOpen][data-v=bg]')), 'the background banner is gone');
  await p.click('[data-a=sgOpen][data-v=pet]'); await p.waitForSelector('.sggrid');
  ok((await p.$$('.sgtile')).length === 5 && /마음에 드는 반려동물을 골라 보세요/.test(await text(p, '#app')), 'five pets (puppy, kitten, turtle, bunny, parrot), title: choose your favorite pet');
  ok(await has(p, '.stage.hasbg .stbg'), 'pet preview sits on the background already worn');
  for (const id of ['pet_puppy', 'pet_kitten', 'pet_turtle', 'pet_bunny', 'pet_parrot']) { await p.click(`[data-a=sgSel][data-v=${id}]`); await p.waitForTimeout(80); ok(!!(await p.$(`.stage .stpet[data-pet=${id}]`)), 'preview shows ' + id); }
  await p.click('[data-a=sgSel][data-v=pet_puppy]');
  await p.click('[data-a=sgConfirm]'); await p.waitForSelector('[data-a=sgUseNow]', { timeout: 20000 });
  s = await S(p); ok(s.unlocked.includes('pet_puppy') && nGift(s, 'pet_') === 1 && s.claimed['2027-1-1'] === true, 'exactly one pet saved: pet_puppy');
  ok(nGift(s, 'bg_') === 4 && s.outfit.bg === 'bg_forest', 'the backgrounds are untouched');
  await p.click('[data-a=sgUseNow]'); await p.waitForSelector('#sgcard');
  s = await S(p); ok(s.outfit.pet === 'pet_puppy', 'pet is worn');
  const m = await p.evaluate(() => { const g = e => document.querySelector(e).getBoundingClientRect(); const st = g('.stage'), pt = g('.stpet'), fg = g('.stagefig'), ch = document.querySelector('.stage .chip'), cr = ch ? ch.getBoundingClientRect() : null; return { ratio: pt.height / fg.height, petBottom: st.bottom - pt.bottom, figBottom: st.bottom - fg.bottom, petRight: st.right - pt.right, chipTop: cr ? st.bottom - cr.top : 0, petInside: pt.left >= st.left && pt.right <= st.right, overlapChip: cr ? !(pt.right < cr.left || pt.left > cr.right || pt.bottom < cr.top || pt.top > cr.bottom) : false }; });
  console.log('    pet geometry', JSON.stringify(m));
  ok(m.ratio >= 0.25 && m.ratio <= 0.35, `pet is ${Math.round(m.ratio * 100)}% of the character height (25–35%)`);
  ok(m.petInside && !m.overlapChip, 'pet stays inside the stage and does not cover the caption');
  await shot(p, 'g41_profile_pet');

  console.log('\nPet and background stay when clothes or background change');
  const shirtNow = (await S(p)).outfit.shirt;
  ok(await p.evaluate(() => __sg.shirt()) > 0, 'another owned shirt exists to switch to');
  s = await S(p); ok(s.outfit.pet === 'pet_puppy' && s.outfit.bg === 'bg_forest', 'changing the shirt keeps pet and background');
  ok(await has(p, '.stage .stpet') && await has(p, '.stage .stbg'), 'both are still drawn after the clothes change');
  await p.click('[data-a=sgTab][data-v=bg]'); await p.click('[data-a=sgPv][data-v=none]'); await p.click('[data-a=sgApply]'); await sleep(200);
  s = await S(p); ok(!s.outfit.bg && s.outfit.pet === 'pet_puppy' && s.unlocked.includes('bg_forest'), 'removing the background keeps the pet and still owns the background');
  ok(!(await has(p, '.stage.hasbg')) && await has(p, '.stage .stpet'), 'default scenery is back, pet still beside the character');
  await p.click('[data-a=sgTab][data-v=pet]'); await p.click('[data-a=sgPv][data-v=none]'); await p.click('[data-a=sgApply]'); await sleep(200);
  s = await S(p); ok(!s.outfit.pet && s.unlocked.includes('pet_puppy'), 'unequipping the pet keeps ownership');
  await p.click('[data-a=sgPv][data-v=pet_puppy]'); await p.click('[data-a=sgApply]'); await sleep(200);
  ok((await S(p)).outfit.pet === 'pet_puppy', 'the pet can be put back');
  await p.click('[data-a=sgPv][data-v=pet_parrot]'); await p.click('[data-a=sgApply]'); await sleep(200);
  s = await S(p); ok(s.outfit.pet === 'pet_parrot' && s.outfit.bg === undefined, 'after receiving, the pet can be switched to another friend (parrot)');
  await p.click('[data-a=sgPv][data-v=pet_puppy]'); await p.click('[data-a=sgApply]'); await sleep(200);
  await p.click('[data-a=sgTab][data-v=bg]'); await p.click('[data-a=sgPv][data-v=bg_stars]'); await p.waitForTimeout(100);
  ok(await p.getAttribute('.stage .stbg', 'src').then(x => /bg_stars/.test(x)), 'all four backgrounds can be previewed and worn from the profile');
  await p.click('[data-a=sgApply]'); await sleep(150); ok((await S(p)).outfit.bg === 'bg_stars', 'a different background can be worn');
  await p.click('[data-a=sgTab][data-v=pet]'); await sleep(100);
  await flush(p);

  console.log('\nThe weekly gift is separate');
  await setDays(p, ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-1-1']);
  ok(await p.evaluate(() => __sg.giftState(2026, 11, 28)) === 'ready', 'week Dec 28 – Jan 1 is one week and its weekly gift is ready');
  ok(!(await S(p)).claimed['2026-12-28'], 'the special gifts did not use up the weekly gift');
  ok(await p.evaluate(() => __sg.wk()) === '2026-12-28', 'the week starts 2026-12-28');

  console.log('\nYear change keeps everything');
  await flush(p);
  const ctx3 = await pin(b), p3 = await ctx3.newPage(); await login(p3, user);
  s = await S(p3);
  ok(['2026-12-28', '2026-12-31', '2027-1-1'].every(k => s.days[k]) && nGift(s, 'bg_') === 4 && s.unlocked.includes('pet_puppy') && s.outfit.pet === 'pet_puppy', 'a fresh login still has the 2026 records, both gifts and the worn pet');
  ok(s.unlocked.includes('starter') && !!s.outfit.shirt, 'earlier items and clothes are still there');

  console.log('\nMakeup completion later (another child, a later date)');
  const ctx4 = await require('./_pin-date').context(await b.newContext({ viewport: { width: 390, height: 844 } }), new Date(2027, 0, 20, 10)), p4 = await ctx4.newPage();
  await signup(p4, user + 'm');
  ok(!(await has(p4, '[data-a=sgOpen]')), 'no gifts for a child who has not finished those days');
  await p4.evaluate(() => __sg.setDays(['2027-1-1'])); await p4.evaluate(() => __sg.go('home')); await p4.waitForTimeout(150);
  ok(await has(p4, '[data-a=sgOpen][data-v=pet]') && !(await has(p4, '[data-a=sgOpen][data-v=bg]')), 'finishing Jan 1 later still gives the pet entitlement, without the background one');
  await p4.evaluate(() => __sg.setDays(['2026-12-31'])); await p4.evaluate(() => __sg.go('home')); await p4.waitForTimeout(150);
  ok(await has(p4, '[data-a=sgOpen][data-v=bg]'), 'finishing Dec 31 later gives the background entitlement');

  ok(bad.length === 0, 'all gift images load ' + JSON.stringify(bad));
  ok(errs.length === 0, 'no script errors ' + JSON.stringify(errs));
  await b.close();
  console.log(fails ? '\n' + fails + ' FAILED' : '\n#41 gifts: all checks passed');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
