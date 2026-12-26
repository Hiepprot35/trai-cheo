"""Bố cục 2 map vùng rừng núi: đặt đồ kho chung và đồ mới lên nền, xuất ảnh xem trước.

python3 compose.py -> preview_forest.png, preview_peak.png
"""
import json
import math
import random
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
ASSETS = HERE.parents[1]
sys.path.insert(0, str(ASSETS / 'codixel_shared'))
from mapkit import Scene  # noqa: E402

SIZE = (1536, 960)
GEO = json.loads((HERE / 'geo.json').read_text())
# đồ lặp dày trong rừng: (khoá, tỉ trọng)
WOODS = [('prop_broad_tree', 5), ('s38_summer_1', 3), ('prop_tall_fir', 4), ('prop_pine_tree', 3), ('prop_birch_tree', 3),
         ('s38_summer_2', 2), ('tree_ginkgo', 1), ('tree_maple', 1), ('s38_spring_2', 1)]
PINES = [('prop_tall_fir', 5), ('prop_pine_tree', 4), ('prop_birch_tree', 2), ('prop_broad_tree', 1)]
BAMBOO = [('jps_bamboo_a', 1)]
UNDER = ['prop_fern_0', 'prop_fern_1', 'prop_fern_0', 'prop_fern_1', 'prop_red_mushrooms', 'cp_bush_1', 'cp_bush_2', 'cx_bush_summer_0', 'cx_bush_summer_1', 'jps_shrub_a', 'cp_rock_1', 'cp_rock_2',
         'cx_flower_summer_0', 'cx_flower_summer_1', 'cx_flower_spring_2']


def blocked(name, x, y, pad):
    return any(x > a - pad and x < a + w + pad and y > b - 2 and y < b + h + 10 for a, b, w, h in GEO['ground_' + name]['solids'])


