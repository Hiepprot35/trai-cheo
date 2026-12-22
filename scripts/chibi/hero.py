#!/usr/bin/env python3
"""Bộ động tác nhân vật chính kiểu chibi mảng phẳng: đứng, đi, cuốc, chặt, bê đồ.

Chạy từ thư mục gốc dự án:  python3 scripts/gen_hero_v2.py
Hướng trước lấy nét vẽ từ hero_style_test.py; hướng ngang và sau vẽ ở đây.
"""
from PIL import Image

import front
import tools
from base import item_icon, outlined, rgb

CELL, LEFT, TOP = 56, 15, 17          # chân chạm đáy ở y = TOP + 33
INK, PAL = front.INK, front.PAL
DIRS = ('down', 'left', 'right', 'up')

# ---------------- hướng ngang (nhìn sang phải): (hàng, cột, pixel) ----------------
SIDE_BACK = [
    (8, 5, 'AAAAAAAAAAAAA'), (9, 4, 'ABAAAAAAAAAAA'), (10, 4, 'ABAAAAAAAAAA'), (11, 4, 'ABBAAAAAAAA'),
    (12, 4, 'ABBAAAAAAAA'), (13, 4, 'ABBAAAAAAA'), (14, 4, 'AABAAAAAAA'), (15, 3, 'AABBAAAAAAA'),
    (16, 3, 'ABBAAAAAAAA'), (17, 3, 'ABCBAAAAAAA'), (18, 3, 'ABCBAAAAAAA'), (19, 3, 'ABCBAAAAAA'),
    (20, 2, 'AABCBAAAAAA'), (21, 2, 'ABCBBAAAAAA'), (22, 2, 'ABBBAAAAAA'), (23, 1, 'AABBAAAAAA'),
    (24, 1, 'ABBBAAABA'), (25, 0, 'AABBAAAA'), (26, 0, 'ABA'), (26, 4, 'AA'), (27, 0, 'A'), (27, 5, 'A'),
]
SIDE_FACE = [
    (9, 11, 'SSSSSSSS'), (10, 11, 'SSSSSSSS'), (11, 11, 'SSSSSSSS'), (12, 11, 'SSSSEESS'),
    (13, 11, 'SSSSeESS'), (14, 11, 'SSSPEESSS'), (15, 11, 'SSPPSSSS'), (16, 12, 'sSSSSs'),
]
SIDE_FRONT = [
    (0, 12, 'BB'), (1, 11, 'BC'), (2, 11, 'B'),
    (3, 9, 'BBBBBBB'), (4, 7, 'BBCCCCCBBBB'), (5, 6, 'BCCDDCCBBBCCB'), (6, 5, 'BCDDCBBBBBBBCCB'),
    (7, 5, 'BCDCBBBBBBBBBCDB'), (8, 4, 'BCBBBCCCBBBBBCCBB'), (9, 4, 'ABBBCDDCBBBBBBBBB'),
    (10, 4, 'ABBCCBBBBBBA.ABBA'), (11, 4, 'ABBBBBBBBA....ABA'), (12, 4, 'ABBBBBBBA......A'),
    (13, 4, 'ABBBBBBA'), (14, 4, 'ABCBBBA'), (15, 4, 'ABCBBBA'), (16, 4, 'ABCBBA'), (17, 5, 'ABCBA'),
    (18, 5, 'ABCA'), (19, 6, 'ABA'), (20, 6, 'AA'), (21, 7, 'A'),
]
SIDE_TORSO = [
    (17, 11, 'WWWsss'), (18, 10, 'WWWWWRR'), (19, 10, 'WWVVVWR'), (20, 10, 'VVVVVVV'), (21, 10, 'VVVVVVV'),
    (22, 10, 'VVVVVVV'), (23, 10, 'vvvvvvvv'), (24, 9, 'VVVVVVVVVV'), (25, 9, 'VVVvVVVVVV'),
    (26, 8, 'VVVvVVVVvVVV'), (27, 8, 'vvvvvvvvvvvv'),
]
SIDE_LEG = ('SSs', 'FFFF', 'TTTt', 'TTYt', 'TTTTt', 'tttttt')

