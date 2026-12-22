"""Tay, dụng cụ và các động tác (đứng/đi, bê đồ, cuốc, chặt). Lưới pixel dùng màu khoá của compose.REF."""
from PIL import Image

from base import INK, outlined, rgb

# tay trái buông và tay trái giơ lên, nhìn từ trước: (cột, hàng, pixel); tay phải lật quanh trục CENTRE
CENTRE = 25
HANG = [(6, 16, 'WW'), (5, 17, 'WWw'), (5, 18, 'WWw'), (4, 19, 'WWWw'), (4, 20, 'WWw'), (4, 21, 'YYY'), (4, 22, 'GGg'), (4, 23, 'GGg'), (5, 24, 'gg')]
RAISE = [(3, 1, 'GG'), (2, 2, 'GGGg'), (2, 3, 'GGg'), (2, 4, 'YYY'), (1, 5, 'WWw'), (1, 6, 'WWw'), (1, 7, 'WWw'), (1, 8, 'WWw'), (1, 9, 'WWw'), (1, 10, 'WWw'), (1, 11, 'WWw'), (2, 12, 'WWw'), (2, 13, 'WWw'), (3, 14, 'WWw'), (3, 15, 'WWWw'), (4, 16, 'WWWW'), (5, 17, 'WWw')]

PALETTE = {
    'K': '151b24', 'W': 'f4f3f0', 'w': 'c4c6cc', 'S': 'f6d6c8', 's': 'd9a89c',
    'H': '6b4226', 'h': 'a8713f', 'G': 'a8713f', 'M': '8d9aa6', 'm': 'e4ebf0', 'd': '5c6773',
}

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


def mirror(tool):
    grid, grip = tool
    rows = grid.strip('\n').split('\n')
    return '\n'.join(r[::-1] for r in rows), (len(rows[0]) - 1 - grip[0], grip[1])


HOE_UPBACK = mirror(HOE_UPFWD)
AXE_UPBACK = mirror(AXE_UPFWD)
AXE_BACK = mirror(AXE_FWD)

# ---------------- tay vung (nhìn sang phải): (lưới, vai, bàn tay) ----------------
A_FWD = (('WWWWYGG', 'wwwwYGg'), (0, 0), (5, 0))
A_DOWN = (('WW....', 'WWW...', '.wWW..', '..wWY.', '...YGG', '....Gg'), (0, 0), (4, 4))
A_UPFWD = (('....GG', '...YGg', '..WWY.', '.WWw..', 'WWw...', 'Ww....'), (0, 5), (4, 1))
A_UP = (('GG', 'Gg', 'YY', 'WW', 'WW', 'Ww'), (0, 5), (0, 0))
# cặp tay nhìn trước (bản trái, bản phải lật lại): (lưới, góc trên trái)
F_MID = (('WW.....', 'WWW....', '.WWWY..', '..wwYGG', '.....Gg'), (7, 19))
F_HIGH = (('.....GG', '...YYGg', 'WWWWw..', 'WWww...'), (7, 17))
F_LOW = (('WW....', 'WW....', 'WWW...', '.wWW..', '..wYGG', '...GGg'), (7, 20))


SIDE_SWING = {
    'hoe': [(A_FWD, HOE_UPFWD), (A_UPFWD, HOE_UPFWD), (A_UP, HOE_UPBACK),
            (A_UPFWD, HOE_UPFWD), (A_DOWN, HOE_DOWNFWD), (A_DOWN, HOE_DOWNFWD)],
    'chop': [(A_FWD, AXE_UPFWD), (A_UPFWD, AXE_UPBACK), (A_UP, AXE_UPBACK),
             (A_UPFWD, AXE_UPFWD), (A_FWD, AXE_FWD), (A_FWD, AXE_FWD)],
}
# nhìn trước: (cặp tay, điểm cầm, dụng cụ)
DOWN_SWING = {
    'hoe': [(F_MID, (14, 23), HOE_UPFWD), (F_HIGH, (15, 21), HOE_UPFWD),
            (F_HIGH, (17, 18), HOE_UPFWD), (F_MID, (14, 22), HOE_FWD),
            (F_LOW, (12, 25), HOE_DOWN), (F_LOW, (12, 25), HOE_DOWN)],
    'chop': [(F_MID, (14, 23), AXE_UPFWD), (F_HIGH, (15, 21), AXE_UPFWD),
             (F_HIGH, (17, 18), AXE_UPFWD), (F_MID, (14, 22), AXE_FWD),
             (F_LOW, (12, 25), AXE_DOWNFWD), (F_LOW, (12, 25), AXE_DOWNFWD)],
}
UP_SWING = {
    'hoe': [(A_FWD, HOE_UPFWD), (A_UPFWD, HOE_UPFWD), (A_UP, HOE_UPFWD),
            (A_UPFWD, HOE_UPFWD), (A_FWD, HOE_FWD), (A_FWD, HOE_FWD)],
    'chop': [(A_FWD, AXE_FWD), (A_DOWN, AXE_DOWNFWD), (A_FWD, AXE_FWD),
             (A_UPFWD, AXE_UPFWD), (A_UPFWD, AXE_UPFWD), (A_UPFWD, AXE_UPFWD)],
}
# tay giơ đỡ đồ, nhìn ngang: một tay sau gáy, không che mặt
SIDE_RAISE = [(10, 3, 'GG'), (9, 4, 'GGGg'), (9, 5, 'GGg'), (9, 6, 'YYY')] + \
    [(9, y, 'WWw') for y in range(7, 14)] + [(10, 14, 'WWw'), (10, 15, 'WWw'), (11, 16, 'WWw'),
                                            (11, 17, 'WWWw'), (12, 18, 'WW')]
