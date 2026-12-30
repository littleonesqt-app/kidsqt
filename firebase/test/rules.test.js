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
const ok = (uid, email) => env.authenticatedContext(uid, { email, email_verified: true }).firestore();
const unv = (uid, email) => env.authenticatedContext(uid, { email, email_verified: false }).firestore();
const mom = () => ok('momUid', 'mom@example.test'), dad = () => ok('dadUid', 'dad@example.test');
const child = (o) => Object.assign({ schema: 1, fullName: 'Test Child', characterId: 'girl-1', designVersion: 1, createdAt: ST(), updatedAt: ST() }, o || {});
test.beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (c) => {
    const d = c.firestore(), now = new Date();
    for (const [u, e, n] of [['momUid', 'mom@example.test', 'Kim Hana'], ['dadUid', 'dad@example.test', '박 민준']]) {
      await setDoc(doc(d, 'users/' + u), { schema: 1, email: e, createdAt: now, locale: 'ko', consent: { privacyVersion: 'v1', acceptedAt: now } });
      await setDoc(doc(d, 'families/' + u), { schema: 1, ownerUid: u, createdAt: now });
      await setDoc(doc(d, `families/${u}/children/k1`), { schema: 1, fullName: n, characterId: 'boy-2', designVersion: 1, createdAt: now, updatedAt: now });
      await setDoc(doc(d, `families/${u}/children/k1/answers/20270104`), { schema: 1, a: 'x' });
      await setDoc(doc(d, `families/${u}/children/k1/state/main`), { schema: 1 });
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
  await assertFails(setDoc(doc(d, 'families/momUid/children/k1/answers/20270105'), { schema: 1 }));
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
  await assertSucceeds(setDoc(doc(d, 'families/momUid/children/k1/answers/20270105'), { schema: 1, a: 'y' }));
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
  await assertFails(setDoc(doc(d, 'families/momUid/children/k1/answers/20270104'), { schema: 1, a: 'hack' }));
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
  await assertFails(setDoc(doc(d, 'families/momUid/children/k1/answers/x'), { a: 1 })); // records need a schema number
  await assertFails(setDoc(doc(d, 'families/momUid/children/k1/secrets/x'), { schema: 1 })); // unknown collection
});
test('deleting a child and its records, then the account data (owner only)', async () => {
  const d = mom();
  await assertSucceeds(deleteDoc(doc(d, 'families/momUid/children/k1/answers/20270104')));
  await assertSucceeds(deleteDoc(doc(d, 'families/momUid/children/k1/state/main')));
  await assertSucceeds(deleteDoc(doc(d, 'families/momUid/children/k1')));
  await assertSucceeds(deleteDoc(doc(d, 'families/momUid')));
  await assertSucceeds(deleteDoc(doc(d, 'users/momUid')));
  await env.withSecurityRulesDisabled(async (c) => { assert(!(await getDoc(doc(c.firestore(), 'families/momUid/children/k1'))).exists()); });
});
function assert(c) { if (!c) throw new Error('assertion failed'); }
