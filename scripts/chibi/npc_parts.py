"""Bộ phận NPC kiểu chibi mảng phẳng, vẽ tay. Mỗi mục là (hàng, cột, pixel); '.' = bỏ trống.

A/B/C/D = tóc (tối -> sáng), H/h/I = mũ, k = gọng kính. Nhìn ngang là nhìn sang phải.
"""
from front import HAIR_BACK, HAIR_FRONT
from hero import SIDE_BACK, SIDE_FRONT, UP_HAIR

# ------------------------------------------------ tóc: mỗi kiểu có {hướng: (lớp sau, lớp trước)}
_SHORT_DOWN = [
    (2, 9, 'B..BB..B'), (3, 7, 'BBBBCCBBBBBB'), (4, 5, 'BBCCDDCCBBBBBBB'), (5, 4, 'BCCDDCCBBBBBCCBBBB'),
    (6, 4, 'BCDDCBBBBBBBBCDCBB'), (7, 3, 'BBCCBBBBBBBBBBCCBBBB'), (8, 3, 'ABBBBBBBBBBBBBBBBBBA'),
    (9, 2, 'BABBBBBBBABBBBABBBBBAB'), (10, 4, 'ABBBABBA..ABBABBBA'), (11, 4, 'ABBA.A......A.ABBA'),
    (12, 4, 'ABA'), (12, 19, 'ABA'), (13, 4, 'AB'), (13, 20, 'BA'), (14, 5, 'A'), (14, 20, 'A'),
]
_SHORT_SIDE = [
    (2, 9, 'B.BBB..B'), (3, 8, 'BBBBCCBBBB'), (4, 6, 'BBCCDDCCBBBB'), (5, 5, 'BCCDDCCBBBCCBB'),
    (6, 4, 'BBCDCBBBBBBBCCBB'), (7, 4, 'BCCBBBBBBBBBBBBBB'), (8, 3, 'BBBBBBBBBBBBBBBBB'),
    (9, 4, 'ABBBBBBBBBBBBBBAB'), (10, 3, 'BABBBBBBBBABBA.AB'), (11, 4, 'ABBBBBBBA....A'), (12, 4, 'ABBBBBBA'),
    (13, 4, 'ABBBBA'), (14, 5, 'ABBA'), (15, 4, 'A.AA'),
]
_SHORT_UP = _SHORT_DOWN[:7] + [
    (9, 3, 'ABBBCBBBBBBBBBBCBBBA'), (10, 3, 'ABBCBBBBBBBBBBBBCBBA'), (11, 4, 'ABBBBBCBBBBCBBBBBA'),
    (12, 4, 'ABBBCBBBBBBBBCBBBA'), (13, 4, 'AABBBBBABBABBBBBAA'), (14, 5, 'AABBABBBBBBABBAA'),
    (15, 6, 'A.AAABBBBAAA.A'), (16, 10, 'AAAAAA'),
]

_CROWN = [r for r in HAIR_FRONT if 3 <= r[0] <= 12]
_BOB_DOWN = _CROWN + [(y, x, 'ABBBA') for y in (13, 14, 15) for x in (3, 18)] + [
    (16, 3, 'ABBBBA'), (16, 17, 'ABBBBA'), (17, 4, 'AAAA'), (17, 18, 'AAAA')]
_BOB_SIDE = [r for r in SIDE_FRONT if 3 <= r[0] <= 13] + [
    (14, 4, 'ABCBBBA'), (15, 4, 'ABCBBBBA'), (16, 4, 'ABBBBBBA'), (17, 5, 'AAAAAA')]
_BOB_UP = [r for r in UP_HAIR if 3 <= r[0] <= 14] + [
    (15, 3, 'ABBBBCBBBBBBBBCBBBBA'), (16, 3, 'AABBBBBBBBBBBBBBBBAA'), (17, 5, 'AAAAAAAAAAAAAAAA')]

_TAIL_FRONT = [(10, 21, 'BBA'), (11, 21, 'BCBA'), (12, 21, 'ABCBA'), (13, 22, 'BCBA'), (14, 22, 'BCBA'),
               (15, 22, 'BCBA'), (16, 22, 'BBBA'), (17, 22, 'ABBA'), (18, 22, 'ABA'), (19, 21, 'ABA'),
               (20, 21, 'AA'), (21, 22, 'A')]
_TAIL_SIDE = [(9, 2, 'BBB'), (10, 1, 'BCBB'), (11, 0, 'BCCBB'), (12, 0, 'BCBBA'), (13, 0, 'BCBA'),
              (14, 0, 'BCBA'), (15, 0, 'BCBA'), (16, 0, 'BBBA'), (17, 0, 'ABBA'), (18, 0, 'ABBA'),
              (19, 1, 'ABA'), (20, 1, 'ABA'), (21, 2, 'AA'), (22, 3, 'A')]
