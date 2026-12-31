// Builds the production client for one environment into dist/web (what Firebase Hosting serves).
//   node scripts/build.mjs emulator|staging|production
// The shared app code (public/app.js), images and manifest are copied unchanged from ../public.
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const pub = path.resolve(root, '..', 'public');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')); // the one place the version is written
let commit = '';
try { commit = execSync('git rev-parse --short HEAD', { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) { /* not a git checkout: no commit shown */ }
const env = process.argv[2];
if (!['emulator', 'staging', 'production'].includes(env)) { console.error('usage: build.mjs emulator|staging|production'); process.exit(2); }

const out = path.join(root, 'dist', 'web');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.cpSync(pub, out, { recursive: true });

/* the Firebase edition has its own privacy policy; the server edition's notice stays in public/privacy-server.html (not shipped here) */
fs.copyFileSync(path.join(root, 'web', 'privacy.html'), path.join(out, 'privacy.html'));
fs.rmSync(path.join(out, 'privacy-server.html'), { force: true });
await build({
  entryPoints: [path.join(root, 'src', 'entry.js')],
  bundle: true, minify: true, format: 'iife', target: ['es2019'], platform: 'browser',
  outfile: path.join(out, 'qt-auth.js'), legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"' }
});
fs.copyFileSync(path.join(root, 'config', env + '.js'), path.join(out, 'qt-config.js'));
fs.writeFileSync(path.join(out, 'qt-env.js'), `window.QT_AUTH_MODE='firebase';window.QT_BUILD=${JSON.stringify({ env, version: pkg.version, commit })};\n`);

let html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
const tags = '<script src="qt-env.js"></script>\n<script src="qt-config.js"></script>\n<script src="qt-auth.js" defer></script>\n';
if (!html.includes('<script src="app.js" defer></script>')) throw new Error('index.html: app.js tag not found');
html = html.replace('<script src="app.js" defer></script>', tags + '<script src="app.js" defer></script>');
fs.writeFileSync(path.join(out, 'index.html'), html);

// The server-only files must not ship to Hosting.
for (const f of ['server']) fs.rmSync(path.join(out, f), { recursive: true, force: true });
if (env !== 'emulator' && fs.readFileSync(path.join(out, 'qt-config.js'), 'utf8').includes('127.0.0.1')) throw new Error('emulator address leaked into ' + env);
console.log('built', env, '->', out);
