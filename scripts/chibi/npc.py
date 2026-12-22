#!/usr/bin/env python3
"""30 NPC cùng style với nhân vật chính mới: sheet đi 4 hướng và avatar 48x48.

Chạy từ thư mục gốc dự án:  python3 scripts/gen_npc_v2.py
"""
from contextlib import contextmanager

from PIL import Image

import hero
import npc_parts as parts
from base import outlined, rgb, shade

CELL, LEFT, TOP, INK = hero.CELL, hero.LEFT, hero.TOP, hero.INK

SKIN = {'fair': 'fbd6b6', 'light': 'f3c29c', 'tan': 'd99c6c', 'brown': 'ab714c', 'dark': '7f4e37', 'green': 'a6cf8e'}
HAIRC = {'black': '39324a', 'brown': '6e452f', 'chestnut': 'a45b32', 'blond': 'e6bd62', 'white': 'e4e0da',
         'grey': '9a9aa6', 'red': 'b4472f', 'pink': 'd9759a', 'blue': '46689c', 'purple': '7b52a6', 'green': '4f8a50'}


def npc(key, name, skin, hair, color, shirt, outer, outfit='dress', hat=None, hatc='a84838', extra=(), eye='43202c'):
    return dict(key=key, name=name, skin=skin, hair=hair, color=color, shirt=shirt, outer=outer, outfit=outfit,
                hat=hat, hatc=hatc, extra=set(extra), eye=eye)


NPCS = [
    npc('blacksmith', 'Bác thợ rèn', 'tan', 'bald', 'brown', 'b5693f', '5a4038', 'apron', extra=['beard']),
    npc('fisherman', 'Chú câu cá', 'tan', 'short', 'grey', '7aa3b8', '3f5d70', 'overalls', 'cap', '6f7d4c', ['mustache']),
    npc('doctor', 'Bác sĩ Lan', 'fair', 'bun', 'black', 'f4f6f8', 'd5dde6', 'dress', extra=['glasses']),
    npc('carpenter', 'Anh thợ mộc', 'light', 'short', 'chestnut', 'c9503f', '46628c', 'overalls', 'cap', 'd07c30'),
    npc('rancher', 'Chị chăn bò', 'light', 'pony', 'chestnut', 'd0605a', '4f70a0', 'overalls', 'straw', 'e6bd62'),
    npc('witch', 'Phù thuỷ Mận', 'fair', 'long', 'purple', '8a5ab0', '4a2c6e', 'robe', 'witch', '4a2c6e', eye='5a1f6e'),
    npc('librarian', 'Cô thủ thư', 'light', 'bob', 'brown', 'efe2c8', '8a5070', 'dress', extra=['glasses']),
    npc('mayor', 'Ông trưởng làng', 'light', 'short', 'white', 'f4efe4', '7a2f3a', 'pants', 'tophat', '34304a', ['mustache']),
    npc('kid_boy', 'Bé Tí', 'light', 'short', 'black', 'f0b840', '46689c', 'pants'),
    npc('kid_girl', 'Bé Na', 'fair', 'twin', 'brown', 'fbe4ea', 'e0607e', 'dress'),
    npc('grandma', 'Bà Sáu', 'light', 'bun', 'white', '7a98b8', '4c4460', 'apron', extra=['glasses']),
    npc('adventurer', 'Nhà thám hiểm', 'brown', 'pony', 'black', 'd8c49a', '5a7040', 'pants', 'cap', 'b8473a'),
    npc('painter', 'Hoạ sĩ Mơ', 'fair', 'curly', 'red', 'e8dcc0', '5a4a78', 'apron'),
    npc('miner', 'Anh thợ mỏ', 'dark', 'short', 'black', '8a8f9e', '4a4450', 'overalls', 'cap', 'e8c040', ['beard']),
    npc('innkeeper', 'Cô chủ quán trọ', 'brown', 'curly', 'brown', 'f2e8d4', '3f7a6a', 'apron'),
    npc('forest_spirit', 'Tinh linh rừng', 'green', 'long', 'green', '8fd07a', '3f6e46', 'robe', eye='1f4a2a'),
    npc('chef', 'Đầu bếp Bơ', 'light', 'short', 'brown', 'f6f4ee', 'b84a40', 'apron', 'chef', extra=['mustache']),
    npc('baker', 'Chị bán bánh', 'fair', 'bob', 'blond', 'f4d8b0', 'c0703c', 'apron', 'beanie', 'e8946c'),
    npc('florist', 'Cô bán hoa', 'fair', 'twin', 'pink', 'f8f0e8', '5e9a6a', 'apron'),
    npc('postman', 'Anh đưa thư', 'light', 'short', 'blond', 'e8ecf4', '3a5a94', 'pants', 'cap', '3a5a94'),
    npc('nurse', 'Y tá Hạ', 'light', 'pony', 'pink', 'ffffff', '78b8c0', 'dress'),
    npc('musician', 'Nhạc công', 'tan', 'curly', 'black', 'e9d9b0', '8a3a50', 'pants'),
    npc('monk', 'Sư thầy', 'tan', 'bald', 'grey', 'e0a040', 'b86a28', 'robe'),
    npc('princess', 'Công chúa Tuyết', 'fair', 'long', 'blond', 'ffffff', '7ab0e0', 'robe', eye='2a4a8a'),
    npc('sailor', 'Thuỷ thủ', 'brown', 'short', 'black', 'f4f6fa', '2f4470', 'pants', 'beanie', '2f4470'),
    npc('gardener', 'Bác làm vườn', 'tan', 'bob', 'grey', 'a8c080', '6e5436', 'overalls', 'straw', 'd8b468'),
    npc('student', 'Bạn học sinh', 'light', 'long', 'black', 'f8f6f2', '2f3f66', 'dress'),
    npc('guard', 'Chú bảo vệ', 'dark', 'short', 'black', '6a86b0', '2c3450', 'pants', 'cap', '2c3450', ['mustache']),
    npc('merchant', 'Thương nhân', 'brown', 'bun', 'black', 'e8c878', '7a4a86', 'robe', extra=['beard']),
    npc('frost_mage', 'Pháp sư băng', 'fair', 'bob', 'blue', 'cfe6f4', '3a6a9a', 'robe', 'witch', '2f5080', eye='1f4a7a'),
]


