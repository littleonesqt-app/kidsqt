#!/bin/bash
# Builds the emulator client, starts Auth + Firestore emulators and a static server, then runs
#   1) Security Rules tests   2) browser tests (Playwright)
# Needs Java 21+ on PATH for the Firestore emulator. Usage: bash test/run-all.sh [screenshotDir]
cd "$(dirname "$0")/.."
export NODE_PATH=${NODE_PATH:-/opt/npm-tools/node_modules}
node scripts/build.mjs emulator || exit 1
node test/static.js 5055 & WEB=$!
FIREBASE_TOOLS_DISABLE_UPDATE_CHECK=true npx firebase emulators:exec --only auth,firestore --project demo-littleones-qt \
  "node --test test/rules.test.js > /tmp/rules.out 2>&1; grep -E '^# (tests|pass|fail)|^not ok' /tmp/rules.out; grep -q '^# fail 0' /tmp/rules.out && node test/family.e2e.js $1 && node test/sync.e2e.js $1 && node test/rec.e2e.js $1 && node test/loss.e2e.js $1 && node test/design.e2e.js http://127.0.0.1:5055 /tmp/dsh d && BLOCK_IMG=1 node test/design.e2e.js http://127.0.0.1:5055 /tmp/dsh db && node test/char.e2e.js http://127.0.0.1:5055 /tmp/dsh c && BLOCK_LAYERS=1 node test/char.e2e.js http://127.0.0.1:5055 /tmp/dsh cb && node test/album.e2e.js http://127.0.0.1:5055 /tmp/dsh al"
RC=$?
kill $WEB 2>/dev/null
exit $RC
