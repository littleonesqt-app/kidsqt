/* Littleones QT — cloud data (Cloud Firestore). UI-free. Exposes window.QTData.
   No real-time listeners (cost): every read is a one-time get. No Storage, no Functions.
   Child full names are only ever stored as a field value — never in document ids, paths, logs or URLs. */
import {
  doc, collection, getDoc, getDocs, getDocFromServer, getDocsFromServer, setDoc, updateDoc, deleteDoc,
  writeBatch, serverTimestamp
} from 'firebase/firestore';
import { configured, getDb } from './core.js';

const SUBS = ['state', 'days', 'answers', 'notes', 'memory', 'gifts']; /* keep in step with firestore.rules */
const TIMEOUT = 15000;

function fail(e) {
  const code = (e && e.code) || '';
  const err = new Error(code || (e && e.message) || 'error');
  err.key = (code === 'unavailable' || code === 'deadline-exceeded' || (e && e.key === 'network') || /offline|network|timeout/i.test(String(e && e.message))) ? 'network'
    : code === 'permission-denied' ? 'denied' : 'unknown';
  throw err;
}
/* A write is only reported as done when the server confirmed it. Offline, it fails after TIMEOUT instead of pretending. */
function confirmed(p) {
  return Promise.race([p, new Promise((_, rej) => setTimeout(() => rej({ key: 'network', message: 'timeout' }), TIMEOUT))]).catch(fail);
}
async function srvDoc(ref) { try { return await getDocFromServer(ref); } catch (e) { if (e && (e.code === 'unavailable')) return await getDoc(ref); throw e; } }
async function srvDocs(ref) { try { return await getDocsFromServer(ref); } catch (e) { if (e && (e.code === 'unavailable')) return await getDocs(ref); throw e; } }
const ms = (t) => (t && typeof t.toMillis === 'function') ? t.toMillis() : (typeof t === 'number' ? t : Date.now());
function child(s) {
  const d = s.data();
  return { id: s.id, fullName: d.fullName || '', characterId: d.characterId || '', designVersion: d.designVersion || 1, look: d.look || null, onboarded: !!d.onboarded, createdAt: ms(d.createdAt) };
}

const QTData = {
  configured,
  SUBS,

  /* Reads the parent document and the child list. A failed read throws {key:'network'|'denied'|'unknown'};
     "no document" is returned as user:null — the two are never confused. */
  async loadAccount(uid) {
    try {
      const db = getDb();
      const us = await srvDoc(doc(db, 'users', uid));
      if (!us.exists()) return { user: null, children: [] };
      const ud = us.data();
      const qs = await srvDocs(collection(db, 'families', uid, 'children'));
      const kids = qs.docs.map(child).sort((a, b) => a.createdAt - b.createdAt);
      return { user: { email: ud.email, locale: ud.locale, consent: ud.consent ? { privacyVersion: ud.consent.privacyVersion, acceptedAt: ms(ud.consent.acceptedAt), voice: ud.consent.voice || null } : null }, children: kids };
    } catch (e) { fail(e); }
  },

  /* First consent creates users/{uid} and families/{uid}; a newer notice version only updates the consent. Safe to repeat. */
  async acceptConsent(uid, email, locale, version) {
    return confirmed((async () => {
      const db = getDb(), uref = doc(db, 'users', uid), fref = doc(db, 'families', uid);
      const [us, fs] = await Promise.all([srvDoc(uref), srvDoc(fref)]);
      const b = writeBatch(db), consent = { privacyVersion: version, acceptedAt: serverTimestamp() };
      if (!us.exists()) b.set(uref, { schema: 1, email, createdAt: serverTimestamp(), locale: locale === 'en' ? 'en' : 'ko', consent });
      else b.update(uref, { consent, locale: locale === 'en' ? 'en' : 'ko' });
      if (!fs.exists()) b.set(fref, { schema: 1, ownerUid: uid, createdAt: serverTimestamp() });
      await b.commit();
    })());
  },
  async setLocale(uid, locale) {
    return confirmed(updateDoc(doc(getDb(), 'users', uid), { locale: locale === 'en' ? 'en' : 'ko' }));
  },

  /* `id` is chosen by the caller and reused on retry, so a repeated tap or a retry never creates a second child. */
  async createChild(uid, id, p) {
    return confirmed((async () => {
      const ref = doc(getDb(), 'families', uid, 'children', id), ex = await srvDoc(ref);
      if (ex.exists()) return child(ex);
      await setDoc(ref, { schema: 1, fullName: p.fullName, characterId: p.characterId || 'girl-1', designVersion: 1, onboarded: false, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      return child(await srvDoc(ref));
    })());
  },
  async updateChild(uid, id, patch) {
    const d = { updatedAt: serverTimestamp() };
    ['fullName', 'characterId', 'designVersion', 'look', 'onboarded'].forEach((k) => { if (patch[k] !== undefined) d[k] = patch[k]; });
    return confirmed(updateDoc(doc(getDb(), 'families', uid, 'children', id), d));
  },

  /* Deletes every record of the child (all known sub-collections), then the profile. Safe to repeat after an interruption. */
  async deleteChild(uid, id) {
    return confirmed((async () => {
      const db = getDb();
      for (const sub of SUBS) {
        const qs = await srvDocs(collection(db, 'families', uid, 'children', id, sub));
        for (let i = 0; i < qs.docs.length; i += 400) { const b = writeBatch(db); qs.docs.slice(i, i + 400).forEach((d) => b.delete(d.ref)); await b.commit(); }
      }
      await deleteDoc(doc(db, 'families', uid, 'children', id));
    })());
  },
  /* All cloud data of the parent: every child, the family, the parent document. (The sign-in account itself is removed by QTAuth.) */
  async deleteAccountData(uid) {
    const db = getDb();
    const qs = await srvDocs(collection(db, 'families', uid, 'children')).catch(fail);
    for (const c of qs.docs) await QTData.deleteChild(uid, c.id);
    await confirmed(deleteDoc(doc(db, 'families', uid)));
    await confirmed(deleteDoc(doc(db, 'users', uid)));
  }
};
window.QTData = QTData;
