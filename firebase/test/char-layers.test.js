/* Character layer planner tests: (1) synthetic items for the rules, (2) the REAL catalog (releases + candidates) for every required combination.
   Path checks ("files exist") are separate from look checks: the look is verified on screen (see docs). node --test test/char-layers.test.js */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
import { plan, wear, thumbOf, keyOf, ORDER, CANVAS } from '../src/char-layers.js';
const W = (...l) => ({ status: 'ready', layers: l.map(([layer, file]) => ({ layer, file })) });
const cat = new Map(Object.entries({
  skin1: { id: 'skin1', slots: ['skin'], previewBody: 'body_1.png', wearable: { status: 'preview-only', layers: [] } },
  skin2: { id: 'skin2', slots: ['skin'], wearable: { status: 'pending', layers: [] } },
  hairA: { id: 'hairA', slots: ['hair'], wearable: W(['hairBack', 'hb_a.png'], ['hairFront', 'hf_a.png'], ['hairFrontUnderHat', 'hfu_a.png']) },
  hairB: { id: 'hairB', slots: ['hair'], wearable: W(['hairBack', 'hb_b.png'], ['hairFront', 'hf_b.png']) },
  headC: { id: 'headC', slots: ['hair'], wearable: { status: 'composite', layers: [{ layer: 'head', file: 'head_c.png' }] } },
  tee: { id: 'tee', slots: ['shirt'], wearable: W(['shirt', 'shirt_tee.png'], ['handsFront', 'hands_tee.png']) },
  jeans: { id: 'jeans', slots: ['bottom'], wearable: Object.assign(W(['bottom', 'bottom_jeans.png']), { variants: [{ ifShoe: ['boots', 'hitop'], file: 'bottom_jeans_boot.png' }] }) },
  sneak: { id: 'sneak', slots: ['shoe'], drawOver: 'none', wearable: W(['shoe', 'shoe_sneak.png']) },
  boots: { id: 'boots', slots: ['shoe'], drawOver: 'bottom', wearable: W(['shoe', 'shoe_boots.png']) },
  hitop: { id: 'hitop', slots: ['shoe'], drawOver: 'bottom', wearable: W(['shoe', 'shoe_hitop.png']) },
  dress: { id: 'dress', slots: ['shirt', 'bottom'], kind: 'set', wearable: W(['shirt', 'dress.png']) },
  cap: { id: 'cap', slots: ['hat'], wearable: W(['hat', 'cap.png']) },
  muffs: { id: 'muffs', slots: ['accessory'], kind: 'earmuffs', wearable: W(['accessory', 'muffs.png']) },
  scarf: { id: 'scarf', slots: ['accessory'], kind: 'scarf', wearable: W(['accessory', 'scarf.png']) },
  pack: { id: 'pack', slots: ['accessory'], kind: 'bag', wearable: W(['bagBack', 'pack_back.png'], ['bag', 'pack.png']) },
  glove: { id: 'glove', slots: ['accessory'], kind: 'glove', wearable: W(['glove', 'glove.png']) },
  watch: { id: 'watch', slots: ['accessory'], kind: 'watch', wearable: W(['watch', 'watch.png']) },
  pending: { id: 'pending', slots: ['shirt'], sheet: 'shirt.png', xywh: [10, 0, 10, 10], wearable: { status: 'pending', layers: [] } }
}));
const names = p => p.layers.map(l => l.layer), idx = (p, l) => names(p).indexOf(l), files = p => p.layers.map(l => l.file);
test('canvas is the shared 1024x2048', () => assert.deepEqual(CANVAS, { w: 1024, h: 2048 }));
test('basic outfit stacks back to front and is ok', () => {
  const p = plan({ skin: 'skin1', hair: 'hairA', shirt: 'tee', bottom: 'jeans', shoe: 'sneak' }, cat);
  assert.deepEqual(names(p), ['shadow', 'hairBack', 'body', 'shoe', 'bottom', 'shirt', 'handsFront', 'hairFront']); assert.equal(p.ok, true);
});
test('boots / high-tops go over pants, sneakers under; long pants use the matching variant file', () => {
  const a = plan({ skin: 'skin1', hair: 'hairA', shirt: 'tee', bottom: 'jeans', shoe: 'boots' }, cat), b = plan({ skin: 'skin1', hair: 'hairA', shirt: 'tee', bottom: 'jeans', shoe: 'sneak' }, cat);
  assert.ok(idx(a, 'shoeOver') > idx(a, 'bottom')); assert.ok(idx(b, 'shoe') < idx(b, 'bottom'));
  assert.ok(files(a).includes('bottom_jeans_boot.png') && !files(a).includes('bottom_jeans.png')); assert.ok(files(b).includes('bottom_jeans.png'));
});
test('a dress/set hides shirt and bottom, and taking it off brings the earlier outfit back', () => {
  const o1 = { skin: 'skin1', hair: 'hairA', shirt: 'tee', bottom: 'jeans', shoe: 'sneak' };
  const o2 = wear(o1, 'dress', cat), p = plan(o2, cat);
  assert.ok(files(p).includes('dress.png') && !files(p).includes('shirt_tee.png') && !files(p).includes('bottom_jeans.png'));
  const o3 = wear(o2, 'dress', cat); assert.deepEqual(o3, o1);
});
test('legacy: a dress stored in the shirt key still hides the bottom', () => {
  const p = plan({ skin: 'skin1', hair: 'hairA', shirt: 'dress', bottom: 'jeans' }, cat);
  assert.ok(!files(p).includes('bottom_jeans.png') && files(p).includes('dress.png'));
});
test('hat + hair: with an under-hat front the look is ok; without one it is NOT drawn as normal hair and NOT ok', () => {
  const a = plan({ skin: 'skin1', hair: 'hairA', hat: 'cap' }, cat), b = plan({ skin: 'skin1', hair: 'hairB', hat: 'cap' }, cat);
  assert.ok(files(a).includes('hfu_a.png') && !files(a).includes('hf_a.png')); assert.equal(a.ok, true); assert.ok(idx(a, 'hat') > idx(a, 'hairFront'));
  assert.ok(!files(b).includes('hf_b.png')); assert.equal(b.ok, false); assert.deepEqual(b.blocked, ['no-under-hat-hair:hairB']);
});
test('composite (face-including) head: only in preview mode, never tinted, hat gives a warning, not production ok', () => {
  const o = { skin: 'skin1', hair: 'headC', hairColor: 'base_hairColor_02', shirt: 'tee' };
  const a = plan(o, cat), b = plan(o, cat, { preview: true }), c = plan(Object.assign({ hat: 'cap' }, o), cat, { preview: true });
  assert.ok(!files(a).includes('head_c.png')); assert.equal(a.ok, false); assert.ok(files(b).includes('head_c.png')); assert.equal(b.previewOnly, true); assert.equal(b.ok, false);
  assert.equal(b.layers.find(l => l.layer === 'head').tint, undefined); assert.ok(idx(b, 'head') > idx(b, 'shirt')); assert.deepEqual(c.warnings, ['composite-head-with-hat:headC']);
});
test('missing skin is reported, never faked', () => { const p = plan({ skin: 'skin2', hair: 'hairA' }, cat); assert.deepEqual(p.missing, ['skin:skin2']); assert.equal(p.ok, false); });
test('exclusive pairs: hat vs earmuffs, glove vs watch (wear() swaps; plan() reports conflicts)', () => {
  const o = wear(wear({ skin: 'skin1', hair: 'hairA' }, 'cap', cat), 'muffs', cat); assert.equal(o.hat, undefined); assert.equal(o.earmuffs, 'muffs');
  const g = wear(wear({}, 'glove', cat), 'watch', cat); assert.equal(g.glove, undefined); assert.equal(g.watch, 'watch');
  const p = plan({ skin: 'skin1', hair: 'hairA', hat: 'cap', earmuffs: 'muffs' }, cat); assert.deepEqual(p.conflicts, ['hat+earmuffs']); assert.equal(p.ok, false); assert.ok(!files(p).includes('muffs.png'));
});
test('scarf and gloves, bag and clothes are independent; backpack body is behind the body, straps in front', () => {
  const p = plan({ skin: 'skin1', hair: 'hairA', shirt: 'tee', scarf: 'scarf', glove: 'glove', bag: 'pack' }, cat);
  assert.ok(idx(p, 'bagBack') < idx(p, 'body')); assert.ok(idx(p, 'bag') > idx(p, 'shirt')); assert.ok(idx(p, 'scarf') > idx(p, 'hairFront') && names(p).includes('glove'));
});
test('legacy single accessory key is routed by kind', () => {
  assert.equal(keyOf(cat.get('scarf')), 'scarf'); assert.equal(keyOf(cat.get('dress')), 'set');
  const p = plan({ skin: 'skin1', hair: 'hairA', accessory: 'scarf' }, cat); assert.ok(files(p).includes('scarf.png'));
});
test('pending items are never drawn from their thumbnail', () => {
  const p = plan({ skin: 'skin1', hair: 'hairA', shirt: 'pending' }, cat);
  assert.deepEqual(p.thumbsOnly, ['pending']); assert.ok(!names(p).includes('shirt')); assert.equal(p.ok, false); assert.deepEqual(thumbOf(cat.get('pending')), { sheet: 'shirt.png', xywh: [10, 0, 10, 10] });
});
test('ORDER covers every layer name the planner emits', () => { for (const it of cat.values()) for (const l of it.wearable.layers) assert.ok(ORDER.includes(l.layer) || l.layer === 'accessory' || l.layer === 'hairFrontUnderHat', l.layer); });