# ---------------- sau lưng ----------------
UP_HAIR = [r for r in front.HAIR_FRONT if r[0] <= 8] + [
    (9, 3, 'ABBBCDDCBBBBBCDDCBBA'), (10, 3, 'ABBCCBBBBBBBBBBCCBBA'), (11, 3, 'ABBBBBBBBBBBBBBBBBBA'),
    (12, 3, 'ABBBBBBBBBBBBBBBBBBA'), (13, 3, 'ABBBBCBBBBBBBBCBBBBA'), (14, 3, 'ABBBBCBBBABBBBCBBBBA'),
    (15, 3, 'ABBBCBBBBABBBBBCBBBA'), (16, 3, 'ABBBCBBBBABBBBBCBBBA'), (17, 2, 'AABBBCBBBABBBBABBBCBBA'),
    (18, 2, 'ABBCBBABBABBBBABBBCBBA'), (19, 1, 'AABCBBBABBABBBBABBABBCBA'), (20, 1, 'ABCBBBBABBABBBBABBABBBCA'),
    (21, 1, 'ABCBBABBBBABBCBABBABBBCA'), (22, 1, 'ABBBBABBBCABBCBACBABBBBA'), (23, 1, 'AABBAABBBCABBBBACBAABBAA'),
    (24, 1, 'ABBBAAABBBBABBBBBAAABBBA'), (25, 0, 'AABBAA..AABBABBAA...AABBAA'), (26, 0, 'ABA'), (26, 3, 'AA'),
    (26, 11, 'AA..A'), (26, 21, 'AA'), (26, 24, 'ABAA'), (27, 0, 'A'), (27, 4, 'A'), (27, 22, 'A'), (27, 26, 'AA'),
]
FRONT_TORSO = [(front.CLOTHES_ROW + y, 0, row) for y, row in
               enumerate(front.CLOTHES.strip('\n').split('\n')[:11])]
FRONT_LEG = ('.SSs.', 'FFFF', 'TTTt', 'TTYt', 'TTTt', 'tttt')

# ---------------- tay vung (nhìn sang phải): (lưới, vai, bàn tay) ----------------
A_FWD = (('WWWWYGG', 'wwwwYGg'), (0, 0), (5, 0))
A_DOWN = (('WW....', 'WWW...', '.wWW..', '..wWY.', '...YGG', '....Gg'), (0, 0), (4, 4))
A_UPFWD = (('....GG', '...YGg', '..WWY.', '.WWw..', 'WWw...', 'Ww....'), (0, 5), (4, 1))
A_UP = (('GG', 'Gg', 'YY', 'WW', 'WW', 'Ww'), (0, 5), (0, 0))
# cặp tay nhìn trước (bản trái, bản phải lật lại): (lưới, góc trên trái)
F_MID = (('WW.....', 'WWW....', '.WWWY..', '..wwYGG', '.....Gg'), (7, 19))
F_HIGH = (('.....GG', '...YYGg', 'WWWWw..', 'WWww...'), (7, 17))
F_LOW = (('WW....', 'WW....', 'WWW...', '.wWW..', '..wYGG', '...GGg'), (7, 20))


def mirrored_hoe_fwd():
    return tools.mirror(tools.HOE_FWD)


SIDE_SWING = {
    'hoe': [(A_FWD, tools.HOE_UPFWD), (A_UPFWD, tools.HOE_UPFWD), (A_UP, tools.HOE_UPBACK),
            (A_UPFWD, tools.HOE_UPFWD), (A_DOWN, tools.HOE_DOWNFWD), (A_DOWN, tools.HOE_DOWNFWD)],
    'chop': [(A_FWD, tools.AXE_UPFWD), (A_UPFWD, tools.AXE_UPBACK), (A_UP, tools.AXE_UPBACK),
             (A_UPFWD, tools.AXE_UPFWD), (A_FWD, tools.AXE_FWD), (A_FWD, tools.AXE_FWD)],
}
# nhìn trước: (cặp tay, điểm cầm, dụng cụ)
DOWN_SWING = {
    'hoe': [(F_MID, (14, 23), tools.HOE_UPFWD), (F_HIGH, (15, 21), tools.HOE_UPFWD),
            (F_HIGH, (17, 18), tools.HOE_UPFWD), (F_MID, (14, 22), tools.HOE_FWD),
            (F_LOW, (12, 25), tools.HOE_DOWN), (F_LOW, (12, 25), tools.HOE_DOWN)],
    'chop': [(F_MID, (14, 23), tools.AXE_UPFWD), (F_HIGH, (15, 21), tools.AXE_UPFWD),
             (F_HIGH, (17, 18), tools.AXE_UPFWD), (F_MID, (14, 22), tools.AXE_FWD),
             (F_LOW, (12, 25), tools.AXE_DOWNFWD), (F_LOW, (12, 25), tools.AXE_DOWNFWD)],
}
UP_SWING = {
    'hoe': [(A_FWD, tools.HOE_UPFWD), (A_UPFWD, tools.HOE_UPFWD), (A_UP, tools.HOE_UPFWD),
            (A_UPFWD, tools.HOE_UPFWD), (A_FWD, tools.HOE_FWD), (A_FWD, tools.HOE_FWD)],
    'chop': [(A_FWD, tools.AXE_FWD), (A_DOWN, tools.AXE_DOWNFWD), (A_FWD, tools.AXE_FWD),
             (A_UPFWD, tools.AXE_UPFWD), (A_UPFWD, tools.AXE_UPFWD), (A_UPFWD, tools.AXE_UPFWD)],
}
# tay giơ đỡ đồ, nhìn ngang: một tay sau gáy, không che mặt
SIDE_RAISE = [(10, 3, 'GG'), (9, 4, 'GGGg'), (9, 5, 'GGg'), (9, 6, 'YYY')] + \
    [(9, y, 'WWw') for y in range(7, 14)] + [(10, 14, 'WWw'), (10, 15, 'WWw'), (11, 16, 'WWw'),
                                            (11, 17, 'WWWw'), (12, 18, 'WW')]
