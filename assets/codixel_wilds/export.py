#!/usr/bin/env python3
"""Tách 2 map rừng núi thành asset game (gọi qua: node export.cjs). x, y trong JSON là điểm giữa đáy ảnh.

export/wld_<map>_ground.webp + wld_<map>.json; đồ mới dùng chung vào assets/images/props/<nhóm>/.
"""
import json
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE / 'art'), str(HERE.parent / 'codixel_shared')]
import compose as C  # noqa: E402
from mapkit import ASSETS, tidy  # noqa: E402

OUT = HERE / 'export'
W, H = C.SIZE
CELL = 8
NEW = {'nature': ('giant_tree', 'world_tree', 'boulder_0', 'boulder_1', 'fallen_log', 'tall_fir', 'birch_tree', 'broad_tree',
                  'fern_0', 'fern_1', 'red_mushrooms', 'tent', 'campfire'),
       'bridges': ('wood_bridge', 'wood_bridge_rail', 'rope_bridge', 'rope_bridge_rail'),
       'ruins': ('mountain_shrine',)}
# chân đế: (rộng, sâu, lùi lên so với đáy); vật không có thì đi xuyên qua
TRUNK = (14, 9, 0)
FOOT = {'prop_giant_tree': (44, 16, 6), 'prop_world_tree': (330, 50, 8), 'prop_boulder_0': (46, 18, 2), 'prop_boulder_1': (30, 12, 2),
        'prop_fallen_log': (72, 12, 2), 'prop_tent': (60, 18, 4), 'prop_campfire': (26, 10, 4), 'prop_mountain_shrine': (80, 22, 10),
        'cp_crates': (22, 10, 0), 'cp_barrel': (14, 8, 0), 'cp_rock_1': (22, 8, 0), 'cp_rock_2': (20, 8, 0),
        'prop_signpost': (8, 6, 0), 'bench_wood': (30, 8, 0), 'prop_stone_lantern': (14, 8, 0), 'ff_at_picket_10': (16, 8, 0),
        'prop_marble_column': (20, 10, 0), 'prop_marble_column_broken': (20, 10, 0), 'prop_marble_drum': (36, 10, 0),
        'jps_bamboo_a': TRUNK, 'tree_willow': TRUNK, 'tree_maple': TRUNK, 'tree_ginkgo': TRUNK}
TREES = ('s38_', 'tree_', 'prop_pine', 'prop_tall_fir', 'prop_birch', 'prop_broad', 'jps_bamboo')
# thấp, nhỏ: gộp thẳng vào nền khi không che ai
FLAT = ('prop_fern', 'prop_red_mushrooms', 'jps_shrub', 'cx_flower', 'cx_bush', 'cp_bush', 'prop_reeds', 'thac')


def shared_props():
    for group, names in NEW.items():
        folder = ASSETS / 'images/props' / group
        folder.mkdir(parents=True, exist_ok=True)
        for n in names:
            im, _ = tidy(Image.open(HERE / 'art' / f'prop_{n}.png').convert('RGBA'))
            im.save(folder / f'prop_{n}.webp', 'WEBP', lossless=True, method=6, exact=True)


