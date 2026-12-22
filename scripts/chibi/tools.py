"""Tay và dụng cụ của nhân vật chính, vẽ tay từng pixel (hướng nhìn sang phải).

'.' = trong suốt, G = điểm cầm (tô như cán), toạ độ khung tính theo ô 48x47 gốc.
"""

PALETTE = {
    'K': '151b24', 'W': 'f4f3f0', 'w': 'c4c6cc', 'S': 'f6d6c8', 's': 'd9a89c',
    'H': '6b4226', 'h': 'a8713f', 'G': 'a8713f', 'M': '8d9aa6', 'm': 'e4ebf0', 'd': '5c6773',
}

# ---------------- tay: (lưới, vai trong lưới, bàn tay trong lưới) ----------------
ARM_FWD = ('''
KKKKKK.
WWWwSSK
wwwwSsK
KKKKKK.
''', (0, 1), (5, 1))

ARM_DOWN = ('''
KK....
WWK...
wWWK..
.wWSSK
..KSsK
...KK.
''', (0, 1), (4, 3))

ARM_UPFWD = ('''
...KK.
..KSSK
.KWSsK
KWWKK.
WWwK..
wwK...
''', (1, 4), (3, 2))

ARM_UP = ('''
.KKK.
KSSsK
KSSsK
KWWwK
KWWwK
.WWw.
''', (2, 5), (2, 1))

# hai tay chụm trước ngực (nhìn từ trước)
FRONT_MID = ('''
KK......KK
WWK....KWW
KWWKKKKWWK
.KwWSSWwK.
..KKSsKK..
....KK....
''', (19, 25))
FRONT_HIGH = ('''
...KKKK...
..KSSSSK..
.KWWSsWWK.
KWWKKKKWWK
WWK....KWW
KK......KK
''', (20, 22))
FRONT_LOW = ('''
KK......KK
WWK....KWW
KWWK..KWWK
.KWWKKWWK.
..KwSSwK..
...KSsK...
....KK....
''', (20, 26))
FRONT_SIDE = ('''
KK.........
WWKKKKKKK..
wWWWWWWWSSK
.wwwwwwwSsK
..KKKKKKKK.
''', (21, 25))

# tay giơ đỡ đồ: vẽ sau thân, chỉ lộ bàn tay và ống tay sát mép tóc (bản trái; bản phải lật lại)
CARRY_ARM = ('''
..KKK.
.KSSSK
.KSSsK
.KWWwK
KWWwK.
KWwK..
KWwK..
KWwK..
KWwK..
.KK...
''', (3, 2))

# ---------------- dụng cụ: (lưới, điểm cầm) ----------------
HOE_UP = ('''
.KKKKKKKK.
KmmmmmmmMK
KMMMMMMMMK
.KhKKKKddK
.KhK..KddK
.KhK...KK.
.KhK......
.KhK......
.KhK......
.KhK......
.KhK......
.KhK......
.KGK......
.KhK......
.KhK......
.KKK......
''', (2, 12))

HOE_UPFWD = ('''
.........KK....
........KmmK...
........KmMMK..
.........KmMMK.
.........KhMMK.
........KhKKMMK
.......KhK..KdK
......KhK....K.
.....KhK.......
....KhK........
...KhK.........
..KGK..........
.KhK...........
KhK............
.K.............
''', (3, 11))

HOE_FWD = ('''
KKKKKKKKKKKKKKK.
HhhGhhhhhhhhmmmK
HHHHHHHHHHHHmMMK
KKKKKKKKKKKKMMMK
...........KMMK.
...........KddK.
............KK..
''', (3, 1))

HOE_DOWNFWD = ('''
.K.............
KhK............
.KhK...........
..KGK..........
...KhK.........
....KhK........
.....KhK.......
......KhK......
.......KhK.....
........KhKK...
.........KhmmK.
.......KKKKmMMK
......KdMMMMMK.
.......KKKKKK..
''', (3, 3))

HOE_DOWN = ('''
.KKK......
.KhK......
.KhK......
.KGK......
.KhK......
.KhK......
.KhK......
.KhK......
.KhK......
.KhK......
.KhKKKKKK.
.KmmmmmmMK
.KMMMMMMMK
.KKKKKKddK
......KddK
.......KK.
''', (2, 3))

AXE_UP = ('''
.KKKKK....
.KhmmmKK..
.KhMMMmmK.
.KhMMMMMmK
.KhMMMMMmK
.KhMMMMmK.
.KhdddKK..
.KhKKK....
.KhK......
.KhK......
.KhK......
.KhK......
.KGK......
.KhK......
.KhK......
.KKK......
''', (2, 12))

