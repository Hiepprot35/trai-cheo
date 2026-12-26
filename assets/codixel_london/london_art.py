#!/usr/bin/env python3
"""Bản thử map phố London (1152x720, nhìn chếch từ trên, chỉ mặt trên + mặt trước).

Chạy: python3 assets/codixel_london/london_art.py  ->  preview.png, preview_west_x2.png, preview_east_x2.png.
Mới là ảnh xem trước, chưa đưa vào game. Dùng lại cọ pixel của phố Hà Nội, cây của trại, nhân vật làng.
"""
import math
import random
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
sys.path.insert(0, str(HERE.parent / 'codixel_hn_street'))
import art as A  # noqa: E402
from art import box, dot, text, text_w, ramp, selout, leaves  # noqa: E402
from art import CREAM, GOLD, BROWN, GLASS, LEAF, BLUE, RED, ASPH, PAVE, GRASS  # noqa: E402

W, H = 1152, 720
BRICK = ramp('3a1f2c 5a2c30 7c3d35 98523e b26d4a c98d62')
SAND = ramp('4a3a3e 6e5648 92744f b4945f d0b276 e8cf94')   # đá vàng của Westminster
SLATE = ramp('232636 30364a 414a60 555f76 6f7a90 909bae')
WHITE = ramp('5c5a6a 86838e adaab0 cfccc8 e6e2da f7f4ea')
NIGHT = ramp('14121c 1e1c28 2a2836 3a3848 514f60 6e6c7c')
HAZE = ramp('7c8aa0 8a98ae 98a7bb a9b7c8 bbc7d5 ced8e2')
for r in (BRICK, SAND, SLATE, WHITE, NIGHT, HAZE):
    A.INK.update({c: (r, i) for i, c in enumerate(r)})
A.FONT.update({'W': ('#...#', '#...#', '#.#.#', '##.##', '#...#'), 'Y': ('#.#', '#.#', '.#.', '.#.', '.#.'),
               'Q': ('###.', '#.#.', '#.#.', '###.', '...#')})

rnd = random.Random(7)


def new(w, h):
    return Image.new('RGBA', (w, h))


def poly(im, pts, c):
    ImageDraw.Draw(im).polygon(pts, fill=c)


def line(im, pts, c, w=1):
    ImageDraw.Draw(im).line(pts, fill=c, width=w)


def oval(im, x, y, w, h, c):
    ImageDraw.Draw(im).ellipse([x, y, x + w - 1, y + h - 1], fill=c)


def img(p):
    return Image.open(ROOT / 'assets/images' / p).convert('RGBA')


# ---------- mảnh kiến trúc ----------

