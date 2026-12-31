/* alpha.7 character photo album (admin preview): take, save explicitly, view, download, delete, per-child isolation, reload, errors, KO/EN, no network, no camera.
   node test/album.e2e.js <baseUrl> <shotsDir> <prefix>   (emulators; fictional people only) */
const { chromium } = require('playwright'); const fs = require('fs');
const BASE = process.argv[2] || 'http://127.0.0.1:5055', AUTH = 'http://127.0.0.1:9099', FS = 'http://127.0.0.1:8080', PID = 'demo-littleones-qt';
const OUT = process.argv[3] || '', PRE = process.argv[4] || 'al';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let FAILS = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) FAILS++; };
async function verifyMail(email) { const j = await (await fetch(`${AUTH}/emulator/v1/projects/${PID}/oobCodes`)).json(); const l = (j.oobCodes || []).filter(x => x.requestType === 'VERIFY_EMAIL' && x.email === email); await fetch(l[l.length - 1].oobLink, { redirect: 'manual' }); }
const submit = (p, f) => p.click(`form[data-form=${f}] button[type=submit]`);
const act = (p, a, v) => p.evaluate(([a, v]) => { const b = document.createElement('button'); b.setAttribute('data-a', a); if (v) b.setAttribute('data-v', v); document.body.appendChild(b); b.click(); b.remove(); }, [a, v || '']);
const shot = async (p, n) => { if (OUT) await p.screenshot({ path: `${OUT}/${PRE}-${n}.png`, fullPage: true }); };
const txt = async (p, s) => ((await p.textContent(s).catch(() => '')) || '').replace(/\s+/g, ' ').trim();
const idb = (p, fn, arg) => p.evaluate(fn, arg);
const SHOTS = [], NAMES = ["Mary-Jane O'Neil", 'Noah Park'];
async function child(p, name, boy) { await p.waitForSelector('form[data-form=fbkid]'); await p.fill('#f-name', name); await submit(p, 'fbkid'); await p.waitForSelector('[data-a=gender]'); if (boy) await p.click('[data-a=gender][data-v=boy]'); await p.click('[data-a=start]'); await p.click('[data-a=start]'); await p.waitForSelector('.daygrid'); }
async function manage(p) { await p.click('[data-a=fbManage]'); await sleep(600); if (await p.$('form[data-form=fbreauth]')) { await p.fill('#f-password', 'longenough1'); await submit(p, 'fbreauth'); } await p.waitForSelector('[data-a=fbAddKid],[data-a=fbDelKid]', { timeout: 10000 }); }
async function openPreview(p) { await act(p, 'go', 'profile'); await sleep(400); await p.click('[data-a=cpOpen]'); await p.waitForSelector('#cpstage .cpfig'); await p.waitForFunction(() => !document.querySelector('#cpstage .cptw') && [...document.querySelectorAll('#cpstage img')].every(i => i.complete), null, { timeout: 8000 }); await sleep(200); }
async function snap(p) { await p.click('#cpcam'); await p.waitForSelector('.cpmodal .cpshotimg', { timeout: 8000 }); await sleep(200); }
const countAll = p => p.evaluate(() => QTPhoto.countAll());
(async () => {
  await fetch(`${AUTH}/emulator/v1/projects/${PID}/accounts`, { method: 'DELETE' }); await fetch(`${FS}/emulator/v1/projects/${PID}/databases/(default)/documents`, { method: 'DELETE' });
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, permissions: [] });
  await c.addInitScript(() => { window.__gum = 0; try { navigator.mediaDevices.getUserMedia = function () { window.__gum++; return Promise.reject(new Error('no camera in this app')); }; } catch (e) {} });
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); const reqs = []; p.on('request', r => reqs.push(r.method() + ' ' + r.url() + ' ' + (r.postData() || '').slice(0, 300)));
  await p.goto(BASE + '/'); await sleep(600); await p.click('[data-a=fbEmailGo]'); await p.click('[data-a=fbMode][data-v=up]'); await p.fill('#f-email', 'album@example.test'); await p.fill('#f-password', 'longenough1'); await submit(p, 'fbemail');
  await p.waitForSelector('[data-a=fbCheck]'); await verifyMail('album@example.test'); await p.click('[data-a=fbCheck]'); await p.waitForSelector('[data-a=fbConsent]'); await p.click('[data-a=fbAgree]'); await p.click('[data-a=fbConsent]');
  await child(p, NAMES[0], false); await sleep(1500);
  const uid = await p.evaluate(() => localStorage.getItem('qt.fb.lastUid'));

  console.log('A. camera button is shown, no real camera, nothing saved by looking');
  await openPreview(p); ok(!!(await p.$('#cpcam')), 'camera button on the preview'); ok(await countAll(p) === 0, 'album starts empty');
  await act(p, 'cpBg', 'bg_forest'); await act(p, 'cpPet', 'pet_puppy'); await act(p, 'cpWear', 'base_hairColor_01'); await sleep(500);
  const from = reqs.length; await snap(p); await shot(p, 'modal-ko');
  const dims = await p.evaluate(() => { const i = document.querySelector('.cpshotimg'); return [i.naturalWidth, i.naturalHeight]; }); ok(dims[0] === 680 && dims[1] === 680, 'the photo is 680x680 (' + dims + ')');
  const dl = await p.getAttribute('.cpdl', 'download'); ok(/^littleones-\d{8}-\d{6}\.jpg$/.test(dl) && !/mary|neil|noah|park|example/i.test(dl), 'download name has no name or e-mail: ' + dl);
  const mime = await p.evaluate(async () => { const r = await fetch(document.querySelector('.cpshotimg').src); const bl = await r.blob(); return [bl.type, bl.size]; }); ok(mime[0] === 'image/jpeg' && mime[1] > 20000, 'JPEG, ' + mime[1] + ' bytes');
  ok(await countAll(p) === 0, 'closing without saving keeps nothing'); await p.click('[data-a=cpShotClose]'); await sleep(200); ok(!(await p.$('.cpmodal')), 'closed'); ok(await countAll(p) === 0, 'still empty after close');

  console.log('B. explicit save, then the photo does not follow later outfit changes');
  await snap(p); await p.click('#cpsave'); await p.waitForSelector('.cpmodal .cpnote.ok', { timeout: 8000 }); ok(/앨범에 저장했어요/.test(await txt(p, '.cpmodal')), 'saved message (KO)'); ok(await countAll(p) === 1, 'one photo stored');
  const hash = async () => p.evaluate(async () => { const l = await QTPhoto.list(localStorage.getItem('qt.fb.lastUid'), (await new Promise(r => { const q = indexedDB.open('qt-photos'); q.onsuccess = () => { const s = q.result.transaction('photo').objectStore('photo'), k = s.getAllKeys(); k.onsuccess = () => r(k.result[0].split('|')[1]); }; }))); const ab = await l[0].blob.arrayBuffer(); const d = await crypto.subtle.digest('SHA-256', ab); return [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join('') + ':' + l[0].blob.type + ':' + l[0].w; });
  const h1 = await hash(); await p.click('[data-a=cpShotClose]'); await act(p, 'cpBare'); await act(p, 'cpWear', 'winter27_43_03'); await act(p, 'cpBg', ''); await act(p, 'cpPet', ''); await sleep(500);
  ok((await hash()) === h1, 'stored photo is unchanged after the outfit, background and pet changed');
  const keys = await p.evaluate(() => new Promise(r => { const q = indexedDB.open('qt-photos'); q.onsuccess = () => { const k = q.result.transaction('photo').objectStore('photo').getAllKeys(); k.onsuccess = () => r(k.result); }; }));
  ok(keys.length === 1 && keys[0].startsWith(uid + '|') && keys[0].split('|').length === 3 && !/mary|neil|example/i.test(keys[0]), 'key = parentUid|childId|photoId only: ' + keys[0].replace(uid, '<uid>'));
  const rec = await p.evaluate(() => new Promise(r => { const q = indexedDB.open('qt-photos'); q.onsuccess = () => { const g = q.result.transaction('photo').objectStore('photo').getAll(); g.onsuccess = () => r(Object.keys(g.result[0]).sort()); }; }));
  ok(rec.join() === 'blob,created,h,mime,schema,size,w', 'record holds only image data and times: ' + rec.join());
  ok(reqs.slice(from).every(r => /127\.0\.0\.1:(5055|8080|9099)/.test(r)), 'no request left this machine'); ok(!reqs.slice(from).some(r => /photo|image\/jpeg|littleones-\d/i.test(r.replace(/character\/|\.webp|\/img\//g, ''))), 'no request carried a photo'); ok(await p.evaluate(() => window.__gum) === 0, 'camera hardware was never requested');

  console.log('C. album: look, reload, English');
  await act(p, 'cpAlbum'); await p.waitForSelector('.albcell'); ok((await p.$$('.albcell')).length === 1, 'album shows the photo'); await shot(p, 'album-ko'); ok(/나의 앨범/.test(await txt(p, '#app')) && /이 기기에만 보관/.test(await txt(p, '#app')), 'KO album text');
  await p.reload(); await sleep(1500); await openPreview(p); await act(p, 'cpAlbum'); await p.waitForSelector('.albcell'); ok((await p.$$('.albcell')).length === 1, 'the photo is still there after a reload');
  await act(p, 'setLang', 'en'); await sleep(400); const en = await txt(p, '#app'); ok(/My album/.test(en) && /stay on this device only/.test(en) && !/[가-힣]/.test(en.replace(/Mary-Jane O'Neil/, '')), 'English album has no Korean'); await shot(p, 'album-en');
  await p.click('.albcell'); await p.waitForSelector('.cpmodal'); const en2 = await txt(p, '.cpmodal'); ok(/Download image/.test(en2) && /Delete photo/.test(en2) && !/[가-힣]/.test(en2), 'English photo view'); await shot(p, 'view-en');
  await act(p, 'albClose'); await act(p, 'go', 'charpv'); await sleep(500); await snap(p); await shot(p, 'modal-en'); ok(/Save to album/.test(await txt(p, '.cpmodal')) && !/[가-힣]/.test(await txt(p, '.cpmodal')), 'English photo dialog'); await p.click('[data-a=cpShotClose]'); await act(p, 'setLang', 'ko');

  console.log('D. errors are explained and nothing half-written is kept');
  await snap(p); await p.evaluate(() => { window.__put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function () { throw new DOMException('full', 'QuotaExceededError'); }; });
  await p.click('#cpsave'); await p.waitForSelector('.cpmodal .cpnote.warn', { timeout: 6000 }); ok(/공간이 부족/.test(await txt(p, '.cpmodal')) && /아직 저장되지 않았어요/.test(await txt(p, '.cpmodal')), 'storage-full message');
  ok(!!(await p.$('#cpsave')) && !!(await p.$('.cpdl')), 'save again and download stay available'); await shot(p, 'error-ko');
  await p.evaluate(() => { IDBObjectStore.prototype.put = window.__put; }); ok(await countAll(p) === 1, 'still exactly one photo'); await p.click('[data-a=cpShotClose]');
  await p.evaluate(async () => { const u = localStorage.getItem('qt.fb.lastUid'); const cid = await new Promise(r => { const q = indexedDB.open('qt-photos'); q.onsuccess = () => { const k = q.result.transaction('photo').objectStore('photo').getAllKeys(); k.onsuccess = () => r(k.result[0].split('|')[1]); }; });
    const bl = await new Promise(r => { const c = document.createElement('canvas'); c.width = c.height = 4; c.getContext('2d').fillRect(0, 0, 4, 4); c.toBlob(r, 'image/jpeg'); }); for (let i = 0; i < QTPhoto.MAX - 1; i++) await QTPhoto.put(u, cid, { blob: bl, w: 4, h: 4 }); });
  ok(await countAll(p) === 60, 'album filled to the limit (60)'); await snap(p); await p.click('#cpsave'); await p.waitForSelector('.cpmodal .cpnote.warn'); ok(/가득 찼어요/.test(await txt(p, '.cpmodal')), 'album-full message'); await p.click('[data-a=cpShotClose]');
  await p.evaluate(async () => { const u = localStorage.getItem('qt.fb.lastUid'); const l = await new Promise(r => { const q = indexedDB.open('qt-photos'); q.onsuccess = () => { const k = q.result.transaction('photo').objectStore('photo').getAllKeys(); k.onsuccess = () => r(k.result); }; }); for (const k of l.slice(1)) { const [, cid, id] = k.split('|'); await QTPhoto.del(u, cid, id); } });
  ok(await countAll(p) === 1, 'cleaned back to one photo');

  console.log('E. delete one photo: ask, cancel, confirm');
  await act(p, 'cpAlbum'); await p.waitForSelector('.albcell'); await p.click('.albcell'); await p.click('[data-a=albDelAsk]'); await p.waitForSelector('[data-a=albDelYes]'); ok(/되돌릴 수 없어요/.test(await txt(p, '.cpmodal')), 'asks first'); await shot(p, 'delete-ask-ko');
  await p.click('[data-a=albDelNo]'); await sleep(200); ok(await countAll(p) === 1, 'cancel keeps the photo'); await p.click('[data-a=albDelAsk]'); await p.click('[data-a=albDelYes]'); await sleep(600);
  ok(await countAll(p) === 0 && (await p.$$('.albcell')).length === 0, 'confirmed delete removes it from the device and the screen'); ok(/아직 사진이 없어요/.test(await txt(p, '#app')), 'empty album text');

  console.log('F. each child has their own album; switching never shows the other child\'s photos');
  await act(p, 'go', 'charpv'); await sleep(400); await snap(p); await p.click('#cpsave'); await p.waitForSelector('.cpmodal .cpnote.ok'); await p.click('[data-a=cpShotClose]'); ok(await countAll(p) === 1, 'child A has 1 photo');
  await act(p, 'cpAlbum'); await p.waitForSelector('.albcell'); const srcA = await p.$$eval('.albcell img', e => e.map(i => i.src));
  await act(p, 'go', 'profile'); await sleep(300); await manage(p); await p.click('[data-a=fbAddKid]'); await child(p, NAMES[1], true); await sleep(1500);
  await openPreview(p); await act(p, 'cpAlbum'); await sleep(800); ok((await p.$$('.albcell')).length === 0 && /아직 사진이 없어요/.test(await txt(p, '#app')), 'child B sees an empty album'); await shot(p, 'album-other-child');
  ok(!(await p.$$eval('img', e => e.map(i => i.src))).some(s => srcA.includes(s)), 'no picture of child A is on the screen');
  await act(p, 'go', 'charpv'); await sleep(400); await snap(p); await p.click('#cpsave'); await p.waitForSelector('.cpmodal .cpnote.ok'); await p.click('[data-a=cpShotClose]'); ok(await countAll(p) === 2, 'child B saved one; 2 on the device');
  await act(p, 'go', 'profile'); await sleep(300); await p.click('#account [data-a=fbSwitch]'); await p.waitForSelector('[data-a=fbPick]');
  await p.evaluate(n => [...document.querySelectorAll('[data-a=fbPick]')].find(x => x.textContent.includes(n)).click(), NAMES[0]); await p.waitForSelector('.daygrid'); await sleep(1200);
  await openPreview(p); await act(p, 'cpAlbum'); await p.waitForSelector('.albcell'); const srcA2 = await p.$$eval('.albcell img', e => e.length); ok(srcA2 === 1, 'back on child A: exactly A\'s own photo');
  const aPhoto = await p.getAttribute('.albcell', 'data-v'), aid = await p.evaluate(pid => new Promise(r => { const q = indexedDB.open('qt-photos'); q.onsuccess = () => { const k = q.result.transaction('photo').objectStore('photo').getAllKeys(); k.onsuccess = () => r(k.result.find(x => x.endsWith('|' + pid)).split('|')[1]); }; }), aPhoto);
  const split = await p.evaluate(() => new Promise(r => { const q = indexedDB.open('qt-photos'); q.onsuccess = () => { const k = q.result.transaction('photo').objectStore('photo').getAllKeys(); k.onsuccess = () => r(new Set(k.result.map(x => x.split('|')[1])).size); }; })); ok(split === 2, 'stored under two different child ids');

  console.log('G. deleting a child profile removes that child\'s photos from this device only');
  await act(p, 'go', 'profile'); await sleep(300); await p.click('#account [data-a=fbSwitch]'); await p.waitForSelector('[data-a=fbPick]'); await manage(p);
  const delId = (await p.$$eval('[data-a=fbDelKid]', e => e.map(x => x.getAttribute('data-v')))).find(i => i !== aid); ok(!!delId, 'found child B in the manage list');
  await p.click(`[data-a=fbDelKid][data-v="${delId}"]`); await p.waitForSelector('form[data-form=fbreauth]'); await p.fill('#f-password', 'longenough1'); await submit(p, 'fbreauth'); await p.waitForSelector('[data-a=fbDelAcct]'); await sleep(800);
  const left = await p.evaluate(() => new Promise(r => { const q = indexedDB.open('qt-photos'); q.onsuccess = () => { const k = q.result.transaction('photo').objectStore('photo').getAllKeys(); k.onsuccess = () => r(k.result.map(x => x.split('|')[1])); }; }));
  ok(left.length === 1 && left[0] === aid, 'only the deleted child\'s photo is gone (' + left.length + ' left)');
  const purge = await p.evaluate(async u => { await QTPhoto.purge(u); return QTPhoto.countAll(); }, uid); ok(purge === 0, 'purging a parent account removes all of its photos from the device');
  ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close(); console.log(FAILS ? 'FAILED ' + FAILS : 'ALL PASSED'); process.exit(FAILS ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
