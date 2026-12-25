#!/usr/bin/env python3
"""Đổi các PNG truyền vào sang WebP không mất dữ liệu cạnh đó rồi xoá PNG."""
import sys
from pathlib import Path

from PIL import Image

for name in sys.argv[1:]:
    png = Path(name)
    Image.open(png).save(png.with_suffix('.webp'), 'WEBP', lossless=True, method=6, exact=True)
    png.unlink()
