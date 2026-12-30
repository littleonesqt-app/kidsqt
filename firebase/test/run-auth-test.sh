#!/bin/bash
# Builds the emulator client, starts the Auth emulator + a static server, runs the browser test, stops only what it started.
cd "$(dirname "$0")/.."
export NODE_PATH=${NODE_PATH:-/opt/npm-tools/node_modules}
node scripts/build.mjs emulator || exit 1
T=$(mktemp -d)
FIREBASE_TOOLS_DISABLE_UPDATE_CHECK=true npx firebase emulators:start --only auth --project demo-littleones-qt > $T/emu.log 2>&1 & EMU=$!
node test/static.js 5055 & WEB=$!
for i in $(seq 1 60); do curl -s --noproxy 127.0.0.1 http://127.0.0.1:9099/ >/dev/null && break; sleep 1; done
node test/auth.e2e.js "$@"; RC=$?
kill $WEB 2>/dev/null; pkill -P $EMU 2>/dev/null; kill $EMU 2>/dev/null
exit $RC
