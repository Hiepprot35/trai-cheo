"""Chân dung từ ảnh có sẵn (assets/characters/chibi/source/<tên>.png|webp|jpg): cắt vuông và pixel hoá."""
from PIL import Image, ImageEnhance

from base import ROOT

SOURCE = ROOT / 'assets/characters/chibi/source'
PIXELS, COLORS, SIZE = 128, 64, 256
CROP, TOP = .8, .03   # cạnh khung cắt và lề trên, theo tỉ lệ ảnh: lấy đầu và vai


def find(key):
    return next((p for ext in ('png', 'webp', 'jpg', 'jpeg') if (p := SOURCE / f'{key}.{ext}').exists()), None)


def pixelate(path):
    img = Image.open(path).convert('RGB')
    w, h = img.size
    side = int(min(w, h) * CROP)
    left, top = (w - side) // 2, int(h * TOP)
    small = img.crop((left, top, left + side, top + side)).resize((PIXELS, PIXELS), Image.LANCZOS)
    small = ImageEnhance.Sharpness(small).enhance(1.6)
    small = small.quantize(COLORS, method=Image.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    return small.resize((SIZE, SIZE), Image.NEAREST)