FAR_HAND = [(18, 3, 'GG'), (17, 4, 'GGGg'), (17, 5, 'GGg'), (17, 6, 'YYY'), (17, 7, 'WWw'), (17, 8, 'WWw')]


def blank():
    return Image.new('RGBA', (CELL, CELL))


def paint(img, rows, dx=0, dy=0, flip=None):
    """Vẽ các hàng (hàng, cột, pixel); flip = trục đối xứng để vẽ thêm bản lật."""
    px = img.load()
    for y, x, run in rows:
        for i, ch in enumerate(run):
            if ch == '.':
                continue
            px[x + i + dx + LEFT, y + dy + TOP] = PAL[ch]
            if flip is not None:
                px[flip - x - i + dx + LEFT, y + dy + TOP] = PAL[ch]
    return img


def grid_rows(grid, x, y):
    return [(y + j, x, row) for j, row in enumerate(grid)]


def stamp_tool(img, held, pos):
    grid, grip = held
    px = img.load()
    for j, row in enumerate(grid.strip('\n').split('\n')):
        for i, ch in enumerate(row):
            if ch != '.':
                px[LEFT + pos[0] - grip[0] + i, TOP + pos[1] - grip[1] + j] = rgb(tools.PALETTE[ch])


def legs(direction, step):
    """step 0..3; khung lẻ là bước chân."""
    img = blank()
    if direction == 'right':
        far, near = {1: (8, 15), 3: (15, 8)}.get(step, (10, 13))
        for x, lift in ((far, 1 if step == 1 else 0), (near, 1 if step == 3 else 0)):
            leg = blank()
            paint(leg, grid_rows(SIDE_LEG, x, 28 - lift))
            img.alpha_composite(outlined(leg, INK))
    else:
        for x, lift in ((8, 2 if step == 1 else 0), (14, 2 if step == 3 else 0)):
            paint(img, grid_rows(FRONT_LEG, x, 28 - lift))
    return img


def body(direction, step=0, sink=0):
    """Thân không tay, đã viền. Khi bước, phần trên nhún lên 1 px."""
    dy = (-1 if step % 2 else 0) + sink
    upper = blank()
    if direction == 'down':
        paint(upper, front.HAIR_BACK, dy=dy)
        paint(upper, FRONT_TORSO, dy=dy)
        paint(upper, front.FACE, dy=dy)
        paint(upper, front.HAIR_FRONT, dy=dy)
    elif direction == 'up':
        paint(upper, FRONT_TORSO, dy=dy)
        paint(upper, UP_HAIR, dy=dy)
    else:
        paint(upper, SIDE_BACK, dy=dy)
        paint(upper, SIDE_TORSO, dy=dy)
        paint(upper, SIDE_FACE, dy=dy)
        paint(upper, SIDE_FRONT, dy=dy)
    img = legs(direction, step)
    if direction != 'right':
        img = outlined(img, INK)
    img.alpha_composite(outlined(upper, INK))
    return img


def limb(rows, flip=None, dy=0):
    return outlined(paint(blank(), rows, dy=dy, flip=flip), INK)


def hanging_arms(direction, step):
    swing = {1: 1, 3: -1}.get(step, 0)
    bob = -1 if step % 2 else 0
    img = blank()
    if direction == 'right':
        x = 12
        rows = [(18, x, 'WW')] + [(y, x + (swing if y > 20 else 0), 'WWw') for y in range(19, 23)]
        x += swing * 2
        rows += [(23, x, 'YYY'), (24, x, 'GGg'), (25, x, 'GGg')]
        return limb(rows, dy=bob)
    for side, s in ((0, swing), (1, -swing)):
        rows = [(y + 2 + s if y > 18 else y + 2, x, run) for x, y, run in front.ARM_DOWN]
        if s > 0:  # kéo dài ống tay để không hở hàng ở khuỷu
            rows += [(y + 2, x, run) for x, y, run in front.ARM_DOWN if y == 19]
        one = paint(blank(), rows, dy=bob)
        if side:
            one = paint(blank(), [(y, front.CENTRE - x - len(run) + 1, run[::-1]) for y, x, run in rows], dy=bob)
        img.alpha_composite(outlined(one, INK))
    return img


