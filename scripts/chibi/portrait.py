"""Chân dung kiểu anime 256x256: nét cong, mắt to nhiều lớp, tóc theo lọn, tô cel.

Toạ độ viết theo khung 256; vẽ ở 4x rồi thu nhỏ cho mịn.
"""
import math

from PIL import Image, ImageDraw, ImageFilter

from base import rgb, shade

SIZE, SS = 256, 4
LINE = (48, 28, 48, 255)
SKIN = {'fair': 'ffe3cc', 'light': 'fbd0ac', 'tan': 'e2a878', 'brown': 'b87a54', 'dark': '8a5840', 'green': 'bfe3a4'}
HAIR = {'black': '3d3550', 'brown': '7a4c34', 'chestnut': 'b4643a', 'blond': 'f0c96a', 'white': 'ecE8e4',
        'grey': 'a6a6b4', 'red': 'c84e34', 'pink': 'ea84a6', 'blue': '4f76b0', 'purple': '8a5cb6',
        'green': '5c9e5c', 'silver': 'cfdcec'}

# (giới, kiểu mắt, miệng, kiểu mái)
FACES = {
    'blacksmith': ('m', 'sharp', 'grin', 'none'), 'fisherman': ('m', 'closed', 'smile', 'spiky'),
    'doctor': ('f', 'gentle', 'smile', 'side'), 'carpenter': ('m', 'round', 'grin', 'spiky'),
    'rancher': ('f', 'round', 'open', 'part'), 'witch': ('f', 'sharp', 'smirk', 'straight'),
    'librarian': ('f', 'gentle', 'small', 'straight'), 'mayor': ('m', 'closed', 'smile', 'part'),
    'kid_boy': ('m', 'big', 'open', 'spiky'), 'kid_girl': ('f', 'big', 'open', 'straight'),
    'grandma': ('f', 'closed', 'smile', 'part'), 'adventurer': ('f', 'sharp', 'grin', 'side'),
    'painter': ('f', 'round', 'smile', 'side'), 'miner': ('m', 'sharp', 'grin', 'spiky'),
    'innkeeper': ('f', 'gentle', 'open', 'part'), 'forest_spirit': ('f', 'big', 'small', 'side'),
    'chef': ('m', 'round', 'grin', 'side'), 'baker': ('f', 'round', 'open', 'straight'),
    'florist': ('f', 'big', 'smile', 'side'), 'postman': ('m', 'round', 'open', 'spiky'),
    'nurse': ('f', 'gentle', 'smile', 'straight'), 'musician': ('m', 'closed', 'open', 'side'),
    'monk': ('m', 'closed', 'smile', 'none'), 'princess': ('f', 'big', 'small', 'part'),
    'sailor': ('m', 'sharp', 'smirk', 'side'), 'gardener': ('m', 'gentle', 'smile', 'part'),
    'student': ('f', 'round', 'small', 'straight'), 'guard': ('m', 'sharp', 'small', 'part'),
    'merchant': ('m', 'sharp', 'smirk', 'part'), 'frost_mage': ('f', 'sharp', 'small', 'side'),
    'river_spirit': ('m', 'sharp', 'small', 'part'),
}


def curve(points, closed=True, steps=14):
    """Đường cong Catmull-Rom qua các điểm; điểm lặp đôi tạo góc nhọn."""
    n = len(points)
    out = []
    for i in range(n if closed else n - 1):
        p0, p1, p2, p3 = (points[(i + k - 1) % n] if closed else points[max(0, min(n - 1, i + k - 1))]
                          for k in range(4))
        for s in range(steps):
            t = s / steps
            out.append(tuple(
                .5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t
                      + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t ** 3) for a in (0, 1)))
    if not closed:
        out.append(points[-1])
    return out


def scaled(pts):
    return [(x * SS, y * SS) for x, y in pts]


def flip(pts):
    return [(256 - x, y) for x, y in pts]


