#!/usr/bin/env python3
"""Lấy ảnh có sẵn của game làm nguyên liệu (đổi sang PNG, cắt sát): python3 prep.py"""
import json
from pathlib import Path
from PIL import Image

A = Path(__file__).resolve().parents[2]          # assets/
OUT = Path(__file__).parent / 'cache' / 'img'
OUT.mkdir(parents=True, exist_ok=True)

META = {}

def save(name, img):
    img = img.convert('RGBA')
    b = img.getbbox()
    META[name] = {'dx': (b[0] + b[2]) / 2 - img.width / 2, 'pad': img.height - b[3], 'w': b[2] - b[0], 'h': b[3] - b[1]}
    img.crop(img.getbbox()).save(OUT / f'{name}.png')

P = A / 'images' / 'props'
for name in ['tree_oak', 'tree_birch', 'tree_cypress', 'tree_jade', 'tree_orange', 'tree_willow', 'tree_sakura', 'tree_plum']:
    save(name, Image.open(P / 'trees' / f'{name}.webp'))
for i in range(4):
    save(f'cx_tree_{i}', Image.open(P / 'plants' / f'cx_tree_summer_{i}.webp'))
    save(f'cx_flower_{i}', Image.open(P / 'plants' / f'cx_flower_summer_{i}.webp'))
for i in range(2):
    save(f'cx_bush_{i}', Image.open(P / 'plants' / f'cx_bush_summer_{i}.webp'))
for name in ['cx_lamp_post', 'cx_lamp_double']:
    save(name, Image.open(P / 'plants' / f'{name}.webp'))
for name in ['bench_wood', 'prop_signpost', 'prop_flower_cart', 'prop_livestock_stall', 'prop_reeds', 'prop_mailbox', 'prop_trough',
             'prop_flowers_daisy', 'prop_flowers_lavender', 'prop_mushrooms', 'prop_stump', 'cp_well', 'cp_scarecrow', 'cp_rock_1', 'cp_rock_2',
             'ff_crate_1', 'ff_crate_3', 'ff_crate_6', 'ff_crate_7', 'ff_sacks_flour', 'ff_sacks_veg', 'ff_firewood_pile', 'ff_boat_water']:
    save(name, Image.open(P / 'farm' / f'{name}.webp'))
for name in ['ff_fence_h', 'ff_fence_v', 'ff_fence_post']:
    save(name, Image.open(P / 'fences' / f'{name}.webp'))
# nhà gỗ: khung đầu của sheet
for name, (w, h) in {'grocery': (130, 194), 'flower': (127, 180), 'boba': (118, 196), 'home': (147, 196)}.items():
    img = Image.open(A / 'images' / 'buildings' / 'log' / f'house_{name}_sheet.webp')
    save(f'house_{name}', img.crop((0, 0, img.width // 8, img.height // 5)))
# nhân vật dân làng của game: giữ nguyên sheet 4x4 (xuống, trái, phải, lên)
for f in (A / 'codixel_villagers' / 'export' / 'npc').glob('*.png'):
    Image.open(f).convert('RGBA').save(OUT / f'npc_{f.stem}.png')
(OUT.parent / 'meta.json').write_text(json.dumps(META))
print(len(list(OUT.glob('*.png'))), 'ảnh')
