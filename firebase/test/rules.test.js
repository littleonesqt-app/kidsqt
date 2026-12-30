/* Security Rules tests for firestore.rules / storage.rules — PREPARED in alpha.2, NOT YET RUN.
   They need the Firestore + Storage emulators (firebase-tools needs JDK 25+; not available in the build sandbox).
   Run on a machine with JDK 25:  npx firebase emulators:exec --only firestore,storage --project demo-littleones-qt "node --test test/rules.test.js" */
const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');
const { doc, getDoc, setDoc, updateDoc } = require('firebase/firestore');
const fs = require('fs'), path = require('path'), test = require('node:test');
let env;
test.before(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-littleones-qt', firestore: { rules: fs.readFileSync(path.join(__dirname, '..', 'firestore.rules'), 'utf8') } });
});
test.after(async () => { await env.cleanup(); });
test.beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (c) => {
    const d = c.firestore();
    await setDoc(doc(d, 'families/momUid'), { ownerUid: 'momUid' });
    await setDoc(doc(d, 'families/momUid/children/c1/state/main'), { schema: 1 });
    await setDoc(doc(d, 'families/dadUid'), { ownerUid: 'dadUid' });
    await setDoc(doc(d, 'families/dadUid/children/c9/state/main'), { schema: 1 });
    await setDoc(doc(d, 'users/momUid'), { schema: 1, email: 'm@x.com', createdAt: 1, locale: 'ko', consent: null });
  });
});
const as = (uid, extra) => env.authenticatedContext(uid, extra).firestore();
test('signed-out users read nothing', async () => { await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'families/momUid/children/c1/state/main'))); });
test('parent reads and writes own child data', async () => {
  await assertSucceeds(getDoc(doc(as('momUid'), 'families/momUid/children/c1/state/main')));
  await assertSucceeds(setDoc(doc(as('momUid'), 'families/momUid/children/c1/answers/20270101'), { a: 1 }));
});
test('another family cannot read or write', async () => {
  await assertFails(getDoc(doc(as('dadUid'), 'families/momUid/children/c1/state/main')));
  await assertFails(setDoc(doc(as('dadUid'), 'families/momUid/children/c1/answers/20270101'), { a: 1 }));
});
test('a parent cannot create a family for someone else', async () => { await assertFails(setDoc(doc(as('evilUid'), 'families/momUid2'), { ownerUid: 'evilUid' })); });
test('users/{uid}: own doc only; only consent and locale can change', async () => {
  await assertSucceeds(getDoc(doc(as('momUid'), 'users/momUid')));
  await assertFails(getDoc(doc(as('dadUid'), 'users/momUid')));
  await assertSucceeds(updateDoc(doc(as('momUid'), 'users/momUid'), { locale: 'en' }));
  await assertFails(updateDoc(doc(as('momUid'), 'users/momUid'), { email: 'other@x.com' }));
  await assertFails(updateDoc(doc(as('momUid'), 'users/momUid'), { admin: true }));
});
test('the admin claim cannot be self-granted through a document', async () => { await assertFails(setDoc(doc(as('momUid'), 'admin/roles'), { momUid: true })); });
