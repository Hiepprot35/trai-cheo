#!/usr/bin/env python3
"""Tách phố Golden Palace thành asset game (gọi qua: node export.cjs).

Ra export/{tilesets,buildings,props}/hns_*.webp và export/hns_map.json, cùng dạng với phố Nhật:
x, y là điểm giữa đáy ảnh (setOrigin(0.5, 1)). Cây, đèn, ghế, bụi dùng lại ảnh của trại nên chỉ ghi khoá.
"""
import json
import random
from pathlib import Path

from PIL import Image

import art

HERE = Path(__file__).resolve().parent
OUT = HERE / 'export'
REUSED = {'kr_lamp', 'bench_wood', 'cp_bush_1'}
TREES = {'s38_1': 1, 's38_2': 2}          # s38_<mùa>_<kiểu>: cảnh đổi ảnh theo mùa
BUILDINGS = ('hns_tower', 'hns_house', 'hns_damaged', 'hns_frame', 'hns_crane')
# cửa của từng toà: nhãn và câu chào (cửa hàng mở sau)
DOORS = {
    'hns_tower_left': [('kmarket', 'K-Market', 'K-Market đang xếp hàng lên kệ, bữa sau ghé mua nhé!')],
    'hns_tower_right': [('cafe', 'Quán cà phê', 'Quán cà phê dưới chân tháp sắp khai trương, thơm mùi rang rồi đó.'),
                        ('taphoa', 'Tạp hoá', 'Cô chủ tạp hoá đi lấy hàng, lát nữa mới mở.')],
    'hns_tower_mid': [('lobby', 'Thang máy lên Văn phòng', '')],
    'hns_tower_red': [('thuoc', 'Nhà thuốc', 'Nhà thuốc nghỉ trưa, chiều quay lại nhé.')],
    'hns_tower_glass': [('center', 'Toà Center', 'Toà văn phòng đang giờ làm việc.')],
}


def main():
    g, sh, objs = art.scene('summer')
    for sub in ('tilesets', 'buildings', 'props'):
        (OUT / sub).mkdir(parents=True, exist_ok=True)
        for f in (OUT / sub).glob('hns_*'):
            f.unlink()
    images, pixels = {}, {}

    def save(key, folder, im, extra=None):
        data = (im.size, im.tobytes())
        if key in pixels:
            assert pixels[key] == data, f'khoá {key} có hai ảnh khác nhau'
            return
        pixels[key] = data
        im.save(OUT / folder / f'{key}.webp', 'WEBP', lossless=True, method=6, exact=True)
        images[key] = {'file': f'{folder}/{key}.webp', 'w': im.width, 'h': im.height, **(extra or {})}

    save('hns_ground', 'tilesets', g)
    save('hns_shadows', 'tilesets', sh)

    objects, doors, glows = [], [], []

    def glow(x, y, r):
        glows.append({'x': int(x), 'y': int(y), 'r': r})

    for o in sorted(objs, key=lambda o: o['depth']):
        key, x, y = o['key'], o['x'], o['y']
        item = {'key': key, 'x': x, 'y': y, 'depth': o['depth'], 'solid': [list(s) for s in o['solid']]}
        if key in TREES:
            item['tree'] = TREES[key]
        elif key in REUSED:
            if o.get('flip'):
                item['flip'] = True
        else:
            save(key, 'buildings' if key.startswith(BUILDINGS) else 'props', o['img'])
        objects.append(item)
        marks = [o[k] for k in ('door', 'door2') if k in o]
        for (dx, dy, w), (did, label, line) in zip(marks, DOORS.get(key, [])):
            doors.append({'id': did, 'label': label, 'line': line, 'x': dx, 'y': dy, 'w': w})
            glow(dx + w // 2, dy - 15, 26)
        if key == 'kr_lamp':
            glow(x + (-6 if o.get('flip') else 6), y - 42, 34)

    # biển hiệu tầng trệt, sảnh, trạm xe, hàng rong, đèn giao thông, cửa hàng nhà ống
    for x, y, r in ((466, 384, 34), (502, 361, 26), (667, 384, 34), (737, 384, 30), (576, 352, 36),
                    (848, 388, 30), (90, 270, 30), (284, 662, 28), (866, 488, 22), (548, 668, 18),
                    (338, 467, 10), (398, 647, 10), (132, 444, 18), (173, 444, 18), (212, 444, 18), (56, 372, 18)):
        glow(x, y, r)
    # cửa sổ sáng đêm: chọn rải rác trên thân tháp (x giữa cột, y theo tầng 9 px)
    rnd = random.Random(21)
    for left, cols, top, floors, count in ((400, art.COLS_LEFT, 173, 19, 12), (624, art.COLS_RIGHT, 173, 19, 14),
                                            (528, art.COLS_MID, 181, 15, 7)):
        centers, x = [], left
        for _, w, _ in cols:
            centers.append(x + w // 2)
            x += w
        for _ in range(count):
            glow(rnd.choice(centers), top + rnd.randrange(floors) * 9, 5)

    (OUT / 'hns_map.json').write_text(json.dumps({
        'size': [art.W, art.H], 'origin': [0, 0], 'tile': 16,
        'notes': 'x, y là điểm giữa đáy ảnh; depth là setDepth; solid là các hộp [x, y, w, h]; '
                 'doors: x trái, y chân, w rộng; tree: số kiểu cây bốn mùa s38 của trại.',
        'layers': [{'key': 'hns_ground', 'depth': -20}, {'key': 'hns_shadows', 'depth': -10}],
        'images': images, 'objects': objects, 'doors': doors, 'fx': {'glows': glows},
    }, ensure_ascii=False, indent=1))
    print(len(images), 'ảnh,', len(objects), 'vật,', len(doors), 'cửa,', len(glows), 'đèn')


if __name__ == '__main__':
    main()
