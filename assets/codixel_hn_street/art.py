#!/usr/bin/env python3
"""Bước 3: art hoàn chỉnh của phố Golden Palace.

Chạy: python3 assets/codixel_hn_street/art.py
Ra plan/step3_preview.png, step3_building_x3.png, step3_west_x2.png, step3_east_x2.png.
Công trình thêm, công trường, nhà ống và đồ đường phố nằm ở extra.py.

Thân tháp dựng bằng module tầng, thứ tự và bề rộng cột đo theo ảnh reference (không lấy điểm ảnh
của ảnh chụp). Khối đế, mái, xe, cờ, nhà hậu cảnh cũng là module pixel.
Xuất asset cho game: node export.cjs.
Cây bốn mùa và đèn đường dùng lại ảnh có sẵn của trại.
"""
import colorsys
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance


HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
W, H = 1152, 720


def ramp(s):
    return [tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,) for h in s.split()]


# tối ngả tím lạnh, sáng ngả vàng ấm
CREAM = ramp('4a3f4c 6c6064 918578 b9ad97 dbcfb0 f3e8c8')
GOLD = ramp('4a3036 77503a a5763a cb9a44 e6bf62 f6da8c')
BROWN = ramp('261a26 3a272c 543833 714c3b 906647 af835a')
GLASS = ramp('1f2338 2d3a57 40587a 5d819f 8bb0bd c4dcd8')
LEAF = ramp('1e2e2c 2d4a33 456a36 65893c 92ad48 bccb62')
BLUE = ramp('122a58 1b4488 2766b4 3c8cd8 7ab8ec dcecfa')
RED = ramp('4a1a2a 7e2230 b23034 d8483c ee7a52 f8b078')
ASPH = ramp('33323f 444452 525260 5f5f6c 74727c 8e8a90')
PAVE = ramp('6e625e 8d8072 a89a86 c0b29a d3c7ac e4dac0')
GRASS = ramp('2c4436 40603a 567a42 6c9048 86a452 a6bc62')
RAMPS = (CREAM, GOLD, BROWN, GLASS, LEAF, BLUE, RED, ASPH, PAVE, GRASS)
INK = {c: (r, i) for r in RAMPS for i, c in enumerate(r)}
SHADE = (30, 40, 80)


def clamp(i):
    return max(0, min(5, i))


def box(im, x, y, w, h, c):
    if w > 0 and h > 0:
        ImageDraw.Draw(im).rectangle([x, y, x + w - 1, y + h - 1], fill=c)


def dot(im, x, y, c):
    if 0 <= x < im.width and 0 <= y < im.height:
        im.putpixel((x, y), c)


def step(im, x, y, d):
    """Đổi điểm ảnh lên/xuống d nấc trong dải của nó."""
    if 0 <= x < im.width and 0 <= y < im.height:
        hit = INK.get(im.getpixel((x, y)))
        if hit:
            im.putpixel((x, y), hit[0][clamp(hit[1] + d)])


def selout(im):
    """Viền 1 px theo dải của chính vật: mép đón sáng (trên, trái) nhạt hơn mép khuất."""
    out = im.copy()
    a = im.getchannel('A').load()

    def empty(x, y):
        return not (0 <= x < im.width and 0 <= y < im.height) or a[x, y] < 128

    for y in range(im.height):
        for x in range(im.width):
            if a[x, y] < 128:
                continue
            lit = empty(x - 1, y) or empty(x, y - 1)
            dark = empty(x + 1, y) or empty(x, y + 1)
            if not (lit or dark):
                continue
            hit = INK.get(im.getpixel((x, y)))
            if hit:
                out.putpixel((x, y), hit[0][0 if dark else 1])
    return out


FONT = {  # chữ pixel cao 5
    ' ': ('.', '.', '.', '.', '.'), '-': ('..', '..', '##', '..', '..'),
    'A': ('.#.', '#.#', '###', '#.#', '#.#'), 'B': ('##.', '#.#', '##.', '#.#', '##.'),
    'C': ('###', '#..', '#..', '#..', '###'), 'D': ('##.', '#.#', '#.#', '#.#', '##.'),
    'E': ('###', '#..', '##.', '#..', '###'), 'F': ('###', '#..', '##.', '#..', '#..'),
    'G': ('###', '#..', '#.#', '#.#', '###'), 'H': ('#.#', '#.#', '###', '#.#', '#.#'),
    'I': ('###', '.#.', '.#.', '.#.', '###'), 'K': ('#.#', '#.#', '##.', '#.#', '#.#'),
    'L': ('#..', '#..', '#..', '#..', '###'), 'M': ('#...#', '##.##', '#.#.#', '#...#', '#...#'),
    'N': ('##.', '#.#', '#.#', '#.#', '#.#'), 'O': ('###', '#.#', '#.#', '#.#', '###'),
    'P': ('###', '#.#', '###', '#..', '#..'), 'R': ('##.', '#.#', '##.', '#.#', '#.#'),
    'S': ('###', '#..', '###', '..#', '###'), 'T': ('###', '.#.', '.#.', '.#.', '.#.'),
    'U': ('#.#', '#.#', '#.#', '#.#', '###'), 'V': ('#.#', '#.#', '#.#', '#.#', '.#.'), 'X': ('#.#', '#.#', '.#.', '#.#', '#.#'),
}


def text_w(s):
    return sum(len(FONT[c][0]) + 1 for c in s) - 1


def text(im, x, y, s, c):
    for ch in s:
        for j, row in enumerate(FONT[ch]):
            for i, v in enumerate(row):
                if v == '#':
                    dot(im, x + i, y + j, c)
        x += len(FONT[ch][0]) + 1


def leaves(im, cx, cy, r, seed=0):
    """Cụm lá tròn: sáng trên-trái, tối dưới-phải."""
    rnd = random.Random(seed * 977 + cx * 31 + cy)
    for y in range(-r, r + 1):
        for x in range(-r - 1, r + 2):
            d = (x / (r + 1)) ** 2 + (y / r) ** 2 if r else 0
            if d <= 1 - rnd.random() * 0.25:
                k = 3 if x + y < -r * 0.4 else 1 if x + y > r * 0.6 else 2
                if k == 3 and rnd.random() < 0.3:
                    k = 4
                dot(im, cx + x, cy + y, LEAF[k])


# ---------- thân tháp: module tầng ----------
# Thứ tự cột, bề rộng và độ sáng từng mảng đo theo ảnh reference; mỗi loại cột là một module tầng 9 px.
# (kiểu, rộng, nấc màu): wall/wall2 = tường 1-2 ô cửa, balc/balc2 = ban công, recess = mảng lõm, band = dải sơn
COLS_LEFT = (('balc', 10, 3), ('wall', 18, 5), ('balc', 10, 3), ('wall', 10, 4), ('balc', 12, 3), ('wall', 12, 4),
             ('recess', 14, 2), ('balc', 10, 3), ('wall', 12, 5), ('band', 14, 5), ('wall', 6, 3))