class Canvas:
    def __init__(self):
        self.img = Image.new('RGBA', (SIZE * SS, SIZE * SS))

    def layer(self):
        lay = Image.new('RGBA', self.img.size)
        return lay, ImageDraw.Draw(lay)

    def put(self, lay, clip=None):
        if clip is not None:
            empty = Image.new('RGBA', lay.size)
            empty.paste(lay, (0, 0), clip)
            lay = empty
        self.img.alpha_composite(lay)

    def mask(self, pts):
        m = Image.new('L', self.img.size)
        ImageDraw.Draw(m).polygon(scaled(pts), fill=255)
        return m

    def shape(self, pts, fill, line=LINE, width=2.4):
        lay, d = self.layer()
        d.polygon(scaled(pts), fill=fill)
        if line:
            d.line(scaled(pts + pts[:2]), fill=line, width=int(width * SS), joint='curve')
        self.put(lay)

    def blob(self, pts, fill, line=LINE, width=2.4):
        self.shape(curve(pts), fill, line, width)

    def stroke(self, pts, color, width, clip=None, smooth=True):
        lay, d = self.layer()
        path = scaled(curve(pts, closed=False) if smooth and len(pts) > 2 else pts)
        d.line(path, fill=color, width=max(1, int(width * SS)), joint='curve')
        r = width * SS / 2
        for x, y in (path[0], path[-1]):
            d.ellipse([x - r, y - r, x + r, y + r], fill=color)
        self.put(lay, clip)

    def oval(self, cx, cy, rx, ry, fill, line=None, width=2.4, clip=None):
        lay, d = self.layer()
        d.ellipse([(cx - rx) * SS, (cy - ry) * SS, (cx + rx) * SS, (cy + ry) * SS], fill=fill,
                  outline=line, width=int(width * SS) if line else 0)
        self.put(lay, clip)

    def soft(self, pts, color, blur, clip=None):
        lay, d = self.layer()
        d.polygon(scaled(pts), fill=color)
        self.put(lay.filter(ImageFilter.GaussianBlur(blur * SS)), clip)


def background(cv, base):
    d = ImageDraw.Draw(cv.img)
    top, bottom = shade(base, .62), shade(base, .18)
    h = cv.img.height
    for y in range(h):
        t = y / h
        d.line([(0, y), (cv.img.width, y)], fill=tuple(int(a + (b - a) * t) for a, b in zip(top, bottom)))
    for x, y, r, a in ((40, 52, 34, 70), (222, 34, 22, 80), (230, 150, 40, 45), (22, 190, 26, 55)):
        cv.oval(x, y, r, r, (255, 255, 255, a))


# ------------------------------------------------------------------ tóc
def back_hair(cv, style, col):
    dark = shade(col, -.22)
    if style == 'long':
        cv.blob([(128, 30), (182, 46), (206, 104), (208, 170), (224, 226), (238, 256), (238, 256), (188, 250),
                 (150, 262), (106, 262), (68, 250), (18, 256), (18, 256), (32, 226), (48, 170), (50, 104), (74, 46)],
                dark)
    elif style in ('bob', 'twin'):
        cv.blob([(128, 30), (184, 46), (204, 104), (206, 162), (196, 196), (170, 190), (170, 190), (128, 196),
                 (86, 190), (86, 190), (60, 196), (50, 162), (52, 104), (72, 46)], dark)
    elif style in ('short', 'pony', 'bun'):
        cv.blob([(128, 32), (180, 48), (198, 100), (192, 156), (196, 170), (196, 170), (168, 158), (128, 162),
                 (88, 158), (60, 170), (60, 170), (64, 156), (58, 100), (76, 48)], dark)
    if style == 'twin':
        for side in (lambda p: p, flip):
            cv.blob(side([(196, 112), (228, 134), (236, 184), (222, 228), (240, 250), (240, 250), (206, 240),
                          (194, 196), (204, 154), (188, 130)]), dark)
            cv.stroke(side([(208, 138), (222, 180), (212, 232)]), shade(col, .12), 3)
            cv.oval(*side([(196, 118)])[0], 9, 9, rgb('d8485c'), LINE)
    if style == 'pony':
        cv.blob([(180, 66), (216, 72), (238, 114), (230, 166), (214, 200), (228, 236), (228, 236), (196, 214),
                 (196, 168), (206, 126), (178, 96)], dark)
        cv.stroke([(206, 84), (226, 130), (208, 190)], shade(col, .12), 3)
        cv.oval(188, 76, 11, 9, rgb('d8485c'), LINE)
    if style == 'curly':
        ring = [(128, 46, 44), (86, 56, 34), (170, 56, 34), (62, 90, 32), (194, 90, 32), (54, 130, 30),
                (202, 130, 30), (60, 168, 28), (196, 168, 28), (78, 194, 22), (178, 194, 22)]
        for x, y, r in ring:
            cv.oval(x, y, r, r, dark, LINE)
        for x, y, r in ring:
            cv.oval(x, y, r - 3, r - 3, dark)
    if style == 'bun':
        cv.oval(128, 28, 32, 27, shade(col, -.08), LINE)
        cv.stroke([(108, 24), (126, 10), (150, 20)], shade(col, .25), 3.5)
        cv.stroke([(102, 46), (128, 52), (154, 46)], rgb('d8485c'), 5)


