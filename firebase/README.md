# firebase/ — Little Ones QT v1.0 production client (branch `production-v1.0.0`)

Everything for the Firebase edition lives here. The demo (`index.html`, GitHub Pages) and the Node/SQLite server (`server/`, `public/`) are untouched in behaviour: `public/app.js` only switches to Firebase sign-in when the page sets `window.QT_AUTH_MODE='firebase'`, which only this build does.

```
firebase/
  src/auth-service.js     Firebase Auth wrapper → window.QTAuth (Google, email/password, reset, persistence)
  config/{emulator,staging,production}.js   per-environment public settings (staging/production wait for the admin's values)
  scripts/build.mjs       node scripts/build.mjs emulator|staging|production → dist/web (what Hosting serves)
  firebase.json, .firebaserc, firestore.rules, storage.rules, firestore.indexes.json
  test/run-auth-test.sh   builds, starts the Auth emulator, runs test/auth.e2e.js (Playwright)
  test/rules.test.js      Security Rules tests — prepared, not run yet (needs JDK 25 for the Firestore emulator)
```

## Run the sign-in test (no Firebase project needed)
```
cd firebase && npm install
NODE_PATH=<folder with playwright> bash test/run-auth-test.sh [screenshotDir]
```

## Connect a real project (administrator)
1. Create the Firebase projects `littleones-qt-staging` and `littleones-qt` (separate from the church Bible app).
2. Authentication → Sign-in method: enable **Email/Password** and **Google**. Settings → Authorized domains: add the web address that will serve the app.
3. Project settings → your apps → Web app → copy the config (apiKey, authDomain, appId, …) into `config/staging.js` / `config/production.js` and set `configured: true`. These are public identifiers, not secrets.
4. Do **not** enable Blaze, Storage or deploy anything yet (separate approval).
