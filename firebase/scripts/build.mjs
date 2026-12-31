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
fs.writeFileSync(path.join(out, 'qt-env.js'), `window.QT_AUTH_MODE='firebase';window.QT_DESIGN=1;window.QT_CHARPREVIEW=${JSON.stringify(env !== 'production')};window.QT_BUILD=${JSON.stringify({ env, version: pkg.version, commit })};\n`);

/* official font: Pretendard Variable, self-hosted (no font CDN) */
fs.cpSync(path.join(root, 'web', 'fonts'), path.join(out, 'fonts'), { recursive: true });
const faces = fs.readFileSync(path.join(root, 'web', 'fonts', 'pretendard', 'faces.css'), 'utf8');
fs.writeFileSync(path.join(out, 'qt-font.css'), fs.readFileSync(path.join(root, 'web', 'qt-font.css.tpl'), 'utf8').replace('/*FACES*/', faces));
fs.rmSync(path.join(out, 'fonts', 'pretendard', 'faces.css'), { force: true });

/* official common design: images + css (Firebase build only; the server edition and demo keep their drawn art) */
const dsrc = path.join(root, 'web', 'design');
fs.mkdirSync(path.join(out, 'img', 'ui'), { recursive: true });
fs.cpSync(path.join(dsrc, 'ui'), path.join(out, 'img', 'ui'), { recursive: true });
for (const f of fs.readdirSync(path.join(dsrc, 'bg'))) fs.copyFileSync(path.join(dsrc, 'bg', f), path.join(out, 'img', f)); // same names as before
for (const f of fs.readdirSync(path.join(dsrc, 'icons'))) fs.copyFileSync(path.join(dsrc, 'icons', f), path.join(out, f.replace(/^app-/, 'icon-'))); // icon-180/192/512.png
fs.copyFileSync(path.join(root, 'web', 'qt-design.css'), path.join(out, 'qt-design.css'));
/* official character pack (admin preview): lazy-loaded images + one merged catalog file. Nothing here is fetched until the preview opens. */
fs.cpSync(path.join(root, 'web', 'character'), path.join(out, 'character'), { recursive: true });
fs.rmSync(path.join(out, 'character', 'sizes.json'), { force: true });
{ const cdir = path.join(root, 'catalog'), items = [];
  for (const [sub, cand] of [['releases', false], ['candidates', true]]) for (const f of fs.readdirSync(path.join(cdir, sub)).filter(x => x.endsWith('.json')).sort())
    for (const it of JSON.parse(fs.readFileSync(path.join(cdir, sub, f), 'utf8')).items) items.push(Object.assign({}, it, cand ? { candidate: true } : {}));
  fs.writeFileSync(path.join(out, 'character', 'catalog.json'), JSON.stringify({ canvas: [1024, 2048], shipped: [640, 1280], items })); }
let html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
html = html.replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>\n?/, '');
if (!html.includes('</head>')) throw new Error('index.html: </head> not found');
html = html.replace('</head>', '<link rel="stylesheet" href="qt-font.css">\n<link rel="stylesheet" href="qt-design.css">\n</head>');
const tags = '<script src="qt-env.js"></script>\n<script src="qt-config.js"></script>\n<script src="qt-auth.js" defer></script>\n';
if (!html.includes('<script src="app.js" defer></script>')) throw new Error('index.html: app.js tag not found');
html = html.replace('<script src="app.js" defer></script>', tags + '<script src="app.js" defer></script>');
if (/fonts\.(googleapis|gstatic)\.com/.test(html)) throw new Error('a font CDN reference is still in index.html');
fs.writeFileSync(path.join(out, 'index.html'), html);

// The server-only files must not ship to Hosting.
for (const f of ['server']) fs.rmSync(path.join(out, f), { recursive: true, force: true });
if (env !== 'emulator' && fs.readFileSync(path.join(out, 'qt-config.js'), 'utf8').includes('127.0.0.1')) throw new Error('emulator address leaked into ' + env);
console.log('built', env, '->', out);