def bangs(cv, style, bang, col):
    if style == 'bald':
        return
    light = shade(col, .34)
    top = [(62, 132), (58, 92), (72, 56), (100, 34), (128, 28), (158, 34), (184, 54), (198, 92), (194, 132)]
    # các đỉnh lọn mái từ phải sang trái: (chân trái của lọn, mũi nhọn)
    tips = {
        'straight': [((176, 100), (183, 134)), ((158, 90), (166, 116)), ((136, 88), (146, 115)),
                     ((112, 88), (122, 116)), ((92, 92), (98, 114)), ((80, 102), (74, 134))],
        'side': [((180, 96), (188, 136)), ((168, 78), (162, 104)), ((146, 68), (130, 108)),
                 ((118, 72), (96, 118)), ((92, 84), (76, 122)), ((76, 100), (70, 138))],
        'part': [((178, 104), (184, 140)), ((160, 82), (176, 122)), ((136, 58), (154, 92)),
                 ((112, 74), (100, 116)), ((90, 90), (80, 128)), ((76, 108), (72, 142))],
        'spiky': [((178, 94), (190, 128)), ((160, 86), (162, 118)), ((138, 82), (138, 112)),
                  ((114, 86), (108, 120)), ((94, 88), (84, 112)), ((78, 100), (66, 130))],
    }[bang]
    low = []
    for root, tip in tips:
        low += [tip, tip, root, root]
    pts = curve(top + low, steps=10)
    cv.shape(pts, col)
    clip = cv.mask(pts)
    # vệt bóng theo lọn và vòng sáng đỉnh đầu
    for root, tip in tips[:-1]:
        cv.stroke([(root[0] + (128 - root[0]) * .2, root[1] - 26), (root[0], root[1] - 8), root], shade(col, -.2), 2.2, clip)
    for a, b, c in (((72, 82), (86, 62), (106, 54)), ((120, 50), (138, 48), (150, 52)), ((166, 58), (182, 70), (190, 86))):
        cv.stroke([a, b, c], light, 8, clip)
        cv.stroke([(a[0] + 3, a[1] + 8), (b[0] + 2, b[1] + 9), (c[0], c[1] + 8)], light, 2.5, clip)


def side_locks(cv, style, col):
    if style in ('bald', 'curly'):
        return
    end = {'long': 236, 'bob': 192, 'twin': 176, 'pony': 168, 'bun': 178, 'short': 160}[style]
    for side in (lambda p: p, flip):
        cv.blob(side([(68, 82), (82, 110), (76, 150), (80, (150 + end) / 2), (90, end), (90, end),
                      (66, end - 24), (58, 148), (58, 108)]), col)
        cv.stroke(side([(68, 108), (66, 146), (76, end - 16)]), shade(col, .2), 2.5)


