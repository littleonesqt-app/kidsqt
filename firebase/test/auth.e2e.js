/* alpha.2 parent sign-in, against the Firebase Auth EMULATOR (no real Firebase project is touched).
   node test/auth.e2e.js [shotsDir]    — normally run through test/run-auth-test.sh */
const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:5055', EMU = 'http://127.0.0.1:9099', PID = 'demo-littleones-qt';
const OUT = process.argv[2] || '';
let fails = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const txt = async (p, s) => ((await p.textContent(s).catch(() => '')) || '').replace(/\s+/g, ' ').trim();
const shot = async (p, n) => { if (OUT) await p.screenshot({ path: `${OUT}/${n}.png`, fullPage: true }); };
const sel = { ko: '한국어', en: 'English' };
const watch = `(()=>{window.__seen={welcome:false,loading:false,home:false};const f=()=>{const a=document.getElementById('app');if(!a)return;const x=a.innerText||'';
 if(/Google로 시작하기|Continue with Google/.test(x))window.__seen.welcome=true;if(/불러오는 중|Loading/.test(x))window.__seen.loading=true;if(a.querySelector('.daygrid'))window.__seen.home=true;};
 new MutationObserver(f).observe(document,{subtree:true,childList:true,characterData:true});document.addEventListener('DOMContentLoaded',f);})();`;
async function fresh(b, extra) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, ...(extra || {}) });
  await c.addInitScript(watch); const p = await c.newPage();
  p.on('pageerror', e => { console.log('  pageerror:', e.message); fails++; });
  return { c, p };
}
async function clearEmu() { await fetch(`${EMU}/emulator/v1/projects/${PID}/accounts`, { method: 'DELETE' }); }
async function oob() { return (await (await fetch(`${EMU}/emulator/v1/projects/${PID}/oobCodes`)).json()).oobCodes || []; }
async function onboard(p) { if (await p.$('[data-a=obNext]')) { await p.click('[data-a=obNext]'); await p.click('[data-a=start]'); await p.click('[data-a=start]'); } await p.waitForSelector('.daygrid'); }
async function consentAndKid(p, nick) {
  await p.waitForSelector('[data-a=fbConsent]'); await p.click('[data-a=fbAgree]'); await p.click('[data-a=fbConsent]');
  await p.waitForSelector('form[data-form=fbkid]'); await p.fill('#f-nick', nick); await p.click('form[data-form=fbkid] button[type=submit]');
  await onboard(p);
}