FAR_HAND = [(18, 3, 'GG'), (17, 4, 'GGGg'), (17, 5, 'GGg'), (17, 6, 'YYY'), (17, 7, 'WWw'), (17, 8, 'WWw')]


def stamp_tool(img, held, pos):
    from compose import LEFT, TOP
    grid, grip = held
    px = img.load()
    for j, row in enumerate(grid.strip('\n').split('\n')):
        for i, ch in enumerate(row):
            if ch != '.':
                px[LEFT + pos[0] - grip[0] + i, TOP + pos[1] - grip[1] + j] = rgb(PALETTE[ch])


def rows_of(grid, x, y):
    return [(y + j, x, row) for j, row in enumerate(grid)]


def hanging_arms(c, direction, step, breathe=0):
    from compose import blank, limb, paint, recolor, arm_colours
    swing_by = {1: 1, 3: -1}.get(step, 0)
    bob = (-1 if step % 2 else 0) + breathe
    if direction == 'right':
        x = 12
        rows = [(18, x, 'WW')] + [(y, x + (swing_by if y > 20 else 0), 'WWw') for y in range(19, 23)]
        x += swing_by * 2
        rows += [(23, x, 'YYY'), (24, x, 'GGg'), (25, x, 'GGg')]
        return limb(c, rows, dy=bob)
    img = blank()
    for side, s in ((0, swing_by), (1, -swing_by)):
        rows = [(y + 2 + s if y > 18 else y + 2, x, run) for x, y, run in HANG]
        if s > 0:  # kéo dài ống tay để không hở hàng ở khuỷu
            rows += [(y + 2, x, run) for x, y, run in HANG if y == 19]
        if side:
            rows = [(y, CENTRE - x - len(run) + 1, run[::-1]) for y, x, run in rows]
        img.alpha_composite(recolor(outlined(paint(blank(), rows, dy=bob), INK), arm_colours(c)))
    return img


def carry(c, base, direction, step):
    """Hai tay giơ đỡ vật trên đầu."""
    from compose import limb, stack
    bob = -1 if step % 2 else 0
    if direction == 'right':
        far = limb(c, [(y, x, run) for x, y, run in FAR_HAND], dy=bob)
        near = limb(c, [(y, x, run) for x, y, run in SIDE_RAISE], dy=bob)
        return stack(far, base, near)
    arms = limb(c, [(y + 2, x, run) for x, y, run in RAISE], flip=CENTRE, dy=bob)
    return stack(arms, base) if direction == 'up' else stack(base, arms)


def particles(img, kind, x, y, phase):
    from compose import CELL, LEFT, TOP
    cols = ['6b4a36', '8d6a4f', 'b08a68'] if kind == 'hoe' else ['b88352', 'e0b37c', '8a5a35']
    px = img.load()
    spread = 3 + phase * 3
    for i, (dx, dy) in enumerate(((-1, -.4), (-.6, -1), (.1, -1.2), (.7, -.9), (1.1, -.3), (-1.2, .1))):
        cx, cy = int(LEFT + x + dx * spread), int(TOP + y + dy * spread + phase * phase)
        for ox in range(1 + i % 2):
            for oy in range(1 + i % 2):
                px[min(cx + ox, CELL - 1), min(cy + oy, CELL - 1)] = rgb(cols[i % 3])


def swing(c, base, kind, direction, i):
    """Khung vung cuốc/rìu thứ i (0..5); hai khung cuối là lúc chạm đất, có bụi."""
    from compose import blank, limb, stack
    img = blank()
    sink = 1 if i >= 4 else 0
    if direction == 'down':
        (grid, (x, y)), grip, held = DOWN_SWING[kind][i]
        img.alpha_composite(base)
        stamp_tool(img, held, (grip[0], grip[1] + sink))
        img.alpha_composite(limb(c, rows_of(grid, x, y), flip=CENTRE, dy=sink))
        impact = (14, 32)
    else:
        (grid, root, hand), held = (SIDE_SWING if direction == 'right' else UP_SWING)[kind][i]
        shoulder = (13, 19 + sink) if direction == 'right' else (21, 20 + sink)
        origin = (shoulder[0] - root[0], shoulder[1] - root[1])
        grip = (origin[0] + hand[0] + 1, origin[1] + hand[1])
        holding = blank()
        stamp_tool(holding, held, grip)
        arm = limb(c, rows_of(grid, *origin))
        img = stack(base, holding, arm) if direction == 'right' else stack(holding, arm, base)
        impact = (grip[0] + 11, min(32, grip[1] + 9))
    if i >= 4:
        particles(img, kind, *impact, i - 4)
    return img