# ------------------------------------------------------------------ mặt
def eye(cv, x, y, sign, kind, color, hair, female):
    """sign = hướng đuôi mắt: -1 bên trái ảnh, +1 bên phải."""
    def p(dx, dy):
        return (x + dx * sign, y + dy)

    lash = shade(hair, -.62)
    if kind == 'closed':
        cv.stroke([p(-15, 4), p(0, -7), p(16, 3)], lash, 5.5 if female else 4.5)
        if female:
            cv.stroke([p(14, 1), p(22, 0)], lash, 3)
        return
    h = {'round': 1.0, 'big': 1.16, 'gentle': .9, 'sharp': .74}[kind] * (1 if female else .82)
    tail = -14 if kind == 'sharp' else -6 if kind == 'gentle' else -9
    white = curve([p(-15, -6 * h), p(0, -16 * h), p(16, tail * h), p(13, 10 * h), p(0, 15 * h), p(-12, 11 * h)])
    cv.shape(white, rgb('fffaf6'), None)
    clip = cv.mask(white)
    iris, ry = color, 15.5 * h
    cv.oval(x, y + 1, 11.5, ry, shade(iris, -.45), clip=clip)
    cv.oval(x, y + 3, 9.5, ry - 3.5, iris, clip=clip)
    cv.oval(x, y + 1 + ry * .52, 7, ry * .36, shade(iris, .42), clip=clip)
    cv.oval(x, y + 1, 5, ry * .46, shade(iris, -.72), clip=clip)
    cv.soft([p(-18, -20), p(18, -20), p(18, -7 * h), p(-18, -7 * h)], (60, 30, 70, 110), 3, clip)
    cv.oval(x - 4.5, y - 5 * h, 4.6, 5.4 * h, (255, 255, 255, 255), clip=clip)
    cv.oval(x + 5, y + 8 * h, 2.4, 2.4, (255, 255, 255, 235), clip=clip)
    cv.stroke([p(-16, -5 * h), p(0, -16.5 * h), p(16, tail * h)], lash, 6 if female else 4.5)
    if female:
        cv.shape([p(12, -12 * h), p(23, (tail - 3) * h), p(15, (tail + 5) * h)], lash, None)
        cv.stroke([p(8, -14 * h), p(15, -19 * h)], lash, 2)
    cv.stroke([p(-8, -22 * h), p(2, -24.5 * h), p(12, -21 * h)], (*shade(hair, -.3)[:3], 150), 1.6)
    cv.stroke([p(5, 15 * h), p(11, 12 * h)], shade(hair, -.4), 2)


def mouth(cv, kind, skin):
    lip = rgb('9a3a48')
    if kind == 'open':
        pts = curve([(114, 169), (128, 172), (142, 169), (135, 184), (121, 184)], steps=10)
        cv.shape(pts, rgb('8a2c3c'), LINE, 2)
        cv.oval(128, 185, 11, 6, rgb('ee8088'), clip=cv.mask(pts))
    elif kind == 'grin':
        pts = curve([(110, 168), (110, 168), (128, 173), (146, 168), (146, 168), (137, 181), (119, 181)], steps=10)
        cv.shape(pts, rgb('8a2c3c'), LINE, 2)
        cv.oval(128, 169, 20, 6, (255, 255, 255, 255), clip=cv.mask(pts))
    elif kind == 'smirk':
        cv.stroke([(117, 176), (130, 176), (143, 168)], lip, 3)
    elif kind == 'small':
        cv.stroke([(121, 174), (128, 176), (135, 174)], lip, 2.8)
    else:
        cv.stroke([(114, 171), (128, 178), (142, 171)], lip, 3)


