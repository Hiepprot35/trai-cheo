"""Hàm dùng chung của bộ nhân vật chibi."""
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
INK = (45, 20, 42, 255)
ITEM_NAMES = ['pumpkin', 'turnip', 'log', 'crate', 'fish', 'egg', 'flower_pot', 'gift']


def rgb(h, a=255):
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (a,)


def shade(c, f):
    target = 255 if f > 0 else 20
    return tuple(int(v + (target - v) * abs(f)) for v in c[:3]) + (255,)


def layer(size):
    img = Image.new('RGBA', size)
    return img, ImageDraw.Draw(img)


def outlined(img, color=INK):
    """Viền 1 px quanh phần đặc của lớp."""
    w, h = img.size
    src = img.load()
    out = img.copy()
    dst = out.load()
    for y in range(h):
        for x in range(w):
            if src[x, y][3]:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if 0 <= x + dx < w and 0 <= y + dy < h and src[x + dx, y + dy][3] > 200:
                    dst[x, y] = color
                    break
    return out


def item_icon(name):
    img, d = layer((16, 16))
    if name == 'pumpkin':
        d.ellipse([2, 5, 13, 14], fill=rgb('e8852c'))
        d.ellipse([5, 5, 10, 14], fill=rgb('f59f3a'))
        d.rectangle([7, 2, 8, 5], fill=rgb('4e7a35'))
    elif name == 'turnip':
        d.ellipse([3, 6, 12, 14], fill=rgb('f1e6ee'))
        d.chord([3, 6, 12, 14], 180, 360, fill=rgb('b4538c'))
        d.line([(7, 6), (4, 2)], fill=rgb('5c9642'), width=2)
        d.line([(8, 6), (11, 2)], fill=rgb('7bc96f'), width=2)
    elif name == 'log':
        d.rectangle([1, 6, 12, 12], fill=rgb('8a5a35'))
        d.ellipse([9, 6, 14, 12], fill=rgb('e0b37c'))
        d.ellipse([11, 8, 12, 10], fill=rgb('8a5a35'))
        d.line([(3, 8), (8, 8)], fill=rgb('6b4226'))
    elif name == 'crate':
        d.rectangle([2, 4, 13, 13], fill=rgb('b88352'))
        d.line([(2, 7), (13, 7)], fill=rgb('8a5a35'))
        d.line([(2, 10), (13, 10)], fill=rgb('8a5a35'))
        d.line([(5, 4), (5, 13)], fill=rgb('6b4226'))
        d.line([(10, 4), (10, 13)], fill=rgb('6b4226'))
    elif name == 'fish':
        d.ellipse([2, 6, 11, 12], fill=rgb('5a9bd4'))
        d.polygon([(10, 9), (14, 5), (14, 13)], fill=rgb('3d78ad'))
        d.point((4, 8), fill=INK)
        d.line([(4, 11), (9, 11)], fill=rgb('cfe6f7'))
    elif name == 'egg':
        d.ellipse([4, 3, 11, 13], fill=rgb('f7ecd6'))
        d.line([(6, 5), (5, 8)], fill=rgb('ffffff'))
    elif name == 'flower_pot':
        d.polygon([(4, 9), (11, 9), (10, 14), (5, 14)], fill=rgb('c0603a'))
        d.line([(7, 9), (7, 6)], fill=rgb('4e7a35'))
        d.ellipse([5, 2, 10, 7], fill=rgb('f7a8c4'))
        d.point((7, 4), fill=rgb('ffe27a'))
    elif name == 'gift':
        d.rectangle([3, 6, 12, 13], fill=rgb('c83e4d'))
        d.rectangle([7, 6, 8, 13], fill=rgb('ffe27a'))
        d.line([(7, 5), (5, 3)], fill=rgb('ffe27a'), width=2)
        d.line([(8, 5), (10, 3)], fill=rgb('ffe27a'), width=2)
    return outlined(img)
