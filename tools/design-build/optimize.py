#!/usr/bin/env python3
"""Official common-design pack (QT-Web-All) -> app assets. Shapes and colours are NOT touched: only downscaled where the
render size is far smaller than the file (README: "렌더링 크기가 작은 경우 축소본 생성을 권합니다"), lossless-ish webp.
Usage: python3 optimize.py <QT-Web-All/assets> <firebase/web/design>"""
import sys, os, shutil, json
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
# name -> max width (None = keep as delivered)
W = {'B01':None,'C01':None,'C02':None,'C03':None,'C04':None,'C05':256,'E01':320,'E02':None,'E04':384,'E08':160,
     'H01':128,'H02':128,'I01':256,'I02':256,'I03':512,'I04':512,'I05':512,'I06':512,'I07':512,'J01':256,'K10':None,
     'L16':128,'N01':1600,'N02':256,'N03':None,'N04':256,'N05':256}
for i in range(1, 11): W['G%02d' % i] = 400
rep = []
for f in sorted(os.listdir(src)):
    p = os.path.join(src, f); base = f.split('_')[0]
    if f.startswith('bg_'):
        shutil.copy(p, os.path.join(dst, 'bg', f)); rep.append((f, 'copy')); continue
    if f.startswith('app-'):
        shutil.copy(p, os.path.join(dst, 'icons', f)); rep.append((f, 'copy')); continue
    if f.endswith('.svg'):
        shutil.copy(p, os.path.join(dst, 'ui', f)); rep.append((f, 'copy')); continue
    if base in W and f.endswith('.webp'):
        im = Image.open(p); mw = W[base]
        if mw and im.width > mw:
            im = im.resize((mw, round(im.height * mw / im.width)), Image.LANCZOS)
        out = os.path.join(dst, 'ui', f); im.save(out, 'WEBP', quality=92, method=6, exact=True)
        rep.append((f, '%dx%d %dKB' % (im.width, im.height, os.path.getsize(out) // 1024)))
tot = sum(os.path.getsize(os.path.join(r, x)) for r, _, fs in os.walk(dst) for x in fs)
print(len(rep), 'files', tot // 1024, 'KB total')
