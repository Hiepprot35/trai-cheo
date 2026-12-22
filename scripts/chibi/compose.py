"""Ghép nhân vật từ ảnh bộ phận (assets/characters/chibi/parts) theo công thức trong characters.json.

Ảnh bộ phận: ô 32x44, cột = nhìn xuống, nhìn phải, nhìn sau; nhìn trái là bản lật của nhìn phải.
Riêng tóc có hai hàng: lớp sau lưng (vẽ trước quần áo) và lớp trước (vẽ sau mặt).
Màu trong ảnh là màu khoá (bảng REF), khi ghép được đổi theo công thức.
"""
import json
from functools import lru_cache

from PIL import Image

import poses
from base import INK, ROOT, outlined, rgb, shade

ASSETS = ROOT / 'assets/characters/chibi'
PART_W, PART_H = 32, 44
CELL, LEFT, TOP = 56, 15, 17            # khung ghép; chân ở y = TOP + 33
PART_AT = (LEFT - 2, TOP - 6)           # góc ô bộ phận trong khung ghép
DIRS = ('down', 'left', 'right', 'up')
COLUMN = {'down': 0, 'right': 1, 'up': 2}

# màu khoá dùng trong ảnh bộ phận và lưới tay
REF = {k: rgb(v) for k, v in {
    'A': '211c2e', 'B': '39324a', 'C': '584d72', 'D': '8c7fb0',          # tóc: tối -> sáng
    'S': 'fbd6b6', 's': 'e5a98c', 'P': 'f09d94', 'E': '43202c', 'e': 'ffffff',  # da, má, mắt
    'W': 'f8f1e6', 'w': 'd5c5ba', 'V': '54465e', 'v': '382e42', 'R': 'b9495c',  # áo trong, đồ ngoài, điểm nhấn
    'H': 'a84838', 'h': '753222', 'I': 'c66c5c', 'k': 'b08a4a',          # mũ, gọng kính
    'G': '7d4a50', 'g': '5c343c', 'Y': 'ecc45c', 'F': 'f4ece2', 'T': '75595c', 't': '503b43',
}.items()}

SKIN = {'fair': 'fbd6b6', 'light': 'f3c29c', 'tan': 'd99c6c', 'brown': 'ab714c', 'dark': '7f4e37', 'green': 'a6cf8e'}
HAIR = {'black': '39324a', 'brown': '6e452f', 'chestnut': 'a45b32', 'blond': 'e6bd62', 'white': 'e4e0da',
        'grey': '9a9aa6', 'red': 'b4472f', 'pink': 'd9759a', 'blue': '46689c', 'purple': '7b52a6',
        'green': '4f8a50', 'silver': 'c4d4e8'}
# đồ nào mặc quần, đồ nào dài che hết chân; còn lại là chân trần đi ủng
LEGS = {'pants': 'pants', 'overalls': 'pants', 'hoodie': 'pants', 'robe': None, 'kimono': None}


def recipes():
    return json.loads((ASSETS / 'characters.json').read_text(encoding='utf-8'))


def colours(c):
    """Bảng đổi màu khoá -> màu của nhân vật."""
    hair, skin = rgb(HAIR[c['color']]), rgb(SKIN[c['skin']])
    outer, hat = rgb(c['outer']), rgb(c.get('hatc', 'a84838'))
    new = dict(
        A=shade(hair, -.35), B=hair, C=shade(hair, .18), D=shade(hair, .42),
        S=skin, s=shade(skin, -.14), P=shade(rgb('f08a86'), 0 if c['skin'] in ('fair', 'light') else -.2),
        E=rgb(c.get('eye', '43202c')), W=rgb(c['shirt']), V=outer, v=shade(outer, -.28),
        H=hat, h=shade(hat, -.3), I=shade(hat, .3),
    )
    if 'accent' in c:
        new['R'] = rgb(c['accent'])
    return {REF[k]: v for k, v in new.items()}