def bricks(im, x, y, w, h, r, lv=2):
    box(im, x, y, w, h, r[lv])
    for j in range(3, h, 4):
        box(im, x, y + j, w, 1, r[lv - 1])
        for i in range((j // 4 % 2) * 4, w, 8):
            box(im, x + i, y + j - 3, 1, 3, r[lv - 1])


def sash(im, x, y, w, h, frame=WHITE):
    """Cửa sổ kéo kiểu Anh: khung trắng, đố ngang giữa."""
    box(im, x, y, w, h, frame[4])
    box(im, x + 1, y + 1, w - 2, h - 2, GLASS[2])
    box(im, x + 1, y + h // 2, w - 2, 1, frame[5])
    box(im, x + w // 2, y + 1, 1, h - 2, frame[3])


# ---------- nhà phố London: mặt tiền + mái nhìn từ trên xuống ----------

def chimney(im, x, y, pots=3):
    """Ống khói: thấy mặt trên có hàng ống gốm, mặt trước gạch."""
    w = pots * 5 + 3
    bricks(im, x, y, w, 14, BRICK, 2)
    box(im, x - 1, y - 5, w + 2, 5, CREAM[4])
    box(im, x - 1, y - 5, w + 2, 1, CREAM[5])
    for i in range(pots):
        box(im, x + 2 + i * 5, y - 9, 3, 6, BRICK[4])
        box(im, x + 2 + i * 5, y - 10, 3, 2, BRICK[1])


def slate(im, x, y, w, h, lv):
    box(im, x, y, w, h, SLATE[lv])
    for j in range(4, h, 5):
        box(im, x, y + j, w, 1, SLATE[lv - 1])
        for i in range((j // 5 % 2) * 4, w, 8):
            box(im, x + i, y + j - 4, 1, 4, SLATE[lv - 1])


def terrace(wall, door, seed, stucco=False):
    """Nhà liền kề Victoria: nóc ngang, dốc mái đá lớn, tường chống cháy hai bên, cửa mái, cửa màu."""
    w, h, top = 62, 184, 74
    im = new(w, h)
    slate(im, 0, 16, w, 14, 1)                                   # dốc sau, khuất sáng
    slate(im, 0, 30, w, top - 30, 3)                             # dốc trước, hứng sáng
    box(im, 0, 29, w, 3, SLATE[5])                               # nóc
    for x in (0, w - 6):                                          # tường chống cháy chạy lên theo mái
        bricks(im, x, 18, 6, top - 18, BRICK, 2)
        box(im, x, 14, 6, 6, CREAM[4])
        box(im, x + (0 if x == 0 else 4), 20, 2, top - 20, CREAM[3])
    chimney(im, 8 if seed % 2 else 36, 20)
    box(im, 21, 46, 20, 6, SLATE[5])                             # nóc cửa mái
    poly(im, [(19, 52), (31, 42), (43, 52)], SLATE[4])
    box(im, 22, 52, 18, 18, wall[3])
    sash(im, 26, 54, 10, 14)
    box(im, 0, top, w, 2, CREAM[5])                              # lan can mái: mặt trên rồi mặt trước
    box(im, 0, top + 2, w, 3, CREAM[3])
    box(im, 0, top + 5, w, 2, CREAM[1])
    bricks(im, 0, top + 7, w, h - top - 11, wall, 3 if stucco else 2)
    for x in (7, 26, 45):
        sash(im, x, top + 14, 11, 20)
    box(im, 0, top + 41, w, 2, CREAM[4])
    sash(im, 9, top + 48, 11, 18)
    for x in (36, 47):
        sash(im, x, top + 48, 9, 18)
    b = h - 8                                                     # mặt đất
    box(im, 1, b - 36, 34, 5, CREAM[5])                          # bay window: mái nhỏ + khung
    box(im, 2, b - 31, 32, 31, WHITE[3])
    for x, ww in ((3, 7), (11, 14), (26, 7)):
        sash(im, x, b - 26, ww, 22)
    box(im, 39, b - 34, 20, 34, WHITE[4])
    box(im, 42, b - 28, 14, 28, door[2])
    box(im, 42, b - 28, 14, 1, door[4])
    for x, y in ((44, b - 24), (50, b - 24), (44, b - 13), (50, b - 13)):
        box(im, x, y, 4, 8, door[1])
    dot(im, 53, b - 14, GOLD[5])
    box(im, 38, b, 22, 4, PAVE[5])
    box(im, 0, b - 4, 36, 8, wall[1])
    box(im, 0, b - 8, 36, 1, NIGHT[1])
    for x in range(1, 36, 4):
        box(im, x, b - 10, 1, 14, NIGHT[1])
    return selout(im)


def flat_roof(im, w, y, depth):
    """Mái bằng nhìn từ trên: sàn chì, lan can bốn phía (thấy mặt trên), bóng đổ dưới lan can sau."""
    box(im, 0, y, w, depth, SLATE[3])
    for x in range(14, w - 8, 16):
        box(im, x, y + 6, 1, depth - 6, SLATE[2])
    box(im, 0, y, w, 6, CREAM[4])
    box(im, 0, y, w, 1, CREAM[5])
    box(im, 0, y + 6, w, 4, CREAM[2])
    box(im, 6, y + 10, w - 12, 3, SLATE[1])
    for x in (0, w - 6):
        box(im, x, y, 6, depth, CREAM[4])
        box(im, x + 5, y, 1, depth, CREAM[2])


def pub():
    w, h, top = 128, 178, 76
    im = new(w, h)
    flat_roof(im, w, 18, top - 18)
    chimney(im, 14, 26)
    chimney(im, 92, 26, 4)
    box(im, 48, 42, 34, 20, CREAM[3])                            # cửa trời
    box(im, 50, 44, 30, 14, GLASS[3])
    for x in (60, 70):
        box(im, x, 44, 1, 14, CREAM[4])
    box(im, 48, 62, 34, 4, CREAM[1])
    box(im, 0, top, w, 3, CREAM[5])                              # gờ mái mặt trước
    box(im, 0, top + 3, w, 4, CREAM[3])
    box(im, 0, top + 7, w, 2, CREAM[1])
    bricks(im, 0, top + 9, w, 42, BRICK, 2)
    for x in (14, 44, 72, 102):
        sash(im, x, top + 18, 13, 24)
    for x in (30, 90):
        box(im, x - 5, top + 40, 11, 4, BROWN[3])
        leaves(im, x, top + 38, 6, x)
        for i in range(7):
            dot(im, x - 4 + i + (i % 2), top + 35 + i % 4, (RED[4], GOLD[5], WHITE[5])[i % 3])
    s = top + 51
    box(im, 0, s, w, 16, NIGHT[1])
    box(im, 0, s, w, 1, GOLD[4])
    box(im, 0, s + 15, w, 1, GOLD[2])
    name = 'THE FOX AND HOUND'
    text(im, (w - text_w(name)) // 2, s + 6, name, GOLD[5])
    box(im, 0, s + 16, w, h - s - 16, LEAF[1])
    for x in (8, 80):
        box(im, x, s + 20, 40, 24, GOLD[3])
        box(im, x + 2, s + 22, 36, 20, GOLD[4])
        for i in range(x + 9, x + 38, 10):
            box(im, i, s + 20, 1, 24, LEAF[1])
        box(im, x, s + 28, 40, 1, LEAF[1])
    box(im, 52, s + 20, 24, h - s - 20, GOLD[1])
    for x in (54, 65):
        box(im, x, s + 23, 9, h - s - 23, BROWN[3])
        box(im, x + 2, s + 26, 5, 10, GOLD[4])
    return selout(im)


def ledge(im, x, y, w, r=SAND):
    """Gờ đá nhô ra: mặt trên sáng, mặt trước, bóng đổ xuống tường."""
    box(im, x, y, w, 2, r[5])
    box(im, x, y + 2, w, 2, r[3])
    box(im, x + 1, y + 4, w - 2, 2, r[1])


def lancet(im, x, y, w, h, r=SAND, lit=False):
    """Cửa sổ vòm nhọn Gothic: hốc tối, kính, đố giữa, bậu sáng."""
    poly(im, [(x - 1, y + 4), (x + w // 2, y - 2), (x + w, y + 4), (x + w, y + h), (x - 1, y + h)], r[1])
    glass = GOLD if lit else GLASS
    poly(im, [(x + 1, y + 4), (x + w // 2, y + 1), (x + w - 2, y + 4), (x + w - 2, y + h - 2), (x + 1, y + h - 2)],
         glass[4 if lit else 1])
    box(im, x + w // 2, y + 2, 1, h - 3, r[4])
    box(im, x + 1, y + h // 2, w - 2, 1, r[3])
    box(im, x - 1, y + h, w + 2, 1, r[5])


def buttress(im, x, y, w, h, r=SAND):
    box(im, x, y, w, h, r[3])
    box(im, x, y, max(1, w // 3), h, r[5])
    box(im, x + w - max(1, w // 3), y, max(1, w // 3), h, r[1])


def pinnacle(im, x, y, h, r=SAND):
    buttress(im, x - 3, y, 7, h, r)
    ledge(im, x - 4, y, 9, r)
    poly(im, [(x - 3, y), (x, y - 14), (x, y)], r[4])
    poly(im, [(x, y), (x, y - 14), (x + 3, y)], r[2])
    for j in (4, 8):
        box(im, x - 3 + j // 4, y - j, 7 - j // 2, 1, r[5])
    box(im, x, y - 17, 1, 3, GOLD[4])
    dot(im, x, y - 18, GOLD[5])


def clock_tower():
    """Tháp đồng hồ Elizabeth (Big Ben)."""
    w, h = 80, 348
    im = new(w, h)
    poly(im, [(38, 14), (40, 14), (40, 56), (22, 56)], SLATE[3])         # chóp: nửa sáng, nửa tối
    poly(im, [(40, 14), (42, 14), (58, 56), (40, 56)], SLATE[1])
    for y in (30, 44):
        half = (y - 14) * 18 // 42 + 2
        box(im, 40 - half, y, half * 2, 2, GOLD[3])
    for x in (30, 46):                                                    # cửa mái
        poly(im, [(x - 3, 50), (x, 44), (x + 3, 50)], GOLD[4])
        box(im, x - 2, 50, 5, 5, NIGHT[1])
    box(im, 39, 3, 2, 13, GOLD[4])
    box(im, 37, 6, 6, 1, GOLD[5])
    dot(im, 39, 2, GOLD[5])
    ledge(im, 18, 56, 44, GOLD)
    box(im, 22, 62, 36, 24, SAND[3])                                      # gác chuông
    for x in range(25, 55, 8):
        lancet(im, x, 65, 6, 19)
    for x in (20, 60):
        pinnacle(im, x, 64, 22)
    poly(im, [(12, 90), (22, 80), (58, 80), (68, 90)], SLATE[2])
    box(im, 22, 80, 36, 2, SLATE[4])
    ledge(im, 8, 90, 64)
    box(im, 11, 96, 58, 56, SAND[3])                                      # tầng mặt đồng hồ
    box(im, 20, 100, 40, 48, GOLD[2])
    box(im, 21, 101, 38, 46, GOLD[4])
    box(im, 23, 103, 34, 42, SAND[1])
    for x, y in ((23, 103), (52, 103), (23, 140), (52, 140)):
        box(im, x, y, 5, 5, GOLD[3])
        dot(im, x + 2, y + 2, GOLD[5])
    oval(im, 22, 106, 36, 36, GOLD[5])
    oval(im, 24, 108, 32, 32, NIGHT[2])
    oval(im, 26, 110, 28, 28, WHITE[5])
    for k in range(12):
        a = k * math.pi / 6
        for r in (11.5, 12.5) if k % 3 == 0 else (12,):
            dot(im, round(39.5 + r * math.sin(a)), round(123.5 - r * math.cos(a)), NIGHT[1])
    line(im, [(40, 124), (40, 113)], NIGHT[1], 2)
    line(im, [(40, 124), (32, 128)], NIGHT[1], 2)
    dot(im, 40, 124, GOLD[5])
    for x in (13, 67):
        pinnacle(im, x, 94, 58)
    ledge(im, 8, 152, 64)
    box(im, 16, 158, 48, 190, SAND[2])                                    # thân
    for y in range(162, 300, 34):
        for x in (20, 30, 41, 51):
            lancet(im, x, y + 3, 8, 24, lit=(x * 7 + y) % 5 == 0)
        ledge(im, 16, y + 30, 48)
    for x in (16, 27, 38, 49, 60):
        buttress(im, x, 158, 3, 156)
    for x in (10, 62):
        buttress(im, x, 158, 8, 190)
        for y in (196, 264):
            ledge(im, x - 1, y, 10)
    ledge(im, 6, 308, 68)
    box(im, 9, 314, 62, 34, SAND[3])
    for x in (16, 56):
        lancet(im, x, 320, 8, 22, lit=True)
    poly(im, [(29, 348), (29, 330), (40, 318), (51, 330), (51, 348)], SAND[5])
    poly(im, [(32, 348), (32, 331), (40, 323), (48, 331), (48, 348)], NIGHT[1])
    box(im, 8, 345, 64, 3, SAND[1])
    return selout(im)


def parliament():
    """Cung điện Westminster: ba khối nhô mái dốc, hai cánh, tháp nhọn giữa."""
    w, h = 250, 240
    im = new(w, h)

    def wing(x, ww, top, roof):                                     # mái sâu: nhìn từ trên thấy trọn mặt mái
        ridge = top - roof
        poly(im, [(x, top), (x + 12, ridge), (x + ww - 12, ridge), (x + ww, top)], SLATE[2])
        for j in range(ridge + 6, top, 6):
            inset = 12 * (top - j) // roof
            box(im, x + inset + 1, j, ww - inset * 2 - 2, 1, SLATE[1])
        line(im, [(x, top), (x + 12, ridge)], SLATE[4], 2)
        line(im, [(x + ww - 1, top), (x + ww - 13, ridge)], SLATE[0], 2)
        box(im, x + 12, ridge - 2, ww - 24, 4, SLATE[4])
        box(im, x + 12, ridge - 2, ww - 24, 1, GOLD[4])
        for i in range(x + 14, x + ww - 14, 4):
            dot(im, i, ridge - 3, GOLD[4])
        for i in range(x + 20, x + ww - 22, 24):                          # cửa mái
            poly(im, [(i - 1, top - 16), (i + 4, top - 26), (i + 9, top - 16)], SAND[4])
            box(im, i + 1, top - 16, 7, 12, SAND[3])
            box(im, i + 3, top - 14, 3, 8, GLASS[1])
        box(im, x, top, ww, h - top, SAND[3])
        for i in range(x, x + ww, 6):
            box(im, i, top - 4, 3, 4, SAND[4])
            dot(im, i + 1, top - 5, SAND[5])
        n = (ww - 8) // 15
        off = x + (ww - n * 15) // 2 + 3
        for k in range(n):
            i = off + k * 15
            for y, hh in ((top + 9, 28), (top + 48, 30), (h - 30, 24)):
                if y + hh < h - 2:
                    lancet(im, i, y, 9, hh, lit=(k * 5 + y) % 7 == 0)
            buttress(im, i - 5, top + 2, 4, h - top - 2)
        for y in (top, top + 40, h - 38):
            ledge(im, x, y, ww)

    wing(20, 92, 138, 56)
    wing(138, 92, 138, 56)
    for x, ww in ((0, 34), (216, 34), (102, 46)):                          # khối nhô
        wing(x, ww, 124, 66)
    for px in (4, 30, 106, 144, 220, 246):
        pinnacle(im, px, 118, h - 118)
    poly(im, [(123, 8), (125, 8), (125, 46), (112, 46)], SLATE[3])        # tháp giữa đứng trên mái
    poly(im, [(125, 8), (127, 8), (138, 46), (125, 46)], SLATE[1])
    box(im, 124, 1, 2, 8, GOLD[4])
    box(im, 112, 46, 26, 40, SAND[3])
    ledge(im, 108, 44, 34)
    for x in (114, 123, 132):
        lancet(im, x, 54, 5, 22, lit=x == 123)
    ledge(im, 108, 84, 34)
    for x in (110, 140):
        pinnacle(im, x, 50, 40)
    box(im, 0, h - 5, w, 5, SAND[1])
    box(im, 0, h - 6, w, 1, SAND[5])
    return selout(im)


def bridge_tower():
    """Một trụ Tower Bridge: đá ốp, gờ tầng, tháp góc chóp xanh, vòm cho xe qua."""
    w, h = 80, 262
    im = new(w, h)
    poly(im, [(38, 10), (40, 10), (40, 52), (20, 52)], SLATE[4])
    poly(im, [(40, 10), (42, 10), (60, 52), (40, 52)], SLATE[2])
    box(im, 39, 1, 2, 10, GOLD[4])
    dot(im, 39, 0, GOLD[5])
    box(im, 18, 52, 44, 18, CREAM[3])
    for x in range(23, 56, 10):
        lancet(im, x, 55, 6, 13, CREAM)
    ledge(im, 14, 68, 52, CREAM)
    box(im, 12, 74, 56, 188, CREAM[3])
    for j in range(80, 262, 6):                                            # mạch đá
        box(im, 12, j, 56, 1, CREAM[2])
        for i in range(12 + (j // 6 % 2) * 6, 66, 12):
            box(im, i, j - 5, 1, 5, CREAM[2])
    for x in (1, 63):                                                      # tháp góc
        box(im, x, 58, 16, 204, CREAM[3])
        box(im, x, 58, 4, 204, CREAM[5])
        box(im, x + 12, 58, 4, 204, CREAM[1])
        poly(im, [(x - 1, 56), (x + 8, 26), (x + 8, 56)], SLATE[4])
        poly(im, [(x + 8, 56), (x + 8, 26), (x + 17, 56)], SLATE[2])
        box(im, x + 7, 20, 2, 7, GOLD[4])
        for y in range(84, 240, 34):
            lancet(im, x + 5, y, 6, 18, CREAM)
        for y in (56, 116, 172, 228):
            ledge(im, x - 1, y, 18, CREAM)
    for y in (80, 132):
        for x in (21, 35, 49):
            lancet(im, x, y, 10, 34, CREAM, lit=(x + y) % 3 == 0)
    for y in (122, 172):
        ledge(im, 16, y, 48, CREAM)
    box(im, 32, 180, 16, 12, BLUE[2])                                      # huy hiệu
    box(im, 34, 182, 12, 8, GOLD[4])
    box(im, 39, 182, 2, 8, RED[3])
    poly(im, [(17, 262), (17, 216), (40, 194), (63, 216), (63, 262)], CREAM[5])
    poly(im, [(21, 262), (21, 218), (40, 200), (59, 218), (59, 262)], NIGHT[1])
    for x in (20, 57):
        box(im, x, 214, 3, 48, BLUE[3])
    return selout(im)


def pier():
    """Chân trụ đá dưới sông: mặt trên sáng, mặt trước, mũi rẽ nước."""
    im = new(96, 44)
    poly(im, [(8, 0), (87, 0), (95, 12), (87, 22), (8, 22), (0, 12)], CREAM[4])
    poly(im, [(0, 12), (8, 22), (87, 22), (95, 12), (95, 28), (87, 40), (8, 40), (0, 28)], CREAM[2])
    for y in (28, 34):
        box(im, 6, y, 84, 1, CREAM[1])
    for x in range(14, 84, 14):
        box(im, x, 23, 1, 16, CREAM[1])
    box(im, 4, 41, 88, 2, BLUE[5])
    return selout(im)


def bridge_top():
    """Hai lối đi trên cao và dây văng xanh nối hai trụ."""
    w, h = 216, 190
    im = new(w, h)
    for y in (22, 52):
        box(im, 36, y, 144, 3, WHITE[4])
        box(im, 36, y + 3, 144, 10, BLUE[3])
        for x in range(36, 180, 10):
            line(im, [(x, y + 3), (x + 9, y + 12)], WHITE[4])
            line(im, [(x + 9, y + 3), (x, y + 12)], WHITE[4])
        box(im, 36, y + 13, 144, 2, BLUE[1])
    for dy, c in ((0, BLUE[3]), (-2, BLUE[4])):                      # dây văng võng giữa hai trụ
        pts = [(x, round(150 - 78 * ((x - 108) / 72) ** 2 + dy)) for x in range(36, 181)]
        line(im, pts, c, 3)
    for x in range(48, 180, 12):
        y = round(150 - 78 * ((x - 108) / 72) ** 2)
        box(im, x, 67, 1, max(0, y - 67), WHITE[3])
    return im


def station():
    w, h, top = 96, 134, 58
    im = new(w, h)
    flat_roof(im, w, 4, top - 4)
    oval(im, 30, 18, 36, 26, CREAM[2])                             # vòm kính nhìn từ trên
    oval(im, 33, 19, 30, 21, GLASS[2])
    oval(im, 37, 21, 14, 8, GLASS[4])
    box(im, 47, 19, 1, 22, CREAM[3])
    box(im, 0, top, w, 5, CREAM[5])
    box(im, 0, top + 5, w, 2, CREAM[1])
    bricks(im, 0, top + 7, w, h - top - 7, BRICK, 3)
    for x in (6, 37, 68):
        oval(im, x, top + 12, 22, 16, BRICK[1])
        oval(im, x + 3, top + 15, 16, 12, GLASS[3])
    box(im, 0, top + 29, w, 14, BLUE[2])
    box(im, 0, top + 29, w, 1, BLUE[4])
    name = 'UNDERGROUND'
    text(im, (w - text_w(name)) // 2, top + 34, name, WHITE[5])
    box(im, 18, h - 33, 60, 33, NIGHT[1])
    for j in range(5):
        box(im, 20 + j * 2, h - 2 - j * 6, 56 - j * 4, 2, NIGHT[4 - min(j, 3)])
    for x in (18, 76):
        box(im, x, h - 26, 2, 26, BLUE[3])
    return selout(im)


def phone_box():
    im = new(18, 40)
    oval(im, 1, 0, 16, 9, RED[3])
    box(im, 1, 4, 16, 35, RED[2])
    box(im, 1, 4, 2, 35, RED[4])
    box(im, 15, 4, 2, 35, RED[1])
    box(im, 4, 6, 10, 3, WHITE[5])
    box(im, 4, 11, 10, 23, GLASS[3])
    for y in range(11, 35, 5):
        box(im, 4, y, 10, 1, RED[3])
    for x in (7, 10):
        box(im, x, 11, 1, 23, RED[3])
    dot(im, 5, 13, WHITE[5])
    box(im, 0, 37, 18, 3, RED[1])
    return selout(im)


def post_box():
    im = new(14, 24)
    oval(im, 0, 0, 14, 8, RED[3])
    box(im, 1, 4, 12, 18, RED[2])
    box(im, 2, 4, 2, 18, RED[4])
    box(im, 10, 4, 3, 18, RED[1])
    box(im, 4, 8, 6, 2, NIGHT[0])
    box(im, 4, 13, 6, 4, WHITE[4])
    box(im, 0, 20, 14, 4, NIGHT[2])
    return selout(im)


def gas_lamp():
    im = new(12, 50)
    box(im, 5, 14, 2, 34, NIGHT[2])
    box(im, 3, 46, 6, 4, NIGHT[1])
    box(im, 2, 20, 8, 1, NIGHT[2])
    poly(im, [(1, 4), (10, 4), (8, 14), (3, 14)], NIGHT[2])
    poly(im, [(3, 5), (8, 5), (7, 12), (4, 12)], GOLD[5])
    poly(im, [(0, 4), (6, 0), (11, 4)], NIGHT[1])
    return im


def wheels(im, xs, y, r=6):
    for x in xs:
        oval(im, x - r, y - r, r * 2 + 1, r * 2 + 1, NIGHT[0])
        oval(im, x - 2, y - 2, 5, 5, ASPH[4])


def bus():
    """Xe buýt hai tầng đỏ, nhìn từ sườn: nóc + mặt bên. Đi bên trái đường."""
    im = new(96, 66)
    box(im, 2, 0, 92, 14, RED[4])
    box(im, 4, 2, 88, 2, RED[5])
    box(im, 0, 12, 96, 46, RED[2])
    box(im, 0, 12, 96, 2, RED[4])
    for y in (17, 37):
        for x in range(5, 80 if y == 37 else 92, 13):
            box(im, x, y, 11, 11, GLASS[2])
            box(im, x, y, 11, 2, GLASS[1])
            dot(im, x + 2, y + 3, GLASS[5])
    box(im, 0, 30, 96, 5, CREAM[5])
    name = 'LONDON TOUR'
    text(im, 14, 30, name, RED[1])
    box(im, 81, 37, 11, 20, NIGHT[1])
    box(im, 86, 38, 1, 18, GLASS[3])
    box(im, 1, 52, 94, 6, RED[1])
    box(im, 0, 45, 3, 4, GOLD[5])
    wheels(im, (20, 68), 58, 7)
    return selout(im)


def cab():
    im = new(52, 34)
    poly(im, [(12, 13), (17, 2), (39, 2), (46, 13)], NIGHT[3])
    box(im, 19, 1, 8, 3, GOLD[5])                                    # đèn TAXI
    for x, ww in ((19, 9), (30, 10)):
        box(im, x, 5, ww, 8, GLASS[3])
        box(im, x, 5, ww, 2, GLASS[2])
    box(im, 1, 13, 50, 15, NIGHT[2])
    box(im, 1, 13, 50, 2, NIGHT[4])
    box(im, 1, 19, 4, 3, GOLD[5])
    box(im, 47, 18, 4, 4, RED[3])
    box(im, 29, 15, 1, 11, NIGHT[0])
    wheels(im, (12, 40), 28, 5)
    return selout(im)


def sentry_box():
    im = new(28, 48)
    poly(im, [(0, 13), (14, 0), (27, 13)], SLATE[3])
    box(im, 2, 13, 24, 35, NIGHT[2])
    for x in range(3, 26, 5):
        box(im, x, 14, 2, 34, WHITE[3])
    box(im, 7, 19, 14, 29, NIGHT[0])
    return selout(im)


def flag():
    """Union Jack trên cột."""
    im = new(34, 66)
    box(im, 1, 2, 2, 64, WHITE[3])
    dot(im, 1, 1, GOLD[5])
    f = new(30, 18)
    box(f, 0, 0, 30, 18, BLUE[1])
    for c, wd in ((WHITE[5], 5), (RED[2], 1)):
        line(f, [(0, 0), (29, 17)], c, wd)
        line(f, [(29, 0), (0, 17)], c, wd)
    box(f, 11, 0, 8, 18, WHITE[5])
    box(f, 0, 5, 30, 8, WHITE[5])
    box(f, 13, 0, 4, 18, RED[2])
    box(f, 0, 7, 30, 4, RED[2])
    im.alpha_composite(f, (3, 3))
    return im


def railing(w):
    im = new(w, 20)
    box(im, 0, 6, w, 2, NIGHT[2])
    box(im, 0, 16, w, 2, NIGHT[2])
    for x in range(1, w, 5):
        box(im, x, 3, 1, 17, NIGHT[1])
        dot(im, x, 2, GOLD[4])
    return im


def london_eye():
    im = new(150, 156)
    cx, cy, r = 75, 72, 68
    d = ImageDraw.Draw(im)
    for k in range(20):
        a = k * math.pi / 10
        d.line([(cx, cy), (cx + r * math.cos(a), cy + r * math.sin(a))], fill=HAZE[1])
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=WHITE[4], width=3)
    d.ellipse([cx - r + 6, cy - r + 6, cx + r - 6, cy + r - 6], outline=HAZE[0])
    for k in range(20):
        a = k * math.pi / 10
        x, y = round(cx + r * math.cos(a)), round(cy + r * math.sin(a))
        oval(im, x - 5, y - 4, 10, 8, WHITE[5])
        box(im, x - 3, y - 2, 6, 3, GLASS[3])
    line(im, [(cx, cy), (cx - 26, 155)], WHITE[3], 4)
    line(im, [(cx, cy), (cx + 26, 155)], WHITE[2], 4)
    oval(im, cx - 7, cy - 7, 14, 14, WHITE[4])
    return im


def skyline(g):
    """Bờ xa phủ sương: dãy nhà, mái vòm St Paul."""
    box(g, 0, 0, W, 100, HAZE[4])
    box(g, 0, 0, W, 30, HAZE[5])
    x = 0
    while x < W:
        w, h = rnd.randrange(22, 46), rnd.randrange(20, 50)
        c = HAZE[rnd.choice((1, 2, 2))]
        box(g, x, 96 - h, w, h, c)
        box(g, x, 96 - h, w, 2, HAZE[3])
        for j in range(96 - h + 6, 90, 8):
            for i in range(x + 4, x + w - 4, 7):
                box(g, i, j, 2, 3, HAZE[0] if c != HAZE[1] else HAZE[2])
        x += w
    cx = 390
    box(g, cx - 62, 66, 124, 30, HAZE[1])
    box(g, cx - 30, 42, 60, 26, HAZE[0])
    for i in range(cx - 27, cx + 28, 8):
        box(g, i, 46, 3, 20, HAZE[3])
    oval(g, cx - 28, 14, 56, 58, HAZE[1])
    box(g, cx - 30, 42, 60, 5, HAZE[0])
    box(g, cx - 5, 6, 10, 12, HAZE[0])
    box(g, cx - 1, 0, 2, 8, HAZE[0])


# ---------- nền ----------

def water(g, x, y, w, h):
    box(g, x, y, w, h, BLUE[3])
    for _ in range(w * h // 260):
        i, j = x + rnd.randrange(max(1, w - 10)), y + rnd.randrange(h)
        box(g, i, j, rnd.randrange(3, 10), 1, BLUE[rnd.choice((2, 2, 4))])


def paving(g, x, y, w, h):
    box(g, x, y, w, h, PAVE[3])
    for j in range(0, h, 10):
        box(g, x, y + j, w, 1, PAVE[2])
        for i in range((j // 10 % 2) * 8, w, 16):
            box(g, x + i, y + j, 1, min(10, h - j), PAVE[2])


def meadow(g, x, y, w, h):
    box(g, x, y, w, h, GRASS[3])
    for _ in range(w * h // 110):
        i, j = x + rnd.randrange(max(1, w - 3)), y + rnd.randrange(h)
        box(g, i, j, 2, 1, GRASS[rnd.choice((2, 4, 4))])


def ground():
    g = new(W, H)
    skyline(g)
    water(g, 0, 96, W, 66)
    box(g, 0, 96, W, 3, HAZE[0])
    box(g, 0, 162, W, 6, CREAM[4])                                   # kè sông
    box(g, 0, 168, W, 10, CREAM[2])
    paving(g, 0, 178, W, 22)
    meadow(g, 0, 200, W, 56)
    paving(g, 0, 256, W, 214)
    box(g, 0, 470, W, 92, ASPH[2])                                    # đường
    for _ in range(2600):
        box(g, rnd.randrange(W - 2), 470 + rnd.randrange(92), 2, 1, ASPH[rnd.choice((1, 3))])
    for y in (470, 558):
        box(g, 0, y, W, 4, PAVE[5])
    for x in range(0, W, 30):
        box(g, x, 515, 16, 3, WHITE[4])
    for y in (478, 552):                                              # vạch đỏ đôi
        box(g, 0, y, W, 1, RED[3])
        box(g, 0, y + 3, W, 1, RED[3])
    for x in range(430, 492, 14):                                     # vạch ngựa vằn
        box(g, x, 474, 8, 84, WHITE[4])
    for x in (502, 392):
        text(g, x, 486 if x > 450 else 540, 'LOOK RIGHT' if x > 450 else 'LOOK LEFT', WHITE[5])
    for cx, cy, ww in ((150, 540, 52), (660, 492, 40), (820, 544, 64)):  # vũng mưa
        oval(g, cx, cy, ww, 11, GLASS[2])
        box(g, cx + 8, cy + 3, ww // 2, 1, GLASS[4])
    paving(g, 0, 562, W, 34)
    meadow(g, 0, 596, W, 124)
    paving(g, 540, 596, 72, 124)
    paving(g, 0, 660, W, 26)
    for x, y in ((150, 618), (320, 700), (700, 624), (850, 700)):     # bồn hoa
        oval(g, x - 34, y - 9, 68, 20, BROWN[2])
        for _ in range(60):
            i, j = x + rnd.randrange(-28, 28), y + rnd.randrange(-7, 7)
            box(g, i, j + 1, 2, 2, LEAF[3])
            box(g, i, j, 2, 2, rnd.choice((RED[3], RED[4], GOLD[5], WHITE[5])))
    water(g, 910, 96, 230, 624)                                       # sông Thames chảy dọc phía đông
    for x in (902, 1140):
        box(g, x, 168, 8, 552, CREAM[3])
        box(g, x, 168, 2, 552, CREAM[5])
    for y in (470, 558):                                              # mặt cầu
        box(g, 902, y, 246, 4, BLUE[3])
    box(g, 902, 474, 246, 84, ASPH[2])
    for x in range(900, 1140, 30):
        box(g, x, 515, 16, 3, WHITE[4])
    box(g, 902, 456, 246, 14, PAVE[3])
    box(g, 902, 562, 246, 16, PAVE[3])
    box(g, 902, 578, 246, 14, CREAM[2])
    box(g, 902, 592, 246, 8, BLUE[1])                                 # bóng cầu
    return g


def boat():
    im = new(70, 30)
    box(im, 14, 4, 38, 12, WHITE[4])
    for x in range(18, 48, 8):
        box(im, x, 7, 5, 5, GLASS[2])
    box(im, 12, 2, 42, 3, RED[3])
    poly(im, [(0, 15), (69, 15), (60, 28), (9, 28)], NIGHT[3])
    box(im, 4, 18, 62, 3, RED[2])
    return selout(im)


def scene():
    g = ground()
    sh = new(W, H)
    objs = []

    def put(t, x, y, shadow=None, depth=None):
        if shadow:
            oval(sh, x - shadow[0], y - shadow[1], shadow[0] * 2, shadow[1] * 2, (30, 40, 80, 80))
        objs.append({'img': t, 'x': x, 'y': y, 'depth': y if depth is None else depth})

    season = 'summer'
    trees = [img(f'props/trees/s38_{season}_{i}.webp') for i in (1, 2)]

    put(london_eye(), 800, 176)
    put(boat(), 210, 140)
    put(boat().transpose(Image.FLIP_LEFT_RIGHT), 1024, 330)
    put(boat(), 1020, 690)
    for x in range(60, 930, 118):
        put(gas_lamp(), x, 184)
    for x in (24, 140, 200, 262, 392, 452, 566, 628, 884):                                      # hàng cây bờ kè
        put(trees[x % 2], x + rnd.randrange(-8, 9), 250 + rnd.randrange(-6, 12), shadow=(20, 6))

    put(clock_tower(), 68, 412, shadow=(42, 7))
    put(parliament(), 232, 408, shadow=(126, 6))
    for i, (wall, door, stucco) in enumerate(((BRICK, BLUE, False), (WHITE, RED, True), (BRICK, LEAF, False),
                                               (SAND, NIGHT, True))):
        put(terrace(wall, door, i, stucco), 394 + i * 62, 410, shadow=(32, 5))
    put(pub(), 698, 410, shadow=(66, 6))
    put(station(), 850, 410, shadow=(50, 5))

    for x, y in ((128, 452), (892, 446)):
        put(phone_box(), x, y, shadow=(11, 4))
    put(phone_box(), 146, 452, shadow=(11, 4))
    put(post_box(), 642, 450, shadow=(9, 3))
    for x in (40, 320, 424, 500, 770, 896):
        put(gas_lamp(), x, 466, shadow=(6, 2))
    bench = img('props/farm/bench_wood.webp')
    for x in (246, 570):
        put(bench, x, 446, shadow=(18, 4))
    for x in (710, 746):                                              # bàn ngoài quán
        t = new(20, 18)
        oval(t, 0, 0, 20, 10, BROWN[4])
        box(t, 9, 8, 2, 10, BROWN[2])
        put(selout(t), x, 440, shadow=(10, 3))

    put(bus(), 270, 516, shadow=(48, 7))
    put(cab(), 590, 510, shadow=(27, 5))
    put(cab(), 90, 552, shadow=(27, 5))
    put(cab(), 1010, 512, shadow=(27, 5))
    put(bus(), 700, 554, shadow=(48, 7))

    for x in (954, 1096):                                              # Tower Bridge
        put(pier(), x, 616, depth=300)
        put(bridge_tower(), x, 470)
    put(bridge_top(), 1025, 462, depth=469)

    for x0, x1 in ((0, 536), (616, 900)):
        put(railing(x1 - x0), (x0 + x1) // 2, 604)
    for x in (512, 640):
        put(flag(), x, 610)
    put(sentry_box(), 452, 650, shadow=(15, 4))
    put(sentry_box(), 700, 660, shadow=(15, 4))
    for x, y in ((44, 660), (232, 650), (384, 712), (790, 656), (862, 716), (66, 718), (232, 722), (1150, 300),
                 (1150, 690), (866, 640), (826, 724)):
        put(trees[(x // 7) % 2], x, y, shadow=(22, 7))
    for x in (130, 340, 760):
        put(bench, x, 660, shadow=(18, 4))
    extras(put)
    return g, sh, objs


# ---------- đồ phố thêm ----------

def stall(name, stripe, goods, w=56):
    """Sạp có mái bạt sọc: mái (mặt trên), diềm, cột, quầy bày hàng."""
    im = new(w, 50)
    poly(im, [(4, 4), (w - 5, 4), (w - 1, 18), (0, 18)], stripe[3])
    for x in range(6, w - 6, 12):
        poly(im, [(x, 4), (x + 6, 4), (x + 7, 18), (x, 18)], WHITE[4])
    box(im, 4, 4, w - 8, 1, stripe[5])
    for i in range(0, w - 3, 7):
        oval(im, i, 15, 7, 7, stripe[2] if i % 14 else WHITE[3])
    for x in (3, w - 5):
        box(im, x, 20, 2, 29, BROWN[2])
    box(im, 6, 20, w - 12, 14, NIGHT[2])
    box(im, 2, 34, w - 4, 4, BROWN[5])
    box(im, 2, 38, w - 4, 12, BROWN[3])
    for i in range(6, w - 6, 5):
        c = goods[i // 5 % len(goods)]
        box(im, i, 31, 4, 4, c)
        dot(im, i + 1, 31, WHITE[5])
    box(im, (w - text_w(name)) // 2 - 3, 40, text_w(name) + 6, 9, NIGHT[1])
    text(im, (w - text_w(name)) // 2, 42, name, GOLD[5])
    return selout(im)


def bus_shelter():
    im = new(74, 46)
    box(im, 2, 2, 62, 9, SLATE[4])
    box(im, 2, 9, 62, 3, RED[2])
    for x in (4, 60):
        box(im, x, 12, 2, 33, NIGHT[2])
    box(im, 6, 13, 54, 24, (150, 180, 200, 110))
    for x in (24, 42):
        box(im, x, 13, 1, 24, NIGHT[3])
    box(im, 10, 34, 44, 3, BROWN[4])
    box(im, 69, 8, 2, 37, WHITE[2])
    oval(im, 63, 1, 11, 11, RED[3])
    box(im, 65, 5, 7, 3, WHITE[5])
    return selout(im)


def pigeon(flip=False):
    im = new(9, 7)
    oval(im, 1, 2, 7, 4, SLATE[4])
    oval(im, 0, 0, 4, 4, SLATE[3])
    dot(im, 0, 2, GOLD[4])
    box(im, 5, 3, 4, 1, SLATE[2])
    box(im, 3, 6, 1, 1, RED[3])
    box(im, 5, 6, 1, 1, RED[3])
    return im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im


def extras(put):
    """Sạp, trạm xe, bồ câu."""
    put(stall('TEA', RED, (WHITE[4], GOLD[3], BRICK[4]), 48), 196, 690, shadow=(24, 4))
    put(stall('FLOWERS', LEAF, (RED[4], GOLD[5], WHITE[5], BLUE[4]), 60), 290, 652, shadow=(30, 4))
    put(stall('FISH AND CHIPS', BLUE, (GOLD[4], GOLD[5], CREAM[4]), 66), 740, 694, shadow=(33, 4))
    put(stall('NEWS', SLATE, (WHITE[5], RED[3], BLUE[3]), 40), 268, 448, shadow=(20, 4))
    put(bus_shelter(), 160, 596, shadow=(36, 4))
    for i, (x, y) in enumerate(((98, 420), (112, 428), (124, 418), (106, 438), (566, 610), (590, 618), (578, 690),
                                (600, 700), (356, 700), (880, 458))):
        put(pigeon(i % 2 == 0), x, y)


# ---------- trời mưa ----------

def mood(im, objs):
    """Ảnh xem trước: trời xám, sương bờ xa, đường ướt, đèn ấm, mưa. Trong game sẽ thay bằng weather chung."""
    wet = new(W, H)
    for o in objs:                                                          # bóng phản chiếu
        y = o['y']
        if 412 <= y <= 600:
            t = o['img']
            ox, oy = o.get('off', (t.width // 2, t.height))
            f = t.crop((0, 0, t.width, oy)).transpose(Image.FLIP_TOP_BOTTOM)
            f = f.crop((0, 0, f.width, min(f.height, 46)))
            a = f.getchannel('A')
            fade = Image.linear_gradient('L').transpose(Image.FLIP_TOP_BOTTOM).resize(f.size)
            f.putalpha(Image.eval(ImageChops.multiply(a, fade), lambda v: v * 2 // 5))
            wet.paste(f, (o['x'] - ox, y), f)
    return wet


def grade(im, lights):
    rgb = im.convert('RGB')
    rgb = ImageEnhance.Color(rgb).enhance(0.72)
    rgb = ImageChops.multiply(rgb, Image.new('RGB', rgb.size, (196, 206, 224)))
    out = rgb.convert('RGBA')
    haze = new(W, H)                                                        # sương
    for y in range(0, 270):
        a = 110 if y < 100 else max(0, 110 - (y - 100) * 110 // 170)
        box(haze, 0, y, W, 1, (190, 200, 214, a))
    for x, y, ww in ((-60, 8, 360), (250, 26, 300), (600, -6, 420), (940, 30, 320)):
        oval(haze, x, y, ww, 40, (150, 160, 178, 120))
    out.alpha_composite(haze.filter(ImageFilter.GaussianBlur(5)))
    glow = Image.new('RGB', (W, H))
    for x, y, r, k in lights:
        d = ImageDraw.Draw(glow)
        for i in range(r, 0, -2):
            v = k * (r - i + 2) // r
            d.ellipse([x - i, y - i, x + i, y + i], fill=(v, v * 3 // 4, v // 3))
    out = ImageChops.add(out.convert('RGB'), glow.filter(ImageFilter.GaussianBlur(3))).convert('RGBA')
    rain = new(W, H)
    r = random.Random(5)
    d = ImageDraw.Draw(rain)
    for _ in range(1500):
        x, y, n = r.randrange(W), r.randrange(H), r.randrange(5, 10)
        d.line([(x, y), (x - n // 3, y + n)], fill=(214, 228, 246, r.randrange(50, 110)))
    for _ in range(260):                                                    # gợn nước
        x, y = r.randrange(W), r.randrange(472, 596)
        d.line([(x - 2, y), (x + 2, y)], fill=(210, 224, 244, 80))
    out.alpha_composite(rain)
    return out.convert('RGB')


def villager(name):
    """Chỉ lấy từ bộ nhân vật của game, không vẽ thêm người."""
    hero = name == 'hero'
    path = 'hero' if hero else f'npc/{name}'
    size, ax, ay = (64, 32, 58) if hero else (48, 24, 46)
    im = Image.open(ROOT / f'assets/codixel_villagers/export/{path}.png').convert('RGBA').crop((0, 0, size, size))
    k = 0.85 * 0.78 if hero else 0.85
    return im.resize((round(size * k),) * 2, Image.NEAREST), (round(ax * k), round(ay * k))


def main():
    g, sh, objs = scene()
    for name, x, y in (('hero', 462, 530), ('mayor', 60, 456), ('adventurer', 150, 440), ('postman', 860, 584),
                       ('florist', 334, 656), ('musician', 574, 640), ('student', 90, 676), ('grandma', 596, 440),
                       ('fisherman', 640, 582), ('guard', 478, 656), ('guard', 674, 666)):
        t, off = villager(name)
        objs.append({'img': t, 'x': x, 'y': y, 'depth': y, 'off': off})
        oval(sh, x - 8, y - 3, 16, 6, (30, 40, 80, 80))
    im = g.copy()
    im.alpha_composite(mood(im, objs))
    im.alpha_composite(sh)
    for o in sorted(objs, key=lambda o: o['depth']):
        t = o['img']
        ox, oy = o.get('off', (t.width // 2, t.height))
        im.paste(t, (o['x'] - ox, o['y'] - oy), t)
    lights = [(x, 140, 16, 120) for x in range(60, 900, 118)]
    lights += [(x, 425, 20, 130) for x in (40, 320, 424, 500, 770, 896)]
    lights += [(668, 392, 30, 60), (728, 392, 30, 60), (68, 123, 30, 70), (850, 395, 30, 45),
               (196, 668, 24, 60), (290, 628, 30, 45), (740, 670, 32, 60)]
    im = grade(im, lights)
    im.save(HERE / 'preview.png')
    im.crop((0, 60, 576, 600)).resize((1152, 1080), Image.NEAREST).save(HERE / 'preview_west_x2.png')
    im.crop((576, 100, 1152, 640)).resize((1152, 1080), Image.NEAREST).save(HERE / 'preview_east_x2.png')
    print(len(objs), 'vật')


if __name__ == '__main__':
    main()
