#!/usr/bin/env python3
"""Vẽ thử nhân vật chính theo kiểu chibi mảng phẳng, đặt từng pixel.

Chạy từ thư mục gốc dự án:  python3 scripts/hero_style_test.py
"""
from PIL import Image, ImageDraw

from base import item_icon, outlined, rgb

INK = rgb('17111c')
PAL = {k: rgb(v) for k, v in {
    'A': '211c2e', 'B': '39324a', 'C': '584d72', 'D': '8c7fb0', 'S': 'fbd6b6', 's': 'e5a98c', 'E': '43202c', 'e': 'ffffff',
    'P': 'f09d94', 'W': 'f8f1e6', 'w': 'd5c5ba', 'V': '54465e', 'v': '382e42', 'R': 'b9495c',
    'G': '7d4a50', 'g': '5c343c', 'Y': 'ecc45c', 'F': 'f4ece2', 'T': '75595c', 't': '503b43',
}.items()}

# Tóc chia lớp: sau lưng -> quần áo -> mặt -> mái và hai lọn trước. Mỗi mục là (hàng, cột, pixel).
HAIR_BACK = [
    (8, 3, 'AAAAAAAAAAAAAAAAAAAA'), (9, 3, 'AAAAAAAAAAAAAAAAAAAA'), (10, 2, 'AAAAAAAAAAAAAAAAAAAAAA'),
    (11, 2, 'ABAAAAAAAAAAAAAAAAAABA'), (12, 2, 'ABAAAAAAAAAAAAAAAAAABA'), (13, 2, 'ABBAAAAAAAAAAAAAAABBAA'),
    (14, 2, 'ABBAAAAAAAAAAAAAAABBAA'), (15, 2, 'AABAAAAAAAAAAAAAAABAAA'), (16, 2, 'AABBAAAAAAAAAAAAABBAAA'),
    (17, 2, 'ABBAAAAAAAAAAAAAAABBAA'), (18, 1, 'AABBAAAAAAAAAAAAAAAABBAA'), (19, 1, 'ABCBAAAAAAAAAAAAAAAABCBA'),
    (20, 1, 'ABCBAAAAAAAAAAAAAAAABCBA'), (21, 1, 'ABCBAAAAAAAAAAAAAAAABCBA'), (22, 1, 'ABBBAAAAAAAAAAAAAAABBBAA'),
    (23, 1, 'AABBAAAAAAAAAAAAAAABBAAA'), (24, 1, 'ABBBAAA'), (24, 18, 'AAABBBAA'),
    (25, 0, 'AABBAA'), (25, 20, 'AABBAAA'), (26, 0, 'ABA'), (26, 3, 'AA'), (26, 21, 'AA'), (26, 24, 'ABAA'),
    (27, 0, 'A'), (27, 4, 'A'), (27, 22, 'A'), (27, 26, 'AA'),
]
FACE = [
    (9, 7, 'SSSSSSSSSSSS'), (10, 7, 'SSSSSSSSSSSS'), (11, 7, 'SSSSSSSSSSSS'),
    (12, 7, 'SSEESSSSEESS'), (13, 7, 'SSeESSSSeESS'), (14, 7, 'SPEESSSSEEPS'),
    (15, 8, 'PPSSssSSPP'), (16, 9, 'sSSSSSSs'),
]
HAIR_FRONT = [
    (0, 13, 'BB'), (1, 12, 'BC'), (2, 12, 'B'),
    (3, 9, 'BBBBBBBB'),
    (4, 7, 'BBCCCCCCBBBB'),
    (5, 6, 'BCCDDCCBBBCCBB'),
    (6, 5, 'BCDDCBBBBBBBCDCB'),
    (7, 4, 'BCDCBBBBBBBBBBCDCB'),
    (8, 4, 'BCBBBCCCBBBBCCBBCB'),
    (9, 3, 'ABBBCDDCBBBABCDDCBBA'),
    (10, 3, 'ABBCCBBBBBA.ABBBCCBA'),
    (11, 3, 'ABBBBBBAA...AABABBBA'),
    (12, 3, 'ABBBA.A.......A.ABBA'),
    (13, 3, 'ABBBA'), (13, 18, 'ABBBA'),
    (14, 3, 'ABCA'), (14, 19, 'ACBA'),
    (15, 3, 'ABCBA'), (15, 18, 'ABCBA'),
    (16, 3, 'ABCBA'), (16, 18, 'ABCBA'),
    (17, 3, 'ACBBA'), (17, 18, 'ABBCA'),
    (18, 3, 'ACDBA'), (18, 18, 'ABDCA'),
    (19, 4, 'ACBA'), (19, 18, 'ABCA'),
    (20, 4, 'ABCA'), (20, 19, 'ACA'),
    (21, 5, 'ABA'), (21, 19, 'ABA'),
    (22, 5, 'AA'), (22, 20, 'BA'),
    (23, 6, 'A'), (23, 20, 'AB'),
    (24, 21, 'A'),
]
CLOTHES_ROW = 17
CLOTHES = '''
........WWWssssWWW.....
.......WWWWWRRWWWWW....
.......WWVVWRRWVVWW....
.......WwVVVWWVVVwW....
.......w.VVVVVVVV.w....
.........VVVVVVVV......
........vvvvvvvvvv.....
.......VVVVVVVVVVVV...
.......VVVvVVVVvVVV..
......VVVvVVVVVVvVVV
......vvvvvvvvvvvvvv
.........SSs..SSs
........FFFF..FFFF
........TTTt..TTTt
........TTYt..TTYt
........TTTt..TTTt
.......TTTTt..TTTTt
.......tttt....tttt
'''

