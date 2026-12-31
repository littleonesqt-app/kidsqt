/* Character preview checks: lazy loading (nothing from character/ before the preview opens), only worn layers are requested, load failure keeps the old avatar, user data untouched. node test/char.e2e.js <baseUrl> <outDir> <prefix>  (emulators; fictional people) */
const { chromium } = require('playwright');
const BASE = process.argv[2] || 'http://127.0.0.1:5055', AUTH = 'http://127.0.0.1:9099', FS = 'http://127.0.0.1:8080', PID = 'demo-littleones-qt';
const OUT = process.argv[3] || '/tmp/shots', PRE = process.argv[4] || 'x'; let FAILS = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) FAILS++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function verifyMail(email) { const j = await (await fetch(`${AUTH}/emulator/v1/projects/${PID}/oobCodes`)).json(); const l = (j.oobCodes || []).filter(x => x.requestType === 'VERIFY_EMAIL' && x.email === email); await fetch(l[l.length - 1].oobLink, { redirect: 'manual' }); }
const submit = (p, f) => p.click(`form[data-form=${f}] button[type=submit]`);
const act = (p, a, v) => p.evaluate(([a, v]) => { const b = document.createElement('button'); b.setAttribute('data-a', a); if (v) b.setAttribute('data-v', v); document.body.appendChild(b); b.click(); b.remove(); }, [a, v || '']);
const FRI = new Date(2027, 0, 8, 10, 0, 0);
(async () => {
  await fetch(`${AUTH}/emulator/v1/projects/${PID}/accounts`, { method: 'DELETE' }); await fetch(`${FS}/emulator/v1/projects/${PID}/databases/(default)/documents`, { method: 'DELETE' });
  const b = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] }), c = await require('../../test/_pin-date').context(await b.newContext({ viewport: { width: 390, height: 844 }, permissions: ['microphone'] }), FRI), p = await c.newPage(); const reqs = []; p.on('request', r => reqs.push(r.url())); if (process.env.BLOCK_LAYERS) await p.route('**/character/w/**', r => r.abort());
  const S = async n => { await sleep(500); await p.screenshot({ path: `${OUT}/${PRE}-${n}.png`, fullPage: true }); };
  const SE = async n => { await p.click('[data-a=setLang][data-v=en]').catch(() => {}); await S(n + '-en'); await p.click('[data-a=setLang][data-v=ko]').catch(() => {}); await sleep(200); };
  await p.goto(BASE + '/'); await sleep(800); await S('01-start'); await SE('01-start');
  await p.click('[data-a=fbEmailGo]'); await sleep(300); await S('02-login'); await SE('02-login'); await p.click('[data-a=fbMode][data-v=up]'); await sleep(300); await S('03-signup');
  await p.fill('#f-email', 'shots@example.test'); await p.fill('#f-password', 'longenough1'); await submit(p, 'fbemail');
  await p.waitForSelector('[data-a=fbCheck]'); await S('04-verify'); await SE('04-verify'); await verifyMail('shots@example.test'); await p.click('[data-a=fbCheck]'); await p.waitForSelector('[data-a=fbConsent]'); await S('05-consent');
  await p.click('[data-a=fbAgree]'); await p.click('[data-a=fbConsent]');
  const kid = ["Mary-Jane O'Neil", 'girl', 3];
  await p.waitForSelector('form[data-form=fbkid]'); await p.fill('#f-name', kid[0]); await submit(p, 'fbkid');
  await p.waitForSelector('[data-a=gender]'); await p.click('[data-a=gender][data-v=girl]'); await p.click('[data-a=start]'); await p.click('[data-a=start]'); await p.waitForSelector('.daygrid');
  await sleep(1500);
  const beforeS = await p.evaluate(() => JSON.stringify(window.__qtTest.S()));
  await act(p, 'go', 'bible'); await sleep(400); await act(p, 'go', 'thanks'); await sleep(400); await act(p, 'go', 'profile'); await sleep(600);
  ok(!reqs.some(u => /\/character\//.test(u)), 'nothing from character/ is downloaded before the preview opens (' + reqs.length + ' requests so far)');
  ok(!!(await p.$('[data-a=cpOpen]')), 'preview entry is shown in the test build');
  await p.click('[data-a=cpOpen]'); await p.waitForSelector('#cpstage .cpbox', { timeout: 8000 }); await sleep(1500);
  const chars = reqs.filter(u => /\/character\//.test(u)); const layers = chars.filter(u => /\/w\//.test(u)), thumbs = chars.filter(u => /\/t\//.test(u)), pets = chars.filter(u => /\/pets\//.test(u));
  console.log('requests on opening:', layers.length, 'layers,', thumbs.length, 'thumbs,', pets.length, 'pets');
  if (!process.env.BLOCK_LAYERS) {
    ok(layers.length >= 5 && layers.length <= 45, 'only worn layers of the 6 selection tiles + main figure are requested, not the whole wardrobe (' + layers.length + ' of ~110)');
    ok(thumbs.length <= 8, 'only the 6 hairstyle buttons ask for thumbnails on the character tab (' + thumbs.length + ')'); ok(pets.length <= 1, 'only the worn pet image is requested');
    await act(p, 'cpTab', 'shirt'); await sleep(1200); const t2 = reqs.filter(u => /\/t\//.test(u)).length; ok(t2 > 0 && t2 <= 30, 'opening the tops tab requests just that tab\'s thumbnails (' + t2 + ')');
    const sizes = await p.evaluate(() => [...document.querySelectorAll('#cpstage .cpl')].map(i => [i.naturalWidth, i.naturalHeight].join('x')));
    ok(sizes.length > 4 && sizes.every(s => s === '640x1280'), 'all layers share the same size/origin: ' + [...new Set(sizes)].join(','));
    await act(p, 'cpWear', 'base_shirt_03'); await sleep(500); ok(await p.evaluate(() => !!document.querySelector('#cpstage img[src*="shirt_base_shirt_03"]')), 'choosing an item changes the character at once');
    await act(p, 'cpWear', 'winter27_43_03'); await sleep(400); ok(await p.evaluate(() => !document.querySelector('#cpstage img[src*="shirt_base_shirt_03"]') && !!document.querySelector('#cpstage img[src*="winter27_43_03"]')), 'a dress hides the shirt');
    await act(p, 'cpWear', 'winter27_43_03'); await sleep(400); ok(await p.evaluate(() => !!document.querySelector('#cpstage img[src*="shirt_base_shirt_03"]')), 'taking the dress off brings the shirt back');
    await act(p, 'cpTab', 'hat'); await act(p, 'cpWear', 'hat_ball'); await act(p, 'cpWear', 'winter27_44_02'); await sleep(300);
    ok(await p.evaluate(() => !document.querySelector('#cpstage img[src*="hat_ball"]') && !!document.querySelector('#cpstage img[src*="44_02"]')), 'earmuffs replace the hat');
    await act(p, 'cpTab', 'bag'); await act(p, 'cpWear', 'glove_navy'); await act(p, 'cpWear', 'watch_sky'); await sleep(300);
    ok(await p.evaluate(() => !document.querySelector('#cpstage img[src*="glove_navy"]') && !!document.querySelector('#cpstage img[src*="watch_sky"]')), 'a watch replaces the gloves');
    ok(!!(await p.$('#cpstatus .cpnote.ok')), 'a normal look says "looks fine" (no preview-only warning any more)');
    await act(p, 'cpTab', 'char'); await sleep(300); const one = () => p.evaluate(() => ({ body: [...document.querySelectorAll('#cpstage .cpl-body')].map(i => i.src.split('/').pop()), head: document.querySelectorAll('#cpstage .cpl-head').length }));
    await act(p, 'cpWear', 'base_skin_03'); await sleep(400); let o1 = await one(); ok(o1.body.length === 1 && /skin_03/.test(o1.body[0]) && o1.head === 0, 'brown skin: exactly one body, no second face (' + o1.body + ')');
    for (const h of ['base_hair_02', 'base_hair_05']) { await act(p, 'cpWear', h); await sleep(300); o1 = await one(); ok(o1.body.length === 1 && o1.head === 0, h + ': one body, no face-including head'); }
    await act(p, 'cpWear', 'base_hairColor_04'); await p.waitForFunction(() => !document.querySelector('#cpstage .cptw'), null, { timeout: 6000 });
    ok(await p.evaluate(() => { const h = [...document.querySelectorAll('#cpstage .cpl-hairFront,#cpstage .cpl-hairBack')]; const b = document.querySelector('#cpstage .cpl-body'); return h.length >= 1 && h.every(i => /^blob:/.test(i.src)) && /^character\/w\//.test(b.getAttribute('src')); }), 'hair colour tints only the hair layers (blob), the body stays the original file');
    await act(p, 'cpWear', 'base_hairColor_04'); await sleep(300); ok(await p.evaluate(() => [...document.querySelectorAll('#cpstage .cpl-hairFront')].every(i => /^character\/w\//.test(i.getAttribute('src')))), 'tapping the colour again returns to the original hair art');
    await act(p, 'cpTab', 'hat'); await act(p, 'cpWear', 'hat_ball'); await sleep(300); ok(await p.evaluate(() => [...document.querySelectorAll('#cpstage .cpl-hairFront')].every(i => /hair_underhat_/.test(i.getAttribute('src')))), 'with a hat the under-hat front hair replaces the normal front hair');
    await act(p, 'cpWear', 'winter27_44_02'); await sleep(300); ok(await p.evaluate(() => [...document.querySelectorAll('#cpstage .cpl-hairFront')].every(i => /hair_front_/.test(i.getAttribute('src'))) && !document.querySelector('#cpstage img[src*=hat_ball]')), 'earmuffs use the normal front hair and the hat is gone');
  } else {
    await sleep(800);
    ok(await p.evaluate(() => !!document.querySelector('#cpstage .cpfig.cperr')), 'layer load failure -> the old avatar is kept (cperr)');
    ok(await p.evaluate(() => { const o = document.querySelector('#cpstage .cpold'); return !!o && getComputedStyle(o).display !== 'none' && getComputedStyle(document.querySelector('#cpstage .cpl')).display === 'none'; }), 'old avatar visible, broken layers hidden');
  }
  await act(p, 'go', 'home'); await sleep(500);
  const afterS = await p.evaluate(() => JSON.stringify(window.__qtTest.S()));
  ok(beforeS === afterS, 'the preview did not change any saved child data (state identical before/after)');
  await b.close(); console.log(FAILS ? 'FAILED ' + FAILS : 'ALL PASSED'); process.exit(FAILS ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
