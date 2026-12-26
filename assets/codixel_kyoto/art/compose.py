"""Bố cục map Kyoto (1152x720): công trình vẽ mới ghép với đồ có sẵn trong kho. python3 compose.py -> map_preview.png"""
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / 'codixel_shared'))
import boats  # noqa: E402
from mapkit import Scene  # noqa: E402

scene = Scene(HERE)
put, load, person = scene.put, scene.load, scene.person

put('stage', 140, 262, 112)
put('pagoda', 1046, 344, 66)
put('corridor', 396, 356, 52)
put('corridor', 756, 356, 52)
put('shrine', 576, 376, 126)
put('pavilion', 220, 506)
put('teahouse', 812, 468, 66)
put('jps_wagasa', 718, 480, 14)
put('jps_bench', 742, 488, 20)
put('jp_torii', 576, 470, 44)
for y in (486, 434, 382):
    put('jp_torii', 938 + (486 - y) // 2, y, 40)
for x in (500, 652):
    for y in (420, 486):
        put('jps_toro', x, y, 8)
# cầu
put('bridge', 576, 642, depth=500)
# cây: kho chung
for name, x, y in (
    ('prop_pine_tree', 292, 268), ('tree_sakura', 340, 292), ('tree_maple', 300, 330), ('tree_sakura', 62, 318),
    ('s38_spring_0', 116, 372), ('tree_willow', 56, 462), ('tree_willow', 436, 452), ('tree_sakura', 36, 540),
    ('tree_willow', 714, 408), ('tree_sakura', 440, 400), ('prop_pine_tree', 796, 262), ('tree_maple', 852, 300),
    ('s38_spring_2', 908, 292), ('tree_sakura', 866, 366), ('jps_momiji_a', 1108, 436),
    ('tree_sakura', 1024, 470), ('prop_pine_tree', 1122, 540), ('jps_bamboo_a', 1064, 452), ('jps_bamboo_f', 1090, 494),
    ('jps_bamboo_a', 1132, 486), ('tree_sakura', 56, 716), ('s38_spring_1', 312, 712), ('tree_maple', 216, 720),
    ('prop_pine_tree', 430, 712), ('tree_willow', 372, 650), ('tree_sakura', 724, 718), ('jps_momiji_a', 860, 650),
    ('s38_spring_0', 1012, 720), ('tree_sakura', 1100, 646), ('jps_bamboo_f', 1138, 718)):
    put(name, x, y, 20)
for name, x, y in (('cp_rock_1', 44, 512), ('cp_rock_2', 404, 510), ('cp_rock_1', 668, 540), ('cp_rock_2', 486, 538),
                   ('cp_rock_2', 120, 640), ('cp_rock_1', 688, 638), ('cp_rock_2', 1064, 632), ('cp_rock_1', 372, 392)):
    put(name, x, y)
for x in (498, 654, 220, 930):
    put('jps_toro', x, 644, 8)
put('jps_bench', 790, 708, 20)
put('prop_signpost', 96, 660, 10)

# thuyền và người chỉ để xem trước: trong game thuyền do fx cho trôi, người là NPC
roofed = boats.roofed(load('cabin'))
small, gun = boats.small()
put(None, 152, 610, im=roofed, depth=610)
for x, y, riders in ((408, 588, ((-18, 'lang_boatman'),)), (872, 596, ((-24, 'lang_boatman'), (22, 'lang_maiko')))):
    boat = Image.new('RGBA', (small.width, 62))
    boat.alpha_composite(small, (0, 62 - small.height))
    for dx, name in riders:
        boat.alpha_composite(person(name), (small.width // 2 + dx - 20, 16))
    boat.alpha_composite(gun, (0, 62 - gun.height))
    put(None, x, y, im=boat)
for name, x, y in (('lang_maiko', 626, 456), ('lang_kannushi', 512, 394), ('lang_miko', 660, 394), ('lang_monk', 884, 494),
                   ('lang_miko', 370, 540), ('lang_kannushi', 690, 674), ('lang_monk', 250, 672), ('lang_maiko', 576, 574)):
    put(None, x, y + 2, 9, im=person(name))

if __name__ == '__main__':
    scene.preview()
