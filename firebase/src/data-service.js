/* Littleones QT — cloud data (Cloud Firestore). UI-free. Exposes window.QTData.
   No real-time listeners (cost): every read is a one-time get. No Storage, no Functions.
   Child full names are only ever stored as a field value — never in document ids, paths, logs or URLs. */
import {
  doc, collection, getDoc, getDocs, getDocFromServer, getDocsFromServer, setDoc, updateDoc, deleteDoc,
  writeBatch, serverTimestamp
} from 'firebase/firestore';
import { configured, getDb } from './core.js';

const SUBS = ['state', 'days', 'answers', 'notes', 'ink', 'memory', 'gifts']; /* keep in step with firestore.rules */
const TIMEOUT = 15000;

function fail(e) {
  const code = (e && e.code) || '';
  const err = new Error(code || (e && e.message) || 'error');
  err.key = (code === 'unavailable' || code === 'deadline-exceeded' || (e && e.key === 'network') || /offline|network|timeout/i.test(String(e && e.message))) ? 'network'
    : code === 'permission-denied' ? 'denied' : 'unknown';
  throw err;
}
/* A write is only reported as done when the server confirmed it. Offline, it fails after TIMEOUT instead of pretending. */
function confirmed(p, ms) {
  return Promise.race([p, new Promise((_, rej) => setTimeout(() => rej({ key: 'network', message: 'timeout' }), ms || TIMEOUT))]).catch(fail);
}
async function srvDoc(ref) { try { return await getDocFromServer(ref); } catch (e) { if (e && (e.code === 'unavailable')) return await getDoc(ref); throw e; } }
let fromCache = false; /* true when the last list could only be read from this device's cache */
async function srvDocs(ref) { try { const r = await getDocsFromServer(ref); fromCache = false; return r; } catch (e) { if (e && (e.code === 'unavailable')) { fromCache = true; return await getDocs(ref); } throw e; } }
const ms = (t) => (t && typeof t.toMillis === 'function') ? t.toMillis() : (typeof t === 'number' ? t : Date.now());
function child(s) {
  const d = s.data();
  return { id: s.id, fullName: d.fullName || '', characterId: d.characterId || '', designVersion: d.designVersion || 1, look: d.look || null, onboarded: !!d.onboarded, deleting: !!d.deleting, createdAt: ms(d.createdAt) };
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
      const fs = await srvDoc(doc(db, 'families', uid));
      const qs = await srvDocs(collection(db, 'families', uid, 'children'));
      const kids = qs.docs.map(child).sort((a, b) => a.createdAt - b.createdAt);
      return { listFromServer: !fromCache, familyDeleting: !!(fs.exists() && fs.data().deleting), user: { email: ud.email, locale: ud.locale, consent: ud.consent ? { privacyVersion: ud.consent.privacyVersion, acceptedAt: ms(ud.consent.acceptedAt), voice: ud.consent.voice || null } : null }, children: kids };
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

  /* Parent's own copy of one child's records (JSON). Read straight from the server so it is complete; never contains the
     sign-in account (uid, e-mail), other families, or audio (audio is only ever on the device). The format is versioned for a later import. */
  async exportChild(uid, id, meta) {
    try {
      const db = getDb(), cs = await getDocFromServer(doc(db, 'families', uid, 'children', id));
      if (!cs.exists()) throw { key: 'unknown' };
      const cd = cs.data(), iso = (t) => (t && t.toMillis) ? new Date(t.toMillis()).toISOString() : null, records = {};
      for (const sub of SUBS) {
        const qs = await getDocsFromServer(collection(db, 'families', uid, 'children', id, sub));
        records[sub] = {};
        qs.docs.forEach((d) => {
          const x = d.data(), o = {};
          Object.keys(x).forEach((k) => { if (k === 'u') o.updatedAt = iso(x.u); else if (k === 'schema') o.schema = x.schema; else if (sub === 'ink' && k === 'j') { try { o.strokes = JSON.parse(x.j); } catch (e) { o.strokes = []; } } else o[k] = x[k]; });
          records[sub][d.id] = o;
        });
      }
      return {
        format: 'littleones-qt-child-export', formatVersion: 1, exportedAt: new Date().toISOString(),
        app: { name: 'Littleones QT', version: (meta && meta.version) || '', environment: (meta && meta.env) || '' },
        notice: 'Contains a child\'s name and devotion records. Keep it private. Recordings are not included (they exist only on devices). This is a personal copy, not a server backup.',
        child: { fullName: cd.fullName || '', characterId: cd.characterId || '', designVersion: cd.designVersion || 1, look: cd.look || null, onboarded: !!cd.onboarded, createdAt: iso(cd.createdAt) },
        records,
        recordDocs: SUBS.reduce((n, k) => n + Object.keys(records[k]).length, 0)
      };
    } catch (e) { fail(e); }
  },

  /* Deletes every record of the child, then the profile. Order matters (alpha.4):
     1. mark the profile "deleting" - from this moment no device can add records to it (server rule),
     2. delete every record in batches,
     3. delete the profile.
     If the network drops in between, the profile stays marked; the next attempt (this or any device) simply finishes the job.
     Needs a recent sign-in (the server rules check that too). */
  async deleteChild(uid, id) {
    return confirmed((async () => {
      const db = getDb(), cref = doc(db, 'families', uid, 'children', id);
      const cs = await srvDoc(cref);
      if (cs.exists() && !cs.data().deleting) await updateDoc(cref, { deleting: true });
      for (const sub of SUBS) {
        for (let guard = 0; guard < 50; guard++) {
          const qs = await srvDocs(collection(db, 'families', uid, 'children', id, sub));
          if (!qs.docs.length) break;
          for (let i = 0; i < qs.docs.length; i += 400) { const b = writeBatch(db); qs.docs.slice(i, i + 400).forEach((d) => b.delete(d.ref)); await b.commit(); }
        }
      }
      await deleteDoc(cref);
    })(), 120000);
  },
  /* All cloud data of the parent. The family is marked first, so no new profile can appear while this runs. */
  async deleteAccountData(uid) {
    const db = getDb(), fref = doc(db, 'families', uid);
    const fs = await srvDoc(fref).catch(fail);
    if (fs.exists() && !fs.data().deleting) await confirmed(updateDoc(fref, { deleting: true }));
    for (let round = 0; round < 3; round++) {
      const qs = await srvDocs(collection(db, 'families', uid, 'children')).catch(fail);
      if (!qs.docs.length) break;
      for (const c of qs.docs) await QTData.deleteChild(uid, c.id);
    }
    await confirmed(deleteDoc(fref));
    await confirmed(deleteDoc(doc(db, 'users', uid)));
  }
};
window.QTData = QTData;
