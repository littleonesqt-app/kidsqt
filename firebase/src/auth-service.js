/* Littleones QT — parent sign-in service (Firebase Authentication).
   UI-free. Exposes window.QTAuth. The app (public/app.js) draws the screens.
   Only Auth is loaded here: no Analytics, no Performance, no Messaging, no ads SDK. */
import {
  GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, getAdditionalUserInfo,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, sendEmailVerification,
  signOut as fbSignOut, onAuthStateChanged, reauthenticateWithCredential, reauthenticateWithPopup,
  EmailAuthProvider, deleteUser
} from 'firebase/auth';
import { cfg, configured, getAuthInst } from './core.js';

let auth = null, redirectError = null, redirectNew = false, authAt = 0;

/* Firebase error code -> short key the UI turns into Korean/English text. */
const CODES = {
  'auth/invalid-email': 'invalid_email',
  'auth/missing-email': 'invalid_email',
  'auth/email-already-in-use': 'email_in_use',
  'auth/weak-password': 'weak_password',
  'auth/missing-password': 'weak_password',
  'auth/invalid-credential': 'wrong_credentials',
  'auth/wrong-password': 'wrong_credentials',
  'auth/user-not-found': 'wrong_credentials',
  'auth/invalid-login-credentials': 'wrong_credentials',
  'auth/too-many-requests': 'too_many',
  'auth/network-request-failed': 'network',
  'auth/user-disabled': 'user_disabled',
  'auth/popup-blocked': 'popup_blocked',
  'auth/popup-closed-by-user': 'cancelled',
  'auth/cancelled-popup-request': 'cancelled',
  'auth/user-cancelled': 'cancelled',
  'auth/account-exists-with-different-credential': 'account_exists',
  'auth/operation-not-allowed': 'provider_off',
  'auth/unauthorized-domain': 'bad_domain',
  'auth/requires-recent-login': 'recent_login',
  'auth/unauthorized-continue-uri': 'bad_domain',
  'auth/user-mismatch': 'wrong_credentials'
};
function fail(e) {
  const code = (e && e.code) || '';
  const err = new Error(code || String(e));
  err.key = CODES[code] || 'unknown';
  throw err;
}
function shape(u, isNew) {
  if (!u) return null;
  const p = (u.providerData && u.providerData[0] && u.providerData[0].providerId) || 'password';
  return { uid: u.uid, email: u.email || '', name: u.displayName || '', provider: p === 'google.com' ? 'google' : 'password', verified: p === 'google.com' ? true : !!u.emailVerified, isNew: !!isNew };
}
function standalone() {
  try { return !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; }
  catch (e) { return false; }
}

const QTAuth = {
  configured,
  env: cfg.env || 'unknown',
  isEmulator: !!cfg.emulator,

  init() {
    if (auth || !this.configured) return;
    auth = getAuthInst();
  },

  /* Resolves once the saved sign-in has been checked (and any Google redirect finished),
     so the app can show a loading screen instead of flashing the login page. */
  async ready() {
    if (!this.configured) return null;
    this.init();
    try {
      const r = await getRedirectResult(auth);
      if (r && r.user) redirectNew = !!(getAdditionalUserInfo(r) || {}).isNewUser;
    } catch (e) { redirectError = e; }
    await auth.authStateReady();
    return shape(auth.currentUser, redirectNew);
  },
  takeRedirectError() { const e = redirectError; redirectError = null; if (!e) return null; try { fail(e); } catch (x) { return x.key; } },

  user() { return auth ? shape(auth.currentUser) : null; },
  onChange(cb) { if (!auth) return () => {}; return onAuthStateChanged(auth, (u) => cb(shape(u))); },
  setLang(l) { if (auth) auth.languageCode = l === 'en' ? 'en' : 'ko'; },

  async google() {
    this.init();
    const prov = new GoogleAuthProvider();
    prov.setCustomParameters({ prompt: 'select_account' });
    try {
      if (standalone()) { await signInWithRedirect(auth, prov); return null; } /* page leaves; ready() finishes it */
      const r = await signInWithPopup(auth, prov);
      authAt = Date.now();
      return shape(r.user, (getAdditionalUserInfo(r) || {}).isNewUser);
    } catch (e) {
      if (e && e.code === 'auth/popup-blocked') { await signInWithRedirect(auth, prov); return null; }
      fail(e);
    }
  },
  async signUp(email, password) {
    this.init();
    try { const r = await createUserWithEmailAndPassword(auth, email, password); authAt = Date.now(); return shape(r.user, true); } catch (e) { fail(e); }
  },
  async signIn(email, password) {
    this.init();
    try { const r = await signInWithEmailAndPassword(auth, email, password); authAt = Date.now(); return shape(r.user, false); } catch (e) { fail(e); }
  },
  /* Always looks successful to the caller for unknown emails (no account probing). */
  async resetPassword(email) {
    this.init();
    try { await sendPasswordResetEmail(auth, email); } catch (e) { if (e && e.code === 'auth/user-not-found') return; fail(e); }
  },
  async signOut() { authAt = 0; if (auth) await fbSignOut(auth); },

  /* ---- e-mail verification (password accounts) ---- */
  async sendVerification() {
    const u = auth && auth.currentUser; if (!u) return;
    try { await sendEmailVerification(u, { url: location.origin + '/' }); }
    catch (e) { if (e && e.code === 'auth/unauthorized-continue-uri') { try { await sendEmailVerification(u); return; } catch (e2) { fail(e2); } } fail(e); }
  },
  /* Re-reads the account and refreshes the sign-in token so Firestore rules see the new e-mail_verified value. */
  async refresh() {
    const u = auth && auth.currentUser; if (!u) return null;
    try { await u.reload(); await u.getIdToken(true); } catch (e) { fail(e); }
    return shape(auth.currentUser);
  },
  /* "Change e-mail" for an account that was never verified: remove it so the parent can sign up again with the right address. */
  async discardUnverified() {
    const u = auth && auth.currentUser; if (!u || u.emailVerified) return false;
    try { await deleteUser(u); authAt = 0; return true; } catch (e) { if (e && e.code === 'auth/requires-recent-login') { await fbSignOut(auth); authAt = 0; return false; } fail(e); }
  },

  /* ---- re-authentication for important changes ---- */
  async reauthPassword(password) {
    const u = auth && auth.currentUser; if (!u || !u.email) fail({ code: 'auth/user-mismatch' });
    try { await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, password)); await u.getIdToken(true); authAt = Date.now(); } catch (e) { fail(e); }
  },
  async reauthGoogle() {
    const u = auth && auth.currentUser; if (!u) fail({ code: 'auth/user-mismatch' });
    try { const prov = new GoogleAuthProvider(); prov.setCustomParameters({ prompt: 'select_account' }); await reauthenticateWithPopup(u, prov); await u.getIdToken(true); authAt = Date.now(); } catch (e) { fail(e); }
  },
  recent(ms) { return authAt > 0 && Date.now() - authAt < (ms || 300000); },
  async deleteAuthUser() { const u = auth && auth.currentUser; if (!u) return; try { await deleteUser(u); authAt = 0; } catch (e) { fail(e); } }
};
window.QTAuth = QTAuth;