AXE_UPFWD = ('''
........KK.....
.......KmmKK...
......KmMMmmK..
.....KmMMMMMmK.
......KMMMMMMmK
......KhKMMMmK.
.....KhKKdMMK..
....KhK..KKK...
...KhK.........
..KhK..........
.KGK...........
KhK............
.K.............
''', (2, 10))

AXE_FWD = ('''
..........KKKKK.
.........KhMMmmK
KKKKKKKKKKhMMMmK
HhhGhhhhhhhMMMmK
HHHHHHHHHHhMMMmK
KKKKKKKKKdMMMMmK
.........KKKKKK.
''', (3, 3))

AXE_DOWNFWD = ('''
.K.............
KhK............
.KhK...........
..KGK..........
...KhK.........
....KhK........
.....KhK..KK...
......KhKKMmK..
.......KhMMMmK.
......KKMhMMMmK
.....KdMMMhMmK.
......KdMMMKK..
.......KKKK....
''', (3, 3))


def mirror(tool):
    grid, grip = tool
    rows = grid.strip('\n').split('\n')
    return '\n'.join(r[::-1] for r in rows), (len(rows[0]) - 1 - grip[0], grip[1])


HOE_UPBACK = mirror(HOE_UPFWD)
AXE_UPBACK = mirror(AXE_UPFWD)
AXE_BACK = mirror(AXE_FWD)

# ---------------- khung vung ----------------
# nhìn ngang: (tay, vai, dụng cụ, lún, bụi)
SIDE = {
    'hoe': [(ARM_FWD, (23, 27), HOE_UPFWD, 0, None), (ARM_UPFWD, (24, 27), HOE_UPBACK, 0, None),
            (ARM_UP, (23, 26), HOE_UPBACK, -1, None), (ARM_UPFWD, (24, 27), HOE_FWD, 0, None),
            (ARM_DOWN, (24, 27), HOE_DOWNFWD, 1, 0), (ARM_DOWN, (24, 27), HOE_DOWNFWD, 1, 1)],
    'chop': [(ARM_FWD, (23, 27), AXE_UPFWD, 0, None), (ARM_UPFWD, (22, 27), AXE_UPBACK, 0, None),
             (ARM_UP, (22, 27), AXE_BACK, -1, None), (ARM_UPFWD, (24, 27), AXE_UPFWD, 0, None),
             (ARM_FWD, (24, 27), AXE_FWD, 1, 0), (ARM_FWD, (24, 27), AXE_FWD, 0, 1)],
}
# nhìn trước: (cặp tay, điểm cầm, dụng cụ, lún, bụi)
DOWN = {
    'hoe': [(FRONT_MID, (26, 28), HOE_UPFWD, 0, None), (FRONT_HIGH, (28, 24), HOE_UPFWD, 0, None),
            (FRONT_HIGH, (26, 23), HOE_UPFWD, -1, None), (FRONT_MID, (26, 28), HOE_FWD, 0, None),
            (FRONT_LOW, (25, 31), HOE_DOWN, 1, 0), (FRONT_LOW, (25, 31), HOE_DOWN, 1, 1)],
    'chop': [(FRONT_MID, (26, 28), AXE_UPFWD, 0, None), (FRONT_SIDE, (31, 27), AXE_UPFWD, 0, None),
             (FRONT_SIDE, (31, 27), AXE_UP, -1, None), (FRONT_SIDE, (31, 27), AXE_FWD, 0, None),
             (FRONT_LOW, (25, 31), AXE_DOWNFWD, 1, 0), (FRONT_LOW, (25, 31), AXE_DOWNFWD, 0, 1)],
}
# nhìn sau (tất cả nằm sau thân): (tay phải, vai, dụng cụ, lún, bụi)
UP = {
    'hoe': [(ARM_FWD, (30, 28), HOE_UPFWD, 0, None), (ARM_UPFWD, (32, 27), HOE_UPFWD, 0, None),
            (ARM_UPFWD, (32, 26), HOE_UP, -1, None), (ARM_UPFWD, (32, 27), HOE_UPFWD, 0, None),
            (ARM_FWD, (31, 27), HOE_FWD, 1, 0), (ARM_FWD, (31, 27), HOE_FWD, 1, 1)],
    'chop': [(ARM_FWD, (30, 28), AXE_FWD, 0, None), (ARM_DOWN, (31, 29), AXE_DOWNFWD, 0, None),
             (ARM_FWD, (31, 29), AXE_FWD, -1, None), (ARM_UPFWD, (32, 27), AXE_UP, 0, None),
             (ARM_UPFWD, (32, 26), AXE_UPFWD, 1, 0), (ARM_UPFWD, (32, 26), AXE_UPFWD, 0, 1)],
}
