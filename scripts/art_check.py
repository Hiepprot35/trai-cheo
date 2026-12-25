#!/usr/bin/env python3
"""Kiểm ảnh đồ vật theo .claude/skills/game-art/SKILL.md (phần đo được).

python3 scripts/art_check.py <ảnh hoặc thư mục>...   # liệt kê từng lỗi
python3 scripts/art_check.py --summary assets/images  # chỉ đếm theo loại lỗi

Không kiểm được góc nhìn và hướng sáng: hai thứ đó phải xem bằng mắt.
Sheet (tên có "sheet") và tileset chỉ kiểm đen tuyền và ảnh bị phóng to.
"""
import sys
from collections import Counter
from pathlib import Path

from PIL import Image

SHADOW_ALPHA = 80


def check(path):
    im = Image.open(path).convert('RGBA')
    w, h = im.size
    pixels = list(im.getdata())
    solid = [p for p in pixels if p[3] == 255]
    whole = 'sheet' in path.stem.lower() or {'sheets', 'tilesets'} & set(path.parts)
    out = []

    black = sum(1 for p in solid if max(p[:3]) < 12)
    if black:
        out.append(('đen tuyền', f'{black} px'))

    for k in (4, 3, 2):
        if w % k == 0 and h % k == 0:
            small = im.resize((w // k, h // k), Image.NEAREST)
            if small.resize((w, h), Image.NEAREST).tobytes() == im.tobytes():
                out.append(('ảnh bị phóng to', f'{k}x, hãy lưu cỡ {w // k}x{h // k}'))
                break

    if whole:
        return out

    box = im.getbbox()
    if box and h - box[3] > 0:
        out.append(('trống dưới chân', f'{h - box[3]} px'))

    semi = sum(1 for p in pixels if 0 < p[3] < 255 and p[3] != SHADOW_ALPHA)
    if semi:
        out.append(('alpha lửng', f'{semi} px'))

    colors = len({p[:3] for p in solid})
    budget = 160 if 'buildings' in path.parts else 48 if max(w, h) > 32 else 24
    if colors > budget:
        out.append(('quá nhiều màu', f'{colors} > {budget}'))

    if path.suffix == '.png':
        out.append(('chưa WebP', 'chạy scripts/to_webp.py'))
    return out


def files(args):
    for a in args:
        p = Path(a)
        if p.is_dir():
            yield from sorted(f for f in p.rglob('*') if f.suffix in ('.png', '.webp'))
        else:
            yield p


def main():
    summary = '--summary' in sys.argv
    args = [a for a in sys.argv[1:] if a != '--summary']
    if not args:
        sys.exit(__doc__)
    total, bad, kinds = 0, 0, Counter()
    for f in files(args):
        total += 1
        errors = check(f)
        if errors:
            bad += 1
            kinds.update(k for k, _ in errors)
            if not summary:
                print(f'{f}: ' + '; '.join(f'{k} ({d})' for k, d in errors))
    for k, n in kinds.most_common():
        print(f'  {n:4d} ảnh: {k}')
    print(f'art_check: {total} ảnh, {bad} ảnh có lỗi')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
