#!/usr/bin/env python3
"""Xuất toàn bộ nhân vật style chibi vào assets/characters/chibi/ (game nhúng thẳng từ đây).

Chạy từ thư mục gốc dự án:  python3 scripts/chibi/export.py
"""
import sys

sys.dont_write_bytecode = True

from PIL import Image  # noqa: E402

import hero  # noqa: E402
import npc  # noqa: E402
from base import ITEM_NAMES, ROOT, item_icon  # noqa: E402

OUT = ROOT / 'assets/characters/chibi'
# Khung nhân vật chính: 56x53, chân nằm ở height-2, giữa ở width/2 (đúng cách game neo sprite)
HERO_W, HERO_H = hero.CELL, 53
HERO_ROWS = (('idle', 2), ('walk', 4), ('hoe', 6), ('chop', 6))
HERO_SLOTS = 6
# Khung NPC: 32x47, cắt từ ô 56x56
NPC_BOX = (12, 6, 44, 53)


def hero_atlas():
    """Hàng = động tác, cột = hướng * 6 + khung (thứ tự hướng: down, left, right, up)."""
    atlas = Image.new('RGBA', (HERO_W * HERO_SLOTS * len(hero.DIRS), HERO_H * len(HERO_ROWS)))
    for r, (action, count) in enumerate(HERO_ROWS):
        for d, direction in enumerate(hero.DIRS):
            for i in range(count):
                cell = hero.frame(action, direction, i).crop((0, 0, HERO_W, HERO_H))
                atlas.alpha_composite(cell, ((d * HERO_SLOTS + i) * HERO_W, r * HERO_H))
    return atlas


def main():
    for sub in ('npc', 'avatars', 'extra'):
        (OUT / sub).mkdir(parents=True, exist_ok=True)
    hero_atlas().save(OUT / 'hero.png')
    for c in npc.NPCS:
        # thứ tự hàng của game: xuống, trái, phải, lên
        sheet = Image.new('RGBA', (32 * 4, 47 * 4))
        for r, direction in enumerate(hero.DIRS):
            for i in range(4):
                sheet.alpha_composite(npc.frame(c, direction, i).crop(NPC_BOX), (i * 32, r * 47))
        sheet.save(OUT / 'npc' / f"{c['key']}.png")
        npc.avatar(c).save(OUT / 'avatars' / f"avt_{c['key']}.png")
    # bê đồ trên đầu: để sẵn, game chưa có tính năng này
    carry = Image.new('RGBA', (hero.CELL * 4, hero.CELL * 4))
    for r, direction in enumerate(hero.DIRS):
        for i in range(4):
            carry.alpha_composite(hero.frame('carry', direction, i), (i * hero.CELL, r * hero.CELL))
    carry.save(OUT / 'extra/hero_carry.png')
    items = Image.new('RGBA', (16 * len(ITEM_NAMES), 16))
    for i, name in enumerate(ITEM_NAMES):
        items.alpha_composite(item_icon(name), (i * 16, 0))
    items.save(OUT / 'extra/carry_items.png')
    print(f'ok: 1 nhân vật chính, {len(npc.NPCS)} NPC -> {OUT.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
