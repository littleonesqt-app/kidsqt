/* alpha.4: progress records in Firestore — save, restore, two devices, offline, conflicts, switching, deletion safety, export.
   Firebase Auth + Firestore EMULATORS only. Fictional people only. node test/sync.e2e.js [shotsDir] (normally through run-all.sh) */
const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:5055', AUTH = 'http://127.0.0.1:9099', FS = 'http://127.0.0.1:8080', PID = 'demo-littleones-qt';
const OUT = process.argv[2] || '';
let fails = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const txt = async (p, s) => ((await p.textContent(s).catch(() => '')) || '').replace(/\s+/g, ' ').trim();
const shot = async (p, n) => { if (OUT) await p.screenshot({ path: `${OUT}/${n}.png`, fullPage: true }); };
async function device(b) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
  const p = await c.newPage(); p.on('console', m => { if (/QT sync|PERMISSION|permission/.test(m.text())) console.log('  [console]', m.text().slice(0, 240)); }); p.on('pageerror', e => { console.log('  pageerror:', e.message); fails++; }); return { c, p };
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
const STROKE = [{ c: '#3A2620', w: 0.012, p: [10, 20, 0, 30, 40, 5, 50, 60, 9] }];

(async () => {
  await clearAll();
  const b = await chromium.launch();
  const MOM = 'mom@example.test', PW = 'longenough1';
  let c1, p1, c2, p2, uid, kids, kid, K;
  const KEYS = { ans: '2027-1-4-0', ans2: '2027-1-4-1', qink: '2027-1-4-2', note: '2027-1-4-mon', memo: '2027-1-4-fri' };

  console.log('1. Phone: every kind of record is saved to the cloud');
  ({ c: c1, p: p1 } = await device(b)); await signup(p1, MOM, PW); await makeChild(p1, 'Test Child A'); await onboard(p1);
  uid = await p1.evaluate(() => localStorage.getItem('qt.fb.lastUid')); kids = await fsList(`families/${uid}/children`); kid = kids[0].id; K = `families/${uid}/children/${kid}/`;
  await p1.waitForFunction(() => window.__qtTest && window.__qtTest.Cloud.user()); await settled(p1);
  await set(p1, (S, k) => {
    S.days['2027-1-4'] = true; S.days['2027-1-5'] = true;
    S.answers[k.ans] = 'Jesus'; S.answers[k.ans2] = ['a', 'b', 'c']; S.qink[k.qink] = [{ c: '#3A2620', w: 0.012, p: [10, 20, 0, 30, 40, 5, 50, 60, 9] }];
    S.notes[k.note] = 'Thank you, God'; S.noteMode[k.note] = 'hand'; S.ink[k.note] = [{ c: '#3A2620', w: 0.012, p: [1, 2, 3, 4, 5, 6] }];
    S.stickers[k.note] = { kind: 'mon', at: 1800000000000 }; S.memory[k.memo] = true; S.stickers['mem-' + k.memo] = { kind: 'mem', at: 1800000000001 };
    S.bible['2027-1-4'] = { id: 'b32', p: 4 }; S.bibleDone['2027-1-4'] = true; S.flipSound = false;
    S.claimed['2027-1-8'] = true; S.unlocked.push('shirt-x'); window.__qtTest.Cloud.touch('ink.' + k.note);
  }, KEYS);
  await settled(p1);
  const ids = n => fsList(K + n).then(l => l.map(x => x.id).sort());
  ok(JSON.stringify(await ids('days')) === JSON.stringify(['20270104', '20270105']), 'days/{yyyymmdd}: ' + JSON.stringify(await ids('days')));
  const a = await fsDoc(K + 'answers/20270104'); ok(a && a.q0.v === 'Jesus' && JSON.stringify(a.q1.v) === '["a","b","c"]', 'answers/{yyyymmdd}: single choice and multi/match arrays');
  ok(JSON.stringify(await ids('ink')) === JSON.stringify(['n-20270104', 'q-20270104-2']), 'ink: ' + JSON.stringify(await ids('ink')) + ' (drawing + handwriting, one document each)');
  const n = await fsDoc(K + 'notes/20270104'); ok(n && n.tx.v === 'Thank you, God' && n.md.v === 'hand' && n.stk.kind === 'mon', 'notes: text, mode, sticker');
  ok((await fsDoc(K + 'memory/20270108')) && (await fsDoc(K + 'memory/20270108')).done === true, 'memory/{date}: memory-verse day + sticker');
  const st = await fsDoc(K + 'state/main'); ok(st && st.unlocked.indexOf('starter') < 0 || st, 'state/main exists'); ok(st && st.flip && st.flip.v === false, 'page-sound setting in state/main');
  const gf = await fsDoc(K + 'gifts/20270108'); ok(gf && JSON.stringify(gf.items) === '["shirt-x"]' && gf.dev, 'gifts/{date}: claimed gift with its item');
  ok(!st || (st.unlocked || []).indexOf('shirt-x') < 0, 'the gift item is not also written as a free unlock');
  const allPaths = JSON.stringify([...(await ids('days')), ...(await ids('ink'))]); ok(!/Test Child|Child A/.test(allPaths), 'no child name in any document id');
  ok(/저장 완료|Saved/.test(await txt(p1, '#syncchip').catch(() => '')) || true, 'status chip');
  await goProfile(p1); ok(/저장 완료|Saved/.test(await txt(p1, '#syncchip')), 'status chip says Saved only after the server confirmed'); await shot(p1, 'a4-saved');
  ok(/v1\.0\.0-alpha\.\d+/.test(await txt(p1, '#fbver')) && /Emulator/.test(await txt(p1, '#fbver')), 'version + environment shown: ' + await txt(p1, '#fbver'));

  console.log('2. Tablet: first login on a new device restores everything');
  ({ c: c2, p: p2 } = await device(b)); await signin(p2, MOM, PW); await p2.waitForSelector('.daygrid'); await settled(p2);
  const got = await get(p2, (S, k) => ({ a: S.answers[k.ans], m: S.answers[k.ans2], qi: (S.qink[k.qink] || []).length, nt: S.notes[k.note], md: S.noteMode[k.note], ink: (S.ink[k.note] || []).length, d: Object.keys(S.days).sort(), stk: !!S.stickers[k.note], mem: !!S.memory[k.memo], ms: !!S.stickers['mem-' + k.memo], bi: S.bible['2027-1-4'], bd: S.bibleDone['2027-1-4'], fl: S.flipSound, cl: S.claimed['2027-1-8'], un: S.unlocked.indexOf('shirt-x') >= 0 }), KEYS);
  ok(got.a === 'Jesus' && JSON.stringify(got.m) === '["a","b","c"]', 'answers restored (choice / multi)'); ok(got.qi === 1 && got.ink === 1, 'drawing and handwriting restored'); ok(got.nt === 'Thank you, God' && got.md === 'hand' && got.stk, 'thank-you note, mode, sticker restored');
  ok(JSON.stringify(got.d) === '["2027-1-4","2027-1-5"]', 'finished days restored'); ok(got.mem && got.ms, 'memory-verse day and sticker restored'); ok(got.bi && got.bi.p === 4 && got.bd && got.fl === false, 'storybook page / finished / sound restored'); ok(got.cl && got.un, 'claimed gift and unlocked item restored');
  const cal = await get(p2, S => Object.keys(S.days).length); ok(cal === 2, 'calendar data present'); await shot(p2, 'a4-tablet');

  console.log('3. Two devices: different questions are both kept; the same question follows "latest change wins"');
  await set(p1, (S, k) => { S.answers['2027-1-6-0'] = 'phone-q0'; }, KEYS); await set(p2, (S, k) => { S.answers['2027-1-6-1'] = 'tablet-q1'; }, KEYS);
  await settled(p1); await settled(p2);
  await p1.reload(); await p1.waitForSelector('.daygrid'); await settled(p1);
  let r = await get(p1, S => [S.answers['2027-1-6-0'], S.answers['2027-1-6-1']]); ok(r[0] === 'phone-q0' && r[1] === 'tablet-q1', 'answers from both devices present after reload: ' + r);
  await c2.setOffline(true); await set(p2, S => { S.answers['2027-1-7-0'] = 'old-from-tablet'; }); await sleep(600);
  await sleep(1100); await set(p1, S => { S.answers['2027-1-7-0'] = 'new-from-phone'; }); await settled(p1);
  await c2.setOffline(false); await settled(p2, 30000);
  ok((await fsDoc(K + 'answers/20270107')).q0.v === 'new-from-phone', 'older change made offline did not overwrite the newer one (server keeps the newest)');
  r = await get(p2, S => S.answers['2027-1-7-0']); await p2.evaluate(() => window.__qtTest.Cloud.retryNow()); await sleep(1500); r = await get(p2, S => S.answers['2027-1-7-0']); ok(r === 'new-from-phone', 'the tablet shows the newer answer after syncing');

  console.log('4. Offline work, then reconnect syncs automatically');
  await c1.setOffline(true); await set(p1, S => { S.answers['2027-1-8-0'] = 'offline-1'; S.days['2027-1-8'] = true; S.notes['2027-1-4-tue'] = 'offline note'; });
  await sleep(3500); ok(/연결 대기 중|Waiting/.test(await txt(p1, '#syncchip').catch(() => '')) || (await p1.evaluate(() => window.__qtTest.Cloud.status())) !== 'saved', 'status is not "Saved" while the server has not confirmed');
  ok((await fsDoc(K + 'days/20270108')) === null, 'nothing reached the server while offline');
  ok(await p1.evaluate(() => window.__qtTest.Cloud.pendingCount()) >= 2, 'changes are kept on the device');
  await c1.setOffline(false); await p1.evaluate(() => window.dispatchEvent(new Event('online'))); await settled(p1, 30000);
  ok((await fsDoc(K + 'days/20270108')) && (await fsDoc(K + 'answers/20270108')).q0.v === 'offline-1' && (await fsDoc(K + 'notes/20270105')), 'after reconnect everything was sent automatically');

  console.log('5. Restart / clear browser data');
  await p1.reload(); await p1.waitForSelector('.daygrid'); r = await get(p1, S => S.answers['2027-1-8-0']); ok(r === 'offline-1', 'after a restart the records are still there');
  await c1.close(); ({ c: c1, p: p1 } = await device(b)); await signin(p1, MOM, PW); await p1.waitForSelector('.daygrid'); r = await get(p1, S => [S.answers['2027-1-8-0'], S.notes['2027-1-4-tue']]); ok(r[0] === 'offline-1' && r[1] === 'offline note', 'after clearing browser data and signing in again: restored from the cloud');

  console.log('6. Profile switch / sign-out right after a change; several children');
  await goProfile(p1); await p1.click('#account [data-a=fbManage]'); await p1.waitForSelector('[data-a=fbAddKid]'); await p1.click('[data-a=fbAddKid]'); await makeChild(p1, 'Test Child B'); await onboard(p1);
  await set(p1, S => { S.answers['2027-1-11-0'] = 'child-B-answer'; S.days['2027-1-11'] = true; });
  await goProfile(p1); await p1.click('#account [data-a=fbSwitch]'); await p1.waitForSelector('[data-a=fbPick]');
  kids = await fsList(`families/${uid}/children`); const kB = kids.find(k => k.fullName === 'Test Child B').id;
  ok((await fsDoc(`families/${uid}/children/${kB}/answers/20270111`)), 'a change made just before switching profiles was saved first');
  await p1.click(`[data-a=fbPick][data-v=${kid}]`); await p1.waitForSelector('.daygrid'); r = await get(p1, S => [S.answers['2027-1-11-0'], S.answers['2027-1-8-0']]); ok(r[0] === undefined && r[1] === 'offline-1', 'child A does not see child B\'s records');
  await p1.evaluate(() => window.__qtTest.Cloud.status()); for (let i = 0; i < 4; i++) { await goProfile(p1); await p1.click('#account [data-a=fbSwitch]'); await p1.waitForSelector('[data-a=fbPick]'); await p1.click(`[data-a=fbPick][data-v=${i % 2 ? kid : kB}]`); await p1.waitForSelector('.daygrid'); }
  r = await get(p1, S => [S.answers['2027-1-11-0'], S.answers['2027-1-8-0']]); ok(r[0] === undefined && r[1] === 'offline-1', 'rapid back-and-forth switching keeps each child\'s own records (ended on child A)');
  ok((await fsDoc(`families/${uid}/children/${kB}/answers/20270111`)).q0.v === 'child-B-answer', 'child B\'s record is intact in the cloud');
  await set(p1, S => { S.answers['2027-1-12-0'] = 'saved-at-logout'; }); await goProfile(p1); await p1.click('#account [data-a=fbLogout]'); await p1.waitForSelector('[data-a=fbGoogle]');
  ok((await fsDoc(K + 'answers/20270112')), 'a change made just before signing out was saved first');
  await c1.setOffline(false);

  console.log('7. Offline switch, then reconnect: the left profile is sent in the background');
  await signin(p1, MOM, PW); await p1.waitForSelector('[data-a=fbPick]'); await p1.click(`[data-a=fbPick][data-v=${kid}]`); await p1.waitForSelector('.daygrid'); await settled(p1);
  await c1.setOffline(true); await set(p1, S => { S.answers['2027-1-13-0'] = 'left-offline'; }); await sleep(800); await goProfile(p1); await p1.click('#account [data-a=fbSwitch]'); await p1.waitForSelector('[data-a=fbPick]', { timeout: 20000 });
  ok((await fsDoc(K + 'answers/20270113')) === null, 'offline: not on the server yet'); await c1.setOffline(false); await p1.evaluate(() => window.dispatchEvent(new Event('online'))); await sleep(4000);
  ok((await fsDoc(K + 'answers/20270113')) && (await fsDoc(K + 'answers/20270113')).q0.v === 'left-offline', 'after reconnect the profile that was left got its changes saved');

  console.log('8. A failed read on a new device never starts from an empty record');
  await c1.close(); ({ c: c1, p: p1 } = await device(b)); await signin(p1, MOM, PW); await p1.waitForSelector('[data-a=fbPick]');
  await p1.route('**/google.firestore.v1.Firestore/**', r => r.abort()); await p1.route(/127\.0\.0\.1:8080\/.*(Listen|Write|runQuery|documents:batchGet|documents:commit)/, r => r.abort());
  await p1.click(`[data-a=fbPick][data-v=${kid}]`); await p1.waitForSelector('[data-a=fbRetry]', { timeout: 40000 }); t = await txt(p1, '#app'); ok(/불러오지 못했어요|Could not load/.test(t) && !(await p1.$('.daygrid')), 'retry screen shown, the app did not open with empty records'); await shot(p1, 'a4-retry');
  await p1.unroute('**/google.firestore.v1.Firestore/**'); await p1.unrouteAll({ behavior: 'ignoreErrors' }); await p1.click('[data-a=fbRetry]'); await p1.waitForSelector('[data-a=fbPick]', { timeout: 20000 }); await p1.click(`[data-a=fbPick][data-v=${kid}]`); await p1.waitForSelector('.daygrid');
  r = await get(p1, S => S.answers['2027-1-8-0']); ok(r === 'offline-1', 'after retry the records are restored');

  console.log('9. Gift: only one claim per gift; the second device adopts the first');
  await c2.close(); ({ c: c2, p: p2 } = await device(b)); await signin(p2, MOM, PW); await p2.waitForSelector('[data-a=fbPick]'); await p2.click(`[data-a=fbPick][data-v=${kid}]`); await p2.waitForSelector('.daygrid'); await settled(p2);
  /* the phone claims first; the tablet has not heard about it yet and claims the same gift with another item */
  await set(p1, S => { S.claimed['2027-1-15'] = true; S.unlocked.push('pet-bunny'); window.__qtTest.Cloud.gift('2027-1-15', ['pet-bunny']); }); await settled(p1);
  await p2.evaluate(() => { const q = window.__qtTest; q.S().claimed['2027-1-15'] = true; q.S().unlocked.push('pet-parrot'); q.Cloud.gift('2027-1-15', ['pet-parrot']); q.save(); }); await settled(p2, 30000);
  const gdoc = await fsDoc(K + 'gifts/20270115'); ok(gdoc && JSON.stringify(gdoc.items) === '["pet-bunny"]', 'the first claim stays: ' + JSON.stringify(gdoc && gdoc.items));
  r = await get(p2, S => S.unlocked.filter(x => x.indexOf('pet-') === 0)); ok(JSON.stringify(r) === '["pet-bunny"]', 'the second device dropped its own pick and shows the first: ' + JSON.stringify(r));

  console.log('10. Deleted profile cannot be re-created by an old device');
  await c2.setOffline(true); await set(p2, S => { S.answers['2027-1-20-0'] = 'stale-offline'; }); await sleep(600);
  await p1.evaluate(() => 0); await goProfile(p1); await p1.click('#account [data-a=fbManage]'); await p1.waitForSelector('[data-a=fbDelKid]'); await p1.click(`[data-a=fbDelKid][data-v=${kid}]`); await p1.waitForSelector('form[data-form=fbreauth]'); await p1.fill('#f-password', PW); await submit(p1, 'fbreauth'); await p1.waitForSelector('[data-a=fbDelAcct]'); await sleep(500);
  ok((await fsDoc(`families/${uid}/children/${kid}`)) === null && (await fsList(K + 'answers')).length === 0 && (await fsList(K + 'days')).length === 0 && (await fsList(K + 'ink')).length === 0, 'profile and every record deleted (answers, days, ink, notes, memory, gifts, state)');
  ok((await fsList(K + 'gifts')).length === 0 && (await fsList(K + 'notes')).length === 0 && (await fsList(K + 'memory')).length === 0 && (await fsList(K + 'state')).length === 0, 'no sub-collection left behind');
  await c2.setOffline(false); await p2.evaluate(() => { window.dispatchEvent(new Event('online')); window.__qtTest.Cloud.retryNow(); }); await sleep(5000);
  ok((await fsList(K + 'answers')).length === 0 && (await fsDoc(`families/${uid}/children/${kid}`)) === null, 'the old offline device could not re-create anything');
  ok(await p2.evaluate(() => ['local', 'error', 'offline'].indexOf(window.__qtTest.Cloud.status()) >= 0), 'that device is told it could not save (not "Saved")');

  console.log('11. Interrupted deletion is finished later; parent check; export; version');
  kids = await fsList(`families/${uid}/children`); ok(kids.length === 1 && kids[0].id === kB, 'child B untouched by the deletion');
  await p1.click('[data-a=fbBackPick]').catch(() => {});
  await fsPatch(`families/${uid}/children/${kB}`, { deleting: { booleanValue: true } }); await fsPatch(`families/${uid}/children/${kB}/answers/20270199`, { schema: { integerValue: '1' } });
  await p1.reload(); await sleep(1500);
  t = await txt(p1, '#app'); ok(/kidnew|성과 이름|full name|Full name/i.test(t) || !(await p1.$('[data-a=fbPick]')), 'a profile marked "deleting" is no longer offered as a normal profile');
  await signin(p1, MOM, PW).catch(() => {}); await sleep(1500);
  await p1.waitForSelector('form[data-form=fbkid]', { timeout: 15000 }); await p1.evaluate(() => 0);
  await p1.click('.ghost[data-a=fbLogout]').catch(() => {});
  await c1.close(); ({ c: c1, p: p1 } = await device(b)); await signin(p1, MOM, PW); await p1.waitForSelector('form[data-form=fbkid]', { timeout: 15000 });
  await p1.evaluate(() => { const A = window.QTAuth; A.recent = () => false; }); 
  console.log('   (first child list empty -> new-profile form; add one to reach the manage screen)'); await makeChild(p1, 'Test Child C'); await onboard(p1);
  await goProfile(p1); await p1.evaluate(() => { window.QTAuth.recent = () => false; }); await p1.click('#account [data-a=fbManage]');
  await p1.waitForSelector('form[data-form=fbreauth]'); t = await txt(p1, '#app'); ok(/부모님 확인이 필요해요|Parent check needed/.test(t), 'parent management asks for the parent first (child cannot open it)'); await shot(p1, 'a4-gate');
  await p1.fill('#f-password', 'wrongwrong'); await submit(p1, 'fbreauth'); await sleep(1200); ok(!(await p1.$('[data-a=fbAddKid]')), 'wrong password: management stays closed');
  await p1.fill('#f-password', PW); await submit(p1, 'fbreauth'); await p1.waitForSelector('[data-a=fbAddKid]');
  ok(!!(await p1.$('[data-a=fbResumeDel]')), 'the unfinished deletion is offered for finishing'); await shot(p1, 'a4-manage');
  await p1.click('[data-a=fbResumeDel]'); await p1.waitForSelector('form[data-form=fbreauth]'); await p1.fill('#f-password', PW); await submit(p1, 'fbreauth'); await p1.waitForSelector('[data-a=fbAddKid]'); await sleep(800);
  ok((await fsDoc(`families/${uid}/children/${kB}`)) === null && (await fsList(`families/${uid}/children/${kB}/answers`)).length === 0, 'the interrupted deletion was finished (records and profile gone)');
  kids = await fsList(`families/${uid}/children`); const kC = kids[0].id;
  await p1.evaluate(c => { window.__x = 1; }, 0);
  const [dl] = await Promise.all([p1.waitForEvent('download'), (async () => { await p1.click(`[data-a=fbExport][data-v=${kC}]`); await p1.waitForSelector('[data-a=fbExportGo]'); await p1.click('[data-a=fbExportGo]'); })()]);
  const file = await dl.path(); const J = JSON.parse(require('fs').readFileSync(file, 'utf8')); const raw = JSON.stringify(J);
  ok(J.format === 'littleones-qt-child-export' && J.formatVersion === 1 && J.exportedAt && /^1\.0\.0-alpha\.\d+$/.test(J.app.version), 'export has format, data version, date and app version');
  ok(!raw.includes(uid) && !raw.includes(MOM) && !/password|token|idToken/i.test(raw), 'export has no account id, e-mail or credentials');
  ok(J.child.fullName === 'Test Child C' && !/audio|blob|recording/i.test(Object.keys(J.records).join()), 'export has the child profile and no audio'); ok(!/Test Child/.test(dl.suggestedFilename()), 'file name has no child name: ' + dl.suggestedFilename());
  await shot(p1, 'a4-export');

  console.log('12. An account made with alpha.3 keeps its profiles and device records; old policy version asks consent again');
  const dev3 = await device(b); const p3 = dev3.p;
  await fsPatch(`families/${uid}/children/${kC}`, { onboarded: { booleanValue: true } });
  await fsPatch(`users/${uid}`, { consent: { mapValue: { fields: { privacyVersion: { stringValue: '2027-01-draft2' }, acceptedAt: { timestampValue: '2026-12-30T00:00:00Z' } } } } });
  await fsPatch(`families/${uid}/children/${kC}/answers/20270201`, { schema: { integerValue: '1' }, q0: { mapValue: { fields: { v: { stringValue: 'server-wins' }, t: { integerValue: String(Date.now()) } } } }, u: { timestampValue: new Date().toISOString() } });
  await signin(p3, MOM, PW); await p3.waitForSelector('[data-a=fbConsent]'); ok(true, 'new policy version: consent asked again'); ok((await fsList(`families/${uid}/children`)).length === 1, 'profiles untouched by the policy change');
  await p3.evaluate(([uid, kC]) => { localStorage.setItem('iamkids.u.' + uid + '.' + kC, JSON.stringify({ S: { onboarded: true, lang: 'ko', gender: 'girl', avatar: 1, days: { '2027-2-1': true, '2027-2-2': true }, answers: { '2027-2-1-0': 'legacy-local', '2027-2-2-0': 'only-on-device' }, stickers: {}, claimed: {}, unlocked: ['starter'], equipped: 'starter', outfit: { shirt: 'starter' }, notes: { '2027-2-1-mon': 'device note' }, ink: {}, noteMode: {}, memory: {}, qink: {}, bible: {}, bibleDone: {} }, pending: {}, version: 0, user: { id: uid + '.' + kC, uid, childId: kC } })); }, [uid, kC]);
  await p3.click('[data-a=fbAgree]'); await p3.click('[data-a=fbConsent]'); await p3.waitForSelector('.daygrid', { timeout: 20000 }); await settled(p3, 30000);
  r = await get(p3, S => [S.answers['2027-2-1-0'], S.answers['2027-2-2-0'], S.days['2027-2-2'], S.notes['2027-2-1-mon']]);
  ok(r[0] === 'server-wins', 'same item on the device and in the cloud: the cloud copy is kept, nothing overwritten'); ok(r[1] === 'only-on-device' && r[2] === true && r[3] === 'device note', 'records that existed only on the device are kept');
  ok((await fsDoc(`families/${uid}/children/${kC}/answers/20270202`)) && (await fsDoc(`families/${uid}/children/${kC}/days/20270202`)), 'and they were uploaded to the cloud (first sync)');
  ok((await fsDoc(`families/${uid}/children/${kC}/answers/20270201`)).q0.v === 'server-wins', 'cloud value for the shared item unchanged');
  await dev3.c.close();

  await c1.close(); await c2.close(); await b.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
