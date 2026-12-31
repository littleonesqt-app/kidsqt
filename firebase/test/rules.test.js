/* Firestore Security Rules tests (Firestore emulator). Fictional users and child names only.
   Run: npx firebase emulators:exec --only firestore --project demo-littleones-qt "node --test test/rules.test.js"
   (the emulator needs Java 21+; see README) */
const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');
const { doc, getDoc, getDocs, collection, setDoc, updateDoc, deleteDoc, serverTimestamp } = require('firebase/firestore');
const fs = require('fs'), path = require('path'), test = require('node:test');
let env;
const ST = serverTimestamp;
test.before(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-littleones-qt', firestore: { rules: fs.readFileSync(path.join(__dirname, '..', 'firestore.rules'), 'utf8'), host: '127.0.0.1', port: 8080 } });
});
test.after(async () => { await env.cleanup(); });
const nowS = () => Math.floor(Date.now() / 1000);
const ok = (uid, email) => env.authenticatedContext(uid, { email, email_verified: true, auth_time: nowS() }).firestore();
const stale = (uid, email) => env.authenticatedContext(uid, { email, email_verified: true, auth_time: nowS() - 3600 }).firestore(); // signed in an hour ago
const unv = (uid, email) => env.authenticatedContext(uid, { email, email_verified: false }).firestore();
const mom = () => ok('momUid', 'mom@example.test'), dad = () => ok('dadUid', 'dad@example.test');
const A = (o) => Object.assign({ schema: 1, u: ST() }, o || {});
const child = (o) => Object.assign({ schema: 1, fullName: 'Test Child', characterId: 'girl-1', designVersion: 1, createdAt: ST(), updatedAt: ST() }, o || {});
test.beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (c) => {
    const d = c.firestore(), now = new Date();
    for (const [u, e, n] of [['momUid', 'mom@example.test', 'Kim Hana'], ['dadUid', 'dad@example.test', '박 민준']]) {
      await setDoc(doc(d, 'users/' + u), { schema: 1, email: e, createdAt: now, locale: 'ko', consent: { privacyVersion: 'v1', acceptedAt: now } });
      await setDoc(doc(d, 'families/' + u), { schema: 1, ownerUid: u, createdAt: now });
      await setDoc(doc(d, `families/${u}/children/k1`), { schema: 1, fullName: n, characterId: 'boy-2', designVersion: 1, createdAt: now, updatedAt: now });
      await setDoc(doc(d, `families/${u}/children/k1/answers/20270104`), { schema: 1, u: now, q0: { v: 'x', t: 1 } });
      await setDoc(doc(d, `families/${u}/children/k1/state/main`), { schema: 1, u: now });
    }
  });
});