def near_path(ground, x, y, r):
    """Đường mòn nhận theo màu nền để cây không mọc đè lên lối đi."""
    for dx in range(-r, r + 1, 6):
        for dy in range(-r // 2, r // 2 + 1, 6):
            if 0 <= x + dx < SIZE[0] and 0 <= y + dy < SIZE[1]:
                red, green, _ = ground.getpixel((x + dx, y + dy))[:3]
                if red > green:
                    return True
    return False


class Wild(Scene):
    def __init__(self, name):
        super().__init__(HERE, SIZE)
        self.name = name
        self.ground = self.load('ground_' + name)
        self.ups = (0, 26, 48)               # độ cao tán phải tránh đường
        self.taken = []                       # (x, y, bán kính) chừa chỗ quanh công trình
        self.thickets = []                    # vùng rừng rậm: trong game là tường cây

    def keep(self, x, y, r):
        self.taken.append((x, y, r))

    def free(self, x, y, r):
        # tán cao phủ lên phía trên gốc: chừa cả đường nằm sau lưng cây
        return (not blocked(self.name, x, y, r // 2) and not any(near_path(self.ground, x, y - up, r) for up in self.ups)
                and all(math.hypot(x - a, (y - b) * 1.5) > c for a, b, c in self.taken))

    def grove(self, x0, y0, x1, y1, step, kinds, seed, fill=0.9):
        rnd = random.Random(seed)
        keys = [k for k, n in kinds for _ in range(n)]
        for row, y in enumerate(range(y0, y1, step)):
            for x in range(x0 + (step if row % 2 else step // 2), x1, step * 2 - 8):
                px, py = x + rnd.randint(-8, 8), y + rnd.randint(-6, 6)
                if rnd.random() < fill and self.free(px, py, 20):
                    self.put(rnd.choice(keys), px, py, 14)

    def litter(self, x0, y0, x1, y1, n, seed):
        rnd = random.Random(seed)
        for _ in range(n):
            x, y = rnd.randrange(x0, x1), rnd.randrange(y0, y1)
            if self.free(x, y, 14):
                self.put(rnd.choice(UNDER), x, y)

    def thicket(self, x0, y0, x1, y1, kinds, seed):
        """Rừng rậm: hai lớp cây so le, rồi lấp dương xỉ, nấm, bụi quanh gốc."""
        self.thickets.append((x0, y0, x1, y1))
        self.grove(x0, y0, x1, y1, 26, kinds, seed)
        self.grove(x0 + 12, y0 + 13, x1, y1, 36, kinds, seed + 100, 0.6)
        self.litter(x0, y0, x1, y1 + 8, (x1 - x0) * (y1 - y0) // 1900, seed + 200)

    def stairs(self, *spots):
        for x, y in spots:
            for dy in (-50, 0, 50, 100):
                self.keep(x, y + dy, 52)

    def person_at(self, sprite, x, y):
        self.put(sprite, x, y, 9, im=self.person(sprite))

    def save(self):
        self.preview('ground_' + self.name, f'preview_{self.name}.png')


def forest():
    s = Wild('forest')
    s.stairs((1336, 300))
    for x, y in ((490, 662), (640, 520), (1090, 660)):
        s.keep(x, y, 46)
        s.keep(x, y + 40, 40)
    s.put('cx_cave', 556, 372, depth=362)
    s.put('prop_giant_tree', 232, 556, 40)
    s.keep(232, 540, 110)
    # khu cắm trại
    s.put('prop_tent', 430, 600)
    s.put('prop_campfire', 500, 630)
    s.put('prop_fallen_log', 416, 678)
    s.put('cp_crates', 372, 616, 12)
    s.put('cp_barrel', 390, 640, 8)
    s.keep(450, 630, 110)
    # cầu gỗ qua suối
    s.put('prop_wood_bridge', 941, 696, depth=600)
    s.put('prop_wood_bridge_rail', 941, 698)
    s.keep(941, 660, 76)
    # phế tích rêu
    for key, x, y in (('prop_marble_column', 1236, 790), ('prop_marble_column_broken', 1330, 776),
                      ('prop_marble_column_broken', 1222, 868), ('prop_marble_column', 1356, 858),
                      ('prop_marble_drum', 1296, 884)):
        s.put(key, x, y, 14)
    s.put('prop_boulder_1', 1376, 812, 18)
    s.keep(1290, 830, 110)
    s.put('prop_signpost', 160, 838, 8)
    s.put('prop_signpost', 1296, 420, 8)
    s.put('prop_boulder_0', 600, 472, 24)
    s.put('prop_boulder_1', 866, 520, 16)
    s.put('prop_fallen_log', 720, 800)
    s.put('prop_boulder_0', 1080, 760, 24)
    for x, y in ((556, 428), (905, 470), (880, 800), (990, 880)):
        s.put('prop_reeds', x, y)
    s.put('bench_wood', 616, 512, 14)
    s.keep(1140, 478, 120)                                       # đồng hoa để trống
    s.keep(726, 560, 90)
    for x, y in ((250, 748), (282, 772), (318, 752), (220, 778), (300, 800), (196, 744)):     # khóm tre
        s.put('jps_bamboo_a', x, y, 10)
    s.keep(256, 766, 70)
    for x, y in ((556, 470), (900, 470), (868, 610), (1002, 760), (866, 884)):                 # liễu rủ ven nước
        s.put('tree_willow', x, y, 16)
        s.keep(x, y, 40)
    s.thicket(0, 410, 200, 830, WOODS, 1)
    s.thicket(0, 890, 900, 978, WOODS, 2)
    s.thicket(1000, 890, 1536, 978, WOODS, 3)
    s.thicket(1390, 410, 1536, 900, WOODS, 4)
    s.thicket(280, 410, 540, 520, WOODS, 5)
    s.thicket(560, 710, 884, 900, WOODS, 6)
    s.thicket(1000, 690, 1190, 900, WOODS, 7)
    s.thicket(950, 420, 1060, 630, WOODS, 8)
    s.thicket(200, 710, 520, 900, WOODS, 13)
    s.thicket(340, 440, 500, 570, WOODS, 14)
    s.thicket(1180, 660, 1400, 740, WOODS, 15)
    s.grove(20, 182, 1536, 206, 20, PINES, 9)                    # rừng trên đỉnh vách
    s.litter(0, 420, 1536, 950, 260, 11)
    s.person_at('lang_boatman', 490, 662)
    s.person_at('lang_miko', 640, 520)
    s.person_at('lang_athlete', 1090, 660)
    return s


def peak():
    s = Wild('peak')
    s.ups = (0, 24)
    s.stairs((1300, 752), (460, 536), (1050, 356))
    for y in (390, 430, 600, 640):
        s.keep(1262, y, 48)
    for x, y in ((320, 500), (800, 330), (560, 880)):
        s.keep(x, y, 46)
        s.keep(x, y + 40, 40)
    # đỉnh: cổ thụ khổng lồ là điểm cuối, đài ngắm cảnh ở mỏm tây
    s.put('prop_world_tree', 646, 326, depth=300)
    for x in (470, 560, 646, 730, 820):
        s.keep(x, 290, 84)
    s.put('jp_torii', 930, 344, 30)
    for x in range(232, 377, 16):
        s.put('ff_at_picket_10', x, 258)
    s.put('bench_wood', 300, 290, 14)
    for x, y in ((420, 336), (872, 318), (562, 340), (734, 340)):
        s.put('prop_stone_lantern', x, y, 8)
    s.keep(304, 282, 90)
    s.keep(930, 340, 66)
    s.put('prop_mountain_shrine', 240, 474, 0)
    s.keep(240, 450, 90)
    s.put('prop_stone_lantern', 168, 486, 8)
    s.put('prop_stone_lantern', 316, 486, 8)
    # cầu treo qua vực
    s.put('prop_rope_bridge', 784, 498, depth=420)
    s.put('prop_rope_bridge_rail', 784, 500, depth=486)
    s.put('prop_signpost', 214, 868, 8)
    s.put('prop_signpost', 1236, 836, 8)
    for x, y, k in ((960, 636, 0), (1100, 700, 1), (80, 660, 0), (1420, 500, 0), (1180, 300, 1), (640, 900, 1)):
        s.put(f'prop_boulder_{k}', x, y, 18)
    s.put('prop_fallen_log', 760, 648)
    for x, y in ((1130, 668), (1392, 660), (1210, 698)):
        s.put('prop_reeds', x, y)
    s.thicket(0, 270, 210, 350, PINES, 1)
    s.thicket(1090, 260, 1536, 345, PINES, 2)
    s.thicket(0, 450, 140, 530, PINES, 3)
    s.thicket(1330, 450, 1536, 540, PINES, 4)
    s.thicket(940, 460, 1200, 540, PINES, 5)
    s.thicket(520, 510, 690, 535, PINES, 14)
    s.thicket(0, 650, 430, 742, PINES, 6)
    s.thicket(500, 634, 1100, 674, PINES, 7)
    s.thicket(1400, 640, 1536, 740, PINES, 8)
    s.thicket(280, 900, 1536, 978, PINES, 9)
    s.thicket(0, 840, 120, 978, PINES, 10)
    s.thicket(1340, 840, 1536, 920, PINES, 11)
    s.thicket(500, 830, 1000, 866, PINES, 15)
    s.thicket(130, 450, 420, 462, PINES, 16)
    s.thicket(520, 390, 680, 440, PINES, 17)
    s.thicket(880, 390, 960, 430, PINES, 18)
    s.thicket(760, 640, 1140, 690, PINES, 19)
    s.thicket(120, 850, 500, 862, PINES, 20)
    s.litter(0, 260, 1536, 940, 420, 12)
    s.person_at('lang_monk', 320, 500)
    s.person_at('lang_philosopher', 800, 330)
    s.person_at('lang_athlete', 560, 880)
    return s


if __name__ == '__main__':
    forest().save()
    peak().save()
