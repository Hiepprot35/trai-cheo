"""Phần thêm của phố: hai cao ốc mới, công trường và cẩu tháp, nhà đổ đang sửa, nhà ống, đồ đường phố.

Được art.py gọi; dùng chung dải màu và hàm vẽ của art.py.
"""
import random

from PIL import Image, ImageDraw

from art import (ASPH, BLUE, BROWN, CREAM, GLASS, GOLD, INK, LEAF, PAVE, RED, box, body, clamp, crown, door, dot,
                 fascia, awning, leaves, selout, text, text_w, curtain, stack)


def new(w, h):
    return Image.new('RGBA', (w, h))


def line(im, a, b, c, width=1):
    ImageDraw.Draw(im).line([a, b], fill=c, width=width)


# ---------- hai cao ốc mới ----------

def glass_tower():
    """Văn phòng kính xanh: theo toà kính bên phải ảnh reference. 96 x 250."""
    im = new(96, 250)
    top, base = 28, 206
    box(im, 4, top, 88, base - top, GLASS[2])
    for y in range(top, base):                                     # mây phản chiếu: hai dải chéo
        for x in range(4, 92):
            k = (x + y * 0.55) % 96
            if k < 20:
                c = GLASS[3] if 3 < k < 17 else (GLASS[3] if (x + y) & 1 else GLASS[2])
                dot(im, x, y, c)
    for y in range(top + 8, base, 10):                             # sàn
        box(im, 4, y, 88, 2, GLASS[0])
        box(im, 4, y + 2, 88, 1, CREAM[3])
    for x in range(12, 90, 10):
        for y in range(top, base):
            if im.getpixel((x, y)) not in (GLASS[0], CREAM[3]):
                dot(im, x, y, GLASS[4] if (x + y) % 37 < 9 else GLASS[1])
    box(im, 4, top, 2, base - top, CREAM[4])                       # cạnh viền
    box(im, 66, top, 3, base - top, CREAM[3])
    for y in range(top, base):
        for x in range(69, 92):
            c = im.getpixel((x, y))
            if c in INK:
                r, k = INK[c]
                im.putpixel((x, y), r[clamp(k - 1)])
    box(im, 90, top, 2, base - top, CREAM[2])
    # đỉnh giật cấp, mặt trên và ăng-ten
    for x, y, w, h in ((8, 16, 56, 12), (24, 8, 30, 8)):
        box(im, x, y, w, h, GLASS[2])
        for i in range(x + 5, x + w - 2, 8):
            box(im, i, y + 2, 2, h - 2, GLASS[3])
        box(im, x, y, w, 3, CREAM[4])
        box(im, x, y, w, 1, CREAM[5])
    box(im, 4, top - 3, 88, 3, CREAM[4])
    box(im, 4, top - 3, 88, 1, CREAM[5])
    box(im, 38, 0, 1, 8, ASPH[4])
    dot(im, 38, 0, RED[4])
    # đế hai tầng ốp đá
    box(im, 0, base, 96, 44, CREAM[3])
    box(im, 0, base, 96, 3, CREAM[5])
    box(im, 0, base + 3, 96, 1, CREAM[1])
    for x in range(4, 90, 14):
        box(im, x, base + 6, 10, 8, GLASS[1])
        box(im, x, base + 6, 10, 1, GLASS[3])
    fascia(im, 18, base + 16, 60, 'CENTER', BLUE, CREAM[5])
    box(im, 6, base + 25, 84, 19, BROWN[1])
    for x in (8, 22, 64, 78):
        box(im, x, base + 26, 11, 16, GLASS[2])
        line(im, (x + 7, base + 28), (x + 2, base + 34), GLASS[4])
    door(im, 48, base + 25, 24, 19)
    return selout(im)