def idle_or_walk(direction, step, breathe=0):
    img = blank()
    base = body(direction, step, breathe)
    arms = hanging_arms(direction, step)
    if breathe:
        arms = arms.transform(arms.size, Image.AFFINE, (1, 0, 0, 0, 1, -breathe))
    if direction == 'up':
        img.alpha_composite(arms)
        img.alpha_composite(base)
    else:
        img.alpha_composite(base)
        img.alpha_composite(arms)
    return img


def carry(direction, step):
    bob = -1 if step % 2 else 0
    img = blank()
    base = body(direction, step)
    if direction == 'right':
        img.alpha_composite(limb([(y, x, run) for x, y, run in FAR_HAND], dy=bob))
        img.alpha_composite(base)
        img.alpha_composite(limb([(y, x, run) for x, y, run in SIDE_RAISE], dy=bob))
        return img
    rows = [(y + 2, x, run) for x, y, run in front.ARM_UP]
    arms = limb(rows, flip=front.CENTRE, dy=bob)
    order = (arms, base) if direction == 'up' else (base, arms)
    for part in order:
        img.alpha_composite(part)
    return img


def particles(img, kind, x, y, phase):
    cols = ['6b4a36', '8d6a4f', 'b08a68'] if kind == 'hoe' else ['b88352', 'e0b37c', '8a5a35']
    px = img.load()
    spread = 3 + phase * 3
    for i, (dx, dy) in enumerate(((-1, -.4), (-.6, -1), (.1, -1.2), (.7, -.9), (1.1, -.3), (-1.2, .1))):
        cx = int(LEFT + x + dx * spread)
        cy = int(TOP + y + dy * spread + phase * phase)
        for ox in range(1 + i % 2):
            for oy in range(1 + i % 2):
                px[min(cx + ox, CELL - 1), min(cy + oy, CELL - 1)] = rgb(cols[i % 3])


def side_arm(arm, shoulder):
    grid, root, hand = arm
    origin = (shoulder[0] - root[0], shoulder[1] - root[1])
    return limb(grid_rows(grid, *origin)), (origin[0] + hand[0] + 1, origin[1] + hand[1])


def swing(kind, direction, i):
    img = blank()
    sink = 1 if i >= 4 else 0
    base = body(direction, 0, 0)
    impact = None
    if direction == 'down':
        (grid, (x, y)), grip, held = DOWN_SWING[kind][i]
        img.alpha_composite(base)
        stamp_tool(img, held, (grip[0], grip[1] + sink))
        img.alpha_composite(limb(grid_rows(grid, x, y), flip=front.CENTRE, dy=sink))
        impact = (14, 32)
    else:
        table = SIDE_SWING if direction == 'right' else UP_SWING
        arm, held = table[kind][i]
        shoulder = (13, 19 + sink) if direction == 'right' else (21, 20 + sink)
        part, grip = side_arm(arm, shoulder)
        holding = blank()
        stamp_tool(holding, held, grip)
        if direction == 'up':
            holding.alpha_composite(part)
            order = (holding, base)
        else:
            order = (base, holding, part)
        for layer_ in order:
            img.alpha_composite(layer_)
        impact = (grip[0] + 11, min(32, grip[1] + 9))
    if i >= 4:
        particles(img, kind, *impact, i - 4)
    return img


def frame(action, direction, i):
    if direction == 'left':
        return frame(action, 'right', i).transpose(Image.FLIP_LEFT_RIGHT)
    if action == 'idle':
        return idle_or_walk(direction, 0, i)
    if action == 'walk':
        return idle_or_walk(direction, i)
    if action == 'carry':
        return carry(direction, i)
    return swing(action, direction, i)


# (tên, số khung, fps, lặp)
ACTIONS = (('idle', 2, 2, -1), ('walk', 4, 8, -1), ('carry', 4, 8, -1), ('hoe', 6, 12, 0), ('chop', 6, 12, 0))


def item_anchor(direction, i):
    return (LEFT + (5 if direction != 'left' else 7), TOP - 10 - (i % 2))


def with_item(img, direction, i, name='pumpkin'):
    img = img.copy()
    img.alpha_composite(item_icon(name), item_anchor(direction, i))
    return img


def flat(img, scale=5):
    out = Image.new('RGBA', img.size, rgb('9e9e9e'))
    out.alpha_composite(img)
    return out.resize((img.width * scale, img.height * scale), Image.NEAREST)
