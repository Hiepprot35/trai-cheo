#!/usr/bin/env python3
"""Đổi ảnh Chẻo nhúng trong src/globals/dogdata.js sang WebP không mất dữ liệu (assets/dogs/).

Chạy từ thư mục gốc dự án sau mỗi lần sinh lại dogdata.js:  python3 scripts/dogs_webp.py
Tên file kèm mã băm của PNG gốc, nên build không bao giờ dùng nhầm ảnh cũ.
"""
import base64
import hashlib
import io
import re
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets/dogs'


def main():
    source = (ROOT / 'src/globals/dogdata.js').read_text(encoding='utf-8')
    OUT.mkdir(parents=True, exist_ok=True)
    keep = set()
    for name, data in re.findall(r'const (\w+) *= *"data:image/png;base64,([^"]+)"', source):
        png = base64.b64decode(data)
        out = OUT / f'{name.lower()}-{hashlib.sha1(png).hexdigest()[:8]}.webp'
        Image.open(io.BytesIO(png)).save(out, 'WEBP', lossless=True, method=6, exact=True)
        keep.add(out)
    for old in OUT.glob('*.webp'):
        if old not in keep:
            old.unlink()
    print(f'ok: {len(keep)} ảnh, {sum(p.stat().st_size for p in keep) // 1024} KB -> assets/dogs')


if __name__ == '__main__':
    main()
