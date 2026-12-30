/* Local emulator only. Never copied into staging/production builds. No real project, no secrets. */
window.QT_FB_CONFIG = {
  env: 'emulator',
  configured: true,
  firebase: { apiKey: 'demo-key', authDomain: 'demo-littleones-qt.firebaseapp.com', projectId: 'demo-littleones-qt', appId: 'demo-app' },
  emulator: { auth: 'http://127.0.0.1:9099', firestore: { host: '127.0.0.1', port: 8080 } }
};
