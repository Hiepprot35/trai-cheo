"""Nét pixel dùng chung cho các script sinh ảnh bằng Pillow: dải màu, ô, điểm, viền theo màu vật."""
from PIL import Image, ImageDraw  # noqa: F401

INK = {}  # màu -> (dải, nấc), mỗi script đăng ký dải của mình để selout biết lấy màu viền


def register(*ramps):
    INK.update({c: (r, i) for r in ramps for i, c in enumerate(r)})


def ramp(s):
    return [tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,) for h in s.split()]


def clamp(i):
    return max(0, min(5, i))


def box(im, x, y, w, h, c):
    if w > 0 and h > 0:
        ImageDraw.Draw(im).rectangle([x, y, x + w - 1, y + h - 1], fill=c)


def dot(im, x, y, c):
    if 0 <= x < im.width and 0 <= y < im.height:
        im.putpixel((x, y), c)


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
