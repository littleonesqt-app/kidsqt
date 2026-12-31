/* Catalog guard: release files only ever ADD items. Usage: node catalog/check.mjs [--update-lock] */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url)), rel = path.join(dir, 'releases');
const lockPath = path.join(dir, 'ids.lock.json'), lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
const LAYERS = new Set(['hairBack', 'hairFront', 'hairFrontUnderHat', 'head', 'body', 'shoe', 'bottom', 'shirt', 'handsFront', 'hat', 'scarf', 'earmuffs', 'glove', 'bag', 'bagBack', 'watch', 'accessory']);
const KINDS = new Set(['scarf', 'earmuffs', 'bag', 'glove', 'watch', 'set']);
const STATUSES = new Set(['pending', 'ready', 'composite', 'preview-only']);
const WDIR = path.join(dir, '..', 'web', 'character'); const haveFiles = fs.existsSync(path.join(WDIR, 'w'));
const wfile = f => path.join(WDIR, 'w', f.replace(/\.png$/, '.webp'));
const SLOTS = new Set(['skin', 'hair', 'hairColor', 'shirt', 'bottom', 'shoe', 'hat', 'accessory', 'pet', 'background']);
const errs = [], seen = new Map(); let n = 0;
for (const f of fs.readdirSync(rel).filter(x => x.endsWith('.json')).sort()) {
  const r = JSON.parse(fs.readFileSync(path.join(rel, f), 'utf8'));
  for (const it of r.items) {
    n++;
    if (!/^[A-Za-z0-9]+(_[A-Za-z0-9]+)+$/.test(it.id)) errs.push(`${f}: bad id "${it.id}" (letters, digits, underscores)`);
    if (seen.has(it.id)) errs.push(`${f}: id "${it.id}" is already used in ${seen.get(it.id)}`); seen.set(it.id, f);
    if (!it.ko || !it.en) errs.push(`${f}: ${it.id} needs ko and en names`);
    if (!Array.isArray(it.slots) || !it.slots.length || it.slots.some(s => !SLOTS.has(s))) errs.push(`${f}: ${it.id} has an unknown slot`);
    if (it.sheet) { const sz = r.sheetSizes[path.basename(it.sheet, '.png')]; const [x, y, w, h] = it.xywh || [];
      if (!sz || !(w > 0 && h > 0 && x >= 0 && y >= 0 && x + w <= sz[0] && y + h <= sz[1])) errs.push(`${f}: ${it.id} cell is outside its sheet`); }
    else if (!it.hex) errs.push(`${f}: ${it.id} needs a sheet cell or a hex colour`);
    if (it.kind && !KINDS.has(it.kind)) errs.push(`${f}: ${it.id} unknown kind "${it.kind}"`);
    /* thumbnail (wardrobe picture) and wearable (layers painted on the 1024x2048 character) are separate resources */
    if (it.thumbnail) { const t = it.thumbnail; if (!(t.sheet && Array.isArray(t.xywh)) && !t.file && !t.hex) errs.push(`${f}: ${it.id} thumbnail needs sheet+xywh, file or hex`); }
    if (it.wearable) { const w = it.wearable;
      if (!STATUSES.has(w.status)) errs.push(`${f}: ${it.id} wearable.status must be pending, ready, composite or preview-only`);
      if (haveFiles && ['ready', 'composite'].includes(w.status)) for (const l of [...(w.layers || []), ...(w.variants || [])]) if (!fs.existsSync(wfile(l.file))) errs.push(`${f}: ${it.id} file ${l.file} is not in web/character/w`);
      for (const v of (w.variants || [])) if (!Array.isArray(v.ifShoe) || !v.file) errs.push(`${f}: ${it.id} variant needs ifShoe[] and file`);
      if (w.status === 'composite' && !(w.layers || []).every(l => l.layer === 'head')) errs.push(`${f}: ${it.id} composite wearable may only use the head layer (never hairFront/hairBack)`);
      for (const l of (w.layers || [])) { if (!LAYERS.has(l.layer)) errs.push(`${f}: ${it.id} unknown wearable layer "${l.layer}"`); if (!/^[A-Za-z0-9_\/.-]+\.png$/.test(l.file || '')) errs.push(`${f}: ${it.id} wearable file must be a .png path`); }
      if (w.status === 'ready' && !(w.layers || []).length) errs.push(`${f}: ${it.id} is ready but has no layers`);
      if (w.status === 'ready' && it.slots.includes('shoe') && !['bottom', 'none'].includes(it.drawOver)) errs.push(`${f}: ${it.id} ready shoe needs drawOver "bottom" (boots over pants) or "none"`); }
  }
}
/* release CANDIDATES: validated like releases, but never locked and never granted */
const candDir = path.join(dir, 'candidates'); let nc = 0;
if (fs.existsSync(candDir)) for (const f of fs.readdirSync(candDir).filter(x => x.endsWith('.json'))) {
  const r = JSON.parse(fs.readFileSync(path.join(candDir, f), 'utf8'));
  if (!r.candidate) errs.push(`${f}: files in candidates/ must say "candidate": true`);
  for (const it of r.items) { nc++;
    if (seen.has(it.id)) errs.push(`${f}: candidate id "${it.id}" collides with ${seen.get(it.id)}`);
    if (lock.ids.includes(it.id)) errs.push(`${f}: candidate id "${it.id}" is already locked`);
    if (!/^[A-Za-z0-9]+(_[A-Za-z0-9]+)+$/.test(it.id)) errs.push(`${f}: bad id "${it.id}"`);
    if (!it.ko || !it.en) errs.push(`${f}: ${it.id} needs ko and en names`);
    if (it.grant !== 'unset') errs.push(`${f}: ${it.id} must keep grant:"unset" until a reward policy is approved`);
    if (!it.wearable || !STATUSES.has(it.wearable.status)) errs.push(`${f}: ${it.id} needs wearable`);
    else for (const l of it.wearable.layers || []) { if (!LAYERS.has(l.layer)) errs.push(`${f}: ${it.id} unknown layer ${l.layer}`); if (haveFiles && it.wearable.status === 'ready' && !fs.existsSync(wfile(l.file))) errs.push(`${f}: ${it.id} file ${l.file} missing`); }
    if (it.kind && !KINDS.has(it.kind)) errs.push(`${f}: ${it.id} unknown kind`);
    if (it.slots.includes('shoe') && !['bottom', 'none'].includes(it.drawOver)) errs.push(`${f}: ${it.id} shoe needs drawOver`);
    if (haveFiles && it.thumbnail && it.thumbnail.file && !fs.existsSync(path.join(WDIR, it.thumbnail.file))) errs.push(`${f}: ${it.id} thumbnail ${it.thumbnail.file} missing`);
  } }
for (const id of lock.ids) if (!seen.has(id)) errs.push(`id "${id}" was released before but is missing now (ids are never removed or renamed)`);
const fresh = [...seen.keys()].filter(id => !lock.ids.includes(id));
if (process.argv.includes('--update-lock') && !errs.length) { lock.ids = [...new Set([...lock.ids, ...fresh])].sort(); fs.writeFileSync(lockPath, JSON.stringify(lock, null, 1) + '\n'); console.log('lock updated: +' + fresh.length); }
else if (fresh.length) errs.push(`${fresh.length} new id(s) not in ids.lock.json yet: ${fresh.slice(0, 5).join(', ')}… (run with --update-lock once they are final)`);
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log(`catalog ok: ${n} items in ${fs.readdirSync(rel).length} release(s), ${lock.ids.length} ids locked, ${nc} candidate item(s) not granted`);
