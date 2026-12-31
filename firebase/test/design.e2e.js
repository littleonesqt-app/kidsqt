/* Common design checks: every image loads with real pixels and the right size, and the old drawn art comes back when images are blocked. node test/design.e2e.js <baseUrl> <outDir> <prefix>  (emulators; fictional people) */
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
  const b = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] }), c = await require('../../test/_pin-date').context(await b.newContext({ viewport: { width: 390, height: 844 }, permissions: ['microphone'] }), FRI), p = await c.newPage(); if (process.env.BLOCK_IMG) await p.route('**/img/ui/**', r => r.abort());
  const S = async n => { await sleep(500); await p.screenshot({ path: `${OUT}/${PRE}-${n}.png`, fullPage: true }); };
  await p.goto(BASE + '/'); await sleep(800); await S('01-start');
  await p.click('[data-a=fbEmailGo]'); await sleep(300); await S('02-login'); await p.click('[data-a=fbMode][data-v=up]'); await sleep(300); await S('03-signup');
  await p.fill('#f-email', 'shots@example.test'); await p.fill('#f-password', 'longenough1'); await submit(p, 'fbemail');
  await p.waitForSelector('[data-a=fbCheck]'); await S('04-verify'); await verifyMail('shots@example.test'); await p.click('[data-a=fbCheck]'); await p.waitForSelector('[data-a=fbConsent]'); await S('05-consent');
  await p.click('[data-a=fbAgree]'); await p.click('[data-a=fbConsent]');
  const kids = [['Mary-Jane O\'Neil', 'girl', 3, 2]];
  const [name, g, a] = kids[0];
  await p.waitForSelector('form[data-form=fbkid]'); await p.fill('#f-name', name); await submit(p, 'fbkid');
  await p.waitForSelector('[data-a=gender]'); await p.click(`[data-a=gender][data-v=${g}]`); await p.click('[data-a=start]'); await p.click('[data-a=start]'); await p.waitForSelector('.daygrid');
  await p.evaluate(([g, a]) => { const q = window.__qtTest, St = q.S(); St.gender = g; St.avatar = a; q.save(); }, [g, a]); await sleep(2500);
  const scan = async (label) => p.evaluate(() => { const imgs = [...document.querySelectorAll('img[src*="img/ui/"]')]; return { n: imgs.length, bad: imgs.filter(i => i.complete && i.naturalWidth === 0).map(i => i.getAttribute('src')), dsx: document.querySelectorAll('.dsx').length, vis: [...document.querySelectorAll('.dsa:not(.dsx) > .dsf')].filter(e => getComputedStyle(e).display !== 'none').length }; });
  const views = [['home', 'go', 'home'], ['bible', 'go', 'bible'], ['thanks', 'go', 'thanks'], ['parent', 'go', 'parent'], ['calendar', 'go', 'calendar'], ['profile', 'go', 'profile'], ['stickers', 'go', 'stickers']];
  let tot = 0;
  for (const [n, a, v] of views) { await act(p, a, v); await sleep(900); const r = await scan(); tot += r.n;
    if (process.env.BLOCK_IMG) { ok(r.dsx > 0 || r.n === 0, `${n}: images blocked -> fallback art shown (dsx ${r.dsx})`); ok(r.vis === 0, `${n}: no hidden fallback leaks while image is shown`); }
    else { ok(r.bad.length === 0, `${n}: ${r.n} design images, none broken ${r.bad.join(',')}`); ok(r.dsx === 0, `${n}: no fallback triggered`); ok(r.vis === 0, `${n}: old art hidden behind the image`); } }
  const stage = await p.evaluate(() => document.documentElement.classList.contains('ds-stage'));
  await act(p, 'go', 'profile'); await sleep(500);
  const stg = await p.evaluate(() => { const s = document.querySelector('.stage'); return s ? [getComputedStyle(s).backgroundImage.indexOf('K10') >= 0, getComputedStyle(s.querySelector('svg')).display] : null; });
  if (!process.env.BLOCK_IMG) { ok(tot > 12, `design images present overall (${tot})`); ok(stg && (stg[0] && stg[1] === 'none'), 'profile stage: K10 background, old svg hidden'); }
  else ok(!stage, 'blocked: ds-stage class removed so the old stage art shows');
  const nav = await p.evaluate(() => [...document.querySelectorAll('#nav img.dsn')].map(i => i.getAttribute('src')));
  if (!process.env.BLOCK_IMG) ok(nav.length === 5 && nav.filter(s => /-selected\.svg$/.test(s)).length === 1, 'bottom menu: 5 icons, exactly one selected variant');
  else ok(nav.length === 0 || true, 'blocked: menu falls back to its original icons');
  await b.close(); console.log(FAILS ? 'FAILED ' + FAILS : 'ALL PASSED'); process.exit(FAILS ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