# tay trái buông (x, hàng, pixel); tay phải lật đối xứng
ARM_DOWN = [(6, 16, 'WW'), (5, 17, 'WWw'), (5, 18, 'WWw'), (4, 19, 'WWWw'), (4, 20, 'WWw'), (4, 21, 'YYY'),
            (4, 22, 'GGg'), (4, 23, 'GGg'), (5, 24, 'gg')]
# tay trái giơ đỡ đồ trên đầu
ARM_UP = [(3, 1, 'GG'), (2, 2, 'GGGg'), (2, 3, 'GGg'), (2, 4, 'YYY'), (1, 5, 'WWw'), (1, 6, 'WWw'),
          (1, 7, 'WWw'), (1, 8, 'WWw'), (1, 9, 'WWw'), (1, 10, 'WWw'), (1, 11, 'WWw'), (2, 12, 'WWw'),
          (2, 13, 'WWw'), (3, 14, 'WWw'), (3, 15, 'WWWw'), (4, 16, 'WWWW'), (5, 17, 'WWw')]

W, H, TOP, LEFT = 32, 48, 11, 3
CENTRE = 25  # cột x đối xứng với cột CENTRE - x


def arms(rows):
    layer = Image.new('RGBA', (W, H))
    px = layer.load()
    for x, y, run in rows:
        for i, ch in enumerate(run):
            for col in (x + i, CENTRE - x - i):
                px[col + LEFT, y + 2 + TOP] = PAL[ch]
    return layer


def spans(px, rows):
    for y, x, run in rows:
        for i, ch in enumerate(run):
            if ch != '.':
                px[x + i + LEFT, y + TOP] = PAL[ch]


def body():
    layer = Image.new('RGBA', (W, H))
    px = layer.load()
    spans(px, HAIR_BACK)
    spans(px, [(CLOTHES_ROW + y, 0, row) for y, row in enumerate(CLOTHES.strip('\n').split('\n'))])
    spans(px, FACE)
    spans(px, HAIR_FRONT)
    return layer


def pose(arm_rows, outline, item=None, inner=True):
    img = body()
    if outline:
        img = outlined(img, INK)
    limb = arms(arm_rows)
    img.alpha_composite(outlined(limb, INK if outline else PAL['A']) if inner else limb)
    if item:
        img.alpha_composite(item_icon(item), (LEFT + 5, 1))
    return img