test('signed-out users: everything blocked', async () => {
  const d = env.unauthenticatedContext().firestore();
  await assertFails(getDoc(doc(d, 'users/momUid')));
  await assertFails(getDoc(doc(d, 'families/momUid/children/k1')));
  await assertFails(getDocs(collection(d, 'families/momUid/children')));
  await assertFails(setDoc(doc(d, 'families/momUid/children/k2'), child()));
});
test('unverified e-mail: protected data blocked (read, write, create)', async () => {
  const d = unv('momUid', 'mom@example.test');
  await assertFails(getDoc(doc(d, 'users/momUid')));
  await assertFails(getDocs(collection(d, 'families/momUid/children')));
  await assertFails(setDoc(doc(d, 'families/momUid/children/k2'), child()));
  await assertFails(setDoc(doc(d, 'families/momUid/children/k1/answers/20270105'), A({ q0: { v: 'y', t: Date.now() } })));
  const n = unv('newUid', 'new@example.test');
  await assertFails(setDoc(doc(n, 'users/newUid'), { schema: 1, email: 'new@example.test', createdAt: ST(), locale: 'ko' }));
  await assertFails(setDoc(doc(n, 'families/newUid'), { schema: 1, ownerUid: 'newUid', createdAt: ST() }));
});
test('parent: own account, family, children, records', async () => {
  const d = mom();
  await assertSucceeds(getDoc(doc(d, 'users/momUid')));
  await assertSucceeds(getDocs(collection(d, 'families/momUid/children')));
  await assertSucceeds(setDoc(doc(d, 'families/momUid/children/k2'), child({ fullName: "Mary-Jane O'Neil" })));
  await assertSucceeds(setDoc(doc(d, 'families/momUid/children/k3'), child({ fullName: '김 하늘' })));
  await assertSucceeds(setDoc(doc(d, 'families/momUid/children/k4'), child({ fullName: 'Test Child' }))); // same name allowed
  await assertSucceeds(updateDoc(doc(d, 'families/momUid/children/k2'), { fullName: 'New Name', updatedAt: ST() }));
  await assertSucceeds(setDoc(doc(d, 'families/momUid/children/k1/answers/20270105'), A({ q0: { v: 'y', t: Date.now() } })));
});
test('new parent can create users + family docs with consent', async () => {
  const d = ok('newUid', 'new@example.test');
  await assertSucceeds(setDoc(doc(d, 'users/newUid'), { schema: 1, email: 'new@example.test', createdAt: ST(), locale: 'en', consent: { privacyVersion: 'v1', acceptedAt: ST() } }));
  await assertSucceeds(setDoc(doc(d, 'families/newUid'), { schema: 1, ownerUid: 'newUid', createdAt: ST() }));
});
test('another family: cannot read, write or delete anything of mine', async () => {
  const d = dad();
  for (const p of ['users/momUid', 'families/momUid', 'families/momUid/children/k1', 'families/momUid/children/k1/answers/20270104', 'families/momUid/children/k1/state/main']) await assertFails(getDoc(doc(d, p)));
  await assertFails(getDocs(collection(d, 'families/momUid/children')));
  await assertFails(setDoc(doc(d, 'families/momUid/children/k9'), child()));
  await assertFails(setDoc(doc(d, 'families/momUid/children/k1/answers/20270104'), A({ q0: { v: 'hack', t: Date.now() } })));
  await assertFails(updateDoc(doc(d, 'families/momUid/children/k1'), { fullName: 'Hacked', updatedAt: ST() }));
  await assertFails(deleteDoc(doc(d, 'families/momUid/children/k1')));
  await assertFails(deleteDoc(doc(d, 'families/momUid/children/k1/answers/20270104')));
  await assertFails(deleteDoc(doc(d, 'families/momUid')));
  await assertFails(deleteDoc(doc(d, 'users/momUid')));
  await assertFails(updateDoc(doc(d, 'users/momUid'), { locale: 'en' }));
});
test('family owner cannot be changed or faked', async () => {
  await assertFails(updateDoc(doc(mom(), 'families/momUid'), { ownerUid: 'dadUid' }));
  await assertFails(setDoc(doc(ok('evilUid', 'e@example.test'), 'families/momUid2'), { schema: 1, ownerUid: 'evilUid', createdAt: ST() }));
  await assertFails(setDoc(doc(ok('evilUid', 'e@example.test'), 'families/evilUid'), { schema: 1, ownerUid: 'momUid', createdAt: ST() }));
});
test('admin cannot be self-granted; an admin claim does not open other families', async () => {
  await assertFails(setDoc(doc(mom(), 'admin/roles'), { momUid: true }));
  await assertFails(updateDoc(doc(mom(), 'users/momUid'), { admin: true }));
  await assertFails(updateDoc(doc(mom(), 'users/momUid'), { isAdmin: true, locale: 'ko' }));
  const a = env.authenticatedContext('adminUid', { email: 'a@example.test', email_verified: true, admin: true }).firestore();
  await assertFails(getDoc(doc(a, 'families/momUid/children/k1')));
});
test('users doc: only locale/consent change; email and createdAt are fixed', async () => {
  const d = mom();
  await assertSucceeds(updateDoc(doc(d, 'users/momUid'), { locale: 'en' }));
  await assertSucceeds(updateDoc(doc(d, 'users/momUid'), { consent: { privacyVersion: 'v2', acceptedAt: ST() } }));
  await assertFails(updateDoc(doc(d, 'users/momUid'), { email: 'other@example.test' }));
  await assertFails(updateDoc(doc(d, 'users/momUid'), { createdAt: new Date() }));
  await assertFails(updateDoc(doc(d, 'users/momUid'), { locale: 'fr' }));
  await assertFails(updateDoc(doc(d, 'users/momUid'), { consent: { privacyVersion: 'v2', acceptedAt: new Date(2020, 1, 1) } }));
  await assertFails(updateDoc(doc(d, 'users/momUid'), { consent: { privacyVersion: 'v2', acceptedAt: ST(), voice: { ok: true } } }));
});
test('disallowed fields and types on a child are rejected', async () => {
  const d = mom(), p = 'families/momUid/children/bad';
  await assertFails(setDoc(doc(d, p), child({ isAdmin: true })));
  await assertFails(setDoc(doc(d, p), child({ fullName: '' })));
  await assertFails(setDoc(doc(d, p), child({ fullName: 'x'.repeat(61) })));
  await assertFails(setDoc(doc(d, p), child({ fullName: 123 })));
  await assertFails(setDoc(doc(d, p), child({ designVersion: '1' })));
  await assertFails(setDoc(doc(d, p), child({ schema: 2 })));
  await assertFails(setDoc(doc(d, p), child({ look: 'text' })));
  await assertFails(setDoc(doc(d, p), child({ onboarded: 'yes' })));
  await assertFails(setDoc(doc(d, p), child({ createdAt: new Date(2000, 1, 1) })));
  await assertFails(updateDoc(doc(d, 'families/momUid/children/k1'), { createdAt: new Date(), updatedAt: ST() }));
  await assertFails(updateDoc(doc(d, 'families/momUid/children/k1'), { role: 'teacher', updatedAt: ST() }));
  await assertFails(setDoc(doc(d, 'families/momUid/children/k1/answers/x'), { a: 1 })); // records need the exact shape
  await assertFails(setDoc(doc(d, 'families/momUid/children/k1/secrets/x'), { schema: 1 })); // unknown collection
});
test('deleting a child and its records, then the account data (owner only, recent sign-in)', async () => {
  const d = mom();
  await assertSucceeds(deleteDoc(doc(d, 'families/momUid/children/k1/answers/20270104')));
  await assertSucceeds(deleteDoc(doc(d, 'families/momUid/children/k1/state/main')));
  await assertSucceeds(deleteDoc(doc(d, 'families/momUid/children/k1')));
  await assertSucceeds(deleteDoc(doc(d, 'families/momUid')));
  await assertSucceeds(deleteDoc(doc(d, 'users/momUid')));
  await env.withSecurityRulesDisabled(async (c) => { assert(!(await getDoc(doc(c.firestore(), 'families/momUid/children/k1'))).exists()); });
});
function assert(c) { if (!c) throw new Error('assertion failed'); }


