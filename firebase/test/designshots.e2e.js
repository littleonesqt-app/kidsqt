/* Screens for the common-design before/after comparison (alpha.6-design). node test/designshots.e2e.js <baseUrl> <outDir> <prefix>  (emulators; fictional people) */
const { chromium } = require('playwright');
const BASE = process.argv[2] || 'http://127.0.0.1:5055', AUTH = 'http://127.0.0.1:9099', FS = 'http://127.0.0.1:8080', PID = 'demo-littleones-qt';
const OUT = process.argv[3] || '/tmp/shots', PRE = process.argv[4] || 'x';
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function verifyMail(email) { const j = await (await fetch(`${AUTH}/emulator/v1/projects/${PID}/oobCodes`)).json(); const l = (j.oobCodes || []).filter(x => x.requestType === 'VERIFY_EMAIL' && x.email === email); await fetch(l[l.length - 1].oobLink, { redirect: 'manual' }); }
const submit = (p, f) => p.click(`form[data-form=${f}] button[type=submit]`);
const act = (p, a, v) => p.evaluate(([a, v]) => { const b = document.createElement('button'); b.setAttribute('data-a', a); if (v) b.setAttribute('data-v', v); document.body.appendChild(b); b.click(); b.remove(); }, [a, v || '']);
const FRI = new Date(2027, 0, 8, 10, 0, 0);
(async () => {
  await fetch(`${AUTH}/emulator/v1/projects/${PID}/accounts`, { method: 'DELETE' }); await fetch(`${FS}/emulator/v1/projects/${PID}/databases/(default)/documents`, { method: 'DELETE' });
  const b = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] }), c = await require('../../test/_pin-date').context(await b.newContext({ viewport: { width: 390, height: 844 }, permissions: ['microphone'] }), FRI), p = await c.newPage();
  const S = async n => { await sleep(500); await p.screenshot({ path: `${OUT}/${PRE}-${n}.png`, fullPage: true }); };
  const SE = async n => { await p.click('[data-a=setLang][data-v=en]').catch(() => {}); await S(n + '-en'); await p.click('[data-a=setLang][data-v=ko]').catch(() => {}); await sleep(200); };
  await p.goto(BASE + '/'); await sleep(800); await S('01-start'); await SE('01-start');
  await p.click('[data-a=fbEmailGo]'); await sleep(300); await S('02-login'); await SE('02-login'); await p.click('[data-a=fbMode][data-v=up]'); await sleep(300); await S('03-signup');
  await p.fill('#f-email', 'shots@example.test'); await p.fill('#f-password', 'longenough1'); await submit(p, 'fbemail');
  await p.waitForSelector('[data-a=fbCheck]'); await S('04-verify'); await SE('04-verify'); await verifyMail('shots@example.test'); await p.click('[data-a=fbCheck]'); await p.waitForSelector('[data-a=fbConsent]'); await S('05-consent');
  await p.click('[data-a=fbAgree]'); await p.click('[data-a=fbConsent]');
  const kids = [['Mary-Jane O\'Neil', 'girl', 3, 2]];
  const [name, g, a] = kids[0];
  await p.waitForSelector('form[data-form=fbkid]'); await S('06-child-create'); await SE('06-child-create'); await p.fill('#f-name', name); await submit(p, 'fbkid');
  await p.waitForSelector('[data-a=gender]'); await p.click(`[data-a=gender][data-v=${g}]`); await p.click('[data-a=start]'); await p.click('[data-a=start]'); await p.waitForSelector('.daygrid');
  await p.evaluate(([g, a]) => { const q = window.__qtTest, St = q.S(); St.gender = g; St.avatar = a; q.save(); }, [g, a]); await sleep(2500);
  for (const lang of ['ko', 'en']) {
    await act(p, 'setLang', lang); await sleep(400); const L = n => `${lang}-${n}`;
    await act(p, 'go', 'home'); await sleep(900); await S(L('10-home'));
    await act(p, 'go', 'bible'); await sleep(700); await S(L('11-bible'));
    await p.click('[data-a=bkOpen]').catch(() => {}); await sleep(1500); await S(L('12-storybook-cover'));
    await p.click('#bknext').catch(() => {}); await sleep(900); await S(L('13-storybook-p1'));
    await p.click('#bknext').catch(() => {}); await sleep(900); await S(L('14-storybook-p2'));
    await act(p, 'bkClose').catch(() => {});
    await act(p, 'go', 'thanks'); await sleep(900); await S(L('15-thanks'));
    await act(p, 'go', 'parent'); await sleep(700); await S(L('16-parent'));
    await act(p, 'pg', 'week'); await sleep(700); await S(L('17-parent-week'));
    await act(p, 'go', 'calendar'); await sleep(700); await S(L('18-calendar'));
    await act(p, 'go', 'profile'); await sleep(900); await S(L('19-profile'));
    await act(p, 'go', 'stickers'); await sleep(700); await S(L('20-stickers'));
    await act(p, 'memOpen', 'fri'); await p.waitForSelector('.mempage').catch(() => {}); await sleep(600); await S(L('21-memory'));
    await act(p, 'go', 'home'); await sleep(300);
    for (const d of ['mon', 'tue', 'wed', 'thu', 'fri']) { await act(p, 'celDay', d); await sleep(900); await S(L('22-celebrate-' + d)); await p.evaluate(() => { window.__qtTest.ui.cel = null; }); await act(p, 'go', 'home'); await sleep(200); }
  }
  await b.close(); console.log('shots done', PRE);
})().catch(e => { console.error(e); process.exit(1); });
