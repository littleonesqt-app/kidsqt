#!/usr/bin/env python3
"""Checks every shipped design image: real size, alpha, transparent-edge cropping, and pixel density at the size the app draws it.
Usage: python3 verify.py <firebase/web/design> > report.md   (density = shipped px / CSS px; 2.0+ is crisp on 2x phones, 3.0 on 3x)"""
import sys, os
from PIL import Image
D = sys.argv[1]
# name prefix -> largest CSS size the app draws it at (width x height); from firebase wrappers in public/app.js
R = {'B01': (390, 176), 'C01': (390, 150), 'C02': (390, 150), 'C03': (390, 150), 'C04': (64, 37), 'C05': (48, 48), 'E01': (104, 78), 'E02': (390, 52),
     'E04': (132, 132), 'E08': (30, 30), 'H01': (22, 22), 'H02': (22, 22), 'I01': (40, 40), 'I02': (40, 40), 'I03': (130, 130), 'I04': (130, 130), 'I05': (130, 130),
     'I06': (130, 130), 'I07': (130, 130), 'J01': (96, 96), 'K10': (390, 330), 'L16': (32, 32), 'N01': (390, 200), 'N02': (80, 80), 'N03': (390, 210), 'N04': (44, 44), 'N05': (44, 44)}
for i in range(1, 11): R['G%02d' % i] = (86, 103)
print('| file | shipped px | KB | alpha | drawn at (CSS px) | density | note |\n|---|---|---|---|---|---|---|')
bad = 0
for f in sorted(os.listdir(os.path.join(D, 'ui'))):
    if not f.endswith('.webp'): continue
    p = os.path.join(D, 'ui', f); im = Image.open(p); k = f.split('_')[0]; cw, ch = R.get(k, (0, 0))
    a = im.mode in ('RGBA', 'LA'); note = ''
    if a:
        bb = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
        if bb and (bb[0] == 0 or bb[1] == 0 or bb[2] == im.width or bb[3] == im.height): note = 'touches edge (check cropping)'
    dens = max(im.width / cw, im.height / ch) if cw else 0
    dens = min(im.width / cw, im.height / ch) if cw else 0
    if cw and dens < 2: note = (note + '; ' if note else '') + 'below 2x'; bad += 1
    print('| %s | %dx%d | %d | %s | %dx%d | %.1fx | %s |' % (f, im.width, im.height, os.path.getsize(p) // 1024, 'yes' if a else 'no', cw, ch, dens, note))
print('\nSVG menu icons (D01-D05): vector, 32px source drawn at 24px.')
print('\nimages below 2x density: %d' % bad)
