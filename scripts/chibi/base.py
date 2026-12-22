"""Hàm dùng chung của bộ nhân vật chibi."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
INK = (23, 17, 28, 255)


def rgb(h, a=255):
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (a,)


def shade(c, f):
    """f > 0 làm sáng, f < 0 làm tối."""
    target = 255 if f > 0 else 20
    return tuple(int(v + (target - v) * abs(f)) for v in c[:3]) + (255,)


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
