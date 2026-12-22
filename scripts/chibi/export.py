#!/usr/bin/env python3
"""Xuất nhân vật vào assets/characters/chibi/ (game nhúng thẳng từ đây).

Chạy từ thư mục gốc dự án:  python3 scripts/chibi/export.py
"""
import json
import sys

sys.dont_write_bytecode = True

from PIL import Image, ImageDraw  # noqa: E402

import compose  # noqa: E402
import photo  # noqa: E402
import portrait  # noqa: E402
from base import ROOT, rgb  # noqa: E402

OUT = compose.ASSETS
HERO_H = 53                                    # ô nhân vật chính 56x53: chân ở height-2
NPC_BOX = (12, 6, 44, 53)                      # ô NPC 32x47


def sheet(c, rows, box):
    """rows = [(động tác, số khung)] x 4 hướng; mỗi (động tác, hướng) một đoạn khung liền nhau."""
    w, h = box[2] - box[0], box[3] - box[1]
    slots = max(count for _, count in rows)
    img = Image.new('RGBA', (w * slots * len(compose.DIRS), h * len(rows)))
    for r, (action, count) in enumerate(rows):
        for d, direction in enumerate(compose.DIRS):
            for i in range(count):
                cell = compose.frame(c, action, direction, i).crop(box)
                img.alpha_composite(cell, ((d * slots + i) * w, r * h))
    return img


def frames_of(action):
    return len(compose.animations()[action]['down'])


def hero_sheet(c):
    """Sheet nhân vật chính và hero.json để game biết hàng, số khung của từng động tác."""
    actions = {name: a for name, a in compose.animations().items() if a['game']}
    rows = [(name, frames_of(name)) for name in actions]
    sheet(c, rows, (0, 0, compose.CELL, HERO_H)).save(OUT / 'hero.png')
    meta = {'cell': [compose.CELL, HERO_H], 'slots': max(n for _, n in rows), 'directions': compose.DIRS,
            'rows': {name: {'row': r, 'count': n, 'fps': actions[name]['fps']} for r, (name, n) in enumerate(rows)}}
    (OUT / 'hero.json').write_text(json.dumps(meta, indent=2) + '\n')


def npc_sheet(c):
    """4 khung đi mỗi hàng, hàng theo hướng (đúng thứ tự game đọc)."""
    img = Image.new('RGBA', (32 * 4, 47 * 4))
    for r, direction in enumerate(compose.DIRS):
        for i in range(4):
            img.alpha_composite(compose.frame(c, 'walk', direction, i).crop(NPC_BOX), (i * 32, r * 47))
    return img


def face(key, c):
    """Ảnh riêng trong source/ nếu có, chưa có thì vẽ tạm."""
    if source := photo.find(key):
        return photo.pixelate(source)
    spec = {'hat': None, 'hatc': 'a84838', 'eye': '43202c', **c, 'key': key, 'extra': set(c.get('extra', ()))}
    return portrait.render(spec)


def catalog(cast):
    """Bảng xem thử mọi bộ phận, mỗi hàng một loại, lắp lên cùng một người mẫu."""
    base = {**cast['hero'], 'hair': 'short', 'face': 'normal', 'outfit': 'dress', 'outer': '5a7ab0', 'color': 'brown'}
    base.pop('gloves', None), base.pop('cuffs', None), base.pop('accent', None)
    groups = {name: sorted(p.stem for p in (OUT / 'parts' / name).glob('*.png'))
              for name in ('hair', 'face', 'outfit', 'hat', 'extra')}
    cols = max(map(len, groups.values()))
    img = Image.new('RGBA', (cols * 44, len(groups) * 56), rgb('9e9e9e'))
    draw = ImageDraw.Draw(img)
    for r, (group, names) in enumerate(groups.items()):
        draw.text((2, r * 56 + 1), group, fill=rgb('17111c'))
        for i, name in enumerate(names):
            c = {**base, group: [name]} if group == 'extra' else {**base, group: name}
            img.alpha_composite(compose.frame(c, 'walk', 'down', 0).crop((6, 8, 50, 53)), (i * 44, r * 56 + 10))
    out = ROOT / 'docs/output/parts_catalog.png'
    img.resize((img.width * 3, img.height * 3), Image.NEAREST).save(out)


def main():
    for sub in ('npc', 'avatars', 'extra'):
        (OUT / sub).mkdir(parents=True, exist_ok=True)
    cast = compose.recipes()
    hero_sheet(cast['hero'])
    carry = [('carry', frames_of('carry'))]
    sheet(cast['hero'], carry, (0, 0, compose.CELL, compose.CELL)).save(OUT / 'extra/hero_carry.png')
    assert frames_of('walk') == 4, 'sheet NPC trong game đọc đúng 4 khung đi'
    for key, c in cast.items():
        if key == 'hero':
            continue
        npc_sheet(c).save(OUT / 'npc' / f'{key}.png')
        face(key, c).save(OUT / 'avatars' / f'avt_{key}.webp', lossless=True, method=6)
    # ảnh tĩnh của thần sông cho thị trấn linh hồn (giữ tên khoá texture mà cảnh đang dùng)
    still = compose.frame(cast['river_spirit'], 'walk', 'down', 0).crop(NPC_BOX)
    still = still.crop(still.getbbox())
    for folder, key in (('town', 'npc_haku'), ('spirited', 'sa_haku_mini')):
        still.save(ROOT / f'assets/images/npcs/{folder}/{key}.webp', lossless=True)
    catalog(cast)
    print(f'ok: {len(cast) - 1} NPC + nhân vật chính -> {OUT.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
