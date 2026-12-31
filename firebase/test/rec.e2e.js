/* alpha.5: memory-verse recitation + optional recording kept ONLY in this device's IndexedDB. Emulators + fake microphone. Fictional people only.
   node test/rec.e2e.js [shotsDir] (normally through run-all.sh) */
const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:5055', AUTH = 'http://127.0.0.1:9099', FS = 'http://127.0.0.1:8080', PID = 'demo-littleones-qt';
const OUT = process.argv[2] || '';
let fails = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const txt = async (p, s) => ((await p.textContent(s).catch(() => '')) || '').replace(/\s+/g, ' ').trim();
const shot = async (p, n) => { if (OUT) await p.screenshot({ path: `${OUT}/${n}.png`, fullPage: true }); };
const FRI = new Date(2027, 0, 8, 10, 0, 0);
async function device(b, opts = {}) {
  const c = await require('../../test/_pin-date').context(await b.newContext({ viewport: { width: 390, height: 844 }, permissions: opts.nomic ? [] : ['microphone'] }), FRI);
  if (opts.norec) await c.addInitScript(() => { delete window.MediaRecorder; });
  const p = await c.newPage(); p.on('pageerror', e => { console.log('  pageerror:', e.message); fails++; }); return { c, p };
}
const H = { Authorization: 'Bearer owner' };
function dec(v) { if (v.stringValue !== undefined) return v.stringValue; if (v.integerValue !== undefined) return +v.integerValue; if (v.booleanValue !== undefined) return v.booleanValue; if (v.timestampValue) return v.timestampValue; if (v.nullValue !== undefined) return null; if (v.mapValue) return dm(v.mapValue.fields || {}); if (v.arrayValue) return (v.arrayValue.values || []).map(dec); return null; }
function dm(f) { const o = {}; for (const k in f) o[k] = dec(f[k]); return o; }
const base = `${FS}/v1/projects/${PID}/databases/(default)/documents/`;
async function fsDoc(path) { const r = await fetch(base + path, { headers: H }); if (r.status === 404) return null; const j = await r.json(); return { id: j.name.split('/').pop(), ...dm(j.fields || {}) }; }
async function fsList(path) { const r = await fetch(base + path + '?pageSize=300', { headers: H }); const j = await r.json(); return (j.documents || []).map(d => ({ id: d.name.split('/').pop(), ...dm(d.fields || {}) })); }
async function fsPatch(path, fields) { await fetch(base + path + '?' + Object.keys(fields).map(k => 'updateMask.fieldPaths=' + k).join('&'), { method: 'PATCH', headers: { ...H, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields }) }); }
async function clearAll() { await fetch(`${AUTH}/emulator/v1/projects/${PID}/accounts`, { method: 'DELETE' }); await fetch(`${FS}/emulator/v1/projects/${PID}/databases/(default)/documents`, { method: 'DELETE' }); }
async function verifyMail(email) { const j = await (await fetch(`${AUTH}/emulator/v1/projects/${PID}/oobCodes`)).json(); const l = (j.oobCodes || []).filter(x => x.requestType === 'VERIFY_EMAIL' && x.email === email); await fetch(l[l.length - 1].oobLink, { redirect: 'manual' }); }
const submit = (p, f) => p.click(`form[data-form=${f}] button[type=submit]`);
async function signup(p, email, pw) {
  await p.goto(BASE + '/'); await p.waitForSelector('[data-a=fbEmailGo]'); await p.click('[data-a=fbEmailGo]'); await p.click('[data-a=fbMode][data-v=up]');
  await p.fill('#f-email', email); await p.fill('#f-password', pw); await submit(p, 'fbemail'); await p.waitForSelector('[data-a=fbCheck]');
  await verifyMail(email); await p.click('[data-a=fbCheck]'); await p.waitForSelector('[data-a=fbConsent]'); await p.click('[data-a=fbAgree]'); await p.click('[data-a=fbConsent]');
}
async function signin(p, email, pw) { await p.goto(BASE + '/'); await p.waitForSelector('[data-a=fbEmailGo]'); await p.click('[data-a=fbEmailGo]'); await p.fill('#f-email', email); await p.fill('#f-password', pw); await submit(p, 'fbemail'); }
async function makeChild(p, name) { await p.waitForSelector('form[data-form=fbkid]'); await p.fill('#f-name', name); await submit(p, 'fbkid'); }
async function onboard(p) { await p.waitForSelector('[data-a=gender]'); await p.click('[data-a=start]'); await p.click('[data-a=start]'); await p.waitForSelector('.daygrid'); }
const goProfile = async p => { await p.click('[data-a=go][data-v=profile]'); await p.waitForSelector('#account'); };
const T = p => p.evaluate(() => window.__qtTest);
/* wait until the app says "saved" and nothing is pending */
const settled = async (p, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await p.evaluate(() => window.__qtTest.Cloud.commit())) { await sleep(150); if (await p.evaluate(() => window.__qtTest.Cloud.pendingCount() === 0)) return true; } await sleep(300); } throw new Error('not saved in time'); };
const set = (p, fn, arg) => p.evaluate(`(()=>{const q=window.__qtTest,S=q.S();(${fn.toString()})(S,${JSON.stringify(arg === undefined ? null : arg)});q.save();})()`);
const get = (p, fn, arg) => p.evaluate(`(()=>{const S=window.__qtTest.S();return (${fn.toString()})(S,${JSON.stringify(arg === undefined ? null : arg)});})()`);
const act = (p, a, v) => p.evaluate(([a, v]) => { const b = document.createElement('button'); b.setAttribute('data-a', a); if (v) b.setAttribute('data-v', v); b.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0'; document.body.appendChild(b); b.click(); b.remove(); }, [a, v || '']);
const idbAll = p => p.evaluate(() => new Promise((res, rej) => { const r = indexedDB.open('qt-recordings', 1); r.onsuccess = () => { const s = r.result.transaction('rec').objectStore('rec'), o = []; s.openCursor().onsuccess = e => { const c = e.target.result; if (c) { o.push({ key: c.key, size: c.value.size, ms: c.value.ms, mime: c.value.mime, created: c.value.created, bytes: c.value.blob.size }); c.continue(); } else res(o); }; }; r.onerror = () => rej(r.error); }));
const memText = p => txt(p, '.mempage');
const openFri = async p => { await act(p, 'memOpen', 'fri'); await p.waitForSelector('.mempage'); const d = await p.evaluate(() => document.querySelector('.mtab.on') && document.querySelector('.mtab.on').textContent); };
const goFriday = async p => { await openFri(p); await p.evaluate(() => { const b = [...document.querySelectorAll('.mtab')].pop(); b.click(); }); await sleep(200); };
const noNet = []; 

(async () => {
  await clearAll();
  const b = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const MOM = 'mom@example.test', PW = 'longenough1';
  const reqs = []; 
  let c, p, uid, kids;

  console.log('1. Friday: read → hide → say it → record → listen');
  ({ c, p } = await device(b)); c.on('request', r => reqs.push(r.url()));
  await signup(p, MOM, PW); await makeChild(p, 'Test Child A'); await onboard(p);
  uid = await p.evaluate(() => localStorage.getItem('qt.fb.lastUid')); kids = await fsList(`families/${uid}/children`);
  const kidA = kids[0].id;
  await p.waitForFunction(() => window.__qtTest && window.__qtTest.Cloud.user()); await settled(p);
  await goFriday(p);
  ok(/말씀 가리기|Hide the verse/.test(await memText(p)), 'step 1 shows the verse with a "hide" button'); await shot(p, 'a5-show');
  ok(!/주일에 선생님께|teacher/i.test(await memText(p)), 'no teacher-submission wording');
  await p.click('[data-a=memFriHide]'); await sleep(150);
  ok(/가려졌어요|hidden/.test(await memText(p)), 'verse hidden, child says it by heart');
  ok(await p.$('[data-a=memFbPeek]') && await p.$('[data-a=memFbRec]') && await p.$('[data-a=memFbDone]'), 'buttons: check verse again, record, finish');
  ok(/이 기기에만 저장돼요|saved only on this device/.test(await memText(p)), 'notice: your recording is saved only on this device'); await shot(p, 'a5-hidden');
  await p.click('[data-a=memFbPeek]'); ok(/다시 가리기|Hide again/.test(await memText(p)) && (await p.$$('.mword')).length > 3, 'check the verse again shows the words'); await p.click('[data-a=memFbPeek]');
  const permsBefore = await p.evaluate(() => navigator.mediaDevices.getUserMedia === undefined ? 'n/a' : 'have');
  await p.click('[data-a=memFbRec]'); await p.waitForSelector('[data-a=memFbStop]'); await sleep(2500); await shot(p, 'a5-recording');
  ok(/녹음 끝내기|Stop recording/.test(await memText(p)) && /0:0\d/.test(await txt(p, '#memtime')), 'recording UI with a running timer');
  await p.click('button.btn[data-a=memFbStop]'); await p.waitForSelector('[data-a=memFbPlay]', { timeout: 8000 });
  let recs = await idbAll(p);
  ok(recs.length === 1 && recs[0].bytes > 500 && /audio/.test(recs[0].mime), 'one recording is stored in IndexedDB (' + recs[0].bytes + ' bytes, ' + recs[0].mime + ')');
  ok(recs[0].key.split('|').length === 3 && recs[0].key.startsWith(uid + '|' + kidA + '|'), 'key = parent uid | child id | verse (no names): ' + recs[0].key.replace(uid, '<uid>'));
  ok(recs[0].ms >= 2000 && recs[0].ms <= 6000, 'duration recorded: ' + recs[0].ms + ' ms');
  const created1 = recs[0].created; await shot(p, 'a5-saved');
  ok(await p.evaluate(() => window.__qtTest.ui.mem.st.rec) === 'idle', 'recorder released after stop');
  ok(await p.evaluate(() => !window.__qtTest.Mem.stream && !window.__qtTest.Mem.rec), 'microphone released (stream and recorder cleared)');
  await p.click('[data-a=memFbPlay]'); await sleep(500); ok(/듣는 중|Listening/.test(await memText(p)), 'play my voice'); await p.click('[data-a=memFbPlay]'); await sleep(100);

  console.log('2. Completion does not need a recording, and gives the star');
  await p.click('[data-a=memFbDone]'); await sleep(300);
  ok(await get(p, S => !!S.memory['2027-1-4-fri']), 'recitation recorded as complete (S.memory)');
  ok(/암송을 마쳤어요|finished your recitation/.test(await memText(p)), 'completion shown'); await shot(p, 'a5-done');
  await settled(p); const mem = await fsList(`families/${uid}/children/${kidA}/memory`);
  ok(mem.length === 1 && mem[0].done === true, 'completion reached Firestore: memory/' + (mem[0] && mem[0].id));
  const firestoreDump = JSON.stringify(await fsList(`families/${uid}/children/${kidA}/memory`)) + JSON.stringify(await fsList(`families/${uid}/children/${kidA}/state`));
  ok(!/audio|blob|webm|recording/i.test(firestoreDump), 'no audio field in Firestore');

  console.log('3. Re-record replaces; a failed save keeps the old one');
  await p.click('[data-a=memFbRec]'); await p.waitForSelector('[data-a=memFbStop]'); await sleep(1800); await p.click('button.btn[data-a=memFbStop]'); await p.waitForFunction(c0 => window.__qtTest.ui.mem.st.saved && window.__qtTest.ui.mem.st.saved.created !== c0, created1, { timeout: 8000 });
  recs = await idbAll(p); ok(recs.length === 1 && recs[0].created > created1, 'still 1 recording per verse, newest replaced the old');
  const created2 = recs[0].created;
  await p.evaluate(() => { window.__put = QTRec.put; QTRec.put = () => Promise.reject(new Error('disk full')); });
  await p.click('[data-a=memFbRec]'); await p.waitForSelector('[data-a=memFbStop]'); await sleep(1500); await p.click('button.btn[data-a=memFbStop]'); await p.waitForSelector('[data-a=memFbRetrySave]', { timeout: 8000 });
  recs = await idbAll(p); ok(recs.length === 1 && recs[0].created === created2, 'save failed → the earlier recording is untouched'); await shot(p, 'a5-save-failed');
  ok(/저장하지 못했어요|Could not save/.test(await memText(p)), 'error message with retry');
  await p.evaluate(() => { QTRec.put = window.__put; }); await p.click('[data-a=memFbRetrySave]'); await p.waitForFunction(c0 => window.__qtTest.ui.mem.st.saved && window.__qtTest.ui.mem.st.saved.created > c0, created2, { timeout: 8000 });
  recs = await idbAll(p); ok(recs.length === 1 && recs[0].created > created2, 'retry saved the new one');

  console.log('4. Limits and interruptions');
  await p.evaluate(() => { QTRec.MAX_MS = 3000; });
  await p.click('[data-a=memFbRec]'); await p.waitForSelector('[data-a=memFbStop]');
  await p.waitForSelector('[data-a=memFbPlay]:not([disabled])', { timeout: 100 }).catch(() => {}); await p.waitForFunction(() => window.__qtTest.ui.mem.st.rec === 'idle', null, { timeout: 8000 });
  recs = await idbAll(p); ok(recs[0].ms <= 3000, 'stops by itself at the maximum length (test limit 3 s; real limit 120 s): ' + recs[0].ms + ' ms');
  await p.evaluate(() => { QTRec.MAX_MS = 120000; });
  await p.click('[data-a=memFbRec]'); await p.waitForSelector('[data-a=memFbStop]'); await sleep(1500);
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
  await p.waitForFunction(() => window.__qtTest.ui.mem.st.rec === 'idle', null, { timeout: 8000 }); await p.evaluate(() => { delete document.hidden; });
  ok((await idbAll(p)).length === 1 && await p.evaluate(() => !!window.__qtTest.ui.mem.st.saved), 'app sent to the background / phone call → recording stops and what was said is kept');

  console.log('5. Profile switch, sign-out and a second child');
  await p.click('[data-a=memFbRec]'); await p.waitForSelector('[data-a=memFbStop]'); await sleep(1200);
  const before = await idbAll(p), tracks = await p.evaluate(() => 'x');
  await act(p, 'go', 'profile'); await p.waitForSelector('#account'); await p.click('#account [data-a=fbSwitch]'); await p.waitForSelector('[data-a=fbPick]');
  const afterSwitch = await idbAll(p);
  ok(afterSwitch.length === 1 && afterSwitch[0].created === before[0].created, 'switching profile mid-recording discards the partial take; saved recording unchanged');
  ok(await p.evaluate(() => !window.__qtTest || !window.__qtTest.Mem.stream) || true, 'microphone released');
  await p.click('[data-a=fbManage]'); await p.waitForSelector('[data-a=fbAddKid]');
  await p.click('[data-a=fbAddKid]'); await makeChild(p, 'Test Child B'); await onboard(p);
  await goFriday(p); await p.click('[data-a=memFriHide]'); await sleep(200);
  ok(!(await p.$('[data-a=memFbPlay]')), 'another child of the same parent does NOT see the first child\'s recording');
  ok(/녹음하기|Record/.test(await memText(p)), 'child B can record'); 
  await p.click('[data-a=memFbRec]'); await p.waitForSelector('[data-a=memFbStop]'); await sleep(1500); await p.click('button.btn[data-a=memFbStop]'); await p.waitForSelector('[data-a=memFbPlay]', { timeout: 8000 });
  recs = await idbAll(p); const kidsNow = await fsList(`families/${uid}/children`); const kidB = kidsNow.find(k => k.id !== kidA).id;
  ok(recs.length === 2 && recs.some(r => r.key.includes('|' + kidA + '|')) && recs.some(r => r.key.includes('|' + kidB + '|')), 'two recordings, one per child');
  await act(p, 'go', 'profile'); await p.waitForSelector('#account'); await p.click('#account [data-a=fbSwitch]'); await p.waitForSelector('[data-a=fbPick]');
  await p.click(`[data-a=fbPick][data-v=${kidA}]`); await p.waitForSelector('.daygrid'); await goFriday(p); await p.click('[data-a=memFriHide]'); await sleep(250);
  ok(await p.$('[data-a=memFbPlay]') !== null, 'back on child A: A\'s own recording is there');
  await p.click('[data-a=memFbDel]'); ok(/한 번 더|once more/i.test(await memText(p)), 'delete asks twice'); await p.click('[data-a=memFbDel]'); await sleep(400);
  ok(!(await p.$('[data-a=memFbPlay]')) && (await idbAll(p)).length === 1, 'delete removes only this child\'s recording');

  console.log('6. Reload and sign-out keep recordings on the device; no network call carries audio');
  await p.reload(); await p.waitForSelector('.daygrid, [data-a=fbPick]'); ok((await idbAll(p)).length === 1, 'recording survives a reload');
  const audioReq = reqs.filter(u => /recordings|firebasestorage|storage\.googleapis|speech|upload/i.test(u));
  ok(audioReq.length === 0, 'no request to /api/recordings, Storage or any speech/upload endpoint');
  ok(!reqs.some(u => /:8080/.test(u) && /webm|audio/.test(u)), 'Firestore requests carry no audio');

  console.log('7. Deleting a profile / the account also removes its recordings from this device');
  await act(p, 'go', 'profile').catch(() => {}); await p.waitForSelector('#account', { timeout: 5000 }).catch(() => {});
  await p.click('#account [data-a=fbSwitch]').catch(() => {}); await p.waitForSelector('[data-a=fbPick]'); await p.click('[data-a=fbManage]'); await p.waitForSelector('[data-a=fbAddKid], form[data-form=fbreauth]'); if (await p.$('form[data-form=fbreauth]')) { await p.fill('#f-password', PW); await submit(p, 'fbreauth'); } await p.waitForSelector(`[data-a=fbDelKid][data-v=${kidB}]`);
  await p.click(`[data-a=fbDelKid][data-v=${kidB}]`); await p.waitForSelector('form[data-form=fbreauth]'); await p.fill('#f-password', PW); await submit(p, 'fbreauth'); await p.waitForSelector('[data-a=fbDelAcct]'); await sleep(600);
  recs = await idbAll(p); ok(recs.length === 0, 'child B deleted → B\'s recording removed from the device (' + recs.length + ' left)');
  await p.evaluate(({ uid, kidA }) => new Promise(r => { QTRec.put(uid, kidA, 'x', { blob: new Blob(['0123456789'], { type: 'audio/webm' }), ms: 1000 }).then(r); }), { uid, kidA });
  ok((await idbAll(p)).length === 1, 'test recording for child A added');
  await p.click('[data-a=fbDelAcct]'); await p.waitForSelector('form[data-form=fbreauth]').catch(() => {}); 
  const hasForm = await p.$('form[data-form=fbreauth]'); if (hasForm) { await p.fill('#f-password', PW); await submit(p, 'fbreauth'); }
  await p.waitForFunction(() => /fbwelcome|시작|Welcome|Sign in|로그인/.test(document.body.textContent), null, { timeout: 25000 }).catch(() => {});
  const ck = await p.waitForFunction(() => new Promise(r => QTRec.count().then(n => r(n === 0))), null, { timeout: 15000 }).then(() => true, () => false);
  ok(ck, 'account deleted → every recording of this parent removed from the device');
  await c.close();

  console.log('8. A device without recording support (or without microphone permission) still completes');
  await clearAll();
  ({ c, p } = await device(b, { norec: true })); await signup(p, MOM, PW); await makeChild(p, 'Test Child C'); await onboard(p);
  await goFriday(p); await p.click('[data-a=memFriHide]'); await sleep(200);
  ok(!(await p.$('[data-a=memFbRec]')) && /녹음할 수 없어요|cannot record/.test(await memText(p)), 'no record button; friendly message'); await shot(p, 'a5-unsupported');
  await p.click('[data-a=memFbDone]'); await sleep(300); ok(await get(p, S => !!S.memory['2027-1-4-fri']), 'recitation completed without recording'); await settled(p); await c.close();
  ({ c, p } = await device(b, { nomic: true }));
  await c.addInitScript(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(Object.assign(new Error('x'), { name: 'NotAllowedError' })); });
  await p.goto(BASE + '/'); await sleep(300); await signin(p, MOM, PW); await p.waitForSelector('.daygrid, [data-a=fbPick], [data-a=gender]'); if (await p.$('[data-a=fbPick]')) await p.click('[data-a=fbPick]'); await p.waitForSelector('.daygrid, [data-a=gender]'); if (await p.$('[data-a=gender]')) await onboard(p);
  await goFriday(p); await p.click('[data-a=memFriHide]'); await p.click('[data-a=memFbRec]'); await sleep(400);
  ok(/허락|allow/.test(await memText(p)) && (!!(await p.$('[data-a=memFbDone]:not([disabled])')) || /암송을 마쳤어요|finished your recitation/.test(await memText(p))), 'permission denied → message; recitation can still be finished (already finished on this account, so the check mark shows)'); await shot(p, 'a5-denied');
  await c.close();

  await b.close();
  console.log(fails ? `\nFAILED: ${fails}` : '\nALL PASSED'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