def solid_of(key, x, y):
    if key == 'jp_torii':                                                    # chỉ hai chân cột
        return [[x + d - 7, y - 8, 14, 8] for d in (-32, 32)]
    f = FOOT.get(key) or (TRUNK if key.startswith(TREES) else None)
    return [[x - f[0] // 2, y - f[2] - f[1], f[0], f[1]]] if f else []


def walk_grid(s, ground_solids, objects):
    """Lưới ô đi được (True) để quyết định cây nào gộp vào nền và kiểm lối đi."""
    cols, rows = W // CELL, H // CELL
    grid = [[True] * cols for _ in range(rows)]

    def block(x, y, w, h):
        for j in range(max(0, y // CELL), min(rows, (y + h + CELL - 1) // CELL)):
            for i in range(max(0, x // CELL), min(cols, (x + w + CELL - 1) // CELL)):
                grid[j][i] = False
    for r in ground_solids:
        block(*r)
    walls = []
    for x0, y0, x1, y1 in s.thickets:                                        # rừng rậm: tường cây, chừa đường mòn
        for y in range(y0 // CELL * CELL, min(y1, H), CELL):
            run = None
            for x in range(x0 // CELL * CELL, min(x1, W) + CELL, CELL):
                on = x < min(x1, W) and not C.near_path(s.ground, x + 4, y + 4, 20)
                if on and run is None:
                    run = x
                elif not on and run is not None:
                    walls.append([run, y, x - run, CELL])
                    run = None
    for r in walls:
        block(*r)
    for o in objects:
        for r in o['solid']:
            block(*r)
    return grid, walls


def reachable(grid, start):
    seen = {(start[0] // CELL, start[1] // CELL)}
    todo = list(seen)
    while todo:
        i, j = todo.pop()
        for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
            if 0 <= b < len(grid) and 0 <= a < len(grid[0]) and grid[b][a] and (a, b) not in seen:
                seen.add((a, b))
                todo.append((a, b))
    return seen


def export(name, scene, start, goals):
    geo = json.loads((HERE / 'art/geo.json').read_text())['ground_' + name]
    objects = []
    for depth, im, x, y, key in sorted((o for o in scene.objs if o[4]), key=lambda o: o[0]):
        if key.startswith('lang_'):                                          # người là NPC của cảnh
            continue
        item = {'key': key, 'x': x, 'y': y, 'depth': depth, 'w': im.width, 'h': im.height, 'solid': solid_of(key, x, y)}
        if key.startswith('s38_'):
            item['tree'] = int(key[-1])
        objects.append(item)
    grid, walls = walk_grid(scene, geo['solids'], objects)
    open_cells = reachable(grid, start)
    for label, (gx, gy) in goals.items():
        near = any((gx // CELL + a, gy // CELL + b) in open_cells for a in range(-2, 3) for b in range(-2, 2))
        if not near:
            print(f'  KHÔNG TỚI ĐƯỢC: {name} / {label}')

    # gộp vào nền: không ai đi ra sau được, không đổi theo mùa, không đè lên vật động nằm sau nó
    kept, baked = [], []
    for o in objects:
        x0, x1, y0, y1 = o['x'] - o['w'] // 2, o['x'] + o['w'] // 2, o['y'] - o['h'], o['y']
        behind = any((i, j) in open_cells
                     for j in range(max(0, y0 // CELL), max(0, (y1 - 10) // CELL))
                     for i in range(max(0, x0 // CELL), min(W // CELL, x1 // CELL + 1)))
        over = any(x0 < k['x'] + k['w'] // 2 and x1 > k['x'] - k['w'] // 2 and y0 < k['y'] and y1 > k['y'] - k['h'] for k in kept)
        if 'tree' not in o and not behind and not over and o['key'].startswith(TREES + FLAT):
            baked.append([o['key'], o['x'], o['y']])
        else:
            kept.append(o)
    OUT.mkdir(exist_ok=True)
    ground = scene.ground.convert('RGB').quantize(64, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')
    path = OUT / f'wld_{name}_ground.webp'
    ground.save(path, 'WEBP', lossless=True, method=6)
    data = {'size': [W, H], 'ground': f'wld_{name}_ground', 'objects': [{k: v for k, v in o.items() if k not in 'wh'} for o in kept],
            'baked': baked, 'solids': geo['solids'] + walls}
    (OUT / f'wld_{name}.json').write_text(json.dumps(data, separators=(',', ':')))
    print(name, len(kept), 'vật động,', len(baked), 'gộp nền,', len(data['solids']), 'ô chặn, nền', path.stat().st_size // 1024, 'KB')


def main():
    shared_props()
    # người chơi bắt đầu ở ga (map 1) và lối lên (map 2); goals: chỗ phải đi tới được
    export('forest', C.forest(), (140, 862), {
        'lối lên núi': (1336, 170), 'hang đá': (556, 388), 'cổ thụ': (232, 580), 'trại': (500, 650),
        'phế tích': (1270, 830), 'đồng hoa': (1140, 500), 'ghế bờ hồ': (616, 530), 'qua cầu': (1060, 660)})
    export('peak', C.peak(), (170, 940), {
        'miếu': (240, 490), 'cổ thụ': (646, 334), 'đài ngắm': (304, 290), 'torii': (930, 344), 'hồ': (1150, 690)})


if __name__ == '__main__':
    main()
