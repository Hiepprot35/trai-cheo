#!/usr/bin/env python3
"""Tách map Kyoto thành asset game (gọi qua: node export.cjs). x, y trong JSON là điểm giữa đáy ảnh.

Người và thuyền không nướng vào nền: người là NPC, thuyền do src/fx/maps/kyoto.js cho trôi.
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE / 'art'), str(HERE.parent / 'codixel_shared')]
import boats  # noqa: E402
import compose as C  # noqa: E402
from mapkit import ASSETS, Exporter, tidy  # noqa: E402

OWN = ('stage', 'pagoda', 'shrine', 'corridor', 'teahouse', 'pavilion')
SHARED = {'bridge': ('bridges', 'prop_red_bridge')}
FOOT = {'stage': (224, 30, 0), 'pagoda': (124, 24, 8), 'shrine': (238, 34, 26), 'corridor': (106, 16, 0),
        'teahouse': (124, 16, 0), 'jps_bench': (40, 8, 0), 'jps_toro': (12, 6, 0), 'jps_wagasa': (6, 6, 0)}
TREES = ('tree_', 'prop_pine', 's38_', 'jps_momiji', 'jps_bamboo')
SEASONAL = {'s38_spring_0': 1, 's38_spring_1': 2, 's38_spring_2': 1}     # cây đổi theo mùa của trại
# nước không đi được: hồ gác vàng và sông, chừa mặt cầu
WATER = [[70, 444, 304, 16], [38, 460, 368, 46], [70, 506, 304, 18], [0, 548, 546, 64], [606, 548, 546, 64]]


def adjust(name, x, y, item):
    if name in SEASONAL:
        item['tree'] = SEASONAL[name]
        item['key'] = f"s38_spring_{item['tree']}"
    if name == 'jp_torii':                                       # chỉ hai chân cột
        item['solid'] = [[x + d - 7, y - 8, 14, 8] for d in (-32, 32)]
    elif name and name.startswith(TREES):
        item['solid'] = [[x - 7, y - 9, 14, 9]]


def wake():
    """4 khung vệt sóng sau đuôi thuyền, đuôi ở mép phải."""
    sheet = Image.new('RGBA', (80 * 4, 30))
    for k in range(4):
        im = Image.new('RGBA', (80, 30))
        d = ImageDraw.Draw(im)
        for i in range(5):
            u = (i + k / 4) / 5
            x, a = 78 - int(64 * u), int(200 * (1 - u))
            d.line([(x, 11 - u * 9), (x - 10, 11 - u * 11)], fill=(226, 244, 248, a), width=2)
            d.line([(x, 17 + u * 9), (x - 10, 17 + u * 11)], fill=(226, 244, 248, a), width=2)
        sheet.paste(im, (k * 80, 0))
    return sheet


def main():
    out = Exporter(HERE / 'export', 'kyo', SHARED)
    small, front = boats.small()
    for key, im in (('prop_boat_roofed', boats.roofed(C.load('cabin'))), ('prop_boat_small', small), ('prop_boat_front', front)):
        out.write(ASSETS / 'images/props/boats', key, tidy(im)[0])
    out.write(out.out, 'kyo_wake_sheet', wake(), w=80, h=30, frames=4)
    out.run(C.scene, OWN, FOOT, {'water': WATER}, depth={'bridge': 489}, extra=adjust)   # người đi trên cầu vẽ đè lên cầu


if __name__ == '__main__':
    main()
