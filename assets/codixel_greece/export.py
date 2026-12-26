#!/usr/bin/env python3
"""Tách map Hy Lạp thành asset game (gọi qua: node export.cjs). x, y trong JSON là điểm giữa đáy ảnh.

Người không nướng vào nền (là NPC); thuyền đậu yên nên là vật tĩnh.
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE / 'art'), str(HERE.parent / 'codixel_shared')]
import compose as C  # noqa: E402
from mapkit import Exporter  # noqa: E402

OWN = ('temple', 'theatre', 'house_blue', 'house_green')
SHARED = {'fountain': ('ruins', 'prop_marble_fountain'), 'statue': ('ruins', 'prop_marble_statue'),
          'pillar': ('ruins', 'prop_marble_column'), 'pillar_broken': ('ruins', 'prop_marble_column_broken'),
          'drum': ('ruins', 'prop_marble_drum'), 'stall': ('market', 'prop_market_stall'), 'ship': ('boats', 'prop_sail_ship'),
          **{f'amphora_{i}': ('ruins', f'prop_amphora_{i}') for i in range(3)},
          **{f'olive_{i}': ('nature', f'prop_olive_tree_{i}') for i in range(3)},
          **{f'cypress_{i}': ('nature', f'prop_cypress_{i}') for i in range(2)}}
FOOT = {'temple': (308, 40, 36), 'house_blue': (124, 18, 8), 'house_green': (124, 18, 8), 'fountain': (108, 30, 8),
        'statue': (30, 12, 0), 'pillar': (24, 10, 0), 'pillar_broken': (24, 10, 0), 'drum': (32, 10, 0),
        'stall': (84, 16, 0), 'prop_flower_cart': (22, 8, 0), 'cp_crates': (20, 10, 0), 'cp_barrel': (12, 8, 0),
        **{f'amphora_{i}': (12, 6, 0) for i in range(3)}, **{f'olive_{i}': (14, 9, 0) for i in range(3)},
        **{f'cypress_{i}': (14, 9, 0) for i in range(2)}}
# vách đá hai bên bậc thang, biển hai bên bến gỗ
TERRAIN = [[340, 368, 170, 32], [642, 368, 170, 32], [0, 648, 545, 72], [607, 648, 545, 72]]


def theatre_solids(x, y):
    """Khán đài: nửa elip ngoài trừ sân diễn, chia thành dải ngang."""
    cy = y - 68                                   # tâm vòng trong ảnh cách đáy 68 px
    out = []
    for top in range(cy - 146, cy + 8, 12):
        dy = (top + 6 - (cy - 16)) / 134
        if abs(dy) >= 1:
            continue
        half = int(168 * (1 - dy * dy) ** 0.5)
        inner = (top + 6 - cy + 3) / 40
        hole = int(58 * (1 - inner * inner) ** 0.5) if abs(inner) < 1 else (58 if top > cy else 0)
        spans = [(x - half, half - hole), (x + hole, half - hole)] if hole else [(x - half, half * 2)]
        out += [[sx, top, w, 12] for sx, w in spans if w > 0]
    return out


def main():
    Exporter(HERE / 'export', 'grk', SHARED).run(C.scene, OWN, {**FOOT, 'theatre': theatre_solids}, {'solids': TERRAIN})


if __name__ == '__main__':
    main()
