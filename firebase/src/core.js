/* Shared Firebase app / Auth / Firestore instances (created lazily, only once). Auth + Firestore only. */
import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence, browserPopupRedirectResolver, connectAuthEmulator } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, memoryLocalCache, connectFirestoreEmulator } from 'firebase/firestore';

export const cfg = window.QT_FB_CONFIG || {};
let app = null, auth = null, db = null;
export const configured = !!cfg.configured && !!(cfg.firebase && cfg.firebase.apiKey);

export function getApp() { if (!app) app = initializeApp(cfg.firebase); return app; }
export function getAuthInst() {
  if (auth) return auth;
  auth = initializeAuth(getApp(), {
    persistence: [indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence],
    popupRedirectResolver: browserPopupRedirectResolver
  });
  if (cfg.emulator && cfg.emulator.auth) connectAuthEmulator(auth, cfg.emulator.auth, { disableWarnings: true });
  return auth;
}
export function getDb() {
  if (db) return db;
  let cache;
  try { cache = persistentLocalCache({ tabManager: persistentMultipleTabManager() }); } catch (e) { cache = memoryLocalCache(); }
  db = initializeFirestore(getApp(), { localCache: cache });
  if (cfg.emulator && cfg.emulator.firestore) connectFirestoreEmulator(db, cfg.emulator.firestore.host, cfg.emulator.firestore.port);
  return db;
}