_TAIL_UP = [(12, 10, 'RRRRRR'), (13, 10, 'ABCCBA'), (14, 9, 'ABCBBBBA'), (15, 9, 'ABCBBBBA'),
            (16, 9, 'ABCBBBBA'), (17, 9, 'ABBCBBBA'), (18, 9, 'ABBCBBBA'), (19, 10, 'ABCBBA'),
            (20, 10, 'ABBBBA'), (21, 11, 'ABBA'), (22, 11, 'A.A'), (23, 11, 'A')]


def _twin(rows):
    """Từ lọn phải suy ra cả hai bên (trục x = 12.5)."""
    return rows + [(y, 26 - x - len(run), run[::-1]) for y, x, run in rows]


_TWIN = _twin([(13, 21, 'RRR'), (14, 21, 'BCBA'), (15, 22, 'BCBA'), (16, 22, 'BCCBA'), (17, 22, 'BCBBA'),
               (18, 22, 'BCBBA'), (19, 22, 'ABCBA'), (20, 22, 'ABBBA'), (21, 23, 'ABBA'), (22, 23, 'ABA'),
               (23, 24, 'AA')])

_BUN = [(0, 11, 'BBBB'), (1, 10, 'BCCBBB'), (2, 9, 'BCDCBBBA'), (3, 10, 'RRRRRR')]

_CURLY_DOWN = [
    (1, 8, 'BBB..BBB'), (2, 6, 'BCCBBBCCBBBBB'), (3, 4, 'BBCDDCBBCDDCBBBBB'), (4, 3, 'BCCCCBBBCCCCBBBCCBBB'),
    (5, 2, 'BCDDBBBBBBBBBBBBCDDCBB'), (6, 2, 'BCCBBBBCCBBBBCCBBBCCBB'), (7, 1, 'BBBBBBCDDCBBBCDDCBBBBBBB'),
    (8, 1, 'ABCCBBBBBBBBBBBBBBBBCCBA'), (9, 1, 'ABBBBBBBBBBBBBBBBBBBBBBA'), (10, 2, 'ABBBBBA.BA..AB.ABBBBBA'),
    (11, 1, 'BBCBBA'), (11, 19, 'ABBCBB'), (12, 1, 'BCCBA'), (12, 20, 'ABCCB'), (13, 1, 'BBBBA'),
    (13, 20, 'ABBBB'), (14, 2, 'BCBA'), (14, 20, 'ABCB'), (15, 1, 'BBBBA'), (15, 20, 'ABBBB'),
    (16, 2, 'ABBA'), (16, 20, 'ABBA'), (17, 3, 'AA'), (17, 21, 'AA'),
]
_CURLY_SIDE = [r for r in _CURLY_DOWN if r[0] <= 9] + [
    (10, 1, 'BBCCBBBBBBBBA.AB'), (11, 2, 'BCCBBBBBBA'), (12, 1, 'BBBBBCCBA'), (13, 2, 'BCBBBBBA'),
    (14, 1, 'BBCCBBBA'), (15, 2, 'ABBBBA'), (16, 3, 'AA.AA'),
]
_CURLY_UP = [r for r in _CURLY_DOWN if r[0] <= 9] + [
    (10, 1, 'ABBCCBBBBCCBBBBCCBBBBBBA'), (11, 1, 'BBBBBBCCBBBBCCBBBBCCBBBB'),
    (12, 1, 'BCCBBBBBBBBBBBBBBBBBBCCB'), (13, 2, 'BBBBCCBBBCCBBBCCBBBBBB'),
    (14, 2, 'ABBBBBBBBBBBBBBBBBBBBA'), (15, 3, 'BBCCBBBBCCBBBBCCBBBB'), (16, 4, 'AAAA.AAAA.AAAA.AAA'),
]

_BALD_DOWN = [(11, 5, 'AB'), (11, 19, 'BA'), (12, 5, 'BB'), (12, 19, 'BB'), (13, 5, 'AB'), (13, 19, 'BA'),
              (14, 6, 'A'), (14, 19, 'A')]
# đầu trọc: nền da thay cho tóc
SKULL_DOWN = [(3, 9, 'SSSSSSSS'), (4, 7, 'SSeeSSSSSSSS'), (5, 6, 'SeSSSSSSSSSSSS'),
              *[(y, 5, 'S' * 16) for y in range(6, 11)], (11, 6, 'S' * 14), (12, 6, 'S' * 14),
              (13, 6, 'S' * 14), (14, 6, 'S' * 14), (15, 7, 'S' * 12), (16, 9, 's' * 8)]

