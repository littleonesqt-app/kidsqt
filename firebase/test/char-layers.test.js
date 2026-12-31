/* Unit tests for the character layer planner. Uses SYNTHETIC items only (no artwork): checks stacking order, boots vs pants,
   dress, hat/hair, missing resources, and that thumbnails stay separate from wearables. node --test test/char-layers.test.js */
import test from 'node:test'; import assert from 'node:assert/strict';
import { plan, thumbOf, ORDER, CANVAS } from '../src/char-layers.js';
const W = (...l) => ({ status: 'ready', layers: l.map(([layer, file]) => ({ layer, file })) });
const cat = new Map(Object.entries({
  skin1: { id: 'skin1', slots: ['skin'], wearable: W(['body', 'body_1.png']) },
  hairA: { id: 'hairA', slots: ['hair'], wearable: W(['hairBack', 'hb_a.png'], ['hairFront', 'hf_a.png'], ['hairFrontUnderHat', 'hfu_a.png']) },
  hairB: { id: 'hairB', slots: ['hair'], wearable: W(['hairBack', 'hb_b.png'], ['hairFront', 'hf_b.png']) },
  tee: { id: 'tee', slots: ['shirt'], sheet: 'shirt.png', xywh: [0, 0, 10, 10], wearable: W(['shirt', 'shirt_tee.png'], ['handsFront', 'hands_tee.png']) },
  jeans: { id: 'jeans', slots: ['bottom'], wearable: W(['bottom', 'bottom_jeans.png']) },
  sneak: { id: 'sneak', slots: ['shoe'], wearable: W(['shoe', 'shoe_sneak.png']) },
  boots: { id: 'boots', slots: ['shoe'], drawOver: 'bottom', wearable: W(['shoe', 'shoe_boots.png']) },
  dress: { id: 'dress', slots: ['shirt'], occupies: ['shirt', 'bottom'], wearable: W(['shirt', 'dress_top.png'], ['bottom', 'dress_skirt.png']) },
  cap: { id: 'cap', slots: ['hat'], wearable: W(['hat', 'cap.png']) },
  pending: { id: 'pending', slots: ['shirt'], sheet: 'shirt.png', xywh: [10, 0, 10, 10], wearable: { status: 'pending' } }
}));
const names = p => p.layers.map(l => l.layer);
const idx = (p, layer) => names(p).indexOf(layer);
test('canvas is the shared 1024x2048', () => assert.deepEqual(CANVAS, { w: 1024, h: 2048 }));
test('basic outfit stacks back to front', () => {
  const p = plan({ skin: 'skin1', hair: 'hairA', shirt: 'tee', bottom: 'jeans', shoe: 'sneak' }, cat);
  assert.deepEqual(names(p), ['shadow', 'hairBack', 'body', 'shoe', 'bottom', 'shirt', 'handsFront', 'hairFront']);
  assert.equal(p.missing.length, 0);
});
test('boots are drawn over the long pants, sneakers under them', () => {
  const a = plan({ skin: 'skin1', shirt: 'tee', bottom: 'jeans', shoe: 'boots' }, cat), b = plan({ skin: 'skin1', shirt: 'tee', bottom: 'jeans', shoe: 'sneak' }, cat);
  assert.ok(idx(a, 'shoeOver') > idx(a, 'bottom')); assert.ok(idx(b, 'shoe') < idx(b, 'bottom'));
});
test('a dress takes the shirt and bottom slots; the separate pieces are not drawn', () => {
  const p = plan({ skin: 'skin1', shirt: 'dress', bottom: 'jeans', shoe: 'sneak' }, cat);
  assert.deepEqual(p.layers.filter(l => /dress/.test(l.file)).map(l => l.layer), ['bottom', 'shirt']);
  assert.ok(!p.layers.some(l => /jeans/.test(l.file)));
});
test('with a hat the under-hat front hair is used; styles without one are reported', () => {
  const a = plan({ skin: 'skin1', hair: 'hairA', hat: 'cap' }, cat), b = plan({ skin: 'skin1', hair: 'hairB', hat: 'cap' }, cat);
  assert.ok(a.layers.some(l => l.file === 'hfu_a.png') && !a.layers.some(l => l.file === 'hf_a.png'));
  assert.ok(idx(a, 'hat') > idx(a, 'hairFront'));
  assert.deepEqual(b.missing, ['hairB:hairFrontUnderHat']);
});
test('hand layer stays above the shirt; hair colour tint is carried, not baked', () => {
  const p = plan({ skin: 'skin1', hair: 'hairA', hairColor: 'base_hairColor_02', shirt: 'tee' }, cat);
  assert.ok(idx(p, 'handsFront') > idx(p, 'shirt')); assert.equal(p.layers.find(l => l.layer === 'hairFront').tint, 'base_hairColor_02');
});
test('items without a wearable image are never drawn from their thumbnail', () => {
  const p = plan({ skin: 'skin1', shirt: 'pending' }, cat);
  assert.deepEqual(p.thumbsOnly, ['pending']); assert.ok(!p.layers.some(l => l.layer === 'shirt'));
  assert.deepEqual(thumbOf(cat.get('pending')), { sheet: 'shirt.png', xywh: [10, 0, 10, 10] });
});
test('thumbnail and wearable are independent fields; ORDER covers every layer used', () => {
  assert.notDeepEqual(thumbOf(cat.get('tee')), cat.get('tee').wearable);
  for (const it of cat.values()) for (const l of (it.wearable.layers || [])) assert.ok(ORDER.includes(l.layer) || l.layer === 'hairFrontUnderHat', l.layer);
});
