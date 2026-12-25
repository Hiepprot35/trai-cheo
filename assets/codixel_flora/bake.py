#!/usr/bin/env python3
"""Sinh khóm hoa (4 màu x 4 mùa) vào assets/images/props/plants/.

Tên cx_flower_<mùa>_<n>: cùng dáng bốn mùa, chỉ đổi màu và số bông.
Chạy: python3 assets/codixel_flora/bake.py [ảnh_xem_trước.png]
"""
import math
import random
import sys
from pathlib import Path

from PIL import Image

OUT = Path(__file__).resolve().parents[1] / 'images' / 'props' / 'plants'
W, H = 28, 21

# lá: viền, tối, giữa, sáng
LEAF = {
    'spring': ['#1f4632', '#34703a', '#52983e', '#8cc850'],
    'summer': ['#163a2c', '#285c32', '#418538', '#72b446'],
    'autumn': ['#4a3218', '#7a5424', '#a87c30', '#d0a846'],
    'winter': ['#3c5266', '#5e7c8c', '#86a4ae', '#e8f2fa'],
}
# hoa: viền, tối, giữa, sáng, nhuỵ
BLOOM = [
    ['#6e1420', '#b82834', '#e8483c', '#ff8c6a', '#ffe070'],   # đỏ
    ['#8a2c5c', '#d0528c', '#f47cae', '#ffc0d8', '#ffe070'],   # hồng
    ['#8a5a10', '#d89a18', '#f8c828', '#ffee80', '#a8581c'],   # vàng
    ['#33347a', '#5058b4', '#7884e0', '#b4bcf8', '#fff2b0'],   # tím xanh
]


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)


def clump(variant, season):
    r = random.Random(100 + variant)          # cùng dáng cho cả bốn mùa
    px = {}
    leaf, bloom = LEAF[season], BLOOM[variant]

    def put(x, y, c):
        if 0 <= x < W and 0 <= y < H:
            px[x, y] = c

    # tán lá thấp: nhiều phiến nhọn toả từ gốc
    for _ in range(34):
        bx = r.gauss(W / 2, 4.6)
        tall = r.uniform(3, 8) * max(.35, 1 - abs(bx - W / 2) / 16)
        lean = (bx - W / 2) * .28 + r.uniform(-1, 1)
        n = int(tall) + 1
        for i in range(n + 1):
            u = i / max(1, n)
            x, y = round(bx + lean * u * u), round(H - 3 - tall * u + r.random() * .4)
            c = leaf[1] if u < .35 else leaf[2] if u < .8 else leaf[3]
            put(x, y, c)
            if u < .5:
                put(x + 1, y, leaf[1])
                put(x, y + 1, leaf[1])

    # cuống và bông: bông sau cao hơn vẽ trước
    spots = [(8, 8), (19, 7), (13, 4), (5, 12), (22, 12), (15, 11), (10, 13)]
    spots = [(x + r.randint(-1, 1), y + r.randint(-1, 1), r.random() < .6) for x, y in spots]
    count = {'spring': 7, 'summer': 7, 'autumn': 5, 'winter': 3}[season]
    for x, y, big in sorted(spots[:count], key=lambda s: s[1]):
        for j in range(y + 2, H - 4):
            put(x, j, leaf[1])
        if big:
            shape = ['.oho.', 'ohmmo', 'hm.md', 'omddo', '.odo.'] if variant % 2 else ['.h.h.', 'hhmmm', '.m.m.', 'mmddd', '.d.d.']
        else:
            shape = ['.h.', 'mmm', '.d.']
        c = {'o': bloom[0], 'd': bloom[1], 'm': bloom[2], 'h': bloom[3]}
        half = len(shape) // 2
        for j, row in enumerate(shape):
            for i, ch in enumerate(row):
                if ch != '.':
                    put(x - half + i, y - half + j, c[ch])
        put(x, y, bloom[4])
        if season == 'winter':                       # tuyết đọng trên bông
            for i in range(-half, half):
                put(x + i, y - half, leaf[3])

    # viền tối phía dưới và bóng tiếp đất
    im = Image.new('RGBA', (W, H))
    for x in range(W):
        for y in range(H):
            if ((x + .5 - W / 2) / 11) ** 2 + ((y + .5 - (H - 2.5)) / 2.6) ** 2 <= 1:
                im.putpixel((x, y), (30, 40, 80, 80))
    edge = {}
    for (x, y) in px:
        for dx, dy in ((1, 0), (-1, 0), (0, 1)):
            q = (x + dx, y + dy)
            if q not in px and q[1] < H - 1 and q[1] > 8 and 0 <= q[0] < W:
                edge[q] = leaf[0]
    for (x, y), c in {**edge, **px}.items():
        im.putpixel((x, y), rgb(c))
    if season == 'winter':
        for x in range(2, W - 2):
            for y in range(H - 4, H - 1):
                if math.sin(x * 1.7 + variant) + (y - H + 4) > .4 and im.getpixel((x, y))[3] > 0:
                    im.putpixel((x, y), rgb('#f4faff' if y < H - 2 else '#cfdeeb'))
    return im


def main():
    rows = []
    for season in ('spring', 'summer', 'autumn', 'winter'):
        row = []
        for v in range(4):
            im = clump(v, season)
            box = im.getbbox()
            im = im.crop((0, box[1], W, box[3]))     # đáy sát pixel thấp nhất, giữ tâm ngang
            im.save(OUT / f'cx_flower_{season}_{v}.webp', 'WEBP', lossless=True, method=6, exact=True)
            row.append(im)
        rows.append(row)
    if len(sys.argv) > 1:
        sheet = Image.new('RGBA', ((W + 4) * 4, (H + 4) * 4), (132, 189, 104, 255))
        for j, row in enumerate(rows):
            for i, im in enumerate(row):
                sheet.alpha_composite(im, (i * (W + 4) + 2, j * (H + 4) + H - im.height + 2))
        sheet.resize((sheet.width * 8, sheet.height * 8), Image.NEAREST).save(sys.argv[1])


if __name__ == '__main__':
    main()