/* ---------- real catalog ---------- */
const root = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const real = new Map(); for (const sub of ['releases', 'candidates']) for (const f of fs.readdirSync(path.join(root, 'catalog', sub)).filter(x => x.endsWith('.json'))) for (const it of JSON.parse(fs.readFileSync(path.join(root, 'catalog', sub, f), 'utf8')).items) real.set(it.id, sub === 'candidates' ? Object.assign({ candidate: true }, it) : it);
const wf = f => fs.existsSync(path.join(root, 'web/character/w', f.replace(/\.png$/, '.webp')));
const HEADS = ['base_hair_01', 'base_hair_02', 'base_hair_03', 'base_hair_04', 'base_hair_05', 'base_hair_06'];
const wearables = [...real.values()].filter(it => it.wearable && it.wearable.status === 'ready');
test('real catalog: 58 wearable items (30 released + 28 candidates), none granted', () => {
  assert.equal(wearables.length, 58); assert.equal([...real.values()].filter(i => i.candidate).length, 28);
  for (const it of real.values()) if (it.candidate) assert.equal(it.grant, 'unset');
});
test('PATH check (not a look check): every file of every ready item and every variant exists, and all inputs resolve', () => {
  for (const it of wearables) { for (const l of it.wearable.layers) assert.ok(wf(l.file), it.id + ' ' + l.file); for (const v of it.wearable.variants || []) assert.ok(wf(v.file), v.file); }
  let n = 0; const tops = wearables.filter(i => keyOf(i) === 'shirt'), bots = wearables.filter(i => keyOf(i) === 'bottom'), shoes = wearables.filter(i => keyOf(i) === 'shoe');
  for (const h of HEADS) for (const t of tops) for (const b of bots) for (const s of shoes) { const p = plan({ skin: 'base_skin_01', hair: h, shirt: t.id, bottom: b.id, shoe: s.id }, real, { preview: true }); n++;
    for (const l of p.layers) assert.ok(l.file === 'shadow.png' || wf(l.file), l.file); assert.equal(p.missing.length, 0); assert.equal(p.layers.filter(l => l.layer === 'head').length, 1); }
  assert.ok(n > 2000);
});
test('real catalog: every long-pants + boots/high-top pair picks the right variant', () => {
  const f = (b, s) => files(plan({ skin: 'base_skin_01', hair: 'base_hair_01', bottom: b, shoe: s }, real, { preview: true }));
  assert.ok(f('base_bottom_03', 'winter27_45_01').includes('bottom_base_bottom_03_boot.png'));
  assert.ok(f('base_bottom_06', 'winter27_45_01').includes('bottom_base_bottom_06_boot.png'));
  assert.ok(f('base_bottom_06', 'base_shoe_05').includes('bottom_base_bottom_06_high.png'));
  assert.ok(f('base_bottom_06', 'winter27_45_02').includes('bottom_base_bottom_06_high.png'));
  assert.ok(f('base_bottom_03', 'base_shoe_05').includes('bottom_base_bottom_03_boot.png'));
  assert.ok(f('base_bottom_06', 'base_shoe_01').includes('bottom_base_bottom_06.png'));
});
test('real catalog: winter dress and overalls set hide shirt and bottom; mittens/watch and hat/earmuffs are exclusive', () => {
  const p = plan({ skin: 'base_skin_01', hair: 'base_hair_01', shirt: 'base_shirt_01', bottom: 'base_bottom_01', set: 'winter27_43_03' }, real, { preview: true });
  assert.ok(!files(p).includes('shirt_base_shirt_01.png') && !files(p).includes('bottom_base_bottom_01.png') && files(p).includes('shirt_winter27_43_03.png'));
  const q = plan({ skin: 'base_skin_01', hair: 'base_hair_01', set: 'set_overalls' }, real, { preview: true }); assert.ok(files(q).includes('set_overalls.png'));
  assert.deepEqual(wear({ glove: 'glove_navy' }, 'watch_sky', real), { watch: 'watch_sky' });
  assert.deepEqual(wear({ hat: 'hat_ball' }, 'winter27_44_02', real), { earmuffs: 'winter27_44_02' });
});
test('real catalog: production mode (no composite heads) is never ok, so the old avatar stays the default', () => {
  const p = plan({ skin: 'base_skin_01', hair: 'base_hair_01', shirt: 'base_shirt_01' }, real); assert.equal(p.ok, false); assert.deepEqual(p.blocked, ['composite-head:base_hair_01']);
});
test('real catalog: tall extra shoes use the boot/high variants; long extra pants with tall shoes are reported (cuff peeks out)', () => {
  const f = (b, s) => plan({ skin: 'base_skin_01', hair: 'base_hair_01', bottom: b, shoe: s }, real, { preview: true });
  assert.ok(files(f('base_bottom_06', 'feet_court')).includes('bottom_base_bottom_06_high.png'));
  assert.ok(files(f('base_bottom_06', 'feet_hiker')).includes('bottom_base_bottom_06_boot.png'));
  assert.ok(files(f('base_bottom_03', 'feet_court')).includes('bottom_base_bottom_03_boot.png'));
  assert.deepEqual(f('pants_denim', 'feet_hiker').warnings, ['cuff-peek:pants_denim+feet_hiker']);
  assert.deepEqual(f('pants_denim', 'feet_cleats').warnings, []); assert.deepEqual(f('pants_cargo', 'feet_court').warnings, []);
  assert.deepEqual(f('base_bottom_06', 'base_shoe_01').warnings, []);
});