HAIR = {
    'long': {'down': (HAIR_BACK, [r for r in HAIR_FRONT if r[0] >= 3]), 'right': (SIDE_BACK, SIDE_FRONT[3:]),
             'up': ([], [r for r in UP_HAIR if r[0] >= 3])},
    'short': {'down': ([], _SHORT_DOWN), 'right': ([], _SHORT_SIDE), 'up': ([], _SHORT_UP)},
    'bob': {'down': ([], _BOB_DOWN), 'right': ([], _BOB_SIDE), 'up': ([], _BOB_UP)},
    'pony': {'down': (_TAIL_FRONT, _SHORT_DOWN), 'right': (_TAIL_SIDE, _BOB_SIDE),
             'up': ([], _SHORT_UP + _TAIL_UP)},
    'twin': {'down': (_TWIN, _BOB_DOWN), 'right': (_TAIL_SIDE, _BOB_SIDE), 'up': ([], _BOB_UP + _TWIN)},
    'bun': {'down': ([], _BOB_DOWN[:-4] + _BUN), 'right': ([], _SHORT_SIDE[1:] + _BUN),
            'up': ([], _SHORT_UP[1:] + _BUN)},
    'curly': {'down': ([], _CURLY_DOWN), 'right': ([], _CURLY_SIDE), 'up': ([], _CURLY_UP)},
    'bald': {'down': ([], _BALD_DOWN), 'right': ([], [(11, 6, 'ABBA'), (12, 6, 'BBBA'), (13, 7, 'ABB')]),
             'up': ([], [(12, 5, 'BBBBBBBBBBBBBBBB'), (13, 5, 'ABBBBBBBBBBBBBBA'), (14, 6, 'AABBBBBBBBBBAA')])},
}

# ------------------------------------------------ mũ (dùng chung cho 3 hướng)
HATS = {
    'straw': [(1, 9, 'HHHHHHHH'), (2, 8, 'HIIHHHHHHH'), (3, 7, 'HIHHHHHHHHHH'), (4, 7, 'HHHHHHHHHHHH'),
              (5, 7, 'RRRRRRRRRRRR'), (6, 1, 'hHHHHIIIIHHHHHHHHHHHHHHh'), (7, 3, 'hhhhhhhhhhhhhhhhhhhh')],
    'cap': [(2, 8, 'HHHHHHHHHH'), (3, 6, 'HIIHHHHHHHHHHH'), (4, 5, 'HIHHHHHHHHHHHHHH'),
            (5, 5, 'HHHHHHHHHHHHHHHH'), (6, 5, 'HHHHHHHHHHHHHHHH'), (7, 5, 'hhhhhhhhhhhhhhhh')],
    'beanie': [(0, 11, 'FFFF'), (1, 10, 'FFFFFF'), (2, 8, 'HHHHHHHHHH'), (3, 6, 'HIIHHHHHHHHHHH'),
               (4, 5, 'HIHHHHHHHHHHHHHH'), (5, 4, 'HHHHHHHHHHHHHHHHHH'), (6, 4, 'HhHhHhHhHhHhHhHhHh'),
               (7, 4, 'HhHhHhHhHhHhHhHhHh')],
    'witch': [(-4, 17, 'HHH'), (-3, 15, 'HHHH'), (-2, 13, 'HHHHH'), (-1, 11, 'HIHHHH'), (0, 10, 'HIHHHHH'),
              (1, 9, 'HIHHHHHH'), (2, 8, 'HIHHHHHHHH'), (3, 7, 'HHHHHHHHHHHH'), (4, 7, 'YYYYYYYYYYYY'),
              (5, 6, 'HHHHHHHHHHHHHH'), (6, 0, 'hHHHHHHHHHHHHHHHHHHHHHHHHh'), (7, 2, 'hhhhhhhhhhhhhhhhhhhhhh')],
    'tophat': [(-3, 8, 'HHHHHHHHHH'), (-2, 8, 'HIHHHHHHHH'), (-1, 8, 'HIHHHHHHHH'), (0, 8, 'HIHHHHHHHH'),
               (1, 8, 'HHHHHHHHHH'), (2, 8, 'RRRRRRRRRR'), (3, 8, 'RRRRRRRRRR'), (4, 8, 'HHHHHHHHHH'),
               (5, 4, 'HHHHHHHHHHHHHHHHHH'), (6, 4, 'hhhhhhhhhhhhhhhhhh')],
    'chef': [(-3, 9, 'FFF..FFF'), (-2, 7, 'FFFFFFFFFFFF'), (-1, 6, 'FFFFFFFFFFFFFF'), (0, 6, 'FFFFwFFFFwFFFF'),
             (1, 7, 'FFFwFFFFwFFF'), (2, 8, 'FFwFFFFwFF'), (3, 8, 'FFFFFFFFFF'), (4, 8, 'wwwwwwwwww')],
}
CAP_BRIM = [(6, 18, 'HHHHH'), (7, 18, 'hhhhhhh')]

