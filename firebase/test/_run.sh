#!/bin/bash
# quick single-file runner: bash test/_run.sh sync.e2e.js
cd "$(dirname "$0")/.."
export PATH=/tmp/jbin:$PATH NODE_PATH=/opt/npm-tools/node_modules FIREBASE_TOOLS_DISABLE_UPDATE_CHECK=true
node scripts/build.mjs emulator >/dev/null
node test/static.js 5055 & W=$!
sleep 1
timeout 560 npx firebase emulators:exec --only auth,firestore --project demo-littleones-qt "node test/$1 /tmp/shots" 2>&1 | grep -E "^[0-9]+\.|✓|✗|pageerror|FAILED|PASSED|Error|name:|at " | grep -v EAFNOSUPPORT
kill $W