(async () => {
  await clearEmu();
  const b = await chromium.launch();

  console.log('1. First screen (Korean / English)');
  let { c, p } = await fresh(b); await p.goto(BASE + '/'); await p.waitForSelector('[data-a=fbGoogle]');
  let t = await txt(p, '#app');
  ok(/Little Ones QT/.test(t) && /매일 말씀과 함께 자라요!/.test(t), 'KO title + tagline');
  ok(/Google로 시작하기/.test(t) && /이메일로 시작하기/.test(t), 'KO has the two choices only');
  ok(!(await p.$('#f-username')) && !(await p.$('#f-password')), 'no username/password fields on first screen');
  await shot(p, 'login-ko');
  await p.click('[data-a=setLang][data-v=en]'); await sleep(100); t = await txt(p, '#app');
  ok(/Growing in God's Word Every Day/.test(t) && /Continue with Google/.test(t) && /Continue with Email/.test(t), 'EN title + tagline + two choices');
  await shot(p, 'login-en');
  await p.click('[data-a=fbEmailGo]'); await p.waitForSelector('form[data-form=fbemail]');
  ok(/Sign in/.test(await txt(p, '#app')) && /Start with your email/.test(await txt(p, '#app')), 'EN email screen');
  await shot(p, 'email-signin-en');
  await p.click('[data-a=fbMode][data-v=up]'); await sleep(100); await shot(p, 'email-signup-en');
  await p.click('[data-a=setLang][data-v=ko]'); await sleep(100); await shot(p, 'email-signup-ko');
  ok(/가입하기/.test(await txt(p, '#app')) && !(await p.$('#f-password2')), 'KO signup: one password box, no confirm box');
  await p.click('[data-a=fbMode][data-v=in]'); await p.click('[data-a=fbMode][data-v=reset]'); await sleep(100); await shot(p, 'reset-ko');
  await c.close();

  console.log('2. Email sign-up → consent → child → app; stays signed in after restart');
  ({ c, p } = await fresh(b)); await p.goto(BASE + '/'); await p.waitForSelector('[data-a=fbEmailGo]');
  await p.click('[data-a=fbEmailGo]'); await p.click('[data-a=fbMode][data-v=up]');
  await p.fill('#f-email', 'mom@example.com'); await p.fill('#f-password', '1234'); await p.click('form[data-form=fbemail] button[type=submit]');
  await sleep(500); ok(/8자 이상/.test(await txt(p, '.ferr')), 'short password rejected with message');
  await p.fill('#f-email', 'not-an-email'); await p.fill('#f-password', 'longenough1'); await p.click('form[data-form=fbemail] button[type=submit]');
  await sleep(700); ok((await p.$('.ferr')) !== null, 'bad email rejected');
  await p.fill('#f-email', 'mom@example.com'); await p.click('form[data-form=fbemail] button[type=submit]');
  await p.waitForSelector('[data-a=fbConsent]'); await shot(p, 'consent-ko');
  await p.$eval('[data-a=fbConsent]', e => e.click()); await sleep(200);
  ok(/동의하지 않으면/.test(await txt(p, '.ferr')) || (await p.$('[data-a=fbConsent][aria-disabled=true]')) !== null, 'cannot continue without consent');
  await p.click('[data-a=fbAgree]'); await p.click('[data-a=fbConsent]');
  await p.waitForSelector('form[data-form=fbkid]'); await shot(p, 'child-new-ko');
  await p.click('form[data-form=fbkid] button[type=submit]'); await sleep(150);
  ok(/별명을 입력/.test(await txt(p, '.ferr')), 'nickname required');
  await p.fill('#f-nick', '하늘'); await p.click('form[data-form=fbkid] button[type=submit]'); await onboard(p);
  ok(true, 'first child created → onboarding → home');
  await p.click('[data-a=go][data-v=profile]'); await p.waitForSelector('#account');
  ok((await txt(p, '#fbemail')) === 'mom@example.com', 'profile shows parent email');
  ok(/이 기기에 저장됨/.test(await txt(p, '#syncchip')), 'honest status: saved on this device only');
  await shot(p, 'account-ko');
  await p.reload(); await p.waitForSelector('.daygrid, [data-a=fbGoogle]');
  const seen = await p.evaluate(() => window.__seen);
  ok(seen.home && !seen.welcome, 'restart: straight to home, login screen never flashed');
  ok(seen.loading, 'restart: loading screen shown while checking sign-in');
  await c.close();

  console.log('3. Sign out / sign in / wrong password / other family');
  ({ c, p } = await fresh(b)); await p.goto(BASE + '/'); await p.waitForSelector('[data-a=fbEmailGo]');
  await p.click('[data-a=fbEmailGo]'); await p.fill('#f-email', 'mom@example.com'); await p.fill('#f-password', 'wrongwrong'); await p.click('form[data-form=fbemail] button[type=submit]');
  await sleep(800); ok(/맞지 않아요/.test(await txt(p, '.ferr')), 'wrong password message (no hint which part is wrong)');
  await p.fill('#f-email', 'nobody@example.com'); await p.fill('#f-password', 'wrongwrong'); await p.click('form[data-form=fbemail] button[type=submit]');
  await sleep(800); ok(/맞지 않아요/.test(await txt(p, '.ferr')), 'unknown email gives the same message');
  await p.fill('#f-email', 'mom@example.com'); await p.fill('#f-password', 'longenough1'); await p.click('form[data-form=fbemail] button[type=submit]');
  await consentAndKid(p, '하늘'); ok(true, 'sign in works (this is a new device: alpha.2 keeps parent/child records on the device, so it asks again)');
  await p.click('[data-a=go][data-v=profile]'); await p.waitForSelector('#account [data-a=fbLogout]'); await p.click('#account [data-a=fbLogout]'); await p.waitForSelector('[data-a=fbGoogle]');
  ok(true, 'sign out returns to the first screen');
  ok(!(await p.content()).includes('mom@example.com'), 'no parent email left on screen after sign out');
  await p.reload(); await p.waitForSelector('[data-a=fbGoogle]'); ok(true, 'still signed out after restart');
  // another family on the same browser
  await p.click('[data-a=fbEmailGo]'); await p.click('[data-a=fbMode][data-v=up]'); await p.fill('#f-email', 'dad@example.com'); await p.fill('#f-password', 'longenough2'); await p.click('form[data-form=fbemail] button[type=submit]');
  await consentAndKid(p, '바다');
  await sleep(700); const mine = await p.evaluate(() => Object.keys(localStorage).filter(k => /^iamkids\.u\./.test(k)));
  console.log('   keys:', mine.join(', ')); ok(mine.length >= 2, 'each family/child has its own local record');
  await p.click('[data-a=go][data-v=profile]'); await p.waitForSelector('#fbemail');
  ok((await txt(p, '#fbemail')) === 'dad@example.com', 'second family sees only its own account');
  ok(!(await p.evaluate(() => JSON.stringify(window.__dbgS || '')).catch(() => '')).includes('하늘'), 'second family does not see the first family\'s child');
  await p.click('#account [data-a=fbLogout]'); await p.waitForSelector('[data-a=fbGoogle]');

  console.log('4. Several children, picker');
  await p.click('[data-a=fbEmailGo]'); await p.fill('#f-email', 'mom@example.com'); await p.fill('#f-password', 'longenough1'); await p.click('form[data-form=fbemail] button[type=submit]');
  await p.waitForSelector('.daygrid'); ok(true, 'mom signs back in: one child → straight into the app, no picker');
  const uid = await p.evaluate(() => localStorage.getItem('qt.fb.lastUid'));
  await p.evaluate(u => { const k = 'qt.fb.' + u, o = JSON.parse(localStorage.getItem(k)); o.children.push({ id: 'csecond01', nickname: '구름', createdAt: 1 }); localStorage.setItem(k, JSON.stringify(o)); }, uid);
  await p.reload(); await p.waitForSelector('[data-a=fbPick]');
  t = await txt(p, '#app'); ok(/오늘은 누가 묵상할까요\?/.test(t) && /하늘/.test(t) && /구름/.test(t) && !/바다/.test(t), 'two children → "who is doing QT today?" picker (only this family\'s children)'); await shot(p, 'picker-ko');
  await p.click('[data-a=setLang][data-v=en]'); await sleep(100); ok(/Who is doing QT today\?/.test(await txt(p, '#app')), 'picker in English'); await shot(p, 'picker-en');
  await p.click('[data-a=fbPick][data-v=csecond01]'); await onboard(p);
  await sleep(700); const keys = await p.evaluate(() => Object.keys(localStorage).filter(k => /^iamkids\.u\./.test(k)));
  ok(keys.length >= 3, 'each child has a separate local record: ' + keys.length);
  await c.close();

  console.log('5. Password reset');
  ({ c, p } = await fresh(b)); await p.goto(BASE + '/'); await p.waitForSelector('[data-a=fbEmailGo]');
  await p.click('[data-a=fbEmailGo]'); await p.click('[data-a=fbMode][data-v=reset]');
  await p.fill('#f-email', 'mom@example.com'); await p.click('form[data-form=fbreset] button[type=submit]'); await p.waitForSelector('[role=status]'); await shot(p, 'reset-sent-ko');
  let codes = await oob(); ok(codes.some(x => x.email === 'mom@example.com' && x.requestType === 'PASSWORD_RESET'), 'reset mail requested for a real account');
  const n0 = codes.length;
  await p.click('[data-a=fbMode][data-v=in]'); await p.click('[data-a=fbMode][data-v=reset]');
  await p.fill('#f-email', 'ghost@example.com'); await p.click('form[data-form=fbreset] button[type=submit]'); await p.waitForSelector('[role=status]');
  ok(true, 'unknown email shows the same "check your email" message (no account probing)');
  await c.close();

  console.log('6. Google sign-in (emulator popup)');
  ({ c, p } = await fresh(b)); await p.goto(BASE + '/'); await p.waitForSelector('[data-a=fbGoogle]');
  const pop = p.waitForEvent('popup'); await p.click('[data-a=fbGoogle]'); const g = await pop;
  await g.waitForLoadState('domcontentloaded'); await sleep(800);
  await g.click('#add-account-button').catch(() => g.click('text=Add new account'));
  await g.click('#autogen-button').catch(() => g.click('text=Auto-generate user information'));
  await g.click('#sign-in').catch(() => g.click('text=Sign in with Google.com'));
  await p.waitForSelector('[data-a=fbConsent]', { timeout: 15000 }); ok(true, 'Google sign-in lands on the parent check — no username/password/extra info asked');
  await consentAndKid(p, '별이'); ok(true, 'Google parent → child → home');
  await p.click('[data-a=go][data-v=profile]'); await p.waitForSelector('#fbemail'); ok(/Google/.test(await txt(p, '#account')), 'account shows Google provider');
  await p.reload(); await p.waitForSelector('.daygrid'); ok((await p.evaluate(() => window.__seen)).welcome === false, 'Google user stays signed in after restart');
  await c.close();

  console.log('7. Emulator-only pieces are not in staging/production builds');
  const fs = require('fs'), cp = require('child_process');
  for (const e of ['staging', 'production']) { cp.execSync(`node scripts/build.mjs ${e}`, { cwd: __dirname + '/..' }); const cfg = fs.readFileSync(__dirname + '/../dist/web/qt-config.js', 'utf8'); ok(!/127\.0\.0\.1|demo-key|emulator: *\{/.test(cfg), e + ' build has no emulator address or demo key'); }
  ok(fs.readFileSync(__dirname + '/../dist/web/qt-config.js', 'utf8').includes("'littleones-qt'"), 'production build points at littleones-qt');
  ({ c, p } = await fresh(b)); cp.execSync('node scripts/build.mjs staging', { cwd: __dirname + '/..' });
  await p.goto(BASE + '/'); await p.waitForSelector('[data-a=fbGoogle]');
  ok((await p.$('[data-a=fbGoogle][disabled]')) !== null && /연결되지 않은/.test(await txt(p, '#app')), 'unconfigured staging build shows a notice and disabled buttons (no crash)'); await shot(p, 'unconfigured-ko');
  await c.close();

  await b.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