def red_tower():
    """Chung cư gạch đỏ - kem ở phía tây, cùng kiểu module tầng với Golden Palace."""
    cols = (('wall', 12, 4), ('band', 9, 4), ('balc', 11, 3), ('wall', 9, 5), ('recess', 16, 2), ('wall', 9, 5),
            ('balc', 11, 3), ('band', 9, 4), ('wall', 6, 3))
    w = sum(c[1] for c in cols)
    cr = crown(w, [(0, 21, 11, 'g'), (21, 20, 14, 'w'), (41, 16, 8, 'w'), (57, 21, 14, 'w'), (78, w - 78, 10, 'g')],
               height=14, top=5)
    base = new(w, 34)
    box(base, 0, 0, w, 34, BROWN[2])
    box(base, 0, 0, w, 3, CREAM[4])
    box(base, 0, 3, w, 1, BROWN[0])
    fascia(base, 6, 4, w - 12, 'NHA THUOC', LEAF, CREAM[5])
    box(base, 4, 14, w - 8, 20, BROWN[0])
    for x in (6, 24, 60, 78):
        box(base, x, 16, 12, 16, GLASS[2])
        line(base, (x + 8, 18), (x + 3, 24), GLASS[4])
    door(base, w // 2, 14, 20, 20)
    out = stack(cr, body(cols, 18, 71, accent=RED), base)
    leaves(out, 30, 8, 4, 8)
    leaves(out, 66, 7, 3, 9)
    return selout(out)


# ---------- công trường ----------

def worker(im, x, y):
    box(im, x, y, 6, 3, GOLD[4])
    box(im, x - 1, y + 2, 8, 1, GOLD[3])
    box(im, x + 1, y + 3, 4, 2, RED[4])
    box(im, x, y + 5, 6, 5, BLUE[3])
    box(im, x, y + 7, 6, 1, GOLD[5])
    box(im, x + 1, y + 10, 1, 3, ASPH[1])
    box(im, x + 4, y + 10, 1, 3, ASPH[1])


def frame_building():
    """Khung bê tông đang đổ: cột, sàn, tường gạch xây dở, giàn giáo tre, lưới xanh. 168 x 176."""
    im = new(168, 176)
    fh, floors, x0, x1 = 26, 6, 14, 162
    ground = im.height
    rnd = random.Random(5)
    for f in range(floors):
        y = ground - (f + 1) * fh
        top_floor = f == floors - 1
        end = x0 + 92 if top_floor else x1
        if not top_floor:
            box(im, x0, y + 4, end - x0, fh - 4, ASPH[1])          # ruột nhà tối
            box(im, x0, y + 4, end - x0, 3, ASPH[0])
            for i in range(x0 + 14, end - 8, 28):                  # cột phía sau
                box(im, i, y + 7, 3, fh - 7, ASPH[3])
        for i in range(x0, end - 4, 28):
            box(im, i, y + 4, 5, fh - 4, CREAM[2])
            box(im, i, y + 4, 2, fh - 4, CREAM[3])
        box(im, x1 - 5 if not top_floor else end - 5, y + 4, 5, fh - 4, CREAM[1])
        if f in (0, 1, 2):                                         # gạch xây dở
            for bay in range(5):
                if (bay + f) % 2 or (f == 0 and bay < 2):
                    bx, by = x0 + 5 + bay * 28, y + (6 if f < 2 else 14)
                    bw, bh = 23, y + fh - by
                    box(im, bx, by, bw, bh, RED[3])
                    for j in range(by, by + bh, 4):
                        box(im, bx, j, bw, 1, CREAM[2])
                        for i in range(bx + (4 if (j - by) % 8 else 0), bx + bw, 8):
                            box(im, i, j, 1, 4, CREAM[2])
                    if f == 1:
                        box(im, bx + 6, by + 3, 11, 11, ASPH[0])
                        box(im, bx + 5, by + 2, 13, 2, CREAM[3])
        box(im, x0 - 2, y, end - x0 + 4, 5, CREAM[3])              # sàn
        box(im, x0 - 2, y, end - x0 + 4, 1, CREAM[5])
        box(im, x0 - 2, y + 4, end - x0 + 4, 1, CREAM[1])
        if f == 3:
            worker(im, x0 + 36, y + fh - 13)
        if f == 4:
            worker(im, x0 + 74, y + fh - 13)
    ty = ground - floors * fh
    for i in range(x0 + 2, x1, 6):                                 # sắt chờ trên đỉnh
        h = rnd.randrange(6, 16)
        base_y = ty if i < x0 + 92 else ty + fh
        box(im, i, base_y - h, 1, h, BROWN[3])
        dot(im, i, base_y - h, RED[4])
    worker(im, x0 + 22, ty - 13)
    for y in range(ty + fh + 6, ground - 34):                      # lưới an toàn che góc phải
        for x in range(x1 - 44, x1 + 2):
            if (x + y) % 2 == 0 or (x % 11 == 0):
                dot(im, x, y, LEAF[3] if (x // 11) % 2 else LEAF[2])
    for y in range(ty + fh + 6, ground - 34, 26):
        box(im, x1 - 44, y, 46, 1, LEAF[4])
    for x in (2, 14, 26, 38):                                      # giàn giáo tre
        box(im, x, ty + 42, 2, ground - ty - 42, GOLD[2])
        box(im, x, ty + 42, 1, ground - ty - 42, GOLD[4])
    for y in range(ty + 46, ground, 18):
        box(im, 0, y, 42, 2, GOLD[3])
        box(im, 0, y + 2, 42, 1, GOLD[1])
        if y + 18 < ground:
            line(im, (3, y + 17), (14, y + 2), GOLD[1])
            line(im, (27, y + 2), (38, y + 17), GOLD[1])
    return selout(im)


def crane():
    """Cẩu tháp vàng: thân ở bên phải, cần vươn sang trái. Điểm đặt là giữa chân thân."""
    w, h = 250, 262
    im = new(w, h)
    mx = w - 30                                                    # mép trái thân
    jib = 26
    for y in range(jib, h - 8, 12):
        line(im, (mx, y), (mx + 11, y + 12), GOLD[2])
        line(im, (mx + 11, y), (mx, y + 12), GOLD[2])
        box(im, mx, y, 12, 1, GOLD[3])
    box(im, mx, jib, 2, h - jib - 8, GOLD[4])
    box(im, mx + 10, jib, 2, h - jib - 8, GOLD[2])
    box(im, mx - 6, h - 8, 24, 8, PAVE[2])
    box(im, mx - 6, h - 8, 24, 2, PAVE[4])
    box(im, 4, jib - 2, mx + 36 - 4, 2, GOLD[4])                   # cần và đối trọng
    box(im, 4, jib + 7, mx + 36 - 4, 2, GOLD[2])
    for x in range(4, mx + 30, 10):
        line(im, (x, jib + 7), (x + 5, jib), GOLD[3])
        line(im, (x + 5, jib), (x + 10, jib + 7), GOLD[3])
    box(im, mx + 4, 0, 4, jib, GOLD[3])
    for i in range(0, 4):
        line(im, (mx + 6, 2), (20 + i * 46, jib - 2), ASPH[4])
    line(im, (mx + 6, 2), (mx + 33, jib - 2), ASPH[4])
    box(im, mx + 20, jib + 9, 17, 10, ASPH[2])
    box(im, mx + 20, jib + 9, 17, 2, ASPH[4])
    box(im, mx - 14, jib + 9, 14, 13, GOLD[3])                     # cabin
    box(im, mx - 12, jib + 11, 10, 6, GLASS[3])
    hx = 62
    box(im, hx - 4, jib + 9, 9, 4, ASPH[3])
    box(im, hx, jib + 13, 1, 46, ASPH[4])
    line(im, (hx, jib + 58), (hx - 14, jib + 70), ASPH[4])
    line(im, (hx, jib + 58), (hx + 14, jib + 70), ASPH[4])
    box(im, hx - 2, jib + 56, 5, 4, RED[3])
    for j in range(3):
        box(im, hx - 18, jib + 70 + j * 3, 36, 2, BROWN[4] if j % 2 else BROWN[3])
    return selout(im)


def hoarding(w, label=None):
    """Tôn quây công trường: xanh, chân sọc vàng đen."""
    im = new(w, 24)
    box(im, 0, 0, w, 24, BLUE[2])
    for x in range(0, w, 5):
        box(im, x, 0, 1, 24, BLUE[3])
        box(im, x + 3, 0, 1, 24, BLUE[1])
    box(im, 0, 0, w, 2, CREAM[4])
    for x in range(w):
        for y in range(18, 24):
            dot(im, x, y, GOLD[4] if ((x + y) // 5) % 2 else ASPH[0])
    for x in range(0, w, 40):
        box(im, x, 0, 3, 24, ASPH[4])
    if label:
        tw = text_w(label)
        box(im, (w - tw) // 2 - 4, 5, tw + 8, 11, CREAM[5])
        text(im, (w - tw) // 2, 8, label, RED[2])
    return selout(im)


def heap(w, h, colors, seed):
    """Đống vật liệu hình nón."""
    rnd = random.Random(seed)
    im = new(w, h)
    for y in range(h):
        half = int((y + 1) / h * w / 2)
        for x in range(w // 2 - half, w // 2 + half):
            k = 3 if x < w // 2 - half * 0.3 else 1 if x > w // 2 + half * 0.4 else 2
            if rnd.random() < 0.12:
                k = min(5, k + 1)
            dot(im, x, y, colors[k])
    return selout(im)


def rubble(w, h, seed):
    """Đống gạch vỡ, mảng tường và sắt thò ra."""
    rnd = random.Random(seed)
    im = new(w, h)
    for n in range(w * h // 18):
        t = rnd.random()
        x = rnd.randrange(2, w - 8)
        top = int(h * (abs(x + 3 - w / 2) / w) * 1.3)
        y = rnd.randrange(min(top, h - 5), h - 4)
        r = RED if t < 0.4 else CREAM if t < 0.8 else BROWN
        cw, ch = rnd.randrange(3, 8), rnd.randrange(2, 5)
        box(im, x, y, cw, ch, r[2])
        box(im, x, y, cw, 1, r[4])
        box(im, x, y + ch - 1, cw, 1, r[1])
    for x in (w // 4, w // 2 + 3, w * 3 // 4):
        line(im, (x, h // 2), (x + rnd.randrange(-7, 8), 1), BROWN[3])
    return selout(im)


def bricks():
    im = new(30, 20)
    for row, y in enumerate(range(0, 18, 4)):
        for x in range(1 + (row % 2) * 2, 26, 9):
            box(im, x, y + 1, 8, 3, RED[3])
            box(im, x, y + 1, 8, 1, RED[4])
    box(im, 0, 18, 30, 2, BROWN[2])
    return selout(im)


def mixer():
    im = new(28, 24)
    d = ImageDraw.Draw(im)
    d.ellipse([4, 0, 22, 17], fill=GOLD[3])
    d.ellipse([6, 2, 13, 9], fill=GOLD[5])
    d.ellipse([13, 4, 20, 13], fill=ASPH[0])
    box(im, 4, 15, 20, 3, ASPH[3])
    for x in (2, 19):
        d.ellipse([x, 16, x + 7, 23], fill=ASPH[0])
        d.ellipse([x + 2, 18, x + 5, 21], fill=ASPH[4])
    return selout(im)


def cone():
    im = new(9, 13)
    for y in range(10):
        half = 1 + y // 3
        box(im, 4 - half, y, half * 2 + 1, 1, CREAM[5] if y in (4, 5) else RED[4])
    box(im, 0, 10, 9, 3, ASPH[1])
    return selout(im)


def barrier(w=34):
    im = new(w, 18)
    for y in (2, 8):
        for x in range(w):
            for j in range(4):
                dot(im, x, y + j, RED[3] if ((x + j) // 5) % 2 else CREAM[5])
    for x in (2, w - 5):
        box(im, x, 0, 3, 16, ASPH[4])
        box(im, x - 2, 16, 7, 2, ASPH[2])
    return selout(im)


# ---------- nhà đổ đang sửa ----------

def damaged_house():
    """Nhà cũ sập một góc, đang chống và trát lại. 104 x 122."""
    rnd = random.Random(13)
    im = new(104, 122)
    d = ImageDraw.Draw(im)
    d.polygon([(4, 14), (38, 14), (44, 26), (52, 22), (58, 46), (70, 42), (76, 62), (100, 66), (100, 121), (4, 121)],
              fill=CREAM[3])
    for _ in range(260):                                           # vữa loang
        x, y = rnd.randrange(5, 99), rnd.randrange(16, 118)
        if im.getpixel((x, y))[3]:
            box(im, x, y, 2, 1, rnd.choice((CREAM[2], CREAM[4])))
    for y in (48, 82):
        box(im, 4, y, 54 if y == 48 else 96, 3, CREAM[4])
        box(im, 4, y + 3, 54 if y == 48 else 96, 1, CREAM[1])
    for x, y in ((10, 22), (28, 22), (10, 56), (30, 56)):          # cửa sổ cũ, có ô vỡ
        box(im, x, y, 13, 20, BROWN[1])
        box(im, x + 2, y + 2, 9, 16, GLASS[1])
        box(im, x + 6, y + 2, 1, 16, BROWN[3])
        if (x + y) % 3 == 0:
            d.polygon([(x + 2, y + 2), (x + 10, y + 9), (x + 4, y + 14)], fill=GLASS[0])
    d.polygon([(56, 50), (70, 48), (76, 64), (98, 68), (98, 80), (60, 80), (52, 66)], fill=ASPH[0])   # mảng sập
    box(im, 58, 74, 40, 5, CREAM[2])
    box(im, 58, 74, 40, 1, CREAM[4])
    box(im, 66, 64, 10, 10, BROWN[2])
    box(im, 82, 70, 12, 4, RED[2])
    for x, y in ((62, 50), (68, 48), (86, 67), (94, 68)):          # sắt lòi
        line(im, (x, y + 4), (x + rnd.randrange(-4, 5), y - 6), BROWN[3])
    for cx, cy, rw, rh in ((46, 34, 12, 14), (88, 96, 14, 16), (50, 70, 10, 10), (14, 100, 8, 12)):   # lộ gạch
        for j in range(cy - rh // 2, cy + rh // 2, 4):
            for i in range(cx - rw // 2 + (j % 8 == 0) * 3, cx + rw // 2, 7):
                if rnd.random() < 0.85 and im.getpixel((i, j))[3]:
                    box(im, i, j, 6, 3, RED[3])
                    box(im, i, j, 6, 1, RED[4])
    for start in ((24, 16), (80, 66), (52, 84)):                   # vết nứt
        x, y = start
        for _ in range(9):
            nx, ny = x + rnd.randrange(-3, 4), y + rnd.randrange(2, 5)
            if ny < 118:
                line(im, (x, y), (nx, ny), BROWN[1])
            x, y = nx, ny
    box(im, 30, 90, 22, 31, BROWN[0])                              # cửa ra vào đóng ván
    for y in (94, 104, 112):
        line(im, (31, y + 3), (50, y), BROWN[4], 3)
    d.polygon([(62, 84), (98, 86), (96, 112), (84, 106), (74, 114), (64, 104)], fill=BLUE[3])        # bạt
    for x in (68, 78, 90):
        line(im, (x, 86), (x - 2, 108), BLUE[1])
    line(im, (62, 84), (98, 86), BLUE[4], 2)
    for x in (2, 20, 38, 56):                                      # giàn tre nửa trái
        box(im, x, 8, 2, 113, GOLD[2])
        box(im, x, 8, 1, 113, GOLD[4])
    for y in (44, 80):
        box(im, 0, y + 6, 60, 3, BROWN[3])
        box(im, 0, y + 6, 60, 1, BROWN[5])
    worker(im, 26, 37)
    box(im, 6, 2, 46, 11, CREAM[5])
    text(im, 29 - text_w('SUA CHUA') // 2, 5, 'SUA CHUA', RED[2])
    return selout(im)


# ---------- nhà ống ----------

WALLS = (GOLD[4], CREAM[4], GLASS[4], RED[4], LEAF[5], CREAM[3], GOLD[5], BLUE[4], CREAM[5])
SIGNS = ('PHO', 'CHE', 'BIA HOI', 'BANH MI', 'SUA XE', 'TRA DA', 'PHOTO', 'BUN CHA', 'CAT TOC')


def tube_house(w, floors, seed, shop=True):
    """Nhà ống Hà Nội: mỗi tầng một kiểu, mái tôn hoặc sân thượng, tầng trệt bán hàng."""
    rnd = random.Random(seed * 7919 + 17)
    fh, roof = 19, 22
    h = roof + floors * fh + 4
    im = new(w, h)
    wall = WALLS[rnd.randrange(len(WALLS))]
    r, k = INK[wall]
    kind = rnd.choice(('tin', 'tank', 'garden', 'tin', 'tank'))
    if kind == 'tin':
        tone = rnd.choice((RED, LEAF, BLUE, ASPH, BROWN))
        box(im, 0, 8, w, roof - 8, tone[2])
        for x in range(0, w, 4):
            box(im, x, 8, 1, roof - 8, tone[3])
            box(im, x + 2, 8, 1, roof - 8, tone[1])
        box(im, 0, 8, w, 1, tone[4])
        box(im, 0, roof - 1, w, 1, tone[0])
    else:
        box(im, 1, 8, w - 2, roof - 8, CREAM[2])
        box(im, 1, 8, w - 2, 1, CREAM[4])
        box(im, 1, roof - 4, w - 2, 4, wall)
        box(im, 1, roof - 4, w - 2, 1, r[clamp(k + 1)])
        if kind == 'tank':
            bx = rnd.randrange(3, max(4, w - 16))
            box(im, bx, 0, 12, 12, ASPH[4])
            box(im, bx + 2, 0, 2, 12, ASPH[5])
            box(im, bx + 9, 0, 3, 12, ASPH[3])
            box(im, bx, 12, 1, 4, ASPH[1])
            box(im, bx + 11, 12, 1, 4, ASPH[1])
        else:
            for x in range(6, w - 4, 8):
                leaves(im, x, 13 + rnd.randrange(-2, 3), 4, seed)
    for f in range(floors):
        y = roof + f * fh
        ground = f == floors - 1 and shop
        box(im, 0, y, w, fh, wall)
        box(im, 0, y, w, 1, r[clamp(k + 1)])
        box(im, 0, y + fh - 1, w, 1, r[clamp(k - 2)])
        box(im, w - 2, y, 2, fh, r[clamp(k - 1)])
        if ground:
            continue
        style = rnd.choice(('shutter', 'balcony', 'glass', 'shutter', 'balcony', 'laundry'))
        if style == 'shutter':
            sh = rnd.choice((LEAF, BROWN, BLUE))
            n = max(1, (w - 4) // 18)
            sw = (w - 4) // n
            for i in range(n):
                x = 2 + i * sw + sw // 2 - 7
                box(im, x + 3, y + 4, 8, 11, GLASS[1])
                for sx in (x, x + 11):
                    box(im, sx, y + 4, 3, 11, sh[3])
                    for j in range(y + 5, y + 14, 3):
                        box(im, sx, j, 3, 1, sh[1])
                box(im, x, y + 15, 14, 1, r[clamp(k + 1)])
        elif style == 'glass':
            box(im, 3, y + 3, w - 7, 13, BROWN[1])
            for i in range(4, w - 7, 7):
                box(im, i, y + 4, 6, 11, GLASS[2])
                line(im, (i + 4, y + 5), (i + 1, y + 9), GLASS[4])
        else:
            box(im, 3, y + 3, w - 7, 13, r[clamp(k - 2)])
            box(im, 5, y + 4, (w - 10) // 2, 12, GLASS[1])
            box(im, 6 + (w - 10) // 2, y + 5, (w - 10) // 3, 7, GLASS[2])
            if style == 'laundry':
                box(im, 4, y + 5, w - 9, 1, ASPH[4])
                x = 6
                while x < w - 10:
                    box(im, x, y + 6, 4, rnd.randrange(4, 8), rnd.choice((RED[3], BLUE[3], CREAM[5], GOLD[4], LEAF[4])))
                    x += rnd.randrange(5, 9)
            box(im, 1, y + 12, w - 3, 1, CREAM[5])
            for i in range(2, w - 3, 3):
                box(im, i, y + 13, 1, 4, ASPH[3] if style == 'laundry' else CREAM[3])
            box(im, 1, y + 17, w - 3, 1, r[clamp(k - 2)])
            if style == 'balcony':
                for x in range(6, w - 6, 11):
                    if rnd.random() < 0.6:
                        leaves(im, x, y + 12, 3, seed + x)
        if rnd.random() < 0.3:
            box(im, w - 11, y + 2, 7, 4, CREAM[5])
            box(im, w - 11, y + 6, 7, 1, ASPH[3])
    if shop:
        y = roof + (floors - 1) * fh
        names = [s for s in SIGNS if text_w(s) <= w - 8]
        if rnd.random() < 0.15:                                    # cửa cuốn đóng
            box(im, 3, y + 3, w - 7, fh - 3, ASPH[4])
            for j in range(y + 5, y + fh, 3):
                box(im, 3, j, w - 7, 1, ASPH[3])
        else:
            box(im, 3, y + 2, w - 7, fh - 2, BROWN[1])
            box(im, 5, y + 10, w - 11, fh - 10, GLASS[1])
            for i, x in enumerate(range(7, w - 10, 5)):
                box(im, x, y + 12 + i % 2 * 2, 3, 4, (RED[3], GOLD[4], LEAF[4], CREAM[4])[i % 4])
            if names:
                tone = rnd.choice((RED, BLUE, LEAF, GOLD))
                box(im, 2, y, w - 5, 9, tone[2])
                box(im, 2, y, w - 5, 1, tone[4])
                text(im, (w - text_w(names[seed % len(names)])) // 2, y + 2, names[seed % len(names)], CREAM[5])
            awning(im, 2, y + 9, w - 5, rnd.choice((RED[3], BLUE[3], LEAF[3], GOLD[3])), CREAM[5])
    box(im, 0, h - 4, w, 4, r[clamp(k - 2)])
    return selout(im)


# ---------- đồ đường phố ----------

def banh_mi_cart():
    im = new(36, 34)
    box(im, 1, 0, 34, 6, RED[3])
    for x in range(1, 35, 6):
        box(im, x, 0, 3, 6, CREAM[5])
    for x in (3, 31):
        box(im, x, 6, 2, 14, ASPH[4])
    box(im, 6, 9, 24, 10, GLASS[4])
    for x in range(8, 28, 5):
        box(im, x, 14, 4, 3, GOLD[4])
        box(im, x, 14, 4, 1, GOLD[5])
    box(im, 2, 19, 32, 11, BLUE[2])
    box(im, 2, 19, 32, 1, BLUE[4])
    text(im, 5, 22, 'BANH MI', CREAM[5])
    d = ImageDraw.Draw(im)
    for x in (4, 25):
        d.ellipse([x, 27, x + 6, 33], fill=ASPH[0])
        dot(im, x + 3, 30, ASPH[4])
    return selout(im)


def tea_stall():
    """Quán trà đá: bàn thấp và ghế nhựa đỏ."""
    im = new(40, 24)
    for x in (0, 31):
        box(im, x, 13, 9, 4, RED[3])
        box(im, x, 13, 9, 1, RED[5])
        box(im, x + 1, 17, 2, 6, RED[2])
        box(im, x + 6, 17, 2, 6, RED[2])
    box(im, 10, 9, 20, 5, BROWN[4])
    box(im, 10, 9, 20, 1, BROWN[5])
    box(im, 12, 14, 2, 9, BROWN[2])
    box(im, 26, 14, 2, 9, BROWN[2])
    box(im, 14, 2, 6, 7, LEAF[3])
    box(im, 15, 0, 4, 2, ASPH[4])
    for x in (22, 26):
        box(im, x, 5, 3, 4, GLASS[4])
        dot(im, x, 7, GOLD[4])
    return selout(im)


def trash_bin():
    im = new(12, 18)
    box(im, 1, 3, 10, 13, LEAF[3])
    box(im, 1, 3, 3, 13, LEAF[4])
    box(im, 0, 1, 12, 3, LEAF[1])
    box(im, 4, 8, 4, 4, CREAM[5])
    for x in (2, 8):
        box(im, x, 16, 2, 2, ASPH[0])
    return selout(im)


def traffic_light():
    im = new(11, 50)
    box(im, 4, 18, 3, 32, ASPH[3])
    box(im, 4, 18, 1, 32, ASPH[4])
    box(im, 1, 0, 9, 22, ASPH[1])
    for y, c in ((2, RED[3]), (9, GOLD[4]), (15, LEAF[5])):
        box(im, 3, y, 5, 5, c)
    return selout(im)


def wires(w, h, spans):
    """Dây điện võng giữa các điểm."""
    im = new(w, h)
    for (x0, y0), (x1, y1), sag in spans:
        prev = None
        for i in range(21):
            t = i / 20
            p = (round(x0 + (x1 - x0) * t), round(y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)))
            if prev:
                line(im, prev, p, ASPH[0])
            prev = p
    return im
