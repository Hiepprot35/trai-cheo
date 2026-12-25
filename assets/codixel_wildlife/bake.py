#!/usr/bin/env python3
"""Sinh thú rừng (thỏ, nai, cáo, sóc) vào assets/images/animals/wild/.

Mỗi con 5 khung, mặt quay phải: f0 đứng, f1-f3 di chuyển, f4 ăn / cúi đầu.
Chạy: python3 assets/codixel_wildlife/bake.py [ảnh_xem_trước.png]
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[1] / 'images' / 'animals' / 'wild'


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)


class Sprite:
    """Lưới điểm ảnh theo tên màu; mỗi nhóm (thân, chân) viền và đổ bóng riêng rồi chồng lên nhau."""

    def __init__(self, w, h):
        self.w, self.h = w, h
        self.px = {}

    def ellipse(self, x0, y0, x1, y1, c):
        cx, cy, rx, ry = (x0 + x1 + 1) / 2, (y0 + y1 + 1) / 2, (x1 - x0 + 1) / 2, (y1 - y0 + 1) / 2
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1.04:
                    self.px[x, y] = c

    def poly(self, pts, c):
        m = Image.new('1', (self.w, self.h))
        ImageDraw.Draw(m).polygon(pts, fill=1, outline=1)
        for y in range(self.h):
            for x in range(self.w):
                if m.getpixel((x, y)):
                    self.px[x, y] = c

    def rect(self, x, y, w, h, c):
        for j in range(y, y + h):
            for i in range(x, x + w):
                self.px[i, j] = c

    def dots(self, c, *pts):
        for p in pts:
            self.px[p] = c

    def recolor(self, c, *pts):
        """Chỉ tô đè lên điểm đã có: mảng bụng, đốm, chóp đuôi không làm đổi dáng."""
        for p in pts:
            if p in self.px:
                self.px[p] = c

    def shade(self, base, hi, lo):
        src = dict(self.px)
        for (x, y), c in src.items():
            if c != base:
                continue
            if (x, y + 1) not in src or (x, y + 2) not in src:
                self.px[x, y] = lo
            elif (x, y - 1) not in src:
                self.px[x, y] = hi

    def stamp(self, other, line='line'):
        """Chồng `other` lên, kèm viền 1 px quanh nó."""
        for (x, y) in other.px:
            for d in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + d[0], y + d[1])
                if q not in other.px:
                    self.px[q] = line
        self.px.update(other.px)

    def image(self, pal):
        im = Image.new('RGBA', (self.w, self.h))
        for (x, y), c in self.px.items():
            if 0 <= x < self.w and 0 <= y < self.h:
                im.putpixel((x, y), rgb(pal[c]))
        return im


def leg(w, h, x, top, bottom, dx, lift, c, hoof, width=2):
    """Một chân: đùi ở (x, top), bàn chân lệch dx và nhấc lên lift điểm."""
    s = Sprite(w, h)
    end = bottom - lift
    mid = (top + end) // 2
    s.rect(x, top, width, mid - top + 1, c)
    s.rect(x + (dx + (1 if dx > 0 else 0)) // 2, mid, width, end - mid, c)
    s.rect(x + dx, end - 1, width, 2, hoof)
    return s


# (dx, nhấc) của 4 chân: sau-xa, trước-xa, sau-gần, trước-gần
GAIT = [
    [(0, 0), (0, 0), (0, 0), (0, 0)],
    [(2, 1), (-1, 0), (-2, 0), (2, 1)],
    [(0, 0), (1, 1), (1, 1), (0, 0)],
    [(-2, 0), (2, 1), (2, 1), (-1, 0)],
    [(0, 0), (0, 0), (0, 0), (0, 0)],
]


def deer(f):
    W, H = 32, 31
    out, graze = Sprite(W, H), f == 4
    g = GAIT[f]
    for i, x in ((0, 7), (1, 18)):
        out.stamp(leg(W, H, x, 19, 29, g[i][0], g[i][1], 'lo', 'hoof'))
    body = Sprite(W, H)
    body.ellipse(4, 14, 22, 23, 'b')
    if graze:
        body.poly([(17, 16), (21, 15), (27, 21), (26, 25), (22, 23), (18, 20)], 'b')
        body.ellipse(22, 20, 29, 26, 'b')
        body.rect(27, 24, 4, 3, 'b')
    else:
        body.poly([(17, 17), (20, 9), (24, 9), (23, 18)], 'b')
        body.ellipse(19, 6, 27, 13, 'b')
        body.rect(25, 10, 4, 3, 'b')
    body.poly([(4, 16), (2, 13), (5, 14), (6, 17)], 'w')                      # đuôi
    body.shade('b', 'hi', 'lo')
    body.recolor('w', *[(x, 22) for x in range(9, 19)], *[(x, 23) for x in range(9, 19)],
                 (4, 17), (4, 18), (5, 17), (5, 18), (5, 19), (6, 18))
    body.recolor('spot', (8, 16), (11, 15), (10, 18), (14, 16), (13, 19), (17, 17))
    if graze:
        body.recolor('w', (27, 26), (28, 26), (29, 26))
        body.dots('eye', (26, 22), (26, 23))
        body.dots('line', (30, 25), (30, 26))
    else:
        body.recolor('w', (26, 12), (27, 12), (28, 12), (21, 15), (21, 16), (20, 17))
        body.dots('eye', (24, 9), (24, 10))
        body.dots('line', (28, 10), (28, 11))
    out.stamp(body)
    for i, x in ((2, 5), (3, 16)):
        out.stamp(leg(W, H, x, 20, 29, g[i][0], g[i][1], 'b', 'hoof'))
    head = Sprite(W, H)
    if graze:
        head.poly([(21, 21), (17, 16), (20, 17), (24, 20)], 'b')              # tai
        head.recolor('pink', (20, 18), (21, 19))
        head.poly([(25, 20), (24, 16), (23, 14), (25, 17), (26, 18), (28, 15), (28, 17), (27, 20)], 'ant')
    else:
        head.poly([(20, 8), (16, 4), (19, 4), (22, 7)], 'b')
        head.recolor('pink', (18, 5), (19, 6), (20, 7))
        head.rect(23, 2, 2, 5, 'ant'), head.dots('ant', (22, 2), (21, 1), (25, 3), (26, 2), (26, 1))
    out.stamp(head)
    return out


def fox(f):
    W, H = 34, 22
    out, sniff = Sprite(W, H), f == 4
    g = GAIT[f]
    tail = Sprite(W, H)
    wag = (0, -1, 0, 1, 0)[f]
    tail.poly([(12, 11), (8, 7 + wag), (4, 6 + wag), (1, 8 + wag), (1, 12 + wag), (4, 15), (9, 15), (13, 14)], 'b')
    tail.shade('b', 'hi', 'lo')
    tail.recolor('w', *[(x, y) for x in range(0, 6) for y in range(0, 22) if x + abs(y - 10 - wag) * .5 < 5.5])
    out.stamp(tail)
    for i, x in ((0, 12), (1, 22)):
        out.stamp(leg(W, H, x, 14, 20, g[i][0], g[i][1], 'lo', 'sock'))
    body = Sprite(W, H)
    body.ellipse(9, 9, 25, 17, 'b')
    hy = 5 if sniff else 0
    body.ellipse(20, 4 + hy, 28, 12 + hy, 'b')
    body.poly([(25, 8 + hy), (32, 10 + hy), (31, 11 + hy), (26, 13 + hy)], 'b')
    body.shade('b', 'hi', 'lo')
    body.recolor('w', *[(x, y) for x in range(24, 34) for y in range(10 + hy, 14 + hy)],
                 (23, 12 + hy), (23, 13 + hy), (22, 13 + hy), (22, 14), (21, 15), (22, 15), (20, 16), (21, 16))
    body.dots('eye', (26, 7 + hy), (26, 8 + hy))
    body.dots('line', (32, 10 + hy), (32, 9 + hy), (31, 9 + hy))
    out.stamp(body)
    for i, x in ((2, 10), (3, 20)):
        out.stamp(leg(W, H, x, 15, 20, g[i][0], g[i][1], 'b', 'sock'))
    ears = Sprite(W, H)
    ears.poly([(20, 6 + hy), (20, 1 + hy), (24, 5 + hy)], 'b')
    ears.recolor('sock', (20, 1 + hy), (20, 2 + hy), (21, 2 + hy))
    ears.recolor('w', (21, 4 + hy), (22, 5 + hy))
    out.stamp(ears)
    return out


def rabbit(f):
    W, H = 21, 19
    out = Sprite(W, H)
    body = Sprite(W, H)
    ears = Sprite(W, H)
    if f == 2:                                                               # đang bật: duỗi người
        ears.poly([(11, 7), (6, 3), (5, 4), (10, 9)], 'b')
        ears.poly([(13, 7), (9, 2), (8, 3), (12, 9)], 'b')
        body.ellipse(3, 8, 15, 14, 'b')
        body.ellipse(11, 5, 18, 12, 'b')
        body.poly([(4, 11), (1, 15), (2, 16), (7, 13)], 'b')                  # chân sau
        body.poly([(13, 12), (17, 14), (18, 13), (15, 11)], 'b')              # chân trước
        tail, eye, nose = (3, 10), (15, 8), (18, 9)
    else:
        dy = {0: 0, 1: 1, 3: 1, 4: 2}[f]
        tip = 2 if f in (1, 3) else 0
        ears.rect(11 - tip, 2 + dy, 2, 6, 'b'), ears.dots('b', (11 - tip, 1 + dy))
        ears.rect(14 - tip, 2 + dy, 2, 6, 'b'), ears.dots('b', (15 - tip, 1 + dy))
        body.ellipse(3, 8 + dy // 2, 14, 16, 'b')
        body.ellipse(10, 6 + dy, 18, 13 + dy, 'b')
        body.rect(5, 16, 6, 2, 'b')                                           # bàn chân sau dài
        body.rect(13, 13, 3, 5, 'b')
        tail, eye, nose = (3, 12), (15, 9 + dy), (18, 10 + dy)
    body.shade('b', 'hi', 'lo')
    body.recolor('w', (nose[0] - 1, nose[1] + 1), (nose[0] - 2, nose[1] + 1), (nose[0] - 2, nose[1] + 2),
                 (nose[0] - 3, nose[1] + 2), (nose[0] - 3, nose[1] + 3))
    body.dots('eye', eye, (eye[0], eye[1] + 1))
    body.dots('pink', nose)
    ears.shade('b', 'hi', 'b')
    if f != 2:
        dy = {0: 0, 1: 1, 3: 1, 4: 2}[f]
        tip = 2 if f in (1, 3) else 0
        for y in range(3 + dy, 6 + dy):
            ears.recolor('pink', (12 - tip, y), (14 - tip, y))
    out.stamp(ears)
    out.stamp(body)
    puff = Sprite(W, H)
    puff.ellipse(tail[0] - 2, tail[1] - 1, tail[0] + 1, tail[1] + 2, 'w')
    out.stamp(puff)
    if f == 2:                                                               # khung đang bay vẫn chạm đáy
        out.px = {(x, y + 1): c for (x, y), c in out.px.items()}
    if f == 4:                                                               # gặm cỏ
        out.dots('grass', (18, 15), (19, 14), (19, 16), (20, 15), (17, 16))
    return out


def squirrel(f):
    W, H = 20, 19
    out = Sprite(W, H)
    run = f in (1, 2, 3)
    tail = Sprite(W, H)
    if run:
        lift = (0, 1, 0, 2)[f]
        tail.poly([(8, 13), (5, 9 - lift), (2, 8 - lift), (0, 10 - lift), (1, 13), (4, 15), (8, 16)], 'b')
    else:
        tail.poly([(7, 16), (3, 14), (1, 10), (1, 5), (3, 2), (7, 1), (9, 3), (9, 6), (7, 7), (6, 6), (5, 7), (5, 11), (8, 14)], 'b')
    tail.shade('b', 'hi', 'lo')
    tail.recolor('hi', *[(x, y) for x in range(2, 5) for y in range(3, 11) if (x + y) % 3 != 0])
    out.stamp(tail)
    body = Sprite(W, H)
    if run:
        stretch = f == 2
        body.ellipse(6, 10, 14, 15, 'b')
        body.ellipse(11, 7, 17, 13, 'b')
        body.rect(*((5, 15, 3, 3, 'b') if stretch else (7, 14, 3, 4, 'b')))
        body.rect(*((15, 13, 3, 3, 'b') if stretch else (12, 14, 2, 4, 'b')))
        hx, hy = 17, 10
    else:
        dy = 1 if f == 4 else 0
        body.ellipse(7, 9, 14, 16, 'b')
        body.ellipse(9, 4 + dy, 16, 11 + dy, 'b')
        body.rect(8, 16, 6, 2, 'b')
        hx, hy = 16, 8 + dy
    body.poly([(hx - 5, hy - 3), (hx - 5, hy - 6), (hx - 3, hy - 4)], 'b')
    body.shade('b', 'hi', 'lo')
    body.recolor('w', *[(x, y) for x in range(11, 17) for y in range(11, 16) if x + y > 23],
                 (hx - 1, hy + 1), (hx - 2, hy + 2), (hx - 1, hy + 2))
    body.dots('eye', (hx - 3, hy - 1), (hx - 3, hy))
    body.dots('line', (hx, hy))
    out.stamp(body)
    if f == 4:                                                               # ôm hạt dẻ
        nut = Sprite(W, H)
        nut.ellipse(14, 12, 16, 15, 'nut')
        nut.rect(14, 11, 3, 2, 'cap')
        out.stamp(nut)
        out.dots('lo', (13, 13), (13, 14))
    return out


KINDS = {
    'deer': (deer, {'line': '#3b2216', 'b': '#c07c42', 'hi': '#dc9d5c', 'lo': '#93572c', 'w': '#f3e4c6',
                    'spot': '#f6e8cc', 'hoof': '#3b2216', 'eye': '#24140e', 'ant': '#e6cf9e', 'pink': '#e3a08a'}),
    'fox': (fox, {'line': '#3d1c14', 'b': '#e2722c', 'hi': '#f79a46', 'lo': '#b04c1e', 'w': '#f8efe0',
                  'sock': '#52291c', 'eye': '#24140e'}),
    'rabbit': (rabbit, {'line': '#4c362c', 'b': '#cbb49a', 'hi': '#e8d7bd', 'lo': '#a48a72', 'w': '#fbf6ec',
                        'pink': '#e8948e', 'eye': '#2a1a14', 'grass': '#4f8f3c'}),
    'squirrel': (squirrel, {'line': '#3a1a12', 'b': '#b2572a', 'hi': '#d67c40', 'lo': '#87391c', 'w': '#f5e2c2',
                            'eye': '#1e100a', 'nut': '#d29a4e', 'cap': '#6e4422'}),
}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    rows = []
    for kind, (make, pal) in KINDS.items():
        frames = [make(f).image(pal) for f in range(5)]
        box = [f.getbbox() for f in frames]
        # mọi khung cùng cỡ, cùng điểm chân: cắt theo khung bao chung
        x0, y0 = min(b[0] for b in box), min(b[1] for b in box)
        x1, y1 = max(b[2] for b in box), max(b[3] for b in box)
        frames = [f.crop((x0, y0, x1, y1)) for f in frames]
        for i, im in enumerate(frames):
            im.save(OUT / f'wild_{kind}_f{i}.webp', 'WEBP', lossless=True, method=6, exact=True)
        rows.append(frames)
        print(kind, frames[0].size)
    if len(sys.argv) > 1:
        cw = max(r[0].width for r in rows) + 4
        sheet = Image.new('RGBA', (cw * 5, sum(r[0].height + 4 for r in rows)), (120, 180, 100, 255))
        y = 0
        for r in rows:
            for i, im in enumerate(r):
                sheet.alpha_composite(im, (i * cw + 2, y + 2))
            y += r[0].height + 4
        sheet.resize((sheet.width * 8, sheet.height * 8), Image.NEAREST).save(sys.argv[1])


if __name__ == '__main__':
    main()
