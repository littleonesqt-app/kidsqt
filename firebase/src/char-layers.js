/* Littleones QT character layer planner (alpha.6 structure; NOT wired into the app yet).
   Pure functions, no DOM: given what the child wears and the catalog, return the ordered list of full-canvas
   (1024x2048, transparent PNG) layers to stack. The app will draw them with <img>/canvas at the same size and position,
   so nothing here computes coordinates: every layer is painted on the same canvas by the designer.
   Nothing in the live app imports this file. It starts being used only when the wearable resources arrive. */
export const CANVAS = { w: 1024, h: 2048 };

/* back -> front. "shoeOver" is the same shoe file drawn after the bottom (boots over long pants). */
export const ORDER = ['shadow', 'hairBack', 'body', 'shoe', 'bottom', 'shoeOver', 'shirt', 'handsFront', 'hairFront', 'hat', 'accessory'];

/* catalog slot -> what it paints. Slots that the catalog already knows (see catalog/check.mjs SLOTS). */
const SLOT_LAYER = { shirt: 'shirt', bottom: 'bottom', shoe: 'shoe', hat: 'hat', accessory: 'accessory' };

/* Layer names allowed inside item.wearable.layers[].layer (check.mjs uses the same list). */
export const WEARABLE_LAYERS = ['hairBack', 'hairFront', 'hairFrontUnderHat', 'body', 'shoe', 'bottom', 'shirt', 'handsFront', 'hat', 'accessory'];

const ready = it => it && it.wearable && it.wearable.status === 'ready' && Array.isArray(it.wearable.layers) && it.wearable.layers.length > 0;

/* outfit: { skin, hair, hairColor, shirt, bottom, shoe, hat, accessory }  (item ids, any may be empty)
   catalog: Map id -> item. Returns { layers:[{layer,file,tint?}], missing:[id], thumbsOnly:[id] } */
export function plan(outfit, catalog) {
  const get = id => (id && catalog.get(id)) || null;
  const out = { layers: [], missing: [], thumbsOnly: [] };
  const put = (layer, file, extra) => out.layers.push(Object.assign({ layer, file }, extra || {}));
  const skin = get(outfit.skin), hair = get(outfit.hair), shirt = get(outfit.shirt), bottom = get(outfit.bottom), shoe = get(outfit.shoe), hat = get(outfit.hat), acc = get(outfit.accessory);

  /* a dress (an item whose slots, or `occupies`, include both shirt and bottom, e.g. winter27_43_03) fills both slots, so the separate shirt and bottom are not drawn */
  const both = it => it && ['shirt', 'bottom'].every(sl => (it.occupies || it.slots || []).indexOf(sl) >= 0);
  const dress = [shirt, bottom].find(both) || null;

  const layerOf = (it, name) => it.wearable.layers.filter(l => l.layer === name);
  const use = (it, id, names) => {
    if (!it) return;
    if (!ready(it)) { out.thumbsOnly.push(id); return; }
    names.forEach(n => layerOf(it, n).forEach(l => put(n, l.file, l.tint ? { tint: l.tint } : null)));
  };

  put('shadow', 'shadow.png');
  if (hair) { if (ready(hair)) { layerOf(hair, 'hairBack').forEach(l => put('hairBack', l.file, { tint: outfit.hairColor || null })); } else out.thumbsOnly.push(outfit.hair); }
  if (skin) { if (ready(skin)) layerOf(skin, 'body').forEach(l => put('body', l.file)); else out.missing.push(outfit.skin); } else out.missing.push('skin');

  if (shoe) {
    if (!ready(shoe)) out.thumbsOnly.push(outfit.shoe);
    else { const over = shoe.drawOver === 'bottom'; layerOf(shoe, 'shoe').forEach(l => put(over ? 'shoeOver' : 'shoe', l.file)); }
  }
  if (dress) { use(dress, dress === shirt ? outfit.shirt : outfit.bottom, ['bottom', 'shirt']); }
  else { use(bottom, outfit.bottom, ['bottom']); use(shirt, outfit.shirt, ['shirt']); }
  if (shirt && ready(shirt)) layerOf(shirt, 'handsFront').forEach(l => put('handsFront', l.file)); /* hands/cuffs that must stay above the sleeve */

  /* hair in front: with a hat, use the under-hat front hair (no crown volume) and let the hat decide */
  if (hair && ready(hair)) {
    const wantUnder = !!(hat && ready(hat));
    const name = wantUnder && layerOf(hair, 'hairFrontUnderHat').length ? 'hairFrontUnderHat' : 'hairFront';
    layerOf(hair, name).forEach(l => put('hairFront', l.file, { tint: outfit.hairColor || null }));
    if (wantUnder && name === 'hairFront') out.missing.push(outfit.hair + ':hairFrontUnderHat');
  }
  use(hat, outfit.hat, ['hat']);
  use(acc, outfit.accessory, ['accessory']);

  out.layers.sort((a, b) => ORDER.indexOf(a.layer) - ORDER.indexOf(b.layer)); /* stable in modern engines: same-layer files keep their order */
  return out;
}

/* what the wardrobe grid shows: always the item's own thumbnail (never the wearable layer) */
export function thumbOf(item) {
  if (item.thumbnail) return item.thumbnail;
  if (item.sheet) return { sheet: item.sheet, xywh: item.xywh }; /* released items: the existing sheet cell is the thumbnail */
  return item.hex ? { hex: item.hex } : null;
}
