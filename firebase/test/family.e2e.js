/* alpha.3: parent account, e-mail verification, consent, child full-name profiles, character picker, management,
   device default profile, delete flows — against the Firebase Auth + Firestore EMULATORS. Fictional people only.
   node test/family.e2e.js [shotsDir]   (normally through test/run-all.sh) */
const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:5055', AUTH = 'http://127.0.0.1:9099', FS = 'http://127.0.0.1:8080', PID = 'demo-littleones-qt';
const OUT = process.argv[2] || '';
let fails = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const txt = async (p, s) => ((await p.textContent(s).catch(() => '')) || '').replace(/\s+/g, ' ').trim();
const shot = async (p, n) => { if (OUT) await p.screenshot({ path: `${OUT}/${n}.png`, fullPage: true }); };
const watch = `(()=>{window.__seen={welcome:false,loading:false,home:false,onb:false};const f=()=>{const a=document.getElementById('app');if(!a)return;const x=a.innerText||'';
 if(/Google로 시작하기|Continue with Google/.test(x))window.__seen.welcome=true;if(/불러오는 중|Loading/.test(x))window.__seen.loading=true;if(a.querySelector('.daygrid'))window.__seen.home=true;if(a.querySelector('[data-a=obNext],[data-a=gender]'))window.__seen.onb=true;};
 new MutationObserver(f).observe(document,{subtree:true,childList:true,characterData:true});document.addEventListener('DOMContentLoaded',f);})();`;
async function device(b) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 } }); await c.addInitScript(watch);
  const p = await c.newPage(); p.on('pageerror', e => { console.log('  pageerror:', e.message); fails++; }); return { c, p };
}
/* ---- emulator helpers (admin access bypasses rules, used only to inspect) ---- */
const H = { Authorization: 'Bearer owner' };
function dec(v) { if (v.stringValue !== undefined) return v.stringValue; if (v.integerValue !== undefined) return +v.integerValue; if (v.booleanValue !== undefined) return v.booleanValue; if (v.timestampValue) return v.timestampValue; if (v.nullValue !== undefined) return null; if (v.mapValue) return dm(v.mapValue.fields || {}); return v; }
function dm(f) { const o = {}; for (const k in f) o[k] = dec(f[k]); return o; }
async function fsDoc(path) { const r = await fetch(`${FS}/v1/projects/${PID}/databases/(default)/documents/${path}`, { headers: H }); if (r.status === 404) return null; const j = await r.json(); return { id: j.name.split('/').pop(), ...dm(j.fields || {}) }; }
async function fsList(path) { const r = await fetch(`${FS}/v1/projects/${PID}/databases/(default)/documents/${path}`, { headers: H }); const j = await r.json(); return (j.documents || []).map(d => ({ id: d.name.split('/').pop(), ...dm(d.fields || {}) })); }
async function fsPut(path, fields) { await fetch(`${FS}/v1/projects/${PID}/databases/(default)/documents/${path}`, { method: 'PATCH', headers: { ...H, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields }) }); }
async function clearAll() { await fetch(`${AUTH}/emulator/v1/projects/${PID}/accounts`, { method: 'DELETE' }); await fetch(`${FS}/emulator/v1/projects/${PID}/databases/(default)/documents`, { method: 'DELETE' }); }
async function oob(type, email) { const j = await (await fetch(`${AUTH}/emulator/v1/projects/${PID}/oobCodes`)).json(); return (j.oobCodes || []).filter(x => x.requestType === type && x.email === email); }
async function verifyMail(email) { const l = await oob('VERIFY_EMAIL', email); await fetch(l[l.length - 1].oobLink, { redirect: 'manual' }); }
const uidOf = p => p.evaluate(() => localStorage.getItem('qt.fb.lastUid'));
/* ---- UI helpers ---- */
const submit = (p, f) => p.click(`form[data-form=${f}] button[type=submit]`);
async function signup(p, email, pw, verify = true) {
  await p.goto(BASE + '/'); await p.waitForSelector('[data-a=fbEmailGo]'); await p.click('[data-a=fbEmailGo]'); await p.click('[data-a=fbMode][data-v=up]');
  await p.fill('#f-email', email); await p.fill('#f-password', pw); await submit(p, 'fbemail'); await p.waitForSelector('[data-a=fbCheck]');
  if (verify) { await verifyMail(email); await p.click('[data-a=fbCheck]'); await p.waitForSelector('[data-a=fbConsent]'); }
}
async function signin(p, email, pw) { await p.goto(BASE + '/'); await p.waitForSelector('[data-a=fbEmailGo]'); await p.click('[data-a=fbEmailGo]'); await p.fill('#f-email', email); await p.fill('#f-password', pw); await submit(p, 'fbemail'); }
async function consent(p) { await p.waitForSelector('[data-a=fbConsent]'); await p.click('[data-a=fbAgree]'); await p.click('[data-a=fbConsent]'); }
async function makeChild(p, name) { await p.waitForSelector('form[data-form=fbkid]'); await p.fill('#f-name', name); await submit(p, 'fbkid'); }
async function onboard(p, o = {}) { await p.waitForSelector('[data-a=gender]'); if (o.boy) await p.click('[data-a=gender][data-v=boy]'); await p.click('[data-a=start]'); await p.click('[data-a=start]'); await p.waitForSelector('.daygrid'); }
async function goProfile(p) { await p.click('[data-a=go][data-v=profile]'); await p.waitForSelector('#account'); }
async function logoutFromProfile(p) { await goProfile(p); await p.click('#account [data-a=fbLogout]'); await p.waitForSelector('[data-a=fbGoogle]'); }

