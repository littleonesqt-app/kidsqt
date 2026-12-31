/* Screens for the Pretendard before/after comparison and the alpha.5 report. node test/fontshots.e2e.js <baseUrl> <outDir> <prefix>  (emulators; fictional people) */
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
  await p.goto(BASE + '/'); await sleep(800); await S('01-start');
  await p.click('[data-a=fbEmailGo]'); await sleep(300); await S('02-login'); await p.click('[data-a=fbMode][data-v=up]'); await sleep(300); await S('03-signup');
  await p.fill('#f-email', 'shots@example.test'); await p.fill('#f-password', 'longenough1'); await submit(p, 'fbemail');
  await p.waitForSelector('[data-a=fbCheck]'); await S('04-verify'); await verifyMail('shots@example.test'); await p.click('[data-a=fbCheck]'); await p.waitForSelector('[data-a=fbConsent]'); await S('05-consent');
  await p.click('[data-a=fbAgree]'); await p.click('[data-a=fbConsent]');
  const kids = [["Mary-Jane O'Neil-Washington", 'girl', 3, 2], ['김하늘', 'girl', 1, 0], ['Alexandria Montgomery-Smith', 'boy', 2, 1], ['Lee Jun-seo', 'boy', 1, 3]];
  for (let i = 0; i < kids.length; i++) {
    const [name, g, a, k] = kids[i];
    await p.waitForSelector('form[data-form=fbkid]'); if (i === 0) await S('06-child-create'); await p.fill('#f-name', name); await submit(p, 'fbkid');
    await p.waitForSelector('[data-a=gender]'); await p.click(`[data-a=gender][data-v=${g}]`); await p.click('[data-a=start]'); await p.click('[data-a=start]'); await p.waitForSelector('.daygrid');
    await p.evaluate(([g, a]) => { const q = window.__qtTest, St = q.S(); St.gender = g; St.avatar = a; q.save(); }, [g, a]); await sleep(3500);
    if (i === 0) await S('08-home');
    if (i < kids.length - 1) { await act(p, 'go', 'profile'); await p.waitForSelector('#account'); await p.click('#account [data-a=fbManage]'); await p.waitForSelector('[data-a=fbAddKid], form[data-form=fbreauth]'); if (await p.$('form[data-form=fbreauth]')) { await p.fill('#f-password', 'longenough1'); await submit(p, 'fbreauth'); await p.waitForSelector('[data-a=fbAddKid]'); } if (i === 0) await S('09-manage'); await p.click('[data-a=fbAddKid]'); }
  }
  await act(p, 'go', 'profile'); await p.waitForSelector('#account'); await S('10-profile'); await p.click('#account [data-a=fbSwitch]'); await p.waitForSelector('[data-a=fbPick]'); await S('07-picker-ko');
  await p.click('[data-a=setLang][data-v=en]').catch(() => {}); await sleep(300); await S('07-picker-en');
  await p.click('[data-a=fbPick]'); await p.waitForSelector('.daygrid'); await act(p, 'setLang', 'ko'); await sleep(300);
  await act(p, 'go', 'bible'); await sleep(600); await S('11-bible');
  await p.click('[data-a=bkOpen]').catch(() => {}); await sleep(1500); await S('12-storybook');
  await act(p, 'go', 'home'); await sleep(300);
  const dayBtn = await p.$('.daygrid [data-a]'); 
  await act(p, 'go', 'quiz'); await sleep(900); await S('13-question');
  await act(p, 'go', 'thanks'); await sleep(600); await S('14-thanks');
  await act(p, 'memOpen', 'fri'); await p.waitForSelector('.mempage'); await p.evaluate(() => { const b = [...document.querySelectorAll('.mtab')].pop(); b.click(); }); await sleep(400); await S('15-recite-read');
  await p.click('[data-a=memFriHide]'); await sleep(300); await S('16-recite-hidden');
  await p.click('[data-a=memFbRec]'); await p.waitForSelector('[data-a=memFbStop]'); await sleep(2200); await S('17-recording');
  await p.click('button.btn[data-a=memFbStop]'); await p.waitForSelector('[data-a=memFbPlay]', { timeout: 8000 }); await S('18-recorded');
  await p.click('[data-a=memFbDone]'); await sleep(1500); await S('19-recite-done');
  await p.goto(BASE + '/privacy.html'); await sleep(500); await S('20-privacy');
  await b.close(); console.log('shots done', PRE);
})().catch(e => { console.error(e); process.exit(1); });