def head(cv, c, female, skin):
    jaw = 0 if female else 5
    shape = curve([(128, 48), (168, 58), (187, 96), (187, 132), (178 + jaw, 160), (158 + jaw, 181),
                   (136, 193), (128, 194), (120, 193), (98 - jaw, 181), (78 - jaw, 160), (69, 132), (69, 96), (88, 58)])
    for side in (lambda p: p, flip):
        cv.blob(side([(70, 122), (54, 118), (50, 136), (58, 154), (74, 156)]), skin)
        cv.stroke(side([(68, 130), (60, 132), (64, 146)]), shade(skin, -.25), 2)
    cv.shape(shape, skin)
    clip = cv.mask(shape)
    cv.soft([(60, 60), (196, 60), (196, 106), (160, 96), (128, 104), (96, 96), (60, 108)],
            (*shade(skin, -.3)[:3], 120), 3, clip)
    cv.soft([(178, 108), (192, 108), (188, 160), (150, 194), (136, 196), (166, 172), (178, 144)],
            (*shade(skin, -.24)[:3], 140), 1.5, clip)
    blush = (240, 110, 120, 85 if female else 45)
    for x in (87, 169):
        cv.oval(x, 160, 15, 8, blush, clip=clip)
        for k in (-6, 1, 8):
            cv.stroke([(x + k, 157), (x + k - 4, 164)], (216, 88, 104, 130), 1.4)


# ------------------------------------------------------------------ người
def body(cv, c, skin):
    shirt, outer = rgb(c['shirt']), rgb(c['outer'])
    neck = [(111, 168), (145, 168), (147, 214), (128, 226), (109, 214)]
    cv.shape(neck, skin)
    cv.soft([(108, 180), (148, 180), (148, 202), (128, 210), (108, 202)], (*shade(skin, -.3)[:3], 150), 1,
            cv.mask(neck))
    top = [(106, 204), (128, 222), (150, 204), (192, 216), (214, 236), (224, 270), (32, 270), (42, 236), (64, 216)]
    cloth = outer if c['outfit'] in ('dress', 'robe') else shirt
    cv.blob(top, cloth, LINE, 2.6)
    for side in (lambda p: p, flip):
        cv.stroke(side([(70, 228), (64, 244), (66, 262)]), shade(cloth, -.25), 3)
    outfit = c['outfit']
    if outfit == 'robe':
        for side, z in ((flip, 0), (lambda p: p, 1)):
            cv.shape(side([(146, 204), (162, 208), (122, 262), (100, 262)]), shade(outer, .22 if z else .05))
            cv.stroke(side([(161, 209), (122, 260)]), rgb('e8c060'), 4, smooth=False)
        cv.shape([(114, 208), (128, 222), (142, 208), (128, 240)], shirt)
        return
    for side in (lambda p: p, flip):
        cv.shape(side([(106, 200), (128, 220), (116, 238), (94, 212)]),
                 shirt if outfit != 'dress' else shade(shirt, .1))
    cv.shape([(123, 218), (133, 218), (140, 250), (128, 260), (116, 250)], rgb('c4485a'))
    cv.oval(128, 219, 8, 6, rgb('d8606c'), LINE, 2)
    if outfit == 'overalls':
        for side in (lambda p: p, flip):
            cv.shape(side([(72, 216), (92, 212), (102, 270), (80, 270)]), outer)
            cv.oval(*side([(92, 240)])[0], 6, 6, rgb('f0c050'), LINE, 2)
        cv.shape([(90, 236), (166, 236), (170, 270), (86, 270)], outer)
    elif outfit == 'apron':
        for side in (lambda p: p, flip):
            cv.shape(side([(84, 214), (94, 212), (102, 240), (92, 242)]), rgb('f4ecda'))
        cv.shape([(88, 236), (168, 236), (176, 270), (80, 270)], rgb('f4ecda'))
        cv.stroke([(92, 244), (128, 248), (164, 244)], rgb('cdbd98'), 2)
    elif outfit == 'pants':
        for side in (lambda p: p, flip):
            cv.shape(side([(64, 218), (100, 206), (118, 270), (40, 270)]), outer)
            cv.stroke(side([(96, 212), (108, 262)]), shade(outer, .2), 3)


