/* Littleones QT character layer planner (alpha.6). Pure functions, no DOM.
   Given what the child wears and the catalog, return the ordered list of full-canvas layers (1024x2048 source, same origin and
   same scale for every file, never trimmed) to stack. The app only stacks images; no coordinates are computed here.
   Used by the admin preview only. The live avatar is still the old drawn one, which stays as the fallback. */
export const CANVAS = { w: 1024, h: 2048 };

/* back -> front (reference render order of DesignPack04; the face-including head goes after the shirt so clothes never cover it) */
export const ORDER = ['shadow', 'bagBack', 'hairBack', 'body', 'shoe', 'bottom', 'shoeOver', 'shirt', 'handsFront', 'bag', 'watch', 'glove', 'head', 'hairFront', 'earmuffs', 'hat', 'scarf'];

/* layer names allowed in item.wearable.layers[].layer (catalog/check.mjs uses the same list) */
export const WEARABLE_LAYERS = ['hairBack', 'hairFront', 'hairFrontUnderHat', 'head', 'body', 'shoe', 'bottom', 'shirt', 'handsFront', 'hat', 'scarf', 'earmuffs', 'glove', 'bag', 'bagBack', 'watch', 'accessory'];

/* outfit keys. "accessory" is the legacy single slot: an item there is routed by its kind (scarf / earmuffs / bag). */
export const OUTFIT_KEYS = ['skin', 'hair', 'hairColor', 'shirt', 'bottom', 'set', 'shoe', 'hat', 'earmuffs', 'scarf', 'glove', 'watch', 'bag', 'accessory'];
const ACC_KINDS = ['scarf', 'earmuffs', 'bag', 'glove', 'watch'];
/* only one of each pair may be worn */
export const EXCLUSIVE = [['hat', 'earmuffs'], ['glove', 'watch']];

const ready = it => !!(it && it.wearable && it.wearable.status === 'ready' && Array.isArray(it.wearable.layers) && it.wearable.layers.length);
const composite = it => !!(it && it.wearable && it.wearable.status === 'composite' && Array.isArray(it.wearable.layers) && it.wearable.layers.length);
const both = it => !!it && ['shirt', 'bottom'].every(sl => (it.occupies || it.slots || []).indexOf(sl) >= 0);

/* which outfit key an item belongs in */
export function keyOf(it) {
  if (!it) return null;
  if (both(it)) return 'set';
  if (it.kind && ACC_KINDS.indexOf(it.kind) >= 0) return it.kind;
  const s = (it.slots || [])[0];
  return s === 'accessory' ? null : s || null;
}

/* wear / take off one item. Returns a new outfit. Dresses and sets live in outfit.set, so taking one off brings back the shirt and
   bottom that were chosen before (they were never removed). Exclusive pairs: wearing one takes off the other. */
export function wear(outfit, id, catalog) {
  const o = Object.assign({}, outfit), it = catalog.get(id), k = keyOf(it);
  if (!k) return o;
  if (o[k] === id) { if (k !== 'skin' && k !== 'hair') delete o[k]; return o; }
  o[k] = id;
  EXCLUSIVE.forEach(p => { const i = p.indexOf(k); if (i >= 0) delete o[p[1 - i]]; });
  return o;
}

/* outfit: item ids by key (see OUTFIT_KEYS); catalog: Map id -> item.
   opts.preview: allow composite (face-including) heads. Without it a composite head is not drawn and the result is not ok.
   Returns { layers:[{layer,file}], ok, previewOnly, missing:[], blocked:[], conflicts:[], warnings:[], thumbsOnly:[] }
   ok === false means: do not show this as a finished look (use the old avatar as the fallback). */
