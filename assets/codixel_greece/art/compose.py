"""Bố cục map Hy Lạp (1152x720): công trình vẽ mới ghép với đồ có sẵn trong kho. python3 compose.py -> map_preview.png"""
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / 'codixel_shared'))
import boats  # noqa: E402
from mapkit import Scene  # noqa: E402

scene = Scene(HERE)
put, load, person = scene.put, scene.load, scene.person

put('temple', 576, 362, 160)
put('pillar', 366, 344, 14)
put('pillar', 788, 344, 14)
put('theatre', 190, 520, depth=330)
put('house_blue', 896, 404, 62)
put('house_green', 1066, 466, 62)
put('fountain', 576, 530, 54)
put('statue', 446, 468, 17)
put('statue', 706, 468, 17)
for x, y in ((392, 570), (760, 570)):
    put('pillar', x, y, 14)
put('pillar', 66, 300, 14)
put('pillar_broken', 100, 310, 14)
put('pillar_broken', 318, 580, 14)
put('drum', 134, 316, 18)
put('drum', 344, 588, 18)
put('stall', 868, 574, 42)
put('stall', 976, 570, 42)
for k, x, y in ((0, 822, 408), (1, 842, 416), (0, 992, 470), (2, 818, 576), (1, 1032, 574), (2, 500, 426), (2, 652, 426)):
    put(f'amphora_{k}', x, y, 9)
for i, (x, y) in enumerate(((318, 300), (344, 326), (828, 300), (858, 330), (24, 372), (1134, 384), (806, 390),
                            (1000, 300), (248, 292), (1116, 316), (746, 262), (408, 260))):
    put(f'cypress_{i % 2}', x, y, 12)
for i, (x, y) in enumerate(((190, 310), (924, 280), (1062, 318), (1114, 536), (1022, 536), (40, 470), (322, 418),
                            (130, 588), (44, 576), (792, 444), (1124, 248))):
    put(f'olive_{i % 3}', x, y, 24)
for i, (x, y) in enumerate(((286, 374), (866, 252), (1128, 600), (22, 596), (330, 398), (820, 380), (470, 410), (684, 410))):
    put(f'cp_rock_{1 + i % 2}', x, y, 12)
put('prop_flower_cart', 776, 594, 14)
put('cp_crates', 1062, 578, 10)
put('cp_barrel', 1088, 584, 8)
put('prop_signpost', 96, 600, 8)

# biển: bến gỗ và thuyền đậu
pier = load('ff_pier')
for y in range(640 + pier.height, 720 + pier.height, pier.height):
    put('ff_pier', 576, y, depth=2)
put('ff_boat', 150, 712)
ship = boats.sail_ship(load('sail'))
put('ship', 392, 714, im=ship)
put('ship', 880, 718, im=ship.transpose(Image.FLIP_LEFT_RIGHT))

# người chỉ để so cỡ: trong game là NPC
for name, facing, x, y in (('lang_philosopher', 0, 512, 562), ('lang_athena', 0, 668, 540), ('lang_athlete', 2, 214, 506),
                           ('lang_priestess', 0, 642, 394), ('lang_athena', 1, 912, 608), ('lang_philosopher', 2, 150, 604)):
    put(None, x, y + 2, depth=y, im=person(name, facing))

if __name__ == '__main__':
    scene.preview()
