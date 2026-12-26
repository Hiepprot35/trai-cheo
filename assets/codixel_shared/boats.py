"""Thuyền nhìn chếch từ trên: thấy lòng thuyền rồi mới tới mạn trước."""
import math

from PIL import Image, ImageDraw

from pix import box, ramp, register, selout

WOOD = ramp('2c1b2c 4c2b28 66392a 84502f a26c3c c49258')
register(WOOD)


def new(w, h):
    return Image.new('RGBA', (w, h))


def poly(im, pts, c):
    ImageDraw.Draw(im).polygon(pts, fill=c)


def line(im, pts, c, w=1):
    ImageDraw.Draw(im).line(pts, fill=c, width=w)


def hull(w, deck, side, r=WOOD, top=0, seats=(0.3, 0.68)):
    """Thân thuyền nhìn chếch từ trên: lòng thuyền (rộng `deck`) và mạn trước (cao `side`), mũi lái vểnh.

    Trả về (cả thân, riêng mạn trước) cùng cỡ; `top` là phần trống phía trên cho đồ đặt trên thuyền."""
    lift = 8
    h = top + lift + deck + side + 2
    cy = top + lift + deck / 2
    xs = range(2, w - 2)
    u = {x: (x - 2) / (w - 5) for x in xs}
    half = {x: deck / 2 * max(0.0, math.sin(math.pi * u[x])) ** 0.55 for x in xs}
    mid = {x: cy - lift * abs(u[x] * 2 - 1) ** 2.4 for x in xs}
    far = [(x, mid[x] - half[x]) for x in xs]
    near = [(x, mid[x] + half[x]) for x in xs]
    keel = [(x, mid[x] + half[x] + side * max(0.0, math.sin(math.pi * u[x])) ** 0.4) for x in xs]
    im, front = new(w, h), new(w, h)
    poly(im, far + near[::-1], r[1])                                          # thành trong
    floor = [(x, mid[x] - half[x] * 0.45) for x in xs[8:-8]] + [(x, mid[x] + half[x]) for x in xs[8:-8]][::-1]
    poly(im, floor, r[3])
    for k in (-0.1, 0.35, 0.75):                                              # ván sàn chạy dọc
        line(im, [(x, mid[x] + half[x] * k) for x in xs[10:-10]], r[2])
    for t in seats:                                                           # ván ngồi bắc ngang
        x = int(w * t)
        y0, y1 = int(mid[x] - half[x]) + 2, int(mid[x] + half[x])
        box(im, x, y0, 6, y1 - y0, r[4])
        box(im, x, y0, 2, y1 - y0, r[5])
        box(im, x + 6, y0 + 1, 2, y1 - y0 - 1, r[0])
    line(im, far, r[4], 3)
    line(im, [(x, y - 1) for x, y in far], r[5])
    for target in (im, front):
        poly(target, near + keel[::-1], r[2])
        line(target, [(x, (y + k) / 2) for (x, y), (_, k) in zip(near, keel)], r[1])
        line(target, keel, r[0], 2)
        line(target, near, r[4], 3)
        line(target, [(x, y - 1) for x, y in near], r[5])
    return im, front


def roofed(cabin):
    """Thuyền mái: khoang (ảnh `cabin`) đặt trong lòng thuyền."""
    im, front = hull(150, 28, 13, top=26, seats=(0.14, 0.84))
    im.alpha_composite(cabin, (13, 6))
    im.alpha_composite(front)
    return selout(im)


def small():
    """(thuyền nhỏ, mạn trước vẽ đè lên chân người ngồi trong thuyền)."""
    im, front = hull(92, 22, 9)
    return selout(im), selout(front)


def sail_ship(sail):
    """Thuyền buồm: buồm (ảnh `sail`) kéo cao khỏi boong, khiên treo mạn."""
    body, _ = hull(150, 34, 14, top=58, seats=(0.2, 0.36, 0.66, 0.8))
    im = new(152, body.height)
    im.alpha_composite(body, (1, 0))
    im.alpha_composite(sail, (0, 0))
    d = ImageDraw.Draw(im)
    deck = 58 + 8 + 17
    for i, x in enumerate(range(34, 118, 14)):
        c = (52, 92, 148, 255) if i % 2 else (154, 70, 50, 255)
        d.ellipse([x - 4, deck + 18, x + 4, deck + 26], fill=c, outline=(46, 26, 40, 255))
        d.point((x, deck + 22), fill=(244, 210, 90, 255))
    return selout(im)
