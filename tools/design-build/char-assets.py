#!/usr/bin/env python3
"""Official character pack (QT-DesignPack04) -> web assets. Originals stay untouched in design-src/DesignPack04.
Layers keep the shared 1024x2048 origin: every layer is scaled by the SAME factor (0.625 -> 640x1280) and never trimmed.
Pets 768x768 -> 384x384. Usage: python3 char-assets.py <repo-root>"""
import sys, os, json
from PIL import Image
root = sys.argv[1]; src = os.path.join(root, 'design-src/DesignPack04'); out = os.path.join(root, 'firebase/web/character')
os.makedirs(os.path.join(out, 'w'), exist_ok=True); os.makedirs(os.path.join(out, 'pets'), exist_ok=True)
SC = (640, 1280); rep = {}
for f in sorted(os.listdir(os.path.join(src, 'character'))):
    im = Image.open(os.path.join(src, 'character', f)).convert('RGBA'); assert im.size == (1024, 2048), f
    o = os.path.join(out, 'w', f[:-4] + '.webp'); im.resize(SC, Image.LANCZOS).save(o, 'WEBP', quality=86, alpha_quality=95, method=6, exact=True)
    rep['w/' + f[:-4] + '.webp'] = os.path.getsize(o)
for f in sorted(os.listdir(os.path.join(src, 'pets'))):
    im = Image.open(os.path.join(src, 'pets', f)).convert('RGBA'); assert im.size == (768, 768), f
    o = os.path.join(out, 'pets', f[:-4] + '.webp'); im.resize((384, 384), Image.LANCZOS).save(o, 'WEBP', quality=88, alpha_quality=95, method=6, exact=True)
    rep['pets/' + f[:-4] + '.webp'] = os.path.getsize(o)
json.dump({'canvas': [1024, 2048], 'shipped': list(SC), 'scale': 0.625, 'bytes': rep}, open(os.path.join(out, 'sizes.json'), 'w'), indent=1)
print(len(rep), 'files', sum(rep.values()) // 1024, 'KB; largest', max(rep.values()) // 1024, 'KB')