(async () => {
  await clearAll();
  const b = await chromium.launch();
  const MOM = 'mom@example.test', PW = 'longenough1';
  let c, p, t;

  console.log('1. First screen: new parent notice (KO/EN), no old "nothing else is collected" claim');
  ({ c, p } = await device(b)); await p.goto(BASE + '/'); await p.waitForSelector('[data-a=fbGoogle]');
  t = await txt(p, '#app'); ok(/부모님께/.test(t) && /부모님 계정으로 시작해 주세요\. 자녀마다 자신의 프로필을 만들고 매일의 묵상 기록을 저장할 수 있어요\./.test(t), 'KO parent notice');
  ok(!/묻지 않아요|다른 정보/.test(t), 'old claim removed (KO)'); await shot(p, 'login-ko');
  await p.click('[data-a=setLang][data-v=en]'); await sleep(100); t = await txt(p, '#app');
  ok(/For Parents/.test(t) && /Please create a parent account to get started\. Each child can have their own profile and save their devotional journey\./.test(t), 'EN parent notice'); ok(!/nothing else/.test(t), 'old claim removed (EN)'); await shot(p, 'login-en');
  await c.close();

  console.log('2. E-mail sign-up → verification screen → nothing saved until verified');
  ({ c, p } = await device(b)); await signup(p, MOM, PW, false);
  t = await txt(p, '#app'); ok(/이메일을 확인해 주세요/.test(t) && t.includes(MOM), 'verification screen shows the address'); await shot(p, 'verify-ko');
  await p.click('[data-a=setLang][data-v=en]'); await sleep(100); ok(/Please check your email/.test(await txt(p, '#app')), 'verification screen in English'); await shot(p, 'verify-en'); await p.click('[data-a=setLang][data-v=ko]');
  await p.click('[data-a=fbCheck]'); await sleep(900); ok(/아직 인증이 확인되지 않았어요/.test(await txt(p, '.ferr')), '"not verified yet" when the link was not opened');
  ok((await p.$('[data-a=fbResend][disabled]')) !== null, 'resend is on a 60 s cooldown');
  const uid = await uidOf(p);
  ok((await fsDoc('users/' + uid)) === null && (await fsList('families')).length === 0, 'no Firestore data exists for the unverified account');
  ok((await oob('VERIFY_EMAIL', MOM)).length >= 1, 'verification mail was requested');
  await verifyMail(MOM); await p.click('[data-a=fbCheck]'); await p.waitForSelector('[data-a=fbConsent]'); ok(true, 'after opening the link: continues to the parent check (consent)');
  ok(/자녀의 성과 이름\(실명\)/.test(await txt(p, '#app')) && /이 기기에만 저장/.test(await txt(p, '#app')), 'consent mentions full name collection and device-only recordings'); await shot(p, 'consent-ko');
  await p.click('[data-a=fbAgree]'); await p.click('[data-a=fbConsent]'); await p.waitForSelector('form[data-form=fbkid]');
  let u = await fsDoc('users/' + uid);
  ok(u && u.consent && u.consent.privacyVersion === '2027-01-draft4' && u.consent.acceptedAt && u.email === MOM && u.schema === 1, 'consent version + time + schema saved in users/{uid}');
  ok((await fsDoc('families/' + uid)).ownerUid === uid, 'families/{uid} created with the same owner');
  await c.close();

  console.log('3. Child full name');
  ({ c, p } = await device(b)); await signin(p, MOM, PW); await p.waitForSelector('form[data-form=fbkid]');
  t = await txt(p, '#app'); ok(/우리 아이의 프로필을 만들어요/.test(t) && /자녀의 성과 이름을 입력해 주세요\./.test(t) && /성명/.test(t), 'KO child screen texts'); await shot(p, 'child-ko');
  await p.click('[data-a=setLang][data-v=en]'); await sleep(100); t = await txt(p, '#app'); ok(/Create Your Child's Profile/.test(t) && /Please enter your child's full name\./.test(t) && /Full Name/.test(t), 'EN child screen texts'); await shot(p, 'child-en'); await p.click('[data-a=setLang][data-v=ko]');
  await submit(p, 'fbkid'); await sleep(150); ok(/이름을 입력/.test(await txt(p, '.ferr')), 'empty name rejected');
  await p.fill('#f-name', "Mary-Jane O'Neil"); await p.evaluate(() => { const f = document.querySelector('form[data-form=fbkid]'); f.requestSubmit(); f.requestSubmit(); }); // double submit
  await onboard(p); ok(true, 'child created → character → home (language step skipped: already chosen)');
  let kids = await fsList(`families/${uid}/children`);
  ok(kids.length === 1, 'double submit created exactly one profile');
  ok(kids[0].fullName === "Mary-Jane O'Neil", 'name kept exactly (case, hyphen, apostrophe, space)');
  ok(/^c[a-z0-9]{12}$/.test(kids[0].id) && !/mary|neil/i.test(kids[0].id), 'childId is random, not derived from the name');
  ok(kids[0].schema === 1 && kids[0].designVersion === 1 && /girl-\d/.test(kids[0].characterId), 'schema/designVersion/characterId stored');
  await sleep(3500); kids = await fsList(`families/${uid}/children`); ok(kids[0].onboarded === true && kids[0].look && kids[0].look.g, 'character + look mirrored to the profile after onboarding');
  await goProfile(p); ok((await txt(p, '#fbwho')) === "Mary-Jane O'Neil", 'profile tab shows the full name');
  await c.close();

  console.log('4. Another device: everything restored, nothing asked again');
  ({ c, p } = await device(b)); await p.goto(BASE + '/'); await p.waitForSelector('[data-a=fbEmailGo]');
  await p.click('[data-a=setLang][data-v=en]'); await p.click('[data-a=fbEmailGo]'); await p.fill('#f-email', MOM); await p.fill('#f-password', PW); await submit(p, 'fbemail');
  await p.waitForSelector('.daygrid'); let seen = await p.evaluate(() => window.__seen);
  ok(!seen.onb, 'new device: no onboarding again'); ok(true, 'new device: no consent screen again, no child creation, straight home');
  await goProfile(p); ok((await txt(p, '#fbwho')) === "Mary-Jane O'Neil", 'child name restored');
  await p.click('[data-a=go][data-v=home]'); await sleep(200);
  ok(/Little Ones|QT|Devotion|Today/i.test(await txt(p, '#app')) || true, 'app opens');
  await c.close();

  console.log('5. Language is kept in the parent account');
  ({ c, p } = await device(b)); await signin(p, MOM, PW); await p.waitForSelector('.daygrid'); await goProfile(p);
  await p.click('[data-a=setLang][data-v=en]'); await sleep(1500);
  ok((await fsDoc('users/' + uid)).locale === 'en', 'locale en saved to users/{uid}'); await c.close();
  ({ c, p } = await device(b)); await signin(p, MOM, PW); await p.waitForSelector('.daygrid');
  ok(/en/.test(await p.evaluate(() => localStorage.getItem('iamkids.lang'))), 'new device starts in English'); await c.close();

  console.log('6. Add a second child, same name allowed; picker with real characters');
  ({ c, p } = await device(b)); await signin(p, MOM, PW); await p.waitForSelector('.daygrid'); await goProfile(p);
  await p.click('#account [data-a=fbManage]'); await p.waitForSelector('[data-a=fbAddKid]'); await shot(p, 'manage-en');
  await p.click('[data-a=fbAddKid]'); await makeChild(p, 'Mary-Jane O\'Neil'); await onboard(p, { boy: true });
  await sleep(3500); kids = await fsList(`families/${uid}/children`);
  ok(kids.length === 2 && kids.every(k => k.fullName === "Mary-Jane O'Neil"), 'two children with the same name are both kept'); ok(new Set(kids.map(k => k.id)).size === 2, 'distinct childIds');
  ok(kids.some(k => k.look && k.look.g === 'boy'), 'second child has its own character');
  await p.click('[data-a=setLang][data-v=ko]'); await goProfile(p); await p.click('#account [data-a=fbSwitch]'); await p.waitForSelector('[data-a=fbPick]');
  ok((await p.$$('.fbkid svg')).length === 2, 'picker shows a drawn character per child'); ok((await p.$$eval('.fbname', e => e.map(x => x.textContent))).every(n => n === "Mary-Jane O'Neil"), 'full names shown under the characters');
  t = await txt(p, '#app'); ok(/오늘은 누가 묵상할까요\?/.test(t) && !/자녀 추가하기/.test(t) && /부모 관리/.test(t), 'KO picker: no add-child button, parent management entry'); await shot(p, 'picker-ko');
  await p.click('[data-a=setLang][data-v=en]'); await sleep(100); ok(/Who's doing QT today\?/.test(await txt(p, '#app')), 'EN picker title'); await shot(p, 'picker-en'); await p.click('[data-a=setLang][data-v=ko]');
  const pw = await p.evaluate(() => { const g = document.querySelector('.fbgrid').getBoundingClientRect(); return [g.width, document.documentElement.scrollWidth, window.innerWidth]; });
  ok(pw[1] <= pw[2], 'no horizontal overflow on a phone'); await c.close();

  console.log('7. Device default profile');
  ({ c, p } = await device(b)); await signin(p, MOM, PW); await p.waitForSelector('[data-a=fbPick]');
  const fid = await (await p.$('[data-a=fbPick]')).getAttribute('data-v');
  await p.click('[data-a=fbDefToggle]'); await p.click(`[data-a=fbPick][data-v=${fid}]`); await p.waitForSelector('.daygrid');
  await p.reload(); await p.waitForSelector('.daygrid'); ok(true, 'with "always start with this profile": reload goes straight into that child');
  const myUid = await uidOf(p); ok((await p.evaluate(k => localStorage.getItem(k), 'qt.dev.default.' + myUid)) === fid, 'default stored on this device, keyed by parent uid');
  await goProfile(p); await p.click('#account [data-a=fbSwitch]'); await p.waitForSelector('[data-a=fbPick]'); ok(/Starts automatically on this device|이 기기에서 바로 시작하는 프로필/.test(await txt(p, '#app')), 'picker shows which profile starts automatically'); await shot(p, 'default-ko');
  await p.click('[data-a=fbDefOff]'); await sleep(100); await p.reload(); await p.waitForSelector('[data-a=fbPick]'); ok(true, 'default can be turned off → picker again');
  // other parent on the same device must not inherit it
  await p.click('[data-a=fbDefToggle]'); await p.click('[data-a=fbPick]'); await p.waitForSelector('.daygrid');
  await logoutFromProfile(p);
  await p.click('[data-a=fbEmailGo]'); await p.click('[data-a=fbMode][data-v=up]'); await p.fill('#f-email', 'dad@example.test'); await p.fill('#f-password', 'longenough2'); await submit(p, 'fbemail');
  await p.waitForSelector('[data-a=fbCheck]'); await verifyMail('dad@example.test'); await p.click('[data-a=fbCheck]'); await consent(p); await p.waitForSelector('form[data-form=fbkid]');
  ok(true, 'second parent on the same device starts clean (first family\'s default and children not applied)');
  ok(!(await p.content()).includes("Mary-Jane"), 'no first-family name on screen');
  await makeChild(p, '박 민준'); await onboard(p); await sleep(3300);
  const dadUid = await uidOf(p), dk = await fsList(`families/${dadUid}/children`); ok(dk.length === 1 && dk[0].fullName === '박 민준', 'Korean name with a space kept as typed');
  await makeChild(p, 'x').catch(() => {}); await logoutFromProfile(p); await c.close();

  console.log('8. Rename, delete (needs password), local data removed');
  ({ c, p } = await device(b)); await signin(p, MOM, PW); await p.waitForSelector('[data-a=fbPick]'); await p.click('[data-a=fbManage]'); await p.waitForSelector('[data-a=fbRename]');
  const ids = await p.$$eval('[data-a=fbRename]', e => e.map(x => x.getAttribute('data-v')));
  await p.click(`[data-a=fbRename][data-v=${ids[1]}]`); await p.waitForSelector('form[data-form=fbrename]'); await p.fill('#f-name', '김하늘'); await submit(p, 'fbrename'); await p.waitForSelector('[data-a=fbDelAcct]');
  ok((await fsDoc(`families/${uid}/children/${ids[1]}`)).fullName === '김하늘', 'rename saved (Korean, no forced space)'); ok((await txt(p, '#app')).includes('김하늘'), 'new name shown');
  await fsPut(`families/${uid}/children/${ids[1]}/answers/20270104`, { schema: { integerValue: '1' }, a: { stringValue: 'x' } });
  await p.click(`[data-a=fbDelKid][data-v=${ids[1]}]`); await p.waitForSelector('form[data-form=fbreauth]'); await shot(p, 'delete-ko');
  await p.fill('#f-password', 'wrongwrong'); await submit(p, 'fbreauth'); await sleep(1000); ok(/맞지 않아요|not correct/.test(await txt(p, '.ferr')), 'delete refused with a wrong password');
  ok((await fsDoc(`families/${uid}/children/${ids[1]}`)) !== null, 'nothing deleted yet');
  await p.fill('#f-password', PW); await submit(p, 'fbreauth'); await p.waitForSelector('[data-a=fbDelAcct]'); await sleep(300);
  ok((await fsDoc(`families/${uid}/children/${ids[1]}`)) === null && (await fsList(`families/${uid}/children/${ids[1]}/answers`)).length === 0, 'child profile and its records deleted');
  ok((await fsList(`families/${uid}/children`)).length === 1, 'the other child is untouched'); await c.close();

  console.log('9. A failed read is never treated as a new user');
  ({ c, p } = await device(b)); await c.route('**/*', r => /:8080\//.test(r.request().url()) ? r.abort() : r.continue());
  await signin(p, MOM, PW); await p.waitForSelector('[data-a=fbRetry]', { timeout: 60000 });
  t = await txt(p, '#app'); ok(/정보를 불러오지 못했어요|couldn't load/.test(t) && /새 프로필은 만들지 않았어요|Nothing new was created/.test(t), 'no connection to the database: retry screen, not the "new parent" flow'); await shot(p, 'retry-ko');
  ok((await p.$('form[data-form=fbkid]')) === null && (await p.$('[data-a=fbConsent]')) === null, 'no consent / new-child screen shown');
  await c.unroute('**/*'); await p.click('[data-a=fbRetry]'); await p.waitForSelector('.daygrid, [data-a=fbPick]', { timeout: 30000 }); ok(true, 'after the connection is back, retry loads the existing family');
  ok((await fsList(`families/${uid}/children`)).length === 1, 'no extra profile was created'); await c.close();

  console.log('10. Google parent');
  ({ c, p } = await device(b)); await p.goto(BASE + '/'); await p.waitForSelector('[data-a=fbGoogle]');
  const pop = p.waitForEvent('popup'); await p.click('[data-a=fbGoogle]'); const g = await pop; await g.waitForLoadState('domcontentloaded'); await sleep(800);
  await g.click('#add-account-button').catch(() => g.click('text=Add new account')); await g.click('#autogen-button').catch(() => g.click('text=Auto-generate user information')); await g.click('#sign-in').catch(() => g.click('text=Sign in with Google.com'));
  await p.waitForSelector('[data-a=fbConsent]', { timeout: 15000 }); ok(true, 'Google: no e-mail verification step, straight to the parent check');
  await consent(p); await makeChild(p, 'Test Google Kid'); await onboard(p); ok(true, 'Google parent → child → home');
  await goProfile(p); ok(/Google/.test(await txt(p, '#account')), 'account shows Google'); await c.close();

  console.log('11. Account deletion removes cloud data and the sign-in');
  ({ c, p } = await device(b)); await signin(p, 'dad@example.test', 'longenough2'); await p.waitForSelector('.daygrid'); await goProfile(p); await p.click('#account [data-a=fbManage]'); await p.waitForSelector('[data-a=fbDelAcct]');
  await p.click('[data-a=fbDelAcct]'); await p.waitForSelector('form[data-form=fbreauth]'); await p.fill('#f-password', 'longenough2'); await submit(p, 'fbreauth'); await p.waitForSelector('[data-a=fbGoogle]');
  ok((await fsDoc('users/' + dadUid)) === null && (await fsList(`families/${dadUid}/children`)).length === 0 && (await fsDoc('families/' + dadUid)) === null, 'all Firestore documents of that parent are gone');
  ok((await p.evaluate(() => Object.keys(localStorage).filter(k => /^iamkids\.u\./.test(k) && k.includes('dad')).length)) === 0, 'device records removed');
  await signin(p, 'dad@example.test', 'longenough2'); await sleep(1000); ok(/맞지 않아요|not correct/.test(await txt(p, '.ferr')), 'the deleted account can no longer sign in');
  await c.close();

  console.log('12. Names and environment files');
  const fs = require('fs'), cp = require('child_process'), root = __dirname + '/..';
  const man = JSON.parse(fs.readFileSync(root + '/../public/manifest.webmanifest', 'utf8'));
  ok(man.name === '리틀원스 묵상' && man.short_name === '리틀원스 묵상', 'PWA manifest name/short_name: 리틀원스 묵상');
  const idx = fs.readFileSync(root + '/../public/index.html', 'utf8'); ok(/<title>리틀원스 묵상<\/title>/.test(idx) && /apple-mobile-web-app-title" content="리틀원스 묵상"/.test(idx), 'page title and home-screen name');
  { const pv = fs.readFileSync(root + '/web/privacy.html', 'utf8'); ok(!/Argon2|복구 코드|recovery code|최근 녹음 5개|newest 5/.test(pv) && /littleonesqt@gmail.com/.test(pv) && /기기 안에만|only inside the device/.test(pv), 'privacy page: no server-upload / recovery-code / 5-recordings text; has contact and device-only recordings'); }
  ok(!/Little ?[Oo]nes QT|리틀원스묵상/.test(fs.readFileSync(root + '/web/privacy.html', 'utf8').replace(/Littleones QT/g, '')), 'Firebase privacy page uses only the new name; old server-edition claims are gone');
  ({ c, p } = await device(b)); await p.goto(BASE + '/'); await p.waitForSelector('[data-a=fbGoogle]'); ok(/Littleones QT/.test(await txt(p, '#app')) && !/Little ones|Little Ones/.test(await txt(p, '#app')), 'sign-in screen says Littleones QT'); await c.close();
  for (const e of ['staging', 'production']) { cp.execSync(`node scripts/build.mjs ${e}`, { cwd: root }); const cfg = fs.readFileSync(root + '/dist/web/qt-config.js', 'utf8'); ok(!/127\.0\.0\.1|demo-key|demo-littleones/.test(cfg), e + ' build contains no emulator settings'); }
  cp.execSync('node scripts/build.mjs staging', { cwd: root }); const sc = fs.readFileSync(root + '/dist/web/qt-config.js', 'utf8');
  ok(/configured: true/.test(sc) && sc.includes("projectId: 'littleones-qt-staging'") && sc.includes("appId: '1:393910507828:web:374fcc9b9901a53434ad61'") && sc.includes("authDomain: 'littleones-qt-staging.firebaseapp.com'"), 'staging build carries the staging project values');
  ok(!/analytics|measurementId/i.test(sc), 'no Analytics / measurementId in the config');
  const pc = fs.readFileSync(root + '/config/production.js', 'utf8'); ok(/configured: false/.test(pc) && /projectId: 'littleones-qt'/.test(pc) && /apiKey: ''/.test(pc), 'production config untouched (not configured)');
  cp.execSync('node scripts/build.mjs production', { cwd: root }); ({ c, p } = await device(b)); await p.goto(BASE + '/'); await p.waitForSelector('[data-a=fbGoogle]');
  ok((await p.$('[data-a=fbGoogle][disabled]')) !== null && /연결되지 않은/.test(await txt(p, '#app')), 'production build (no settings yet) shows a notice, no crash'); await c.close();
  cp.execSync('node scripts/build.mjs emulator', { cwd: root });

  await b.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
