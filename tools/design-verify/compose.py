#!/usr/bin/env python3
"""Technical try-on check for the official Winter-2027 starter art (alpha.6 analysis).
Usage: python3 compose.py <unzipped-design-dir> <out-dir>
Uses ONLY the official sheets. White backgrounds are removed by flood fill from the border (interior whites stay).
There is no bare common body in the package, so the official starter girl (tones.png, skin 1) is the body proxy and the
new garments are laid over her clothes: this shows scale/anchor problems, it is not the final renderer."""
import sys, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
src, out = sys.argv[1], sys.argv[2]
cat = {i['id']: i for i in json.load(open(f'{src}/catalog.json'))['items']}

def key_white(im, thr=238, feather=1.2):
    """transparent background for RGB art on white: only the white region connected to the border is removed"""
    a = np.array(im.convert('RGB')).astype(np.int16)
    near = (a.min(axis=2) >= thr)
    lab, n = ndi.label(near)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    alpha = (~bg).astype(np.float32)
    alpha = ndi.gaussian_filter(alpha, feather)
    alpha = np.clip((alpha - 0.35) / 0.4, 0, 1)
    rgba = np.dstack([a.astype(np.uint8), (alpha * 255).astype(np.uint8)])
    return Image.fromarray(rgba, 'RGBA')

def cell(item_id):
    it = cat[item_id]; sheet = Image.open(f"{src}/{it['sheet']}"); x, y, w, h = it['xywh']
    c = sheet.crop((x, y, x + w, y + h))
    if c.mode == 'RGBA' and np.array(c)[..., 3].min() < 250: c = c
    else: c = key_white(c)
    return c

def trim(im):
    bb = im.split()[3].point(lambda v: 255 if v > 12 else 0).getbbox()
    return im.crop(bb) if bb else im

def fit(im, x0, y0, x1, y1, *, anchor='tl'):
    """scale `im` so its width matches the target box width; place at (x0, y0)"""
    w = x1 - x0; s = w / im.width
    return im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS), s

body = key_white(Image.open(f'{src}/art/tones.png').crop((0, 0, 512, 1024)))
I = {k: trim(cell(k)) for k in ['base_shirt_01', 'base_bottom_01', 'base_shoe_01', 'base_bottom_06', 'winter27_43_01', 'winter27_45_01']}

# anchors measured on the starter girl (512x1024 cell): shirt body, waist, feet
SH = dict(x0=152, x1=390, y=435); BT = dict(x0=165, x1=382, y=612); FT = dict(x0=143, x1=407, y=815)
def put(canvas, im, x_center, y_top, width):
    s = width / im.width; r = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    canvas.alpha_composite(r, (round(x_center - r.width / 2), round(y_top))); return r.size

def look(parts):
    c = Image.new('RGBA', body.size, (0, 0, 0, 0)); c.alpha_composite(body)
    for name, (xc, yt, wd) in parts: put(c, I[name], xc, yt, wd)
    return c

cx = (SH['x0'] + SH['x1']) / 2
A = look([('base_bottom_01', (273, 612, 225)), ('base_shirt_01', (271, 432, 252)), ('base_shoe_01', (275, 830, 232))])
B = look([('base_bottom_06', (273, 606, 232)), ('winter27_43_01', (271, 425, 282)), ('winter27_45_01', (275, 812, 262))])

def panel(ims, labels, path, title):
    W = 512 * len(ims); H = 1024 + 150
    sheet = Image.new('RGB', (W, H), (250, 244, 232)); d = ImageDraw.Draw(sheet)
    f = ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', 30, index=1)
    for i, (im, lb) in enumerate(zip(ims, labels)):
        bg = Image.new('RGBA', im.size, (250, 244, 232, 255)); bg.alpha_composite(im); sheet.paste(bg.convert('RGB'), (i * 512, 0))
        for j, line in enumerate(lb.split('\n')): d.text((i * 512 + 20, 1030 + j * 36), line, font=f, fill=(74, 44, 37))
    d.text((20, 1112), title, font=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', 22, index=1), fill=(120, 100, 90))
    sheet.save(path)
panel([body, A, B], ['공식 시작 캐릭터\n(기준)', '검증 1\n티셔츠+청반바지+하늘 운동화', '검증 2\n겨울 니트+긴 청바지+겨울 부츠'], f'{out}/tryon-check.png', '공식 이미지 그대로 겹쳐 본 기술 검증 (공통 맨몸 원본이 없어 시작 캐릭터를 몸 대신 사용)')
for n, im in (('A', A), ('B', B)): im.save(f'{out}/tryon-{n}.png')
print('ok')
