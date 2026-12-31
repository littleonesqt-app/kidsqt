/* Catalog guard: release files only ever ADD items. Usage: node catalog/check.mjs [--update-lock] */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url)), rel = path.join(dir, 'releases');
const lockPath = path.join(dir, 'ids.lock.json'), lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
const LAYERS = new Set(['hairBack', 'hairFront', 'hairFrontUnderHat', 'body', 'shoe', 'bottom', 'shirt', 'handsFront', 'hat', 'accessory']);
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
    /* thumbnail (wardrobe picture) and wearable (layers painted on the 1024x2048 character) are separate resources */
    if (it.thumbnail) { const t = it.thumbnail; if (!(t.sheet && Array.isArray(t.xywh)) && !t.file && !t.hex) errs.push(`${f}: ${it.id} thumbnail needs sheet+xywh, file or hex`); }
    if (it.wearable) { const w = it.wearable;
      if (!['pending', 'ready'].includes(w.status)) errs.push(`${f}: ${it.id} wearable.status must be pending or ready`);
      for (const l of (w.layers || [])) { if (!LAYERS.has(l.layer)) errs.push(`${f}: ${it.id} unknown wearable layer "${l.layer}"`); if (!/^[A-Za-z0-9_\/.-]+\.png$/.test(l.file || '')) errs.push(`${f}: ${it.id} wearable file must be a .png path`); }
      if (w.status === 'ready' && !(w.layers || []).length) errs.push(`${f}: ${it.id} is ready but has no layers`);
      if (w.status === 'ready' && it.slots.includes('shoe') && !['bottom', 'none'].includes(it.drawOver)) errs.push(`${f}: ${it.id} ready shoe needs drawOver "bottom" (boots over pants) or "none"`); }
  }
}
for (const id of lock.ids) if (!seen.has(id)) errs.push(`id "${id}" was released before but is missing now (ids are never removed or renamed)`);
const fresh = [...seen.keys()].filter(id => !lock.ids.includes(id));
if (process.argv.includes('--update-lock') && !errs.length) { lock.ids = [...new Set([...lock.ids, ...fresh])].sort(); fs.writeFileSync(lockPath, JSON.stringify(lock, null, 1) + '\n'); console.log('lock updated: +' + fresh.length); }
else if (fresh.length) errs.push(`${fresh.length} new id(s) not in ids.lock.json yet: ${fresh.slice(0, 5).join(', ')}… (run with --update-lock once they are final)`);
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log(`catalog ok: ${n} items in ${fs.readdirSync(rel).length} release(s), ${lock.ids.length} ids locked`);