/* ================= alpha.4: progress records ================= */
const K = 'families/momUid/children/k1/';
const T = () => Date.now();
const day = (o) => A(Object.assign({ done: true, dt: T() }, o || {}));
test('alpha.4 valid records of every kind are accepted', async () => {
  const d = mom();
  await assertSucceeds(setDoc(doc(d, K + 'days/20270104'), day({ bible: { v: { id: 'b32', p: 3 }, t: T() }, bd: true })));
  await assertSucceeds(setDoc(doc(d, K + 'answers/20270104'), A({ q0: { v: 'a', t: T() }, q1: { v: ['x', 'y'], t: T() }, q2: { v: null, t: T() } })));
  await assertSucceeds(setDoc(doc(d, K + 'notes/20270104'), A({ tx: { v: 'thanks', t: T() }, md: { v: 'hand', t: T() }, stk: { kind: 'mon', at: T() } })));
  await assertSucceeds(setDoc(doc(d, K + 'ink/n-20270104'), A({ j: '[]', t: T() })));
  await assertSucceeds(setDoc(doc(d, K + 'ink/q-20270104-3'), A({ j: '[{"c":"#000000","w":0.01,"p":[1,2,3]}]', t: T() })));
  await assertSucceeds(setDoc(doc(d, K + 'memory/20270108'), A({ done: true, stk: { kind: 'mem', at: T() } })));
  await assertSucceeds(setDoc(doc(d, K + 'gifts/20270104'), A({ items: ['shirt-a'], at: T(), dev: 'dev1' })));
  await assertSucceeds(setDoc(doc(d, K + 'state/main'), A({ unlocked: ['starter', 'x'], flip: { v: false, t: T() } })));
});
test('alpha.4 disallowed fields, bad types, bad ids and oversize are rejected', async () => {
  const d = mom();
  await assertFails(setDoc(doc(d, K + 'answers/20270104'), A({ q0: { v: 'a', t: T() }, extra: 1 })));
  await assertFails(setDoc(doc(d, K + 'answers/20270104'), A({ q16: { v: 'a', t: T() } })));
  await assertFails(setDoc(doc(d, K + 'answers/20270104'), A({ q0: { v: 'x'.repeat(1001), t: T() } })));
  await assertFails(setDoc(doc(d, K + 'answers/20270104'), A({ q0: { v: 5, t: T() } })));
  await assertFails(setDoc(doc(d, K + 'answers/20270104'), A({ q0: { v: 'a', t: 'now' } })));
  await assertFails(setDoc(doc(d, K + 'answers/20270104'), A({ q0: { v: 'a', t: T() + 3600000 * 5 } }))); // clock far in the future
  await assertFails(setDoc(doc(d, K + 'answers/20270104'), { schema: 1, u: new Date(2020, 1, 1), q0: { v: 'a', t: T() } })); // u must be server time
  await assertFails(setDoc(doc(d, K + 'answers/20270104'), { u: ST(), q0: { v: 'a', t: T() } })); // schema missing
  for (const id of ['2027-01-04', '20271304', '20270132', '2027010', 'abc', '19990101']) await assertFails(setDoc(doc(d, K + 'answers/' + id), A({ q0: { v: 'a', t: T() } })));
  await assertFails(setDoc(doc(d, K + 'days/20270104'), day({ done: false })));
  await assertFails(setDoc(doc(d, K + 'days/20270104'), day({ bible: { v: { id: 'b', p: 'x' }, t: T() } })));
  await assertFails(setDoc(doc(d, K + 'notes/20270104'), A({ md: { v: 'voice', t: T() } })));
  await assertFails(setDoc(doc(d, K + 'notes/20270104'), A({ tx: { v: 'y'.repeat(1001), t: T() } })));
  await assertFails(setDoc(doc(d, K + 'ink/n-20270104'), A({ j: 'x'.repeat(900001), t: T() })));
  await assertFails(setDoc(doc(d, K + 'ink/bad-id'), A({ j: '[]', t: T() })));
  await assertFails(setDoc(doc(d, K + 'ink/q-20270104-123'), A({ j: '[]', t: T() })));
  await assertFails(setDoc(doc(d, K + 'memory/20270108'), A({ done: false })));
  await assertFails(setDoc(doc(d, K + 'memory/20270108'), A({ stk: { kind: 'fri', at: T() } })));
  await assertFails(setDoc(doc(d, K + 'state/other'), A({})));
  await assertFails(setDoc(doc(d, K + 'state/main'), A({ unlocked: new Array(401).fill('a') })));
  await assertFails(setDoc(doc(d, K + 'recordings/20270108'), A({ blob: 'audio' }))); // no audio collection exists
  await assertFails(setDoc(doc(d, K + 'memory/20270108'), A({ done: true, audio: 'data:audio/webm;base64,AAAA' })));
});
test('alpha.4 rewards: finished days and unlocked items cannot go backwards; a gift is claimed once', async () => {
  const d = mom();
  await assertSucceeds(setDoc(doc(d, K + 'days/20270104'), day()));
  await assertFails(setDoc(doc(d, K + 'days/20270104'), A({ bd: true }))); // would drop "done"
  await assertFails(setDoc(doc(d, K + 'days/20270104'), day({ dt: T() + 5 }))); // the finish time is fixed
  await assertSucceeds(setDoc(doc(d, K + 'state/main'), A({ unlocked: ['starter', 'a', 'b'] })));
  await assertFails(setDoc(doc(d, K + 'state/main'), A({ unlocked: ['starter', 'a'] }))); // item removed
  await assertSucceeds(setDoc(doc(d, K + 'state/main'), A({ unlocked: ['starter', 'a', 'b', 'c'] })));
  await assertSucceeds(setDoc(doc(d, K + 'notes/20270104'), A({ stk: { kind: 'mon', at: 1000 } })));
  await assertFails(setDoc(doc(d, K + 'notes/20270104'), A({ stk: { kind: 'mon', at: 2000 } }))); // sticker fixed once earned
  await assertFails(setDoc(doc(d, K + 'notes/20270104'), A({ tx: { v: 'a', t: T() } }))); // would drop the sticker
  await assertSucceeds(setDoc(doc(d, K + 'gifts/20270104'), A({ items: ['p1'], at: T(), dev: 'devA' })));
  await assertFails(setDoc(doc(d, K + 'gifts/20270104'), A({ items: ['p2'], at: T(), dev: 'devB' }))); // second device: already claimed
  await assertFails(updateDoc(doc(d, K + 'gifts/20270104'), { items: ['p2'], u: ST() }));
  await assertFails(setDoc(doc(d, K + 'gifts/20270105'), A({ items: [], at: T(), dev: 'x' })));
  await assertFails(setDoc(doc(d, K + 'gifts/20270105'), A({ items: ['p'], at: T(), dev: 'x', extra: 1 })));
});
test('alpha.4 two devices: different questions merge, same question is a last-writer overwrite of that one field', async () => {
  const d = mom(), ref = doc(d, K + 'answers/20270106');
  await assertSucceeds(setDoc(ref, A({ q0: { v: 'phone', t: 100 } })));
  await assertSucceeds(setDoc(ref, A({ q0: { v: 'phone', t: 100 }, q1: { v: 'tablet', t: 200 } })));
  const s = (await getDoc(ref)).data();
  if (s.q0.v !== 'phone' || s.q1.v !== 'tablet') throw new Error('merge lost a question');
});
test('alpha.4 records: no child, deleted child, other family, stale sign-in', async () => {
  const d = mom();
  await assertFails(setDoc(doc(d, 'families/momUid/children/ghost/answers/20270104'), A({ q0: { v: 'a', t: T() } }))); // child does not exist
  await assertFails(setDoc(doc(dad(), K + 'answers/20270104'), A({ q0: { v: 'a', t: T() } })));
  await assertFails(setDoc(doc(dad(), K + 'gifts/20270110'), A({ items: ['p'], at: T(), dev: 'x' })));
  // marking a profile as being deleted needs a recent sign-in
  await assertFails(updateDoc(doc(stale('momUid', 'mom@example.test'), 'families/momUid/children/k1'), { deleting: true }));
  await assertSucceeds(updateDoc(doc(d, 'families/momUid/children/k1'), { deleting: true }));
  // a stale device (offline queue) can no longer write into the deleted profile
  await assertFails(setDoc(doc(d, K + 'answers/20270107'), A({ q0: { v: 'late', t: T() } })));
  await assertFails(setDoc(doc(d, K + 'gifts/20270111'), A({ items: ['p'], at: T(), dev: 'x' })));
  await assertFails(updateDoc(doc(d, 'families/momUid/children/k1'), { fullName: 'Back Again', updatedAt: ST() }));
  // cleanup is still possible
  await assertSucceeds(deleteDoc(doc(d, K + 'answers/20270104')));
});
test('alpha.4 delete operations need a recent sign-in (server side)', async () => {
  const s = stale('momUid', 'mom@example.test');
  await assertFails(deleteDoc(doc(s, K + 'answers/20270104')));
  await assertFails(deleteDoc(doc(s, 'families/momUid/children/k1')));
  await assertFails(deleteDoc(doc(s, 'families/momUid')));
  await assertFails(deleteDoc(doc(s, 'users/momUid')));
  await assertFails(updateDoc(doc(s, 'families/momUid'), { deleting: true }));
  // normal saving does not need it
  await assertSucceeds(setDoc(doc(s, K + 'answers/20270112'), A({ q0: { v: 'ok', t: T() } })));
  await assertSucceeds(updateDoc(doc(s, 'families/momUid/children/k1'), { fullName: 'Renamed', updatedAt: ST() }));
  await assertSucceeds(updateDoc(doc(s, 'users/momUid'), { locale: 'en' }));
  const f = mom();
  await assertFails(updateDoc(doc(f, 'families/momUid'), { deleting: false }));
  await assertFails(updateDoc(doc(f, 'families/momUid'), { ownerUid: 'x', deleting: true }));
  await assertSucceeds(updateDoc(doc(f, 'families/momUid'), { deleting: true }));
});
test('alpha.4 consent and family state decide whether a profile or record can be created', async () => {
  const n = ok('newUid', 'new@example.test');
  await env.withSecurityRulesDisabled(async (c) => {
    const d = c.firestore(), now = new Date();
    await setDoc(doc(d, 'users/newUid'), { schema: 1, email: 'new@example.test', createdAt: now, locale: 'ko' }); // no consent yet
    await setDoc(doc(d, 'families/newUid'), { schema: 1, ownerUid: 'newUid', createdAt: now });
  });
  await assertFails(setDoc(doc(n, 'families/newUid/children/c1'), child())); // no consent -> no profile
  await env.withSecurityRulesDisabled(async (c) => { await updateDoc(doc(c.firestore(), 'users/newUid'), { consent: { privacyVersion: 'v1', acceptedAt: new Date() } }); });
  await assertSucceeds(setDoc(doc(n, 'families/newUid/children/c1'), child()));
  await assertSucceeds(setDoc(doc(n, 'families/newUid/children/c1/days/20270104'), day()));
  await assertSucceeds(updateDoc(doc(n, 'families/newUid'), { deleting: true }));
  await assertFails(setDoc(doc(n, 'families/newUid/children/c2'), child())); // account is being deleted
});