# ------------------------------------------------------------------ phụ kiện
def beard(cv, col):
    cv.blob([(72, 140), (84, 164), (104, 160), (128, 158), (152, 160), (172, 164), (184, 140), (188, 176),
             (168, 208), (142, 216), (128, 228), (128, 228), (114, 216), (88, 208), (68, 176)], col)
    for x in (92, 110, 146, 164):
        cv.stroke([(x, 182), (x + (128 - x) * .2, 208)], shade(col, -.22), 2.4)


def mustache(cv, col):
    for side in (lambda p: p, flip):
        cv.blob(side([(127, 162), (142, 156), (158, 164), (170, 160), (170, 160), (158, 176), (140, 174),
                      (127, 170)]), col, LINE, 2)


def glasses(cv):
    frame = rgb('6a4a3a')
    for x in (99, 157):
        pts = curve([(x - 23, 116), (x, 113), (x + 23, 116), (x + 24, 134), (x + 18, 151), (x, 154),
                     (x - 18, 151), (x - 24, 134)])
        cv.shape(pts, (190, 225, 255, 40), None)
        cv.stroke(pts + [pts[0]], frame, 3.2, smooth=False)
        cv.stroke([(x - 15, 124), (x - 6, 117)], (255, 255, 255, 200), 3)
    cv.stroke([(122, 126), (128, 122), (134, 126)], frame, 3)


