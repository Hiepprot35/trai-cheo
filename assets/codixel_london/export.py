#!/usr/bin/env python3
"""Tách phố London thành asset game (gọi qua: node export.cjs).

Ra export/ldn_*.webp và export/ldn_map.json, cùng dạng phố Golden Palace: x, y là điểm giữa đáy ảnh.
Mưa, sương, đèn trong preview.png không xuất: game dùng hệ thời tiết và ánh sáng chung.
"""
import json
from pathlib import Path

import london_art as art

HERE = Path(__file__).resolve().parent
OUT = HERE / 'export'
# chân đế (rộng, sâu) để va chạm; vật không có trong bảng thì đi xuyên qua
FOOT = {'clock_tower': (66, 30), 'parliament': (250, 32), 'terrace': (62, 28), 'pub': (128, 30), 'station': (96, 26),
        'phone_box': (18, 8), 'post_box': (14, 7), 'gas_lamp': (6, 5), 'bench': (32, 8), 'table': (20, 8),
        'bus': (94, 16), 'cab': (50, 12), 'bridge_tower': (80, 30), 'flag': (6, 4), 'sentry_box': (26, 10),
        'tree': (14, 9), 'bus_shelter': (70, 8)}
FOOT_OF_WIDTH = {'railing': 6, 'stall': 12}                  # rộng theo ảnh
BUILDERS = ('london_eye', 'boat', 'clock_tower', 'parliament', 'terrace', 'pub', 'station', 'phone_box', 'post_box',
            'gas_lamp', 'bus', 'cab', 'bridge_tower', 'bridge_top', 'pier', 'railing', 'flag', 'sentry_box',
            'stall', 'bus_shelter', 'pigeon')
# sông Thames: chỉ đi được trên mặt cầu
WATER = [[902, 96, 246, 360], [902, 592, 246, 128]]


def tag(name, fn):
    def build(*a, **k):
        im = fn(*a, **k)
        im.info['kind'] = name
        return im
    return build


def main():
    for n in BUILDERS:
        setattr(art, n, tag(n, getattr(art, n)))
    load = art.img

    def img(p):
        im = load(p)
        im.info['kind'] = 'bench' if 'bench' in p else f"tree{p[-6]}"
        return im
    art.img = img
    g, sh, objs = art.scene()

    OUT.mkdir(exist_ok=True)
    for f in OUT.glob('ldn_*'):
        f.unlink()
    images, seen = {}, {}

    def save(kind, im):
        data = (im.size, im.tobytes())
        if data not in seen:
            n = sum(k == kind for k, _ in seen.values())
            key = f'ldn_{kind}' + (f'_{n}' if n else '')
            seen[data] = (kind, key)
            im.save(OUT / f'{key}.webp', 'WEBP', lossless=True, method=6, exact=True)
            images[key] = {'file': f'{key}.webp', 'w': im.width, 'h': im.height}
        return seen[data][1]

    save('ground', g)
    save('shadows', sh)
    objects = []
    for o in sorted(objs, key=lambda o: o['depth']):
        t, x, y = o['img'], o['x'], o['y']
        kind = t.info.get('kind', 'table')
        item = {'x': x, 'y': y, 'depth': o['depth'], 'solid': []}
        if kind.startswith('tree'):
            item.update(key='s38_' + kind[4], tree=int(kind[4]))
            kind = 'tree'
        elif kind == 'bench':
            item['key'] = 'bench_wood'
        else:
            item['key'] = save(kind, t)
        w, d = FOOT.get(kind) or ((t.width - 4, FOOT_OF_WIDTH[kind]) if kind in FOOT_OF_WIDTH else (0, 0))
        if w:
            item['solid'] = [[x - w // 2, y - d, w, d]]
        objects.append(item)

    (OUT / 'ldn_map.json').write_text(json.dumps({
        'size': [art.W, art.H],
        'layers': [{'key': 'ldn_ground'}, {'key': 'ldn_shadows'}],
        'images': images, 'objects': objects, 'water': WATER,
    }, ensure_ascii=False, indent=1))
    print(len(images), 'ảnh,', len(objects), 'vật')


if __name__ == '__main__':
    main()