export function plan(outfit, catalog, opts) {
  opts = opts || {};
  const out = { layers: [], ok: true, previewOnly: false, missing: [], blocked: [], conflicts: [], warnings: [], thumbsOnly: [] };
  const get = id => (id && catalog.get(id)) || null;
  const o = Object.assign({}, outfit);
  if (o.accessory) { const a = get(o.accessory), k = keyOf(a); if (k && !o[k]) o[k] = o.accessory; else if (!k) out.warnings.push('accessory-without-kind:' + o.accessory); delete o.accessory; }
  /* exclusive pairs: a wrong combination is reported, and the second item is not drawn */
  EXCLUSIVE.forEach(p => { if (o[p[0]] && o[p[1]]) { out.conflicts.push(p[0] + '+' + p[1]); delete o[p[1]]; } });
  /* a legacy dress stored in the shirt/bottom keys behaves like a set */
  if (!o.set) [o.shirt, o.bottom].forEach(id => { if (both(get(id))) o.set = id; });
  const put = (layer, file, extra) => out.layers.push(Object.assign({ layer, file }, extra || {}));
  const layersOf = (it, name) => it.wearable.layers.filter(l => l.layer === name);
  const need = (id, role) => { if (!id) return null; const it = get(id); if (!it) { out.missing.push(role + ':' + id); return null; } if (!ready(it)) { out.thumbsOnly.push(id); return null; } return it; };
  const shoeId = o.shoe, shoe = get(shoeId);

  put('shadow', 'shadow.png');
  /* body: face + body in one image (DesignPack05). Exactly one body is ever drawn. */
  const skin = get(o.skin);
  if (!skin) out.missing.push('skin');
  else if (skin.previewBody) put('body', skin.previewBody);
  else if (ready(skin)) layersOf(skin, 'body').forEach(l => put('body', l.file));
  else out.missing.push('skin:' + o.skin);

  /* shoes: sneakers go under long pants, boots / high-tops over them */
  if (shoe) {
    if (!ready(shoe)) out.thumbsOnly.push(shoeId);
    else layersOf(shoe, 'shoe').forEach(l => put(shoe.drawOver === 'bottom' ? 'shoeOver' : 'shoe', l.file));
  }

  /* shirt + bottom, or one set/dress that hides both */
  if (o.set) { const s = need(o.set, 'set'); if (s) s.wearable.layers.forEach(l => put(l.layer === 'bottom' ? 'bottom' : 'shirt', l.file)); }
  else {
    const b = need(o.bottom, 'bottom');
    if (b) { let file = null; (b.wearable.variants || []).some(v => { if ((v.ifShoe || []).indexOf(shoeId) >= 0) { file = v.file; return true; } return false; });
      if (file) put('bottom', file, { variant: true }); else layersOf(b, 'bottom').forEach(l => put('bottom', l.file));
      /* long pants under boots/high-tops without a matching cuff variant: the cuffs peek out beside the shoe (cosmetic, reported) */
      if (!file && b.longPants && shoe && shoe.drawOver === 'bottom') out.warnings.push('cuff-peek:' + o.bottom + '+' + shoeId); }
    const s = need(o.shirt, 'shirt');
    if (s) { layersOf(s, 'shirt').forEach(l => put('shirt', l.file)); layersOf(s, 'handsFront').forEach(l => put('handsFront', l.file)); }
  }

  /* hair */
  const hair = get(o.hair), hat = get(o.hat);
  if (hair) {
    if (composite(hair)) {
      /* a face-including head must never be stacked on the new body (it already has the face): only the legacy peach preview body allows it */
      if (opts.preview && skin && skin.previewBody) { out.previewOnly = true; hair.wearable.layers.forEach(l => put('head', l.file)); /* never tinted: the face is part of the image */
        if (hat) out.warnings.push('composite-head-with-hat:' + o.hair); }
      else out.blocked.push('composite-head:' + o.hair);
    } else if (ready(hair)) {
      const hc = get(o.hairColor), tint = hc && typeof hc.tintIndex === 'number' ? { i: hc.tintIndex, s: +String(o.hair).slice(-2) || 1 } : null; /* tint.js: colour 0..3, style 1..6; hair images only, never body or face */
      layersOf(hair, 'hairBack').forEach(l => put('hairBack', l.file, { tint }));
      const under = hat && layersOf(hair, 'hairFrontUnderHat').length ? 'hairFrontUnderHat' : 'hairFront';
      if (hat && under === 'hairFront') out.blocked.push('no-under-hat-hair:' + o.hair); /* a wrong combination is not drawn and not called ok */
      else layersOf(hair, under).forEach(l => put('hairFront', l.file, { tint }));
    } else out.thumbsOnly.push(o.hair);
  } else out.missing.push('hair');

  /* accessories: each one is its own slot */
  ['bag', 'watch', 'glove', 'earmuffs', 'hat', 'scarf'].forEach(k => { const it = need(o[k], k); if (it) it.wearable.layers.forEach(l => put(l.layer === 'accessory' ? k : l.layer, l.file)); });

  out.layers.sort((a, b) => ORDER.indexOf(a.layer) - ORDER.indexOf(b.layer)); /* stable: same-layer files keep their order */
  out.ok = !out.missing.length && !out.blocked.length && !out.conflicts.length && !out.previewOnly && !out.thumbsOnly.length;
  return out;
}

/* what the wardrobe grid shows: the item's own thumbnail, never the wearable layer */
export function thumbOf(item) {
  if (item.thumbnail) return item.thumbnail;
  if (item.sheet) return { sheet: item.sheet, xywh: item.xywh };
  return item.hex ? { hex: item.hex } : null;
}