COLS_RIGHT = (('wall2', 17, 4), ('band', 10, 5), ('balc2', 16, 3), ('wall', 12, 4), ('balc', 8, 3), ('recess', 23, 2),
              ('balc', 10, 3), ('wall', 7, 4), ('balc2', 16, 3), ('wall', 11, 4), ('band', 14, 5))
COLS_MID = (('wall', 12, 3), ('balc', 10, 2), ('wall', 10, 3), ('balc', 8, 2), ('recess', 16, 1), ('balc', 10, 2),
            ('wall', 10, 3), ('balc', 8, 2), ('wall', 12, 3))


def window(im, x, y, w, level, rnd):
    """Ô cửa 4 hàng: khung tối phía trên, kính, bậu sáng."""
    box(im, x - 1, y, w + 2, 1, CREAM[level - 2])
    box(im, x, y + 1, w, 3, GLASS[1])
    dot(im, x, y + 1, GLASS[3])
    if w > 3:
        box(im, x + w // 2, y + 1, 1, 3, CREAM[level - 1])
    if rnd.random() < 0.09:
        box(im, x, y + 1, w // 2, 3, GOLD[4])                      # rèm
    box(im, x - 1, y + 4, w + 2, 1, CREAM[min(5, level + 1)])
    if rnd.random() < 0.10:
        box(im, x + w - 2, y + 5, 3, 2, CREAM[5])                  # cục nóng điều hoà
        box(im, x + w - 2, y + 7, 3, 1, CREAM[level - 2])


def balcony(im, x, y, w, level, rnd):
    box(im, x, y, w, 9, CREAM[level])
    box(im, x + 1, y, w - 2, 6, GLASS[0])                          # hốc ban công
    box(im, x + 2, y + 1, max(2, (w - 4) // 2), 5, GLASS[2])       # cửa kính lùa
    dot(im, x + 2, y + 1, GLASS[4])
    if rnd.random() < 0.24:                                        # đồ phơi
        for i in range(x + w // 2, x + w - 2, 2):
            box(im, i, y + 1, 1, rnd.choice((2, 3)), rnd.choice((RED[3], BLUE[3], CREAM[5], GOLD[4], LEAF[4])))
    box(im, x, y + 5, w, 1, CREAM[min(5, level + 2)])              # tay vịn
    for i in range(x + 1, x + w - 1):
        dot(im, i, y + 6, GLASS[3] if (i - x) % 3 else CREAM[level])
    box(im, x, y + 7, w, 1, CREAM[min(5, level + 1)])              # sàn
    box(im, x, y + 8, w, 1, CREAM[max(0, level - 2)])
    if rnd.random() < 0.14:
        i = x + 1 + rnd.randrange(max(1, w - 5))
        box(im, i, y + 3, 3, 2, LEAF[3])
        dot(im, i + 1, y + 2, LEAF[4])
        dot(im, i, y + 5, LEAF[2])


def body(cols, floors, seed, accent=GOLD, tone=0):
    """accent: dải sơn đậm dần xuống dưới, hai ranh giới dither ô cờ 4 hàng."""
    rnd = random.Random(seed)
    width, h = sum(c[1] for c in cols), floors * 9
    im = Image.new('RGBA', (width, h))
    e1, e2 = int(h * 0.30), int(h * 0.68)
    x = 0
    for kind, w, level in cols:
        level = max(1, level + tone)
        for f in range(floors):
            y = f * 9
            if kind in ('balc', 'balc2'):
                if kind == 'balc':
                    balcony(im, x, y, w, level, rnd)
                else:
                    balcony(im, x, y, w // 2, level, rnd)
                    balcony(im, x + w // 2, y, w - w // 2, level, rnd)
                continue
            box(im, x, y, w, 9, CREAM[level])
            box(im, x, y + 8, w, 1, CREAM[level - 1])              # mạch tầng
            if kind == 'wall':
                window(im, x + w // 2 - 2, y + 1, 4 if w > 8 else 3, level, rnd)
            elif kind == 'wall2':
                for i in (x + 3, x + w - 6):
                    window(im, i, y + 1, 3, level, rnd)
            elif kind == 'recess':
                for i in range(x + 3, x + w - 4, 7):
                    window(im, i, y + 1, 4, max(2, level), rnd)
                box(im, x, y + 7, w, 1, CREAM[level + 1])
            else:
                window(im, x + 3, y + 1, 3, level, rnd)
        if kind == 'band':                                         # tô dải sơn lên phần tường
            for y in range(h):
                zone = 0 if y < e1 else 1 if y < e2 else 2
                for i in range(x, x + w):
                    z = zone
                    for n, edge in enumerate((e1, e2)):
                        if edge - 2 <= y < edge + 2:
                            z = n + ((i + y) & 1)
                    c = im.getpixel((i, y))
                    if c in CREAM and CREAM.index(c) >= max(2, level - 1):
                        k = CREAM.index(c)
                        im.putpixel((i, y), accent[k] if z == 1 else accent[k - 1] if z == 2 else accent[min(5, k)] if z == 0 and i >= x + w - 4 else c)
        for y in range(h):                                         # mảng tường nhô: sáng mép trái, tối mép phải
            step(im, x, y, 1)
            step(im, x + w - 1, y, -2)
        x += w
    return im


# ---------- mái ----------

def crown(width, blocks, height=23, top=6):
    """blocks: (x, rộng, cao, kiểu). Kiểu g = vách kính penthouse, w = tường đặc ô nhỏ."""
    im = Image.new('RGBA', (width, height + top))
    for x, w, h, kind in blocks:
        y = height + top - h
        box(im, x, y, w, h, CREAM[3])
        box(im, x, y, 1, h, CREAM[4])
        box(im, x + w - 1, y, 1, h, CREAM[2])
        box(im, x, y - top, w, top, CREAM[4])                     # mặt trên
        box(im, x, y - top, w, 1, CREAM[5])
        box(im, x, y - 2, w, 1, CREAM[5])                         # gờ mái
        box(im, x, y - 1, w, 1, CREAM[1])
        if kind == 'g' and h > 9:
            box(im, x + 2, y + 2, w - 4, h - 8, GLASS[2])
            box(im, x + 2, y + 2, w - 4, 1, GLASS[0])
            for i in range(x + 2, x + w - 2, 5):
                box(im, i, y + 2, 1, h - 8, CREAM[4])
                for j in range(min(3, h - 9)):
                    dot(im, i + 3 - j, y + 4 + j, GLASS[4])
        elif h > 9:
            for i in range(x + 3, x + w - 4, 7):
                box(im, i, y + 4, 3, 4, GLASS[1])
                box(im, i, y + 4, 3, 1, GLASS[0])
        box(im, x, y + h - 4, w, 3, GLASS[4])                     # lan can kính
        box(im, x, y + h - 4, w, 1, CREAM[5])
        for i in range(x + 1, x + w, 4):
            box(im, i, y + h - 3, 1, 2, CREAM[2])
        box(im, x, y + h - 1, w, 1, CREAM[1])
    return im


def spire(im, x, y):
    box(im, x, y + 4, 3, 6, GOLD[2])
    box(im, x, y + 4, 1, 6, GOLD[4])
    box(im, x + 1, y, 1, 4, GOLD[3])
    dot(im, x + 1, y - 1, GOLD[5])


# ---------- khối đế ----------

def panel(im, x, y, w, h):
    box(im, x, y, w, h, BROWN[2])
    for j in range(y + 3, y + h, 6):
        box(im, x, j, w, 1, BROWN[1])


def strips(im, x, w, rows, pane=GLASS[2]):
    for y in rows:
        box(im, x, y, w, 6, CREAM[3])
        box(im, x, y, w, 1, CREAM[5])
        box(im, x, y + 5, w, 1, BROWN[0])
        for i in range(x + 1, x + w - 1, 4):
            box(im, i, y + 1, min(3, x + w - 1 - i), 4, pane)
            dot(im, i, y + 1, GLASS[4])


def curtain(im, x, y, w, h):
    box(im, x, y, w, h, GLASS[1])
    for i in range(x, x + w, 5):
        box(im, i, y, 1, h, CREAM[3])
    for j in range(y, y + h, 13):
        box(im, x, j, w, 1, CREAM[4])
    for j in range(y + 2, y + h - 1):
        for i in range(x + 1, x + w - 1):
            if (i + j) % 17 < 3 and (i - x) % 5:
                dot(im, i, j, GLASS[3 if (i + j) % 17 else 2])


def pillar(im, x, y, w, h):
    box(im, x, y, w, h, GOLD[2])
    box(im, x, y, 2, h, GOLD[3])
    box(im, x + w - 2, y, 2, h, GOLD[1])
    for j in range(y + 8, y + h, 13):
        box(im, x, j, w, 1, GOLD[1])


def door(im, cx, y0, w, h):
    x = cx - w // 2
    box(im, x - 1, y0 - 1, w + 2, h + 1, BROWN[0])
    box(im, x, y0, w, h, CREAM[4])
    box(im, x + 2, y0 + 2, w - 4, h - 2, GLASS[3])
    box(im, x + 2, y0 + h - 9, w - 4, 7, GLASS[2])
    box(im, cx - 1, y0 + 1, 2, h - 1, CREAM[3])
    for j in range(7):
        dot(im, x + 8 - j, y0 + 5 + j, GLASS[5])
        dot(im, x + w - 3 - j, y0 + 9 + j, GLASS[4])
    box(im, cx - 3, y0 + h // 2, 1, 5, GOLD[4])
    box(im, cx + 2, y0 + h // 2, 1, 5, GOLD[4])


def window_shop(im, x, y, w, h, kind):
    box(im, x, y, w, h, BROWN[0])
    box(im, x + 1, y + 1, w - 2, h - 4, GLASS[2])
    box(im, x + 1, y + 1, w - 2, 3, GLASS[1])
    if kind == 'mart':                                   # kệ hàng sau kính
        for row, j in enumerate(range(y + 8, y + h - 7, 7)):
            box(im, x + 1, j + 4, w - 2, 1, CREAM[2])
            for n, i in enumerate(range(x + 2, x + w - 3, 3)):
                c = (RED[3], GOLD[4], LEAF[4], BLUE[3], CREAM[4])[(n * 3 + row * 2) % 5]
                box(im, i, j + 1 + (n + row) % 2, 2, 3 - (n + row) % 2, c)
    else:                                                # quán: đèn vàng và bàn
        for i in range(x + 4, x + w - 3, 9):
            box(im, i + 1, y + 4, 1, 4, BROWN[0])
            box(im, i, y + 8, 3, 2, GOLD[5])
            box(im, i - 1, y + h - 10, 6, 1, BROWN[4])
            box(im, i + 1, y + h - 9, 2, 5, BROWN[3])
    box(im, x + 1, y + h - 3, w - 2, 2, CREAM[3])
    for i in range(x, x + w, 12):
        box(im, i, y, 1, h - 2, CREAM[4])


def fascia(im, x, y, w, label, r, ink):
    box(im, x, y, w, 9, r[2])
    box(im, x, y, w, 1, r[4])
    box(im, x, y + 8, w, 1, r[0])
    text(im, x + (w - text_w(label)) // 2, y + 2, label, ink)


def awning(im, x, y, w, a, b):
    for i in range(w):
        c = a if (i // 4) % 2 == 0 else b
        box(im, x + i, y, 1, 4, c)
        if i % 4 in (1, 2):
            dot(im, x + i, y + 4, c)


def cornice(im):
    box(im, 0, 0, im.width, 3, CREAM[3])
    box(im, 0, 0, im.width, 1, CREAM[5])
    box(im, 0, 3, im.width, 1, BROWN[0])


def podium_left():
    im = Image.new('RGBA', (128, 80))
    panel(im, 0, 0, 128, 80)
    strips(im, 2, 9, (8, 20, 31))
    strips(im, 26, 25, (8, 20, 31))
    curtain(im, 52, 4, 28, 36)
    strips(im, 81, 26, (8, 31))
    pillar(im, 12, 4, 13, 76)
    pillar(im, 108, 4, 13, 76)
    cornice(im)
    fascia(im, 79, 17, 47, 'K-MARKET', BLUE, BLUE[5])              # biển lớn trên tầng 2
    box(im, 84, 27, 22, 3, GOLD[4])
    box(im, 2, 14, 7, 20, RED[2])
    box(im, 3, 15, 5, 1, RED[4])
    for j, ch in enumerate('ATM'):
        text(im, 4, 17 + j * 6 - 1, ch, CREAM[5])
    # tầng trệt
    box(im, 25, 40, 83, 40, BROWN[1])
    window_shop(im, 26, 50, 26, 30, 'mart')
    window_shop(im, 78, 50, 29, 30, 'mart')
    fascia(im, 25, 40, 83, 'K-MARKET', BLUE, BLUE[5])
    box(im, 25, 49, 83, 1, BROWN[0])
    door(im, 65, 50, 22, 30)
    panel(im, 0, 46, 12, 34)
    box(im, 1, 56, 10, 14, GLASS[1])
    box(im, 1, 56, 10, 1, CREAM[4])
    box(im, 121, 46, 7, 34, BROWN[1])
    return im


def podium_right():
    im = Image.new('RGBA', (144, 80))
    panel(im, 0, 0, 144, 80)
    strips(im, 2, 16, (8, 20, 31))
    strips(im, 24, 23, (8, 20, 31))
    strips(im, 57, 9, (8, 20, 31))
    curtain(im, 66, 4, 21, 36)
    strips(im, 90, 42, (8, 20, 31), BLUE[3])
    strips(im, 135, 7, (8, 20, 31))
    pillar(im, 18, 4, 6, 76)
    pillar(im, 48, 4, 8, 76)
    cornice(im)
    for x in (104, 105):                                         # huy hiệu vàng trên tường
        box(im, x, 17, 1, 3, GOLD[5])
    box(im, 103, 18, 4, 1, GOLD[4])
    box(im, 0, 40, 144, 40, BROWN[1])
    window_shop(im, 3, 50, 18, 30, 'cafe')
    window_shop(im, 49, 50, 34, 30, 'cafe')
    window_shop(im, 86, 50, 12, 30, 'mart')
    window_shop(im, 119, 50, 22, 30, 'mart')
    fascia(im, 3, 40, 80, 'CAFE', RED, CREAM[5])
    fascia(im, 86, 40, 55, 'TAP HOA', LEAF, CREAM[5])
    box(im, 3, 49, 138, 1, BROWN[0])
    door(im, 36, 50, 22, 30)
    door(im, 108, 50, 20, 30)
    awning(im, 22, 49, 28, RED[3], CREAM[5])
    awning(im, 95, 49, 26, LEAF[3], CREAM[5])
    pillar(im, 0, 40, 3, 40)
    pillar(im, 83, 40, 3, 40)
    pillar(im, 141, 40, 3, 40)
    return im


def lobby():
    im = Image.new('RGBA', (96, 60))
    curtain(im, 0, 0, 96, 60)
    cornice(im)
    box(im, 16, 20, 64, 2, CREAM[5])                              # mái sảnh
    box(im, 16, 22, 64, 5, CREAM[3])
    box(im, 16, 27, 64, 1, BROWN[0])
    box(im, 27, 16, 42, 11, BLUE[1])                              # biển văn phòng trên mái sảnh
    box(im, 27, 16, 42, 1, BLUE[3])
    text(im, 48 - text_w('VAN PHONG') // 2, 19, 'VAN PHONG', CREAM[5])
    for x in range(20, 80, 6):
        dot(im, x, 27, GOLD[5])
    box(im, 22, 28, 52, 32, BROWN[1])
    for x in (20, 73):
        pillar(im, x, 28, 4, 32)
    door(im, 48, 30, 30, 30)
    for x in (26, 62):
        box(im, x, 31, 7, 29, GLASS[2])
        box(im, x + 3, 31, 1, 29, CREAM[3])
    return im


def stack(*parts):
    out = Image.new('RGBA', (max(p.width for p in parts), sum(p.height for p in parts)))
    y = 0
    for p in parts:
        out.alpha_composite(p.convert('RGBA'), (0, y))
        y += p.height
    return out


def tower_left():
    cr = crown(128, [(0, 13, 18, 'g'), (13, 16, 23, 'g'), (29, 27, 21, 'g'), (56, 19, 16, 'w'),
                     (75, 26, 18, 'g'), (101, 22, 22, 'w'), (123, 5, 6, 'w')])
    im = stack(cr, body(COLS_LEFT, 19, 11), podium_left())
    leaves(im, 24, 25, 3)
    leaves(im, 96, 26, 3, 2)
    out = Image.new('RGBA', (128, im.height + 6))
    out.alpha_composite(im, (0, 6))
    spire(out, 2, 3 + out.height - im.height - 6 + 4)
    return selout(out)


def tower_right():
    cr = crown(144, [(0, 21, 21, 'g'), (21, 11, 17, 'w'), (32, 25, 23, 'w'), (57, 24, 17, 'g'),
                     (81, 46, 19, 'g'), (127, 17, 11, 'w')])
    im = stack(cr, body(COLS_RIGHT, 19, 23), podium_right())
    for x, y, r in ((24, 16, 3), (27, 21, 4), (23, 27, 3), (26, 33, 2),        # dây leo
                    (40, 24, 4), (47, 25, 5), (54, 26, 3),                    # vườn mái
                    (90, 24, 4), (96, 27, 3), (130, 17, 6), (137, 19, 5), (133, 12, 4)):
        leaves(im, x, y, r, 5)
    out = Image.new('RGBA', (144, im.height + 6))
    out.alpha_composite(im, (0, 6))
    s = 'GOLDEN PALACE'
    x, w = 74, text_w(s) + 6
    for i in (x + 5, x + w // 2, x + w - 6):
        box(out, i, 11, 2, 6, CREAM[1])
    box(out, x, 3, w, 9, CREAM[5])
    box(out, x, 11, w, 1, GOLD[3])
    text(out, x + 3, 5, s, GLASS[0])
    spire(out, x + w + 3, 4)
    return selout(out)


def tower_mid():
    cr = crown(96, [(0, 20, 9, 'w'), (20, 32, 12, 'g'), (52, 26, 8, 'w'), (78, 18, 10, 'g')], height=12, top=3)
    b = body(COLS_MID, 15, 37)
    im = stack(cr, b, lobby())
    # tháp trái che nắng: nửa trái khối giữa tối một nấc, mép bóng dither
    for y in range(im.height):
        for x in range(0, 22):
            if x < 18 or (x + y) % 2 == 0:
                step(im, x, y, -1)
    return selout(im)


# ---------- xe, cờ, trạm chờ, nhà hậu cảnh ----------

def car_back(r):
    """Ô tô đỗ quay đầu về phía bắc: thấy nóc, kính sau, đuôi xe."""
    im = Image.new('RGBA', (30, 39))
    d = ImageDraw.Draw(im)
    for x in (1, 24):
        box(im, x, 27, 5, 12, ASPH[0])
    d.rounded_rectangle([3, 0, 26, 27], radius=6, fill=r[3])
    d.rounded_rectangle([6, 3, 23, 13], radius=3, fill=GLASS[2])
    box(im, 8, 4, 6, 1, GLASS[4])
    box(im, 7, 15, 16, 8, r[4])
    box(im, 7, 15, 16, 1, r[5])
    box(im, 6, 24, 18, 6, GLASS[1])
    box(im, 8, 25, 5, 1, GLASS[3])
    box(im, 2, 30, 26, 7, r[2])
    box(im, 2, 30, 26, 1, r[4])
    for x in (3, 22):
        box(im, x, 32, 5, 2, RED[3])
    box(im, 11, 32, 8, 3, CREAM[5])
    box(im, 3, 36, 24, 2, ASPH[1])
    for x in (0, 28):
        box(im, x, 20, 2, 3, r[2])
    return selout(im)


def car_side(r):
    im = Image.new('RGBA', (54, 29))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([11, 0, 40, 14], radius=5, fill=r[4])
    box(im, 15, 1, 22, 1, r[5])
    box(im, 14, 6, 11, 8, GLASS[2])
    box(im, 27, 6, 11, 8, GLASS[2])
    for i in range(5):
        dot(im, 19 - i, 7 + i, GLASS[4])
        dot(im, 33 - i, 7 + i, GLASS[4])
    d.rounded_rectangle([0, 11, 53, 24], radius=4, fill=r[3])
    box(im, 2, 12, 50, 1, r[4])
    box(im, 2, 21, 50, 3, r[1])
    box(im, 26, 14, 1, 7, r[2])
    box(im, 0, 15, 3, 3, GOLD[5])
    box(im, 51, 15, 3, 3, RED[3])
    for x in (7, 37):
        d.ellipse([x, 18, x + 10, 28], fill=ASPH[0])
        d.ellipse([x + 3, 21, x + 7, 25], fill=ASPH[4])
    return selout(im)


def motorbike(r):
    im = Image.new('RGBA', (26, 19))
    d = ImageDraw.Draw(im)
    for x in (0, 17):
        d.ellipse([x, 10, x + 8, 18], fill=ASPH[0])
        d.ellipse([x + 2, 12, x + 6, 16], fill=ASPH[4])
        dot(im, x + 4, 14, ASPH[1])
    d.polygon([(2, 9), (8, 7), (15, 8), (16, 14), (9, 14), (7, 11), (2, 11)], fill=r[3])
    box(im, 3, 9, 6, 1, r[4])
    d.polygon([(16, 14), (18, 5), (21, 5), (22, 12), (20, 12)], fill=r[3])   # yếm trước
    box(im, 18, 6, 1, 6, r[4])
    box(im, 5, 6, 11, 2, ASPH[1])                                  # yên
    box(im, 6, 6, 8, 1, ASPH[3])
    box(im, 9, 13, 8, 2, ASPH[3])                                  # máy
    box(im, 17, 2, 5, 2, ASPH[1])                                  # tay lái, gương
    box(im, 19, 0, 2, 2, ASPH[4])
    box(im, 21, 5, 2, 2, GOLD[5])
    box(im, 1, 8, 2, 2, RED[4])
    box(im, 0, 14, 5, 1, ASPH[4])
    return selout(im)


def flag(height):
    im = Image.new('RGBA', (19, height))
    box(im, 2, 3, 2, height - 5, CREAM[3])
    box(im, 2, 3, 1, height - 5, CREAM[5])
    box(im, 1, 1, 4, 2, GOLD[4])
    box(im, 0, height - 3, 7, 3, PAVE[2])
    for i in range(14):
        dy = (0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 1, 0, 0, 0)[i]
        box(im, 4 + i, 4 + dy, 1, 10, RED[3 if not dy else 2])
    for x, y in ((10, 7), (9, 9), (10, 9), (11, 9), (8, 9), (12, 9), (10, 8), (9, 11), (11, 11), (10, 10)):
        dot(im, x, y + (1 if x < 12 else 0), GOLD[5])
    return selout(im)


def planter(w):
    im = Image.new('RGBA', (w, 16))
    box(im, 0, 8, w, 8, PAVE[2])
    box(im, 0, 8, w, 2, PAVE[4])
    box(im, 0, 14, w, 2, PAVE[1])
    for i in range(5, w - 3, 7):
        leaves(im, i, 7, 4, 9)
    for i in range(6, w - 4, 11):
        dot(im, i, 6, RED[4])
        dot(im, i + 3, 8, GOLD[5])
    return selout(im)


def bus_stop():
    im = Image.new('RGBA', (66, 44))
    box(im, 2, 0, 60, 8, BLUE[3])                                  # mái
    box(im, 2, 0, 60, 2, BLUE[4])
    box(im, 2, 8, 60, 3, BLUE[1])
    for x in (5, 57):
        box(im, x, 11, 2, 33, ASPH[4])
    box(im, 9, 14, 46, 17, GLASS[4])
    box(im, 9, 14, 46, 1, GLASS[5])
    for i in range(12, 54, 14):
        box(im, i, 14, 1, 17, CREAM[3])
    box(im, 13, 17, 20, 11, CREAM[5])
    text(im, 17, 20, 'BUS', BLUE[1])
    box(im, 11, 32, 42, 4, BROWN[4])
    box(im, 11, 36, 42, 2, BROWN[2])
    for x in (13, 49):
        box(im, x, 38, 2, 5, BROWN[1])
    return selout(im)


def pole():
    im = Image.new('RGBA', (26, 92))
    box(im, 11, 2, 4, 90, PAVE[2])
    box(im, 11, 2, 1, 90, PAVE[4])
    box(im, 14, 2, 1, 90, PAVE[1])
    for y in (6, 14):
        box(im, 1, y, 24, 2, ASPH[2])
        for x in (2, 7, 18, 23):
            box(im, x, y - 2, 1, 2, CREAM[4])
    box(im, 7, 24, 12, 10, ASPH[3])                                # hộp công tơ
    box(im, 8, 25, 4, 3, GLASS[3])
    return selout(im)


# ---------- mặt đường ----------

def ground():
    rnd = random.Random(7)
    im = Image.new('RGBA', (W, H), GRASS[3])

    def speckle(x0, y0, x1, y1, colors, n):
        for _ in range(n):
            x, y = rnd.randrange(x0, x1 - 2), rnd.randrange(y0, y1 - 1)
            box(im, x, y, rnd.choice((1, 2, 2, 3)), 1, rnd.choice(colors))

    speckle(0, 0, W, H, (GRASS[2], GRASS[4]), 9000)

    def paving(x0, y0, x1, y1, s, base):
        box(im, x0, y0, x1 - x0, y1 - y0, PAVE[base])
        for row, y in enumerate(range(y0, y1, s)):
            off = s // 2 if row % 2 else 0
            for x in range(x0 - off, x1, s):
                if rnd.random() < 0.18:
                    box(im, max(x, x0), y, min(x + s, x1) - max(x, x0), min(s, y1 - y), PAVE[base - 1])
                box(im, max(x, x0), y, 1, min(s, y1 - y), PAVE[base - 2])
            box(im, x0, y, x1 - x0, 1, PAVE[base - 2])

    def road(x0, y0, x1, y1):
        box(im, x0, y0, x1 - x0, y1 - y0, ASPH[2])
        speckle(x0, y0, x1, y1, (ASPH[1], ASPH[3]), (x1 - x0) * (y1 - y0) // 90)

    paving(232 + 96, 468, W, 512, 12, 3)
    paving(0, 468, 232, 512, 12, 3)
    paving(0, 640, W, 692, 12, 3)
    paving(392, 372, 776, 468, 24, 4)                              # sân trước
    for y in (150, 300):                                           # hẻm trước hai dãy nhà bên trái
        paving(0, y, 232, y + 16, 8, 3)
    paving(328, 120, W, 136, 8, 3)                                 # ngõ sau tòa nhà
    paving(940, 136, 968, 372, 14, 3)                              # lối đi trong vườn
    paving(30, 300, 152, 316, 8, 3)                                # thềm chung cư đỏ
    paving(790, 420, 908, 468, 24, 4)                              # sân toà kính
    box(im, 908, 372, W - 908, 96, BROWN[4])                       # đất công trường
    speckle(908, 372, W, 468, (BROWN[3], BROWN[5], GOLD[2]), 900)
    road(232, 0, 328, 512)
    road(0, 512, W, 640)

    def kerb_h(y, x0, x1, north):
        box(im, x0, y, x1 - x0, 3, PAVE[5])
        box(im, x0, y + (3 if north else -1), x1 - x0, 1, ASPH[0])
        for x in range(x0 + 6, x1, 24):
            box(im, x, y, 1, 3, PAVE[3])

    kerb_h(509, 0, 232, True)
    kerb_h(509, 328, W, True)
    kerb_h(640, 0, W, False)
    for x in (229, 328):
        box(im, x, 0, 3, 509, PAVE[5])
        box(im, x + (3 if x == 229 else -1), 0, 1, 512, ASPH[0])
    box(im, 0, 575, W, 1, GOLD[3])
    box(im, 0, 577, W, 1, GOLD[3])
    for x in range(8, W, 40):
        for y in (543, 608):
            if not 340 < x + 9 < 398:
                box(im, x, y, 18, 2, CREAM[5])
    for y in range(518, 636, 12):                                  # vạch qua đường
        box(im, 344, y, 48, 6, CREAM[5])
        speckle(344, y, 392, y + 6, (CREAM[3], CREAM[4]), 14)
    for y in range(16, 500, 36):
        box(im, 279, y, 2, 18, CREAM[4])
    box(im, 332, 522, 2, 108, CREAM[5])                            # vạch dừng
    for x, y in ((150, 560), (690, 592), (980, 556), (264, 330)):  # nắp cống
        d = ImageDraw.Draw(im)
        d.ellipse([x, y, x + 14, y + 9], fill=ASPH[1], outline=ASPH[3])
        box(im, x + 3, y + 4, 9, 1, ASPH[0])
    for x in range(100, W, 210):
        if not 225 < x < 335:
            box(im, x, 513, 14, 3, ASPH[0])
            for i in range(x + 2, x + 13, 3):
                box(im, i, 513, 1, 3, ASPH[3])
    for x in range(400, 525, 13):                                  # vạch ô đỗ xe máy
        box(im, x, 428, 1, 30, PAVE[5])
    for x in (640, 678, 716, 754):
        box(im, x, 424, 1, 42, CREAM[5])
    for x in range(544, 610, 3):                                   # lối vào sảnh lát đá sẫm
        box(im, x, 376, 1, 90, PAVE[3] if (x // 3) % 4 == 0 else PAVE[4])
    for y in (489, 664):                                           # dải dẫn hướng vàng trên vỉa hè
        for x0, x1 in ((0, 232), (328, W)):
            box(im, x0, y, x1 - x0, 4, GOLD[3])
            for x in range(x0, x1, 4):
                box(im, x, y + 1, 2, 2, GOLD[2])
    for x in range(236, 326, 12):                                  # vạch qua phố nhánh
        box(im, x, 478, 6, 26, CREAM[5])
    for x, y, d in ((176, 527, -1), (640, 527, -1), (900, 560, -1), (220, 592, 1), (480, 624, 1), (1060, 592, 1)):
        box(im, x, y, 22, 3, CREAM[4])                             # mũi tên làn
        for i in range(6):
            box(im, x + (i if d < 0 else 21 - i), y + 1 - i, 1, 1 + i * 2, CREAM[4])
    for _ in range(26):                                            # vết nứt và miếng vá
        x, y = rnd.randrange(0, W - 40), rnd.randrange(516, 634)
        if rnd.random() < 0.3:
            box(im, x, y, rnd.randrange(14, 34), rnd.randrange(5, 10), ASPH[1])
        else:
            for _ in range(8):
                nx, ny = x + rnd.randrange(2, 6), y + rnd.randrange(-2, 3)
                ImageDraw.Draw(im).line([(x, y), (nx, ny)], fill=ASPH[1])
                x, y = nx, ny
    text(im, 262, 618, 'BUS', CREAM[4])
    box(im, 846, 602, 82, 34, BROWN[3])                            # đoạn đường đang đào sửa
    box(im, 846, 602, 82, 3, BROWN[1])
    speckle(846, 602, 928, 636, (BROWN[2], BROWN[5], ASPH[3], ASPH[1]), 260)
    for x, y in ((842, 606), (926, 614), (870, 634), (900, 600)):
        box(im, x, y, 7, 4, ASPH[4])
        box(im, x, y, 7, 1, ASPH[5])
    return im


def shade_poly(layer, pts, alpha=80, edge=3):
    """Bóng đổ: lõi đặc, viền ngoài dither ô cờ."""
    mask = Image.new('L', layer.size)
    ImageDraw.Draw(mask).polygon(pts, fill=255)
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    m = mask.load()
    for y in range(max(0, min(ys) - 1), min(layer.height, max(ys) + 2)):
        for x in range(max(0, min(xs) - 1), min(layer.width, max(xs) + 2)):
            if not m[x, y]:
                continue
            inside = all(0 <= x + i < layer.width and 0 <= y + j < layer.height and m[x + i, y + j]
                         for i, j in ((edge, 0), (0, edge), (-edge, 0)))
            if inside or (x + y) % 2 == 0:
                layer.putpixel((x, y), SHADE + (alpha,))


def oval(layer, cx, cy, rx, ry, alpha=80):
    ImageDraw.Draw(layer).ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=SHADE + (alpha,))


# ---------- bố cục ----------

def img(path):
    return Image.open(ROOT / 'assets/images/props' / path).convert('RGBA')


def scene(season='summer'):
    """Trả (nền, bóng, danh sách vật). Vật đặt theo điểm chân (x giữa, y đáy)."""
    import extra as X
    g, sh, objs = ground(), Image.new('RGBA', (W, H)), []

    def put(key, im, x, y, solid=None, shadow=None, **extra):
        cut = im.getbbox()[3]                                      # đáy ảnh chạm điểm ảnh thấp nhất
        depth = extra.pop('depth', y)
        objs.append({'key': key, 'img': im.crop((0, 0, im.width, cut)), 'x': x, 'y': y - (im.height - cut),
                     'depth': depth, 'solid': solid or [], **extra})
        if shadow:
            oval(sh, x + 2, y - 1, shadow[0], shadow[1])

    # tổ hợp tòa nhà
    shade_poly(sh, [(528, 380), (556, 396), (556, 432), (528, 422)], 72)
    shade_poly(sh, [(768, 340), (812, 372), (812, 440), (768, 422)], 72)
    for x0, x1, y in ((400, 528, 420), (624, 768, 420), (528, 624, 372)):
        shade_poly(sh, [(x0, y), (x1 + 4, y), (x1 + 4, y + 6), (x0 + 3, y + 6)], 96, 2)
    mid, left, right = tower_mid(), tower_left(), tower_right()
    put('hns_tower_mid', mid, 576, 372, solid=[(528, 340, 96, 32)], door=(561, 372, 30))
    put('hns_tower_left', left, 464, 420, solid=[(400, 372, 128, 48)], door=(454, 420, 22))
    put('hns_tower_right', right, 696, 420, solid=[(624, 372, 144, 48)], door=(649, 420, 22), door2=(722, 420, 20))

    # sân: xe máy, ô tô, cờ, bồn cây
    reds, navy = (RED, BLUE, CREAM, ASPH), (CREAM, BLUE)
    for i, x in enumerate((415, 441, 493, 519)):                  # chừa lối 28 px vào cửa K-Market
        bike = motorbike(reds[i]) if i < 2 else motorbike(reds[i]).transpose(Image.FLIP_LEFT_RIGHT)
        put(f'hns_bike_{i}', bike, x, 462, solid=[(x - 12, 452, 24, 10)], shadow=(14, 3))
    for i, x in enumerate((697, 762)):                             # ô tô đứng giữa hai cửa và ngoài mép tòa
        put(f'hns_car_{i}', car_back(navy[i]), x, 464, solid=[(x - 14, 438, 28, 26)], shadow=(17, 6))
    for x, hh in ((542, 50), (556, 62), (596, 62), (610, 50)):     # chừa lối giữa vào sảnh
        put(f'hns_flag_{hh}', flag(hh), x + 6, 442, solid=[(x - 4, 436, 8, 6)], shadow=(5, 2))
    for x, w in ((540, 20), (612, 20)):
        put('hns_planter_small', planter(w), x, 388, solid=[(x - 10, 380, 20, 8)])
    put('hns_planter', planter(36), 381, 466, solid=[(363, 456, 36, 10)])
    put('hns_planter', planter(36), 790, 466, solid=[(772, 456, 36, 10)])

    # cây bốn mùa của trại và đèn đường
    tree_a, tree_b = img(f'trees/s38_{season}_2.webp'), img(f'trees/s38_{season}_1.webp')
    lamp = img('countries/kr_lamp.webp')

    def pit(x, y):
        box(g, x - 14, y - 9, 28, 12, PAVE[5])
        box(g, x - 12, y - 7, 24, 8, BROWN[2])
        for i in range(x - 10, x + 11, 4):
            box(g, i, y - 5 + (i % 8 == 0) * 2, 2, 1, BROWN[3])

    for x, y in ((190, 506), (356, 506), (806, 506), (1134, 506),
                 (48, 688), (190, 688), (456, 688), (668, 688), (886, 688), (1090, 688)):
        pit(x, y)
        put('s38_2', tree_a, x, y + 3, solid=[(x - 7, y - 8, 14, 9)], shadow=(20, 6))
    for x, y in ((130, 506), (376, 690), (776, 506), (906, 506), (1098, 506)):
        put('kr_lamp', lamp, x, y, solid=[(x - 4, y - 6, 8, 6)], shadow=(6, 2))
    for x in (110, 620, 800, 990):
        put('kr_lamp', lamp.transpose(Image.FLIP_LEFT_RIGHT), x, 690, solid=[(x - 4, 684, 8, 6)], shadow=(6, 2), flip=True)

    # phía tây: chung cư đỏ, nhà ống và nhà cũ đang sửa
    shade_poly(sh, [(136, 150), (162, 176), (162, 314), (136, 300)], 70)
    put('hns_tower_red', X.red_tower(), 90, 300, solid=[(44, 260, 92, 40)], door=(80, 300, 20))
    seed = 0
    for base, lots in ((150, ((0, 43), (139, 46), (185, 44))), (300, ((0, 42), (139, 44), (183, 46))),
                       (462, ((112, 40), (152, 42), (194, 35)))):
        for x, w in lots:
            seed += 1
            put(f'hns_house_{seed}', X.tube_house(w, 2 + (seed * 7) % 3, seed, shop=base > 200), x + w // 2, base,
                solid=[(x, base - 28, w, 28)])
            shade_poly(sh, [(x, base), (x + w + 3, base), (x + w + 3, base + 5), (x, base + 5)], 70, 1)
    put('hns_damaged_house', X.damaged_house(), 56, 462, solid=[(4, 432, 104, 30)])
    put('hns_rubble', X.rubble(62, 24, 4), 34, 470, solid=[(6, 456, 56, 14)], shadow=(32, 4))
    put('hns_barrier', X.barrier(), 92, 476, solid=[(75, 468, 34, 8)], shadow=(18, 3))
    put('hns_cone', X.cone(), 116, 474, shadow=(6, 2))
    put('hns_pole', pole(), 220, 466, solid=[(215, 458, 10, 8)], shadow=(7, 3))
    put('hns_pole', pole(), 10, 466, solid=[(5, 458, 10, 8)], shadow=(7, 3))
    wire = X.wires(232, 140, (((10, 8), (219, 8), 9), ((10, 16), (219, 16), 13), ((14, 9), (222, 12), 18)))
    put('hns_wires', wire, 116, 514)

    # hậu cảnh phía bắc: nhà ống san sát, thỉnh thoảng chừa ngõ có cây
    tree_small = tree_a
    x, i = 334, 0
    while x < W - 12:
        w = (44, 36, 52, 40, 48, 34)[(i * 5) % 6]
        put(f'hns_house_n{i}', X.tube_house(w, 2 + (i * 7) % 3, 40 + i, shop=False), x + w // 2, 116 + (i % 3) * 4,
            solid=[(x, 88, w, 28 + (i % 3) * 4)])
        x += w
        if i % 5 == 4:
            put('s38_2', tree_small, x + 14, 126)
            x += 28
        i += 1
    rnd = random.Random(3)
    for x in range(352, W, 74):
        y = 168 + rnd.randrange(-8, 9)
        if not 384 < x < 800 or y < 150:
            put('s38_1' if x % 3 else 's38_2', tree_b if x % 3 else tree_a, x, y + 26, shadow=(22, 7))

    # vườn cây giữa phố nhánh và tòa nhà
    for x, y in ((352, 300), (372, 388), (348, 446)):
        big = (x // 7) % 2
        put('s38_1' if big else 's38_2', tree_b if big else tree_a, x, y, solid=[(x - 7, y - 10, 14, 10)], shadow=(22, 7))
    bush = img('trees/cp_bush_1.webp')
    for x, y in ((344, 340), (368, 240), (786, 240), (912, 236)):
        put('cp_bush_1', bush, x, y)

    # toà kính xanh
    shade_poly(sh, [(896, 250), (928, 284), (928, 434), (896, 420)], 70)
    shade_poly(sh, [(800, 420), (900, 420), (900, 426), (803, 426)], 96, 2)
    put('hns_tower_glass', X.glass_tower(), 848, 420, solid=[(800, 380, 96, 40)], door=(836, 420, 24))

    # công trường: khung đang đổ, cẩu tháp, vật liệu, tôn quây
    shade_poly(sh, [(936, 420), (1110, 420), (1110, 430), (940, 430)], 90, 2)
    put('hns_frame', X.frame_building(), 1020, 422, solid=[(904, 360, 248, 108)])   # cả khu công trường là vùng cấm
    crane = X.crane()
    put('hns_crane', crane, 1128 - 226 + crane.width // 2, 424, solid=[(1114, 410, 28, 14)])
    put('hns_heap_sand', X.heap(62, 26, GOLD, 1), 946, 456, shadow=(30, 4))
    put('hns_heap_gravel', X.heap(44, 20, ASPH, 2), 1000, 452, shadow=(21, 3))
    put('hns_mixer', X.mixer(), 1070, 448, shadow=(14, 3))
    put('hns_bricks', X.bricks(), 1110, 450, shadow=(15, 3))
    put('hns_hoarding_a', X.hoarding(136, 'DANG THI CONG'), 976, 468, solid=[(908, 458, 136, 10)])
    put('hns_hoarding_b', X.hoarding(68), 1118, 468, solid=[(1084, 458, 68, 10)])
    put('hns_barrier', X.barrier(), 1064, 470, solid=[(1047, 462, 34, 8)], shadow=(18, 3))
    put('hns_cone', X.cone(), 1042, 478, shadow=(6, 2))
    put('hns_cone', X.cone(), 1086, 478, shadow=(6, 2))

    # đoạn đường đang sửa
    put('hns_barrier', X.barrier(), 866, 604, solid=[(849, 596, 34, 8)], shadow=(18, 3))
    put('hns_barrier', X.barrier(), 910, 642, solid=[(893, 634, 34, 8)], shadow=(18, 3))
    for x, y in ((838, 624), (936, 632), (934, 604), (846, 642)):
        put('hns_cone', X.cone(), x, y, solid=[(x - 4, y - 6, 9, 6)], shadow=(6, 2))

    # đại lộ: xe đỗ sát lề, trạm chờ xe, hàng quán vỉa hè
    for i, (x, y, c) in enumerate(((96, 534, BLUE), (470, 534, CREAM), (1010, 534, RED), (610, 640, ASPH), (744, 640, BLUE))):
        put(f'hns_car_side_{i}', car_side(c), x, y, solid=[(x - 26, y - 14, 52, 14)], shadow=(28, 5))
    put('hns_bus_stop', bus_stop(), 284, 686, solid=[(254, 674, 60, 12)], shadow=(32, 4))
    put('hns_banh_mi', X.banh_mi_cart(), 866, 505, solid=[(848, 494, 36, 11)], shadow=(19, 4))
    put('hns_tea_stall', X.tea_stall(), 548, 683, solid=[(528, 672, 40, 11)], shadow=(21, 4))
    put('bench_wood', img('farm/bench_wood.webp'), 736, 682, solid=[(720, 672, 32, 10)], shadow=(16, 4))
    for x, y in ((306, 508), (744, 508), (240, 686)):
        put('hns_trash', X.trash_bin(), x, y, solid=[(x - 6, y - 7, 12, 7)], shadow=(7, 2))
    for x, y in ((338, 510), (398, 690)):
        put('hns_traffic_light', X.traffic_light(), x, y, solid=[(x - 4, y - 6, 8, 6)], shadow=(6, 2))
    return g, sh, objs


def compose(season='summer', people=True):
    g, sh, objs = scene(season)
    im = g.copy()
    im.alpha_composite(sh)
    actors = []
    if people:
        hero = Image.open(ROOT / 'assets/codixel_villagers/export/hero.png').convert('RGBA').crop((0, 0, 64, 64))
        k = 0.85 * 0.78
        hero = hero.resize((round(64 * k),) * 2, Image.NEAREST)
        for cx, y in ((454, 434), (588, 470), (330, 500)):
            actors.append({'img': hero, 'x': cx, 'y': y, 'off': (round(32 * k), round(58 * k))})
    for o in sorted(objs + actors, key=lambda o: o.get('depth', o['y'])):
        t = o['img']
        ox, oy = o.get('off', (t.width // 2, t.height))
        im.alpha_composite(t, (o['x'] - ox, o['y'] - oy)) if o['x'] - ox >= 0 and o['y'] - oy >= 0 else im.paste(t, (o['x'] - ox, o['y'] - oy), t)
    return im.convert('RGB'), objs


def main():
    im, objs = compose()
    im.save(HERE / 'plan' / 'step3_preview.png')
    im.crop((376, 104, 792, 476)).resize((1248, 1116), Image.NEAREST).save(HERE / 'plan' / 'step3_building_x3.png')
    im.crop((0, 40, 400, 480)).resize((800, 880), Image.NEAREST).save(HERE / 'plan' / 'step3_west_x2.png')
    im.crop((768, 140, 1152, 660)).resize((768, 1040), Image.NEAREST).save(HERE / 'plan' / 'step3_east_x2.png')
    print(len(objs), 'vật')


if __name__ == '__main__':
    main()
