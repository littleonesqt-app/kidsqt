#!/usr/bin/env python3
"""alpha.7: DesignPack05 -> web assets + additive catalog merge. Originals stay in design-src/DesignPack05.
Same rules as alpha.6: every layer scaled by the same 0.625 (1024x2048 -> 640x1280), never trimmed. Usage: python3 a7-merge.py <repo-root>"""
import sys, os, json
from PIL import Image
root = sys.argv[1]; src = os.path.join(root, 'design-src/DesignPack05'); web = os.path.join(root, 'firebase/web/character'); cat = os.path.join(root, 'firebase/catalog')
os.makedirs(os.path.join(web, 'w'), exist_ok=True); os.makedirs(os.path.join(web, 't'), exist_ok=True); os.makedirs(os.path.join(web, 'ui'), exist_ok=True)
SC = (640, 1280); n = 0; size = 0
for f in sorted(os.listdir(os.path.join(src, 'art'))):
    im = Image.open(os.path.join(src, 'art', f)).convert('RGBA'); assert im.size == (1024, 2048), f
    o = os.path.join(web, 'w', f[:-4] + '.webp'); im.resize(SC, Image.LANCZOS).save(o, 'WEBP', quality=86, alpha_quality=95, method=6, exact=True); n += 1; size += os.path.getsize(o)
for f in sorted(os.listdir(os.path.join(src, 'thumb'))):
    im = Image.open(os.path.join(src, 'thumb', f)).convert('RGBA')
    o = os.path.join(web, 't', f[:-4] + '.webp'); im.resize((160, 160), Image.LANCZOS).save(o, 'WEBP', quality=88, alpha_quality=95, method=6, exact=True); n += 1; size += os.path.getsize(o)
for f in sorted(os.listdir(os.path.join(src, 'ui'))):
    im = Image.open(os.path.join(src, 'ui', f)).convert('RGBA')
    o = os.path.join(web, 'ui', f[:-4] + '.webp'); im.resize((128, 128), Image.LANCZOS).save(o, 'WEBP', quality=90, alpha_quality=95, method=6, exact=True); n += 1; size += os.path.getsize(o)
# superseded by the new body/hair layers (face-including composite heads and the old peach body must never be drawn together with them)
for f in ['body_peach', 'head_bob', 'head_buns', 'head_curls', 'head_part', 'head_pigtails', 'head_waves']:
    p = os.path.join(web, 'w', f + '.webp')
    if os.path.exists(p): os.remove(p)
print(n, 'files', size // 1024, 'KB')

# ---- appearance.json -> starter release (merge by id; names, sheets, thumbnails and ids untouched)
app = {a['id']: a for a in json.load(open(os.path.join(src, 'appearance.json')))}
rp = os.path.join(cat, 'releases/2027-01-starter.json'); rel = json.load(open(rp)); hit = 0
for it in rel['items']:
    a = app.get(it['id'])
    if not a: continue
    hit += 1
    if 'wearable' in a: it['wearable'] = a['wearable']
    if 'tintIndex' in a: it['tintIndex'] = a['tintIndex']
    if it['id'].startswith('base_skin'): it.pop('previewBody', None)
assert hit == len(app) == 13, hit
json.dump(rel, open(rp, 'w'), ensure_ascii=False, indent=1); open(rp, 'a').write('\n')

# ---- cuffs.json -> variants of the three extra long pants (ids checked against the catalog)
cuffs = json.load(open(os.path.join(src, 'cuffs.json')))
ids = {i['id'] for f in os.listdir(os.path.join(cat, 'releases')) if f.endswith('.json') and f != 'ids.lock.json' for i in json.load(open(os.path.join(cat, 'releases', f)))['items']}
ep = os.path.join(cat, 'candidates/2027-01-extra.json'); ex = json.load(open(ep)); ids |= {i['id'] for i in ex['items']}
shoes = {}
for k, mode in cuffs['shoes'].items():
    sid = k[5:] if k.startswith('shoe_') and k[5:] in ids else k
    assert sid in ids, 'cuffs.json shoe key not in catalog: ' + k
    shoes[sid] = mode
for it in ex['items']:
    m = cuffs['map'].get(it['id'])
    if not m: continue
    it['longPants'] = True
    it['wearable']['variants'] = [{'ifShoe': sorted(s for s, md in shoes.items() if md == md2), 'file': m[md2], 'mode': md2} for md2 in ('boot', 'high')]
    it['wearable'].pop('variantNote', None)
json.dump(ex, open(ep, 'w'), ensure_ascii=False, indent=1); open(ep, 'a').write('\n')

# ---- February candidates (grant unset, preview only)
feb = json.load(open(os.path.join(src, 'february.json'))); items = []
for f in feb:
    sl = f['slot']; it = {'id': f['id'], 'ko': f['ko'], 'en': f['en'], 'slots': [sl], 'grant': 'unset', 'month': '2027-02', 'proposedFriday': f['proposedFriday']}
    lay = {'shirt': 'shirt', 'bottom': 'bottom', 'shoe': 'shoe', 'accessory': 'bag'}[sl]
    if sl == 'accessory': it['kind'] = 'bag'
    if sl == 'shoe': it['drawOver'] = f.get('drawOver', 'none')
    it['wearable'] = {'status': 'ready', 'layers': [{'layer': lay, 'file': f['file']}]}
    it['thumbnail'] = {'file': 't/' + f['id'] + '.webp'}
    items.append(it)
json.dump({'release': '2027-02-feb', 'candidate': True, 'description': 'Release CANDIDATE: 12 February items from DesignPack05 (3 per Friday, proposed dates in LA time, not verified against the weekly packs). grant:"unset": nothing is given to anyone. Preview only.', 'items': items}, open(os.path.join(cat, 'candidates/2027-02-feb.json'), 'w'), ensure_ascii=False, indent=1)
print('feb', len(items))
