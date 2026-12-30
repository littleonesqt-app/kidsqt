# firebase/ — Littleones QT v1.0 production client (branch `production-v1.0.0`)

Everything for the Firebase edition lives here. The demo (`index.html`, GitHub Pages) and the Node/SQLite server (`server/`, `public/`) are untouched in behaviour: `public/app.js` only switches to Firebase sign-in when the page sets `window.QT_AUTH_MODE='firebase'`, which only this build does.

```
firebase/
  src/auth-service.js     Firebase Auth wrapper → window.QTAuth (Google, email/password, reset, persistence)
  config/{emulator,staging,production}.js   per-environment public settings (staging/production wait for the admin's values)
  scripts/build.mjs       node scripts/build.mjs emulator|staging|production → dist/web (what Hosting serves)
  firebase.json, .firebaserc, firestore.rules, storage.rules, firestore.indexes.json
  test/run-all.sh         builds, starts Auth + Firestore emulators, runs rules tests + test/family.e2e.js (Playwright)
  test/rules.test.js      Firestore Security Rules tests (emulator, fictional data)
```

## Run the tests (no Firebase project needed)
The Firestore emulator needs Java 21+ on PATH (firebase-tools asks for 25). `pip download jdk4py` gives a portable runtime if no JDK is installed.
```
cd firebase && npm install
NODE_PATH=<folder with playwright> bash test/run-all.sh [screenshotDir]
```

## Connect a real project (administrator)
1. Create the Firebase projects `littleones-qt-staging` and `littleones-qt` (separate from the church Bible app).
2. Authentication → Sign-in method: enable **Email/Password** and **Google**. Settings → Authorized domains: add the web address that will serve the app.
3. Project settings → your apps → Web app → copy the config (apiKey, authDomain, appId, …) into `config/staging.js` / `config/production.js` and set `configured: true`. These are public identifiers, not secrets.
4. Do **not** enable Blaze, Storage or deploy anything yet (separate approval).