@contextmanager
def palette(c):
    """Đổi bảng màu dùng chung theo nhân vật rồi trả lại màu của nhân vật chính."""
    saved = dict(hero.PAL)
    hair, skin = rgb(HAIRC[c['color']]), rgb(SKIN[c['skin']])
    shirt, outer, hat = rgb(c['shirt']), rgb(c['outer']), rgb(c['hatc'])
    hero.PAL.update(
        A=shade(hair, -.35), B=hair, C=shade(hair, .18), D=shade(hair, .42),
        S=skin, s=shade(skin, -.14), P=shade(rgb('f08a86'), 0 if c['skin'] in ('fair', 'light') else -.2),
        E=rgb(c['eye']), W=shirt, V=outer, v=shade(outer, -.28),
        H=hat, h=shade(hat, -.3), I=shade(hat, .3), k=rgb('b08a4a'),
    )
    try:
        yield
    finally:
        hero.PAL.clear()
        hero.PAL.update(saved)


def legs(c, direction, step):
    img = hero.blank()
    shoe = hero.SIDE_LEG if direction == 'right' else hero.FRONT_LEG
    if c['outfit'] in ('pants', 'overalls'):
        shoe = (shoe[0].replace('S', 'V').replace('s', 'v'),) + shoe[1:]
    if direction == 'right':
        far, near = {1: (8, 15), 3: (15, 8)}.get(step, (10, 13))
        spots = ((far, int(step == 1)), (near, int(step == 3)))
    else:
        spots = ((8, 2 * (step == 1)), (14, 2 * (step == 3)))
    for x, lift in spots:
        leg = hero.paint(hero.blank(), hero.grid_rows(shoe, x, 28 - lift))
        img.alpha_composite(outlined(leg, INK))
    return img


def frame(c, direction, step):
    if direction == 'left':
        return frame(c, 'right', step).transpose(Image.FLIP_LEFT_RIGHT)
    dy = -(step % 2)
    with palette(c):
        back_hair, front_hair = parts.HAIR[c['hair']][direction]
        torso = hero.SIDE_TORSO if direction == 'right' else hero.FRONT_TORSO
        layers = [back_hair]
        if c['hair'] != 'long' or direction != 'up':
            layers.append(torso)
        else:
            layers = [torso]
        outfit = {'pants': parts.PANTS, 'robe': parts.ROBE, 'apron': parts.APRON}.get(c['outfit'])
        if c['outfit'] == 'overalls':
            layers += [parts.PANTS[direction], parts.OVERALLS[direction]]
        elif outfit:
            layers.append(outfit[direction])
        if direction == 'down':
            if c['hair'] == 'bald':
                layers.append(parts.SKULL_DOWN)
            layers.append(hero.front.FACE)
        elif direction == 'right':
            if c['hair'] == 'bald':
                layers.append([(y, x, 'S' * len(run)) for y, x, run in parts.HAIR['short']['right'][1] if 3 <= y <= 13])
            layers.append(hero.SIDE_FACE)
        elif c['hair'] != 'long':
            # gáy
            layers.append(parts.SKULL_DOWN if c['hair'] == 'bald' else [(y, 8, 'S' * 10) for y in range(10, 17)])
        layers.append(front_hair)
        for extra, table in (('beard', parts.BEARD), ('mustache', parts.MUSTACHE), ('glasses', parts.GLASSES)):
            if extra in c['extra']:
                layers.append(table[direction])
        if c['hat']:
            layers.append(parts.HATS[c['hat']])
            if c['hat'] == 'cap' and direction == 'right':
                layers.append(parts.CAP_BRIM)

        upper = hero.blank()
        for rows in layers:
            hero.paint(upper, rows, dy=dy)
        arms = hero.hanging_arms(direction, step)
        img = hero.blank()
        lower = hero.blank() if c['outfit'] == 'robe' else legs(c, direction, step)
        img.alpha_composite(lower)
        if direction == 'up':
            img.alpha_composite(arms)
            img.alpha_composite(outlined(upper, INK))
        else:
            img.alpha_composite(outlined(upper, INK))
            img.alpha_composite(arms)
        return img


def avatar(c):
    """Cắt đầu từ sprite nhìn thẳng rồi phóng 2x thành 48x48."""
    head = frame(c, 'down', 0).crop((LEFT + 1, TOP, LEFT + 25, TOP + 24))
    base = rgb(c['outer'])
    card = Image.new('RGBA', (24, 24), shade(base, .45))
    card.paste(Image.new('RGBA', (24, 9), shade(base, .25)), (0, 15))
    card.alpha_composite(head)
    return card.resize((48, 48), Image.NEAREST)


def flat(img, scale):
    out = Image.new('RGBA', img.size, rgb('9e9e9e'))
    out.alpha_composite(img)
    return out.resize((img.width * scale, img.height * scale), Image.NEAREST)
