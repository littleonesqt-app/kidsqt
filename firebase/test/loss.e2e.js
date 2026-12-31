/* alpha.5 data-loss checks for the cloud save (2.5 s debounce): close right after a change, switch profile right after a change,
   failed saves keep the record and retry, another parent signing in, large drawings. EMULATORS only. Fictional people only.
   node test/loss.e2e.js [shotsDir] */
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
const act = (p, a, v) => p.evaluate(([a, v]) => { const b = document.createElement('button'); b.setAttribute('data-a', a); if (v) b.setAttribute('data-v', v); document.body.appendChild(b); b.click(); b.remove(); }, [a, v || '']);
const lastUid = p => p.evaluate(() => localStorage.getItem('qt.fb.lastUid'));

(async () => {
  await clearAll();
  const b = await chromium.launch();
  const MOM = 'mom@example.test', PW = 'longenough1', DAD = 'dad@example.test';
  let c, p, uid, kidA, kidB, KA, KB;

  console.log('1. Setup: one parent, child A (and later child B)');
  ({ c, p } = await device(b)); await signup(p, MOM, PW); await makeChild(p, 'Test Child A'); await onboard(p);
  uid = await lastUid(p); kidA = (await fsList(`families/${uid}/children`))[0].id; KA = `families/${uid}/children/${kidA}/`;
  await p.waitForFunction(() => window.__qtTest && window.__qtTest.Cloud.user()); await settled(p);

  console.log('2. Closing the page right after a change (inside the 2.5 s wait) loses nothing');
  await set(p, S => { S.answers['2027-1-4-0'] = 'closed-fast'; S.days['2027-1-4'] = true; });
  await p.close();                                              /* nothing was uploaded yet: the change only exists on this device */
  ok(!(await fsDoc(KA + 'answers/20270104')), 'before reopening: the server does not have it yet (the test really hits the window)');
  p = await c.newPage(); p.on('pageerror', e => { console.log('  pageerror:', e.message); fails++; });
  await p.goto(BASE + '/'); await p.waitForSelector('.daygrid, [data-a=fbPick]'); if (await p.$('[data-a=fbPick]')) { await p.click('[data-a=fbPick]'); await p.waitForSelector('.daygrid'); }
  ok(await get(p, S => S.answers['2027-1-4-0'] === 'closed-fast' && S.days['2027-1-4'] === true), 'reopened: the answer and the finished day are still on the device');
  await p.waitForFunction(() => window.__qtTest && window.__qtTest.Cloud.user()); await settled(p);
  const a1 = await fsDoc(KA + 'answers/20270104'); ok(a1 && a1.q0 && a1.q0.v === 'closed-fast', 'and it was uploaded after the reopen (answers/20270104)');
  ok((await fsDoc(KA + 'days/20270104') || {}).done === true, 'finished day uploaded too');

  console.log('3. Switching profile right after a change (inside the wait)');
  await act(p, 'go', 'profile'); await p.waitForSelector('#account'); await p.click('#account [data-a=fbManage]'); await p.waitForSelector('[data-a=fbAddKid], form[data-form=fbreauth]'); if (await p.$('form[data-form=fbreauth]')) { await p.fill('#f-password', PW); await submit(p, 'fbreauth'); await p.waitForSelector('[data-a=fbAddKid]'); }
  await p.click('[data-a=fbAddKid]'); await makeChild(p, 'Test Child B'); await onboard(p); await settled(p);
  kidB = (await fsList(`families/${uid}/children`)).find(k => k.id !== kidA).id; KB = `families/${uid}/children/${kidB}/`;
  await set(p, S => { S.answers['2027-1-4-1'] = 'b-only'; });
  await act(p, 'go', 'profile'); await p.waitForSelector('#account'); await p.click('#account [data-a=fbSwitch]'); await p.waitForSelector('[data-a=fbPick]');   /* immediately */
  await sleep(400); const pickShot = await p.$('[data-a=fbPick]');
  await settled(p, 25000).catch(() => {}); await sleep(3500);
  const b1 = await fsDoc(KB + 'answers/20270104'); ok(b1 && b1.q1 && b1.q1.v === 'b-only', 'child B\'s change was uploaded even though the profile was left at once');
  ok(!(await fsDoc(KA + 'answers/20270104') || {}).q1, 'and did not end up in child A');
  await p.click(`[data-a=fbPick][data-v=${kidA}]`); await p.waitForSelector('.daygrid');
  ok(await get(p, S => S.answers['2027-1-4-1'] === undefined && S.answers['2027-1-4-0'] === 'closed-fast'), 'child A shows only its own records');

  console.log('4. A failed save keeps the record and retries; nothing is shown as saved');
  await c.route('**/documents:*', r => r.abort());
  await set(p, S => { S.answers['2027-1-4-2'] = 'while-failing'; S.stickers['2027-1-4-mon'] = { kind: 'mon', at: 1800000000000 }; S.notes['2027-1-4-mon'] = 'kept note'; });
  await p.evaluate(() => window.__qtTest.Cloud.commit()); await sleep(2500);
  const chip = await p.evaluate(() => window.__qtTest.Cloud.status ? window.__qtTest.Cloud.status() : ''); 
  await act(p, 'go', 'profile'); await p.waitForSelector('#account'); const chipTxt = await txt(p, '#syncchip');
  ok(!/저장 완료|^Saved/.test(chipTxt) && /저장 중|연결 대기|다시 시도|이 기기에|Saving|Waiting|Retry|this device/.test(chipTxt), 'while the save is failing the chip never says Saved (Saving / Waiting / Retry): ' + chipTxt); await shot(p, 'a5-sync-failing');
  ok(await get(p, S => S.answers['2027-1-4-2'] === 'while-failing' && S.notes['2027-1-4-mon'] === 'kept note'), 'records are still on the device');
  ok(!(await fsDoc(KA + 'answers/20270104') || {}).q2, 'not on the server yet');
  await p.reload(); await p.waitForSelector('.daygrid, [data-a=fbPick]'); if (await p.$('[data-a=fbPick]')) { await p.click(`[data-a=fbPick][data-v=${kidA}]`); await p.waitForSelector('.daygrid'); }
  ok(await get(p, S => S.answers['2027-1-4-2'] === 'while-failing'), 'even after an app restart while the failure continues');
  await c.unroute('**/documents:*'); await act(p, 'syncRetry'); await p.waitForFunction(() => window.__qtTest && window.__qtTest.Cloud.user()); await settled(p, 30000);
  const a2 = await fsDoc(KA + 'answers/20270104'); ok(a2 && a2.q2 && a2.q2.v === 'while-failing', 'after the connection is back, the retry uploads it');
  ok((await fsDoc(KA + 'notes/20270104') || {}).tx && (await fsDoc(KA + 'notes/20270104')).tx.v === 'kept note', 'note uploaded too');

  console.log('5. Large handwriting / drawing');
  const big = []; for (let i = 0; i < 120000; i++) big.push((i * 7919) % 1000);
  await p.evaluate(a => { const q = window.__qtTest, S = q.S(); S.qink['2027-1-4-3'] = [{ c: '#3A2620', w: 0.012, p: a }]; q.save(); q.Cloud.touch && q.Cloud.touch('qink.2027-1-4-3'); }, big);
  await settled(p, 40000);
  const ink = await fsDoc(KA + 'ink/q-20270104-3'); ok(ink && ink.j && ink.j.length > 400000 && ink.j.length < 900000, 'a ' + (ink ? Math.round(ink.j.length / 1000) : 0) + ' KB drawing is saved (one document)');
  const { c: c2, p: p2 } = await device(b); await signin(p2, MOM, PW); await p2.waitForSelector('[data-a=fbPick], .daygrid'); if (await p2.$('[data-a=fbPick]')) await p2.click(`[data-a=fbPick][data-v=${kidA}]`); await p2.waitForSelector('.daygrid');
  await p2.waitForFunction(() => window.__qtTest && window.__qtTest.Cloud.user()); await sleep(1500);
  ok(await get(p2, S => { const k = S.qink['2027-1-4-3']; return k && k[0].p.length === 120000 && k[0].p[5] === (5 * 7919) % 1000; }), 'the big drawing is restored on a second device, point for point');
  ok(await get(p2, S => S.answers['2027-1-4-0'] === 'closed-fast' && S.answers['2027-1-4-2'] === 'while-failing'), 'and so are all the earlier answers');

  console.log('6. Sign out, then another parent signs in on the same device');
  await act(p, 'go', 'profile'); await p.waitForSelector('#account'); const hasLogout = await p.$('#account [data-a=fbLogout]');
  ok(!!hasLogout, 'sign-out button exists'); await p.click('#account [data-a=fbLogout]'); await p.waitForSelector('[data-a=fbEmailGo]', { timeout: 15000 });
  await p.click('[data-a=fbEmailGo]'); await p.click('[data-a=fbMode][data-v=up]'); await p.fill('#f-email', DAD); await p.fill('#f-password', PW); await submit(p, 'fbemail'); await p.waitForSelector('[data-a=fbCheck]');
  await verifyMail(DAD); await p.click('[data-a=fbCheck]'); await p.waitForSelector('[data-a=fbConsent]'); await p.click('[data-a=fbAgree]'); await p.click('[data-a=fbConsent]');
  await makeChild(p, 'Test Child D'); await onboard(p);
  ok(await get(p, S => Object.keys(S.answers).length === 0 && Object.keys(S.days).length === 0 && !S.memory['2027-1-4-fri']), 'the second parent starts clean: none of the first parent\'s answers on screen');
  const uid2 = await lastUid(p); ok(uid2 && uid2 !== uid, 'different account id');
  const leak = await p.evaluate(u => Object.keys(localStorage).filter(k => k.indexOf('iamkids.u.' + u + '.') === 0).length, uid);
  ok(leak >= 1, 'the first parent\'s device copy is kept separately (not mixed, not wiped before it is confirmed): ' + leak + ' key(s)');
  await settled(p); ok((await fsList(`families/${uid2}/children`)).length === 1 && !(await fsDoc(`families/${uid2}/children/${(await fsList(`families/${uid2}/children`))[0].id}/answers/20270104`)), 'nothing from parent 1 reached parent 2\'s cloud');
  await c.close(); await c2.close(); await b.close();
  console.log(fails ? `\nFAILED: ${fails}` : '\nALL PASSED'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