def hat(cv, kind, col):
    dark, light = shade(col, -.3), shade(col, .3)
    band = rgb('c4485a')
    if kind == 'straw':
        cv.blob([(14, 90), (62, 66), (128, 60), (194, 66), (242, 90), (194, 98), (128, 90), (62, 98)], col)
        cv.blob([(74, 80), (80, 40), (104, 16), (128, 12), (152, 16), (176, 40), (182, 80), (128, 70)], light)
        cv.stroke([(78, 66), (128, 56), (178, 66)], band, 11)
        for x in range(44, 220, 22):
            cv.stroke([(x, 80 + abs(x - 128) // 12), (x + 12, 74 + abs(x - 128) // 12)], dark, 1.8)
    elif kind == 'cap':
        cv.blob([(60, 88), (68, 46), (100, 18), (128, 14), (158, 18), (188, 46), (196, 88), (128, 76)], col)
        cv.blob([(70, 78), (128, 68), (188, 78), (214, 98), (214, 98), (160, 88), (120, 90), (64, 92)], dark)
        cv.stroke([(86, 48), (102, 30), (122, 24)], light, 6)
    elif kind == 'beanie':
        cv.blob([(58, 94), (66, 46), (98, 18), (128, 12), (160, 18), (190, 46), (198, 94), (128, 82)], col)
        cv.blob([(56, 82), (128, 68), (200, 82), (200, 102), (128, 90), (56, 102)], dark)
        for x in range(68, 198, 12):
            cv.stroke([(x, 80 - (60 - abs(x - 128)) // 6), (x, 94 - (60 - abs(x - 128)) // 8)], col, 3)
        cv.oval(128, 16, 20, 17, rgb('fbf4e6'), LINE)
    elif kind == 'witch':
        cv.blob([(68, 82), (100, 38), (142, 6), (186, 4), (206, 30), (206, 30), (178, 26), (170, 44),
                 (184, 82), (128, 70)], col)
        cv.blob([(6, 92), (56, 64), (128, 58), (200, 64), (250, 92), (192, 102), (128, 92), (64, 102)], dark)
        cv.stroke([(72, 70), (128, 58), (180, 70)], rgb('f0c050'), 8)
        cv.shape([(146, 52), (164, 52), (164, 68), (146, 68)], rgb('f8dc80'))
    elif kind == 'tophat':
        cv.blob([(80, 72), (78, 12), (78, 12), (128, 4), (178, 12), (178, 12), (176, 72), (128, 66)], col)
        cv.stroke([(82, 56), (128, 50), (174, 56)], band, 12)
        cv.blob([(46, 78), (128, 62), (210, 78), (190, 94), (128, 82), (66, 94)], dark)
        cv.stroke([(94, 18), (92, 44)], light, 6)
    elif kind == 'chef':
        for x, y, r in ((90, 34, 26), (128, 22, 30), (166, 34, 26)):
            cv.oval(x, y, r, r, rgb('fbfaf6'), LINE)
        cv.blob([(78, 40), (128, 34), (178, 40), (182, 84), (128, 72), (74, 84)], rgb('fbfaf6'))
        for x in (102, 128, 154):
            cv.stroke([(x, 44), (x, 68)], rgb('d5cfc4'), 2.4)


def render(c):
    gender, kind, lips, bang = FACES.get(c['key'], ('f', 'round', 'smile', 'side'))
    female = gender == 'f'
    skin, hair = rgb(SKIN[c['skin']]), rgb(HAIR[c['color']])
    iris = rgb(c['eye'])
    if c['eye'] == '43202c':  # mắt mặc định của sprite quá tối cho chân dung
        iris = rgb({'blond': '4a8ac0', 'pink': 'b04a80', 'red': '4a8a5a', 'white': '6a7a9a', 'grey': '6a7a90',
                    'black': '7a4a8a', 'blue': '3a70b0', 'silver': 'c88a28'}.get(c['color'], '8a5230'))
    cv = Canvas()
    background(cv, rgb(c['outer']))
    # kiểu tóc mới của sprite quy về kiểu chân dung gần nhất
    style = {'flowing': 'long', 'hime': 'long', 'wavy': 'long', 'braid': 'bob', 'odango': 'bun',
             'side_pony': 'pony', 'spiky': 'short'}.get(c['hair'], c['hair'])
    back_hair(cv, style, hair)
    body(cv, c, skin)
    head(cv, c, female, skin)
    if style == 'bald':
        cv.stroke([(100, 72), (116, 62), (132, 60)], (255, 255, 255, 170), 7)
        for side in (lambda p: p, flip):
            cv.blob(side([(68, 104), (80, 112), (78, 140), (66, 136), (62, 116)]), hair)
    eye(cv, 99, 134, -1, kind, iris, hair, female)
    eye(cv, 157, 134, 1, kind, iris, hair, female)
    brow = shade(hair, -.35)
    if style == 'bald' or kind == 'closed':
        for side in (lambda p: p, flip):
            cv.stroke(side([(83, 110), (98, 105), (113, 109)]), brow, 3.5 if female else 5)
    cv.stroke([(130, 148), (133, 157), (128, 159)], shade(skin, -.3), 2.2)
    mouth(cv, lips, skin)
    if 'beard' in c['extra']:
        beard(cv, hair)
        mouth(cv, lips, skin)
    if 'mustache' in c['extra']:
        mustache(cv, hair)
    if style == 'curly':
        for x, y, r in ((92, 66, 24), (122, 56, 28), (154, 60, 26), (178, 80, 20), (74, 88, 20)):
            cv.oval(x, y, r, r, hair, LINE)
        for x, y, r in ((92, 66, 21), (122, 56, 25), (154, 60, 23), (178, 80, 17), (74, 88, 17)):
            cv.oval(x, y, r, r, hair)
            cv.stroke([(x - r * .6, y - 2), (x - r * .2, y - r * .65), (x + r * .3, y - r * .6)], shade(hair, .3), 4)
    else:
        side_locks(cv, style, hair)
        bangs(cv, style, bang if bang != 'none' else 'straight', hair)
    if 'glasses' in c['extra']:
        glasses(cv)
    if c['hat']:
        hat(cv, c['hat'], rgb(c['hatc']))
    if c['key'] == 'river_spirit':
        # lá và dây kết vàng cài tóc
        cv.blob([(174, 72), (196, 46), (222, 40), (222, 40), (208, 68), (188, 82)], rgb('5cb08a'))
        cv.stroke([(178, 76), (202, 56), (218, 44)], rgb('2f6e58'), 2)
        cv.oval(178, 78, 8, 8, rgb('f0c050'), LINE, 2)
        cv.stroke([(178, 84), (184, 112), (178, 134)], rgb('f0c050'), 2.5)
    return cv.img.resize((SIZE, SIZE), Image.LANCZOS).convert('RGB')