# ------------------------------------------------ râu, kính
BEARD = {
    'down': [(15, 7, 'BB........BB'), (16, 7, 'BBBBBBBBBBBB'), (17, 8, 'ABBBBBBBBA'), (18, 9, 'ABBBBBBA'),
             (19, 11, 'AAAA')],
    'right': [(15, 15, 'BBBB'), (16, 12, 'BBBBBBB'), (17, 12, 'ABBBBB'), (18, 13, 'ABBB')], 'up': [],
}
MUSTACHE = {'down': [(15, 9, 'BBBBBBBB'), (16, 8, 'BB'), (16, 16, 'BB')], 'right': [(15, 16, 'BBBB')], 'up': []}
GLASSES = {
    'down': [(11, 8, 'kkkk..kkkk'), (12, 8, 'k..kkkk..k'), (13, 8, 'k..k..k..k'), (14, 8, 'k..k..k..k'),
             (15, 8, 'kkkk..kkkk')],
    'right': [(11, 14, 'kkkk'), (12, 11, 'kkkk..k'), (13, 14, 'k..k'), (14, 14, 'k..k'), (15, 14, 'kkkk')],
    'up': [],
}

# ------------------------------------------------ đồ: (hàng, cột, pixel); 'front' thay thân dưới
PANTS = {
    'down': [(24, 8, 'tttttttttt'), (25, 8, 'VVVVVVVVVV'), (26, 8, 'VVVVvvVVVV'), (27, 8, 'VVVV..VVVV')],
    'right': [(24, 10, 'tttttttt'), (25, 10, 'VVVVVVVV'), (26, 10, 'VVVVVVVV'), (27, 10, 'VVVvvVVV')],
}
PANTS['up'] = PANTS['down']
ROBE = {
    'down': [(24, 7, 'VVVVVVVVVVVV'), (25, 7, 'VVVvVVVVvVVV'), (26, 6, 'VVVVvVVVVvVVVV'),
             (27, 6, 'VVVvVVVVVVvVVV'), (28, 5, 'VVVVvVVVVVVvVVVV'), (29, 5, 'VVVvVVVVVVVVvVVV'),
             (30, 5, 'YYYYYYYYYYYYYYYY'), (31, 5, 'vvvvvvvvvvvvvvvv')],
    'right': [(24, 9, 'VVVVVVVVVV'), (25, 9, 'VVVvVVVVVV'), (26, 8, 'VVVvVVVVvVVV'), (27, 8, 'VVVvVVVVvVVV'),
              (28, 8, 'VVVVvVVVVVVV'), (29, 7, 'VVVvVVVVVVVVVV'), (30, 7, 'YYYYYYYYYYYYYY'),
              (31, 7, 'vvvvvvvvvvvvvv')],
}
ROBE['up'] = ROBE['down']
APRON = {
    'down': [(20, 11, 'w..w'), (21, 10, 'FFFFFF'), *[(y, 10, 'FFFFFF') for y in range(22, 27)],
             (23, 8, 'wwFFFFFFww'), (27, 10, 'wwwwww')],
    'right': [(21, 15, 'FF'), *[(y, 15, 'FFF') for y in range(22, 27)], (23, 10, 'wwwwwFFF'), (27, 15, 'www')],
    'up': [(23, 9, 'wwwwwwww'), (24, 12, 'FF'), (25, 11, 'w..w')],
}
OVERALLS = {
    'down': [(19, 9, 'V......V'), (20, 9, 'Y......Y'), (21, 9, 'VVVVVVVV'), (22, 9, 'VVVVVVVV'),
             (23, 9, 'VVvvvvVV')],
    'right': [(19, 14, 'V'), (20, 14, 'Y'), (21, 12, 'VVVV'), (22, 11, 'VVVVVV'), (23, 10, 'VVVVVVVV')],
    'up': [(19, 9, 'V......V'), (20, 10, 'V....V'), (21, 11, 'VVVV'), (22, 9, 'VVVVVVVV'), (23, 9, 'VVVVVVVV')],
}
