/* Screenshots for the alpha.4 report: profile picker with different names, genders, characters, hairstyles and outfits (fictional). */
const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:5055', AUTH = 'http://127.0.0.1:9099', FS = 'http://127.0.0.1:8080', PID = 'demo-littleones-qt';
const OUT = process.argv[2] || '/tmp/shots';
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function verifyMail(email) { const j = await (await fetch(`${AUTH}/emulator/v1/projects/${PID}/oobCodes`)).json(); const l = (j.oobCodes || []).filter(x => x.requestType === 'VERIFY_EMAIL' && x.email === email); await fetch(l[l.length - 1].oobLink, { redirect: 'manual' }); }
const submit = (p, f) => p.click(`form[data-form=${f}] button[type=submit]`);
(async () => {
  await fetch(`${AUTH}/emulator/v1/projects/${PID}/accounts`, { method: 'DELETE' }); await fetch(`${FS}/emulator/v1/projects/${PID}/databases/(default)/documents`, { method: 'DELETE' });
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 430, height: 900 } }), p = await c.newPage();
  await p.goto(BASE + '/'); await p.click('[data-a=fbEmailGo]'); await p.click('[data-a=fbMode][data-v=up]'); await p.fill('#f-email', 'shots@example.test'); await p.fill('#f-password', 'longenough1'); await submit(p, 'fbemail');
  await p.waitForSelector('[data-a=fbCheck]'); await verifyMail('shots@example.test'); await p.click('[data-a=fbCheck]'); await p.waitForSelector('[data-a=fbConsent]');
  await p.screenshot({ path: OUT + '/a4-consent-ko.png', fullPage: true });
  await p.click('[data-a=fbAgree]'); await p.click('[data-a=fbConsent]');
  const kids = [['Kim Hana', 'girl', 1, 0], ['박 민준', 'boy', 2, 1], ["Mary-Jane O'Neil", 'girl', 3, 2], ['Lee Jun-seo', 'boy', 1, 3]];
  for (let i = 0; i < kids.length; i++) {
    const [name, g, a, k] = kids[i];
    await p.waitForSelector('form[data-form=fbkid]'); await p.fill('#f-name', name); await submit(p, 'fbkid');
    await p.waitForSelector('[data-a=gender]'); await p.click(`[data-a=gender][data-v=${g}]`); await p.click('[data-a=start]'); await p.click('[data-a=start]'); await p.waitForSelector('.daygrid');
    await p.evaluate(([g, a, k]) => {
      const q = window.__qtTest, S = q.S(), W = window.__wd; S.gender = g; S.avatar = a;
      ['hair', 'shirt', 'bottom', 'shoes', 'head', 'acc'].forEach((sl, j) => { const L = W.slotItems(sl); if (L && L.length) { const it = L[(k + j * 2) % L.length]; S.outfit[sl] = it.id; if (sl === 'shirt') S.equipped = it.id; if (S.unlocked.indexOf(it.id) < 0) S.unlocked.push(it.id); } });
      q.save();
    }, [g, a, k]);
    await sleep(4500);
    if (i < kids.length - 1) { await p.click('[data-a=go][data-v=profile]'); await p.waitForSelector('#account'); await p.click('#account [data-a=fbManage]'); await p.waitForSelector('[data-a=fbAddKid]'); await p.click('[data-a=fbAddKid]'); }
  }
  await p.click('[data-a=go][data-v=profile]'); await p.waitForSelector('#account'); await p.click('#account [data-a=fbSwitch]'); await p.waitForSelector('[data-a=fbPick]'); await sleep(500);
  await p.screenshot({ path: OUT + '/a4-picker-ko.png', fullPage: true });
  await p.click('[data-a=setLang][data-v=en]'); await sleep(400); await p.screenshot({ path: OUT + '/a4-picker-en.png', fullPage: true });
  await p.click('[data-a=fbManage]'); await p.waitForSelector('[data-a=fbAddKid]'); await sleep(300); await p.screenshot({ path: OUT + '/a4-manage-en.png', fullPage: true });
  await p.click('[data-a=setLang][data-v=ko]').catch(() => {}); await sleep(300);
  await p.goto(BASE + '/privacy.html'); await p.screenshot({ path: OUT + '/a4-privacy-ko.png', fullPage: true }); await p.goto(BASE + '/privacy.html#en'); await p.screenshot({ path: OUT + '/a4-privacy-en.png', fullPage: true });
  await b.close(); console.log('shots done'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
