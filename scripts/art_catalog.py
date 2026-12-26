#!/usr/bin/env python3
"""Dựng bảng xem kho đồ dùng chung: nhìn góc nhìn, cỡ, hướng sáng trước khi vẽ đồ mới.

Chạy: python3 scripts/art_catalog.py   ->  .claude/skills/game-art/kho-chung.png
Thêm đồ dùng chung mới thì thêm một dòng vào KHO.
"""
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
IMG = 'assets/images/'
JP = 'assets/codixel_jp_street/export/'
# (nhóm, [(đường dẫn, số cột, số hàng)]): sheet thì chỉ lấy khung đầu
KHO = [
    ('Nha (mau goc nhin)', [(IMG + f'buildings/log/{n}_sheet.webp', 8, 5) for n in ('house_home', 'house_bakery', 'house_apartment')]),
    ('Cay, bui', [(IMG + f'props/trees/{n}.webp', 1, 1) for n in ('s38_summer_1', 's38_spring_2', 's38_autumn_1', 'tree_sakura', 'tree_willow', 'prop_pine_tree', 'cp_bush_1')]
     + [(JP + f'trees/jps_{n}.webp', 1, 1) for n in ('bamboo_a', 'momiji_a', 'bonsai_a', 'shrub_a')]),
    ('Den, ghe', [(IMG + p + '.webp', 1, 1) for p in ('props/farm/lamp_post', 'props/plants/cx_lamp_post', 'props/plants/cx_lamp_red', 'props/countries/jp_lantern', 'props/countries/fr_lamp', 'props/farm/prop_stone_lantern', 'props/farm/bench_wood', 'props/countries/fr_bench')]
     + [(JP + f'props/jps_{n}.webp', 1, 1) for n in ('toro', 'andon', 'bench')]),
    ('Do vat', [(IMG + f'props/farm/{n}.webp', 1, 1) for n in ('cp_barrel', 'cp_crates', 'cp_well', 'cp_rock_1', 'cp_rock_2', 'prop_signpost', 'prop_mailbox', 'ff_boat', 'ff_pier', 'prop_flower_cart')]
     + [(IMG + 'props/countries/jp_torii.webp', 1, 1), (JP + 'props/jps_bridge.webp', 1, 1), (JP + 'props/jps_wagasa.webp', 1, 1)]),
    ('Di tich, cho', [(IMG + f'props/{n}.webp', 1, 1) for n in ('nature/prop_olive_tree_0', 'nature/prop_cypress_0', 'ruins/prop_marble_column', 'ruins/prop_marble_column_broken',
        'ruins/prop_marble_drum', 'ruins/prop_marble_statue', 'ruins/prop_marble_fountain', 'ruins/prop_amphora_0', 'market/prop_market_stall')]),
    ('Rung nui', [(IMG + f'props/{n}.webp', 1, 1) for n in ('nature/prop_tall_fir', 'nature/prop_birch_tree', 'nature/prop_broad_tree', 'nature/prop_boulder_0', 'nature/prop_fallen_log', 'nature/prop_tent', 'nature/prop_campfire', 'ruins/prop_mountain_shrine', 'bridges/prop_wood_bridge')]),
    ('Thuyen, cau', [(IMG + f'props/{n}.webp', 1, 1) for n in ('boats/prop_boat_roofed', 'boats/prop_boat_small', 'boats/prop_sail_ship', 'bridges/prop_red_bridge')]),
]


def main(out=ROOT / '.claude/skills/game-art/kho-chung.png', width=760):
    rows = []
    for title, items in KHO:
        line, x, h = [], 6, 0
        rows.append((title, line))
        for path, cols, nrows in items:
            im = Image.open(ROOT / path).convert('RGBA')
            im = im.crop((0, 0, im.width // cols, im.height // nrows))
            im = im.crop(im.getbbox())
            name = Path(path).stem.replace('_sheet', '')
            w = max(im.width, len(name) * 6)
            if x + w > width:
                rows.append(('', line := []))
                x = 6
            line.append((x, w, name, im))
            x += w + 10
    total = sum(max(i.height for *_, i in line) + 28 for _, line in rows)
    sheet = Image.new('RGBA', (width, total), (122, 150, 100, 255))
    d, y = ImageDraw.Draw(sheet), 0
    for title, line in rows:
        h = max(i.height for *_, i in line)
        d.text((6, y + 2), title, fill=(255, 250, 220, 255))
        for x, w, name, im in line:
            sheet.alpha_composite(im, (x + (w - im.width) // 2, y + 14 + h - im.height))
            d.text((x, y + 16 + h), name, fill=(30, 30, 30, 255))
        y += h + 28
    sheet.resize((width * 2, total * 2), Image.NEAREST).convert('RGB').save(out, optimize=True)
    print(out, sheet.size)


if __name__ == '__main__':
    main()
