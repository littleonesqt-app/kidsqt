/* Admin character preview: renders the required combinations and saves the stage pictures. node test/charshots.e2e.js <baseUrl> <outDir> <prefix>  (emulators; fictional people) */
const { chromium } = require('playwright'); const fs = require('fs');
const BASE = process.argv[2] || 'http://127.0.0.1:5055', AUTH = 'http://127.0.0.1:9099', FS = 'http://127.0.0.1:8080', PID = 'demo-littleones-qt';
const OUT = process.argv[3] || '/tmp/shots', PRE = process.argv[4] || 'x';
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function verifyMail(email) { const j = await (await fetch(`${AUTH}/emulator/v1/projects/${PID}/oobCodes`)).json(); const l = (j.oobCodes || []).filter(x => x.requestType === 'VERIFY_EMAIL' && x.email === email); await fetch(l[l.length - 1].oobLink, { redirect: 'manual' }); }
const submit = (p, f) => p.click(`form[data-form=${f}] button[type=submit]`);
const act = (p, a, v) => p.evaluate(([a, v]) => { const b = document.createElement('button'); b.setAttribute('data-a', a); if (v) b.setAttribute('data-v', v); document.body.appendChild(b); b.click(); b.remove(); }, [a, v || '']);
const FRI = new Date(2027, 0, 8, 10, 0, 0);
(async () => {
  await fetch(`${AUTH}/emulator/v1/projects/${PID}/accounts`, { method: 'DELETE' }); await fetch(`${FS}/emulator/v1/projects/${PID}/databases/(default)/documents`, { method: 'DELETE' });
  const b = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] }), c = await require('../../test/_pin-date').context(await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: +process.env.DSF || 1, permissions: ['microphone'] }), FRI), p = await c.newPage();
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
  const fails = []; p.on('pageerror', e => fails.push('pageerror ' + e.message));
  await act(p, 'go', 'profile'); await sleep(500);
  const hasLink = await p.$('[data-a=cpOpen]'); if (!hasLink) { console.log('NO preview link'); process.exit(1); }
  await p.click('[data-a=cpOpen]'); await p.waitForSelector('#cpstage .cpfig', { timeout: 8000 });
  const ready = async () => { await p.waitForFunction(() => !document.querySelector('#cpstage .cptw'), null, { timeout: 8000 }).catch(() => {}); await p.evaluate(() => Promise.all([...document.querySelectorAll('#cpstage img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })))); await sleep(120); };
  const R = []; // result rows
  const shot = async (name, o = {}) => {
    await act(p, 'cpChar', String(o.char ?? 0)); if (!o.keep) await act(p, 'cpBare'); await ready();
    for (const id of (o.wear || [])) await act(p, 'cpWear', id);
    if (o.pet !== undefined) await act(p, 'cpPet', o.pet);
    await act(p, 'cpBg', o.bg || ''); await ready();
    if (o.clip) { const bb = await (await p.$('#cpstage .cpbox')).boundingBox(), [fx, fy, fw, fh] = o.clip; await p.screenshot({ path: `${OUT}/${PRE}-${name}.png`, clip: { x: bb.x + bb.width * fx, y: bb.y + bb.height * fy, width: bb.width * fw, height: bb.height * fh } }); }
    else { const el = await p.$('#cpstage'); await el.screenshot({ path: `${OUT}/${PRE}-${name}.png` }); }
    const st = await p.evaluate(() => ({ err: !!document.querySelector('#cpstage .cpfig.cperr'), notes: [...document.querySelectorAll('#cpstatus .cpnote')].map(n => n.className.replace('cpnote ', '').trim() || 'plain'), imgs: [...document.querySelectorAll('#cpstage .cpl')].map(i => i.naturalWidth > 0) }));
    R.push([name, st.err, st.notes.join(','), st.imgs.length, st.imgs.every(Boolean)]);
  };
  const SC = JSON.parse(fs.readFileSync(process.env.CP_SCENES, 'utf8'));
  await p.click('[data-a=cpTab][data-v=char]'); await sleep(3500); await p.screenshot({ path: `${OUT}/${PRE}-tab-char.png`, fullPage: true });
  for (const sc of SC) await shot(sc.name, sc);
  for (const tab of ['shirt', 'bottom', 'shoe', 'hat', 'scarf', 'bag', 'feb', 'pet', 'bg', 'done']) { await act(p, 'cpTab', tab); await sleep(700); await p.screenshot({ path: `${OUT}/${PRE}-tab-${tab}.png`, fullPage: true }); }
  await act(p, 'cpTab', 'shirt'); await act(p, 'cpOld'); await sleep(300); await p.screenshot({ path: `${OUT}/${PRE}-old-compare.png`, fullPage: true });
  fs.writeFileSync(`${OUT}/${PRE}-results.json`, JSON.stringify({ R, fails }, null, 1));
  console.log('char shots', R.length, 'errors', fails.length, 'layer-load-failures', R.filter(r => !r[4]).length);
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
