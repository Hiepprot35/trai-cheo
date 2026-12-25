#!/usr/bin/env python3
"""Ghép lại khu chợ chỉ từ export/ (ảnh WebP + mkt_map.json) để soát: python3 verify_export.py <ảnh ra.png> [giây]"""
import json, math, sys
from pathlib import Path
from PIL import Image

E = Path(__file__).parent / 'export'
M = json.loads((E / 'mkt_map.json').read_text())
t = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
cache = {}

def frame(key, i=0):
    d = M['images'][key]
    img = cache.setdefault(key, Image.open(E / d['file']).convert('RGBA'))
    cols = d.get('cols', 1)
    x, y = (i % cols) * d['w'], (i // cols) * d['h']
    return img.crop((x, y, x + d['w'], y + d['h']))

canvas = Image.new('RGBA', tuple(M['size']))

def paste(img, x, y):
    layer = Image.new('RGBA', canvas.size)
    layer.paste(img, (int(x), int(y)))
    canvas.alpha_composite(layer)

def put(o):
    d = M['images'][o['key']]
    i = o['anim']['seq'][int(t * o['anim']['fps']) % len(o['anim']['seq'])] if 'anim' in o else 0
    img = frame(o['key'], i)
    paste(img, o['x'] - d['w'] / 2, o['y'] - d['h'])

def put_npc(n):
    d = M['images'][n['key']]
    x, f, flip, down = n.get('x'), n.get('frame', 0), False, False
    if 'walk' in n:
        w = n['walk']; T, A, B = w['seconds'], w['from'], w['to']
        u = t % (2 * T + 2)
        if u < T: dist = (B - A) * u / T; x = A + dist; f = w['frames'][int(dist // 3) % 4]
        elif u < T + 1: x, f = B, 1
        elif u < 2 * T + 1: dist = (B - A) * (u - T - 1) / T; x = B - dist; f = w['frames'][int(dist // 3) % 4]; flip = True
        else: x, f = A, 0
        x = math.floor(x + 0.5)
    else:
        down = math.sin(2 * math.pi * t / n['idle']['period'] + n['idle']['phase']) < -0.25
    img = frame(n['key'], f)
    if flip:
        img = img.transpose(Image.FLIP_LEFT_RIGHT)
    left, top = x - d['w'] // 2, n['y'] - 25
    if down:  # nửa trên hạ 1 px, chân đứng yên
        cut = d['h'] - 6
        # hàng chân vẽ sau nên đè lên hàng thân vừa hạ xuống, giống trong cảnh
        upper, lower = img.crop((0, 0, d['w'], cut)), img.crop((0, cut, d['w'], d['h']))
        img = Image.new('RGBA', img.size); img.paste(upper, (0, 1)); img.alpha_composite(lower, (0, cut))
    paste(img, left, top)

paste(frame(M['ground']), 0, 0)
s = M['npcShadow']; sd = M['images'][s['key']]
everything = [(o['depth'], 0, o) for o in M['objects']] + [(n['depth'], 1, n) for n in M['npcs']]
for n in M['npcs']:
    if n['shadow']:
        x = n.get('x')
        if 'walk' in n:
            w = n['walk']; u = t % 24; T, A, B = w['seconds'], w['from'], w['to']
            x = math.floor((A + (B - A) * u / T if u < T else B if u < T + 1 else B - (B - A) * (u - T - 1) / T if u < 2 * T + 1 else A) + 0.5)
        paste(frame(s['key']), x + s['dx'] - sd['w'] / 2, n['y'] + s['dy'] - sd['h'])
for _, kind, o in sorted(everything, key=lambda e: e[0]):
    (put_npc if kind else put)(o)
canvas.save(sys.argv[1])
