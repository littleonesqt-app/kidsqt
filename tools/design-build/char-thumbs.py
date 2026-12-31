#!/usr/bin/env python3
"""Wardrobe thumbnails (160x160 webp, transparent) -> firebase/web/character/t/<itemId>.webp
 - released items: the official sheet cell (catalog thumbnail.sheet + xywh), white background keyed out by flood fill from the cell edge
 - new candidate items: a reduced copy of the wearable layer (trimmed to its own bounding box ONLY for the thumbnail; the layer itself is never trimmed)
Usage: python3 char-thumbs.py <repo-root> <folder with the official sheets (art/*.png)>"""
import sys, os, json
from PIL import Image, ImageDraw
root, art = sys.argv[1], sys.argv[2]; T = 160; out = os.path.join(root, 'firebase/web/character/t'); os.makedirs(out, exist_ok=True)
cat = os.path.join(root, 'firebase/catalog'); src = os.path.join(root, 'design-src/DesignPack04/character')
def fit(im):
    bb = im.getbbox(); im = im.crop(bb); s = (T - 12) / max(im.size); im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    c = Image.new('RGBA', (T, T), (0, 0, 0, 0)); c.paste(im, ((T - im.width) // 2, (T - im.height) // 2), im); return c
def key_white(cell):
    cell = cell.convert('RGB'); w, h = cell.size; m = Image.new('L', (w, h), 0); px = cell.load()
    bgmask = Image.new('L', (w + 2, h + 2), 0)
    # flood fill the near-white region connected to the border
    from collections import deque
    seen = bytearray(w * h); dq = deque()
    def white(x, y): r, g, b = px[x, y]; return r > 238 and g > 232 and b > 220
    for x in range(w):
        for y in (0, h - 1): dq.append((x, y))
    for y in range(h):
        for x in (0, w - 1): dq.append((x, y))
    while dq:
        x, y = dq.popleft()
        if x < 0 or y < 0 or x >= w or y >= h or seen[y * w + x] or not white(x, y): continue
        seen[y * w + x] = 1
        dq.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    a = Image.new('L', (w, h), 255); ap = a.load()
    for y in range(h):
        for x in range(w):
            if seen[y * w + x]: ap[x, y] = 0
    from PIL import ImageFilter
    a = a.filter(ImageFilter.GaussianBlur(0.7)).point(lambda v: 0 if v < 40 else v)
    rgba = cell.convert('RGBA'); rgba.putalpha(a); return rgba
# these starter sheets have opaque vignette backgrounds that cannot be keyed cleanly: their thumbnails come from the official wearable/pet image instead
# (the catalog keeps thumbnail.sheet + xywh as the record of the original selection image)
OPAQUE = {'shirt.png', 'bottom.png', 'shoe.png', 'hair.png', 'pet.png'}
n = 0
for sub in ('releases', 'candidates'):
    for f in sorted(os.listdir(os.path.join(cat, sub))):
        r = json.load(open(os.path.join(cat, sub, f)))
        for it in r['items']:
            t = it.get('thumbnail') or {}
            derive = t.get('sheet') in OPAQUE and sub == 'releases'
            if derive:
                w = it.get('wearable') or {}; lay = [l['file'] for l in w.get('layers', []) if l['layer'] not in ('bagBack',)]
                if it['slots'] == ['pet']: im = fit(Image.open(os.path.join(root, 'design-src/DesignPack04/pets', it['id'] + '.png')).convert('RGBA'))
                elif lay: im = fit(Image.open(os.path.join(src, lay[-1])).convert('RGBA'))
                else: continue
            elif t.get('sheet'):
                x, y, w, h = t['xywh']; cell = Image.open(os.path.join(art, t['sheet'])).crop((x, y, x + w, y + h)); im = fit(key_white(cell))
            elif sub == 'candidates':
                lay = [l for l in it['wearable']['layers'] if l['layer'] not in ('bagBack',)][-1]['file']
                im = fit(Image.open(os.path.join(src, lay)).convert('RGBA'))
            else: continue
            im.save(os.path.join(out, it['id'] + '.webp'), 'WEBP', quality=90, alpha_quality=95, method=6); n += 1
print(n, 'thumbnails')