def arm_colours(c):
    """Tay dùng thêm màu găng và viền cổ tay."""
    table = colours(c)
    if 'gloves' in c:
        glove = rgb(c['gloves'])
        table.update({REF['G']: glove, REF['g']: shade(glove, -.14)})
    if 'cuffs' in c:
        table[REF['Y']] = rgb(c['cuffs'])
    return table


def recolor(img, table):
    px = img.load()
    for y in range(img.height):
        for x in range(img.width):
            if (new := table.get(px[x, y])) is not None:
                px[x, y] = new
    return img


@lru_cache(maxsize=None)
def part(category, name, direction, layer=0):
    sheet = Image.open(ASSETS / 'parts' / category / f'{name}.png').convert('RGBA')
    x, y = COLUMN[direction] * PART_W, layer * PART_H
    return sheet.crop((x, y, x + PART_W, y + PART_H))


def blank():
    return Image.new('RGBA', (CELL, CELL))


def paint(img, rows, dx=0, dy=0, flip=None):
    """Vẽ các hàng (hàng, cột, pixel) bằng màu khoá; flip = trục đối xứng để vẽ thêm bản lật."""
    px = img.load()
    for y, x, run in rows:
        for i, ch in enumerate(run):
            if ch == '.':
                continue
            px[x + i + dx + LEFT, y + dy + TOP] = REF[ch]
            if flip is not None:
                px[flip - x - i + dx + LEFT, y + dy + TOP] = REF[ch]
    return img


def limb(c, rows, flip=None, dy=0):
    return recolor(outlined(paint(blank(), rows, dy=dy, flip=flip), INK), arm_colours(c))


def upper(c, direction, dy=0):
    """Thân trên không tay: tóc sau, quần áo, mặt, tóc trước, phụ kiện, mũ."""
    layers = [('hair', c['hair'], 0), ('outfit', c['outfit'], 0), ('face', c.get('face', 'normal'), 0),
              ('hair', c['hair'], 1)]
    layers += [('extra', name, 0) for name in ('beard', 'mustache', 'glasses') if name in c.get('extra', ())]
    if c.get('hat'):
        layers.append(('hat', c['hat'], 0))
    img = blank()
    for category, name, layer in layers:
        img.alpha_composite(part(category, name, direction, layer), (PART_AT[0], PART_AT[1] + dy))
    return recolor(outlined(img, INK), colours(c))


def legs(c, direction, step):
    """step 0..3; khung lẻ là bước chân."""
    img = blank()
    kind = LEGS.get(c['outfit'], 'socks')
    if not kind:
        return img
    one = part('legs', kind, direction)
    if direction == 'right':
        far, near = {1: (-2, 5), 3: (5, -2)}.get(step, (0, 3))
        spots = ((far, int(step == 1)), (near, int(step == 3)))
    else:
        spots = ((0, 2 * (step == 1)), (6, 2 * (step == 3)))
    for dx, lift in spots:
        leg = blank()
        leg.alpha_composite(one, (PART_AT[0] + dx, PART_AT[1] - lift))
        img.alpha_composite(recolor(outlined(leg, INK), colours(c)))
    return img


def body(c, direction, step=0, sink=0):
    """Chân và thân trên; khi bước, thân nhún lên 1 px."""
    img = legs(c, direction, step)
    img.alpha_composite(upper(c, direction, (-1 if step % 2 else 0) + sink))
    return img


def stack(*layers):
    img = blank()
    for layer in layers:
        img.alpha_composite(layer)
    return img


def frame(c, action, direction, i):
    """Một khung 56x56. action: idle, walk, carry, hoe, chop."""
    if direction == 'left':
        return frame(c, action, 'right', i).transpose(Image.FLIP_LEFT_RIGHT)
    if action in ('idle', 'walk'):
        step, breathe = (i, 0) if action == 'walk' else (0, i)
        base = body(c, direction, step, breathe)
        arms = poses.hanging_arms(c, direction, step, breathe)
        return stack(arms, base) if direction == 'up' else stack(base, arms)
    if action == 'carry':
        return poses.carry(c, body(c, direction, i), direction, i)
    return poses.swing(c, body(c, direction), action, direction, i)
