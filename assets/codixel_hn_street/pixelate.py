#!/usr/bin/env python3
"""Bước 2: chuyển tổ hợp Golden Palace từ ảnh reference sang pixel (bản thô) và đặt thử lên đường trống.

Chạy: python3 assets/codixel_hn_street/pixelate.py
Ra wip/hns_tower_{left,mid,right}.png và plan/step2_preview.png, step2_building_x3.png.

Watermark nằm ở y 396..504 của ảnh gốc: mọi tầng được lấy ở trên hoặc dưới dải đó, không tô đắp.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageStat

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
REF = Image.open(HERE / 'ref' / 'golden_palace.png').convert('RGB')

WATERMARK = (396, 505)          # không lấy bất cứ điểm ảnh nào trong dải y này
FLOOR = 9                       # cao 1 tầng trong game
PODIUM = 80


def boxes_to_widths(edges, total):
    """Đổi các mép cột trên ảnh gốc thành bề rộng nguyên, cộng lại đúng bằng total."""
    a, b = edges[0], edges[-1]
    at = [round((e - a) / (b - a) * total) for e in edges]
    return [(edges[i], edges[i + 1], at[i], at[i + 1] - at[i]) for i in range(len(edges) - 1)]


def take(x0, y0, x1, y1, w, h):
    assert y1 <= WATERMARK[0] or y0 >= WATERMARK[1], f'lấy trúng watermark: y {y0:.0f}..{y1:.0f}'
    return REF.resize((w, h), Image.BOX, box=(x0, y0, x1, y1))


def darkest_phase(x0, x1, y0, y1, pitch):
    """Pha của hàng cửa sổ trong một cột: chỗ tối nhất khi gập theo chu kỳ tầng."""
    g = REF.crop((x0, y0, x1, y1)).convert('L').resize((1, y1 - y0), Image.BOX)
    n = 16
    acc, cnt = [0] * n, [0] * n
    for i in range(y1 - y0):
        k = int(((y0 + i) % pitch) / pitch * n)
        acc[k] += g.getpixel((0, i))
        cnt[k] += 1
    k = min(range(n), key=lambda k: acc[k] / max(1, cnt[k]))
    return (k + 0.5) * pitch / n


def floor_starts(x0, x1, top, pitch, n_top, n_low):
    """Mép trên từng tầng của một cột: n_top tầng trên watermark, n_low tầng dưới."""
    ph = darkest_phase(x0, x1, top, WATERMARK[0], pitch) - pitch / 2
    first = ph + pitch * -(-(top - pitch * 0.4 - ph) // pitch)
    upper = [first + i * pitch for i in range(n_top)]
    while upper and upper[-1] + pitch > WATERMARK[0]:
        upper.pop()
    low0 = ph + pitch * -(-(WATERMARK[1] - ph) // pitch)
    lower = [low0 + i * pitch for i in range(n_low)]
    return upper, lower


def facade(edges, width, floors, pitch, ledge, n_low):
    """Thân tháp: mỗi cột tự căn tầng rồi thu từng tầng về đúng 9 px."""
    out = Image.new('RGB', (width, floors * FLOOR))
    for x0, x1, dx, w in boxes_to_widths(edges, width):
        upper, lower = floor_starts(x0, x1, ledge, pitch, floors - n_low, n_low)
        while len(upper) < floors - n_low:       # thiếu tầng thì lặp một tầng ở giữa phần trên
            upper.insert(len(upper) // 2, upper[len(upper) // 2])
        for i, y in enumerate(upper + lower):
            out.paste(take(x0, y, x1, y + pitch, w, FLOOR), (dx, i * FLOOR))
    return out


def crown(cols, width, ledge, height, top_face):
    """Mái: mỗi khối có đỉnh ngang riêng (đặt dưới đường trời của ảnh gốc), cộng mặt trên."""
    edges = [c[0] for c in cols] + [cols[-1][1]]
    k = height / (ledge - min(c[2] for c in cols))
    out = Image.new('RGBA', (width, height + top_face))
    d = ImageDraw.Draw(out)
    for (x0, x1, dx, w), (_, _, top) in zip(boxes_to_widths(edges, width), cols):
        h = round((ledge - top) * k)
        y = height + top_face - h
        out.paste(take(x0, top, x1, ledge, w, h), (dx, y))
        d.rectangle([dx, y - top_face, dx + w - 1, y - 1], fill=(198, 186, 160, 255))
        d.line([dx, y - top_face, dx + w - 1, y - top_face], fill=(232, 222, 196, 255))
        d.line([dx, y - 2, dx + w - 1, y - 2], fill=(232, 222, 196, 255))
        d.line([dx, y - 1, dx + w - 1, y - 1], fill=(132, 118, 100, 255))
    return out


FONT = {  # chữ 3x5 cho biển trên mái
    'G': ('###', '#..', '#.#', '#.#', '###'), 'O': ('###', '#.#', '#.#', '#.#', '###'),
    'L': ('#..', '#..', '#..', '#..', '###'), 'D': ('##.', '#.#', '#.#', '#.#', '##.'),
    'E': ('###', '#..', '##.', '#..', '###'), 'N': ('##.', '#.#', '#.#', '#.#', '#.#'),
    'P': ('###', '#.#', '###', '#..', '#..'), 'A': ('.#.', '#.#', '###', '#.#', '#.#'),
    'C': ('###', '#..', '#..', '#..', '###'), ' ': ('.', '.', '.', '.', '.'),
}


def sign(text):
    w = sum(len(FONT[c][0]) + 1 for c in text) + 3
    im = Image.new('RGBA', (w, 9))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, w - 1, 8], fill=(246, 236, 210, 255), outline=(74, 56, 54, 255))
    x = 2
    for c in text:
        for j, row in enumerate(FONT[c]):
            for i, v in enumerate(row):
                if v == '#':
                    d.point((x + i, 2 + j), fill=(92, 62, 34, 255))
        x += len(FONT[c][0]) + 1
    return im


def stack(*parts):
    w = max(p.width for p in parts)
    out = Image.new('RGBA', (w, sum(p.height for p in parts)))
    y = 0
    for p in parts:
        out.alpha_composite(p.convert('RGBA'), (0, y))
        y += p.height
    return out


def podium(x0, x1, y0, y1, width):
    src = REF.crop((x0, y0, x1, y1)).filter(ImageFilter.MedianFilter(3))    # bỏ dây điện vắt ngang
    return ImageEnhance.Brightness(src.resize((width, PODIUM), Image.BOX)).enhance(1.15)


def tower_left():
    edges = [256, 283, 323, 344, 366, 388, 419, 447, 467, 490, 519, 534]
    cr = crown([(256, 283, 168), (283, 319, 158), (319, 377, 162), (377, 420, 170), (420, 476, 168), (476, 523, 159), (523, 534, 200)],
               128, 202, 23, 6)
    return stack(cr, facade(edges, 128, 20, 17.6, 202, 7), podium(280, 534, 645, 766, 128))


def tower_right():
    edges = [654, 692, 705, 739, 768, 798, 832, 870, 905, 933, 969]
    cr = crown([(654, 700, 159), (700, 725, 166), (725, 780, 158), (780, 832, 180), (832, 932, 165), (932, 969, 180)],
               144, 200, 23, 6)
    body = stack(cr, facade(edges, 144, 20, 17.6, 200, 7), podium(656, 969, 642, 760, 144))
    out = Image.new('RGBA', (144, body.height + 4))
    out.alpha_composite(body, (0, 4))
    s = sign('GOLDEN PALACE')
    out.alpha_composite(s, (144 - s.width - 9, 0))
    return out


def tower_mid():
    edges = [537, 548, 560, 572, 584, 596, 612, 625, 640, 651]
    cr = crown([(537, 560, 232), (560, 596, 224), (596, 625, 240), (625, 651, 230)], 96, 264, 12, 3)
    lobby = take(545, 600, 648, 700, 96, 60)
    body = facade(edges, 96, 15, 14.0, 264, 6)
    # nửa dưới ảnh gốc nằm trong bóng: nâng sáng cho liền với nửa trên
    cut = (15 - 6) * FLOOR
    low = body.crop((0, cut, 96, body.height))
    ref_mean = ImageStat.Stat(body.crop((0, cut - 3 * FLOOR, 96, cut)).convert('L')).mean[0]
    low = ImageEnhance.Brightness(low).enhance(ref_mean / ImageStat.Stat(low.convert('L')).mean[0])
    body.paste(low, (0, cut))
    return stack(cr, body, lobby)


def grade(parts):
    """Ấm lên một chút, tăng tương phản rồi lượng tử hoá chung một bảng màu, không dither."""
    out = {}
    for k, im in parts.items():
        a = im.getchannel('A')
        rgb = ImageEnhance.Contrast(im.convert('RGB')).enhance(1.12)
        rgb = ImageEnhance.Color(rgb).enhance(1.08)
        r, g, b = rgb.split()
        rgb = Image.merge('RGB', (r.point(lambda v: min(255, int(v * 1.04))), g, b.point(lambda v: int(v * 0.95))))
        out[k] = (rgb, a)
    sheet = Image.new('RGB', (sum(r.width for r, _ in out.values()), max(r.height for r, _ in out.values())))
    x = 0
    for rgb, a in out.values():
        sheet.paste(rgb, (x, 0), a)
        x += rgb.width
    pal = sheet.quantize(colors=64, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    for k, (rgb, a) in out.items():
        q = rgb.quantize(palette=pal, dither=Image.Dither.NONE).convert('RGBA')
        q.putalpha(a.point(lambda v: 255 if v >= 128 else 0))
        out[k] = q
    return out


def outline(im):
    """Viền 1 px tối quanh bóng dáng (bản thô; selout theo ramp làm ở bước 3)."""
    px, out = im.load(), im.copy()
    o = out.load()
    for y in range(im.height):
        for x in range(im.width):
            if not px[x, y][3]:
                continue
            if any(not (0 <= i < im.width and 0 <= j < im.height) or not px[i, j][3]
                   for i, j in ((x - 1, y), (x + 1, y), (x, y - 1))):
                r, g, b, _ = px[x, y]
                o[x, y] = (int(r * 0.45), int(g * 0.4), int(b * 0.45), 255)
    return out


def street(towers):
    """Mặt đường, vỉa hè trống để soát bố cục."""
    W, H = 1152, 720
    im = Image.new('RGBA', (W, H), (110, 128, 88, 255))
    d = ImageDraw.Draw(im)
    PAVE, JOINT, ROAD, KERB, LINE = (198, 188, 166), (180, 170, 150), (84, 87, 98), (226, 220, 204), (222, 220, 210)

    def paving(x0, y0, x1, y1, c=PAVE, j=JOINT, s=16):
        d.rectangle([x0, y0, x1 - 1, y1 - 1], fill=c)
        for y in range(y0, y1, s):
            d.line([x0, y, x1 - 1, y], fill=j)
            for x in range(x0 + (s // 2 if (y - y0) // s % 2 else 0), x1, s):
                d.line([x, y, x, min(y + s, y1) - 1], fill=j)

    paving(328, 468, W, 512)
    paving(0, 468, 232, 512)
    paving(0, 640, W, 692)
    paving(392, 372, 776, 468, (172, 166, 156), (158, 152, 144), 24)   # sân trước
    d.rectangle([232, 0, 327, 511], fill=ROAD)
    d.rectangle([0, 512, W - 1, 639], fill=ROAD)
    for y, x0, x1 in ((510, 0, 232), (510, 328, W), (640, 0, W)):
        d.rectangle([x0, y, x1 - 1, y + 2], fill=KERB)
    for x in (230, 328):
        d.rectangle([x, 0, x + 1, 509], fill=KERB)
    d.line([0, 575, W, 575], fill=(214, 170, 72), width=2)
    for x in range(8, W, 40):
        for y in (544, 608):
            d.rectangle([x, y, x + 18, y + 1], fill=LINE)
    for y in range(518, 638, 13):
        d.rectangle([346, y, 392, y + 6], fill=LINE)

    # bóng đổ xuống phải, chỉ để tòa bớt "dán" lên nền
    sh = Image.new('RGBA', (W, H))
    s = ImageDraw.Draw(sh)
    s.polygon([(768, 376), (800, 398), (800, 436), (768, 424)], fill=(30, 36, 70, 70))
    s.rectangle([402, 420, 530, 425], fill=(30, 36, 70, 80))
    s.rectangle([626, 420, 770, 425], fill=(30, 36, 70, 80))
    s.rectangle([528, 372, 550, 419], fill=(30, 36, 70, 60))
    im.alpha_composite(sh)

    for key, x, base in (('mid', 528, 372), ('left', 400, 420), ('right', 624, 420)):
        t = towers[key]
        im.alpha_composite(t, (x, base - t.height))

    hero = Image.open(ROOT / 'assets/codixel_villagers/export/hero.png').convert('RGBA').crop((0, 0, 64, 64))
    k = 0.85 * 0.78                                        # đúng cỡ vẽ trong game
    hero = hero.resize((round(64 * k),) * 2, Image.NEAREST)
    for cx, y in ((466, 444), (576, 420), (840, 498)):
        im.alpha_composite(hero, (round(cx - 32 * k), round(y - 58 * k)))
    return im.convert('RGB')


def main():
    towers = grade({'left': tower_left(), 'mid': tower_mid(), 'right': tower_right()})
    towers = {k: outline(v) for k, v in towers.items()}
    (HERE / 'wip').mkdir(exist_ok=True)
    for k, v in towers.items():
        v.save(HERE / 'wip' / f'hns_tower_{k}.png')
    scene = street(towers)
    scene.save(HERE / 'plan' / 'step2_preview.png')
    top = 420 - max(t.height for t in towers.values()) - 8
    scene.crop((376, top, 792, 476)).resize((416 * 3, (476 - top) * 3), Image.NEAREST).save(HERE / 'plan' / 'step2_building_x3.png')
    for k, v in towers.items():
        print(k, v.size, len({c for _, c in v.getcolors(1 << 16) if c[3]}), 'màu')


if __name__ == '__main__':
    main()
