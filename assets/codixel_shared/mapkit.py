"""Phần chung của các map ghép bằng Pillow: đặt vật, ảnh xem trước, tách thành asset game.

Đồ dùng được ở nhiều map (`shared`) xuất vào assets/images/props/<nhóm>/ với tên theo đồ vật;
công trình riêng vào export/buildings/; nền, bóng, sheet vào export/.
"""
import json
from pathlib import Path

from PIL import Image, ImageDraw

ASSETS = Path(__file__).resolve().parent.parent
SEARCH = (ASSETS / 'images', ASSETS / 'codixel_jp_street/export', ASSETS / 'codixel_villagers/export/npc')
W, H = 1152, 720
# chân đế (rộng, sâu, lùi lên so với đáy ảnh) của đồ kho chung; vật không có chân đế thì đi xuyên qua
FOOT = {'cp_rock_1': (22, 8, 0), 'cp_rock_2': (20, 8, 0), 'prop_signpost': (8, 6, 0)}


class Scene:
    def __init__(self, art, size=(W, H)):
        self.art, self.size = Path(art), size
        self.shadows = Image.new('RGBA', size)
        self.objs = []     # (depth, ảnh, x giữa đáy, y đáy, tên; None = người / thuyền chỉ để xem trước)

    def load(self, name):
        for root in (self.art, *SEARCH):
            for f in root.rglob(name + '.*'):
                if f.suffix in ('.png', '.webp'):
                    return Image.open(f).convert('RGBA')
        raise FileNotFoundError(name)

    def person(self, name, facing=0):
        """Một khung của bộ nhân vật chung, cùng cỡ với trong game. facing: 0 xuống, 1 trái, 2 phải, 3 lên."""
        return self.load(name).crop((0, facing * 48, 48, facing * 48 + 48)).resize((41, 41), Image.NEAREST)

    def put(self, name, x, y, shade=0, depth=None, im=None):
        im = im or self.load(name)
        if shade:
            ImageDraw.Draw(self.shadows).ellipse([x - shade, y - 6, x + shade, y + 3], fill=(30, 40, 80, 80))
        self.objs.append((y if depth is None else depth, im, x, y, name))

    def preview(self, ground='ground', out='map_preview.png'):
        g = self.load(ground)
        g.alpha_composite(self.shadows)
        for _, im, x, y, _ in sorted(self.objs, key=lambda o: o[0]):
            layer = Image.new('RGBA', g.size)
            layer.paste(im, (x - im.width // 2, y - im.height))
            g.alpha_composite(layer)
        g.convert('RGB').save(self.art / out)
        print(len(self.objs), 'vật trong ảnh xem trước')


def tidy(im):
    """Theo art_check: alpha chỉ 0, 80 (bóng) hoặc 255; đáy không trống. Trả (ảnh, số px đã cắt đáy)."""
    im = im.copy()
    a = im.getchannel('A').point(lambda v: v if v in (0, 80, 255) else 80 if v >= 40 else 0)
    im.putalpha(a)
    bottom = a.getbbox()[3]
    return im.crop((0, 0, im.width, bottom)), im.height - bottom


class Exporter:
    def __init__(self, out, prefix, shared):
        self.out, self.prefix, self.shared = Path(out), prefix, shared
        self.images, self.seen = {}, {}
        for f in self.out.rglob(prefix + '_*.webp'):
            f.unlink()

    def write(self, folder, key, im, **extra):
        folder.mkdir(parents=True, exist_ok=True)
        im.save(folder / f'{key}.webp', 'WEBP', lossless=True, method=6, exact=True)
        self.images[key] = {'file': f'{key}.webp', 'w': im.width, 'h': im.height, **extra}

    def save(self, name, im):
        """Lưu một món đã tidy, ảnh trùng dùng chung khoá. Trả khoá."""
        data = (name, im.size, im.tobytes())
        if data not in self.seen:
            group, base = self.shared.get(name, (None, f'{self.prefix}_{name}'))
            key, n = base, 1
            while key in self.images:
                key, n = f'{base}_{n}', n + 1
            folder = ASSETS / 'images/props' / group if group else self.out / 'buildings'
            self.write(folder, key, im)
            self.seen[data] = key
        return self.seen[data]

    def run(self, scene, own, foot, data, depth=None, extra=None):
        """own: tên vật vẽ cho map này; foot: {tên: (rộng, sâu, lùi) hoặc hàm (x, y) -> [ô]}.

        extra(tên, x, y, item): chỉnh riêng của map. data: phần còn lại của JSON bố cục."""
        self.write(self.out, f'{self.prefix}_ground', scene.load('ground'))
        self.write(self.out, f'{self.prefix}_shadows', scene.shadows)
        foot = {**FOOT, **foot}
        objects = []
        for d, im, x, y, name in sorted((o for o in scene.objs if o[4]), key=lambda o: o[0]):
            item = {'key': name, 'x': x, 'y': y, 'depth': (depth or {}).get(name, d), 'solid': []}
            if name in own or name in self.shared:
                trimmed, pad = tidy(im)
                item['key'], item['y'] = self.save(name, trimmed), y - pad
            f = foot.get(name)
            if callable(f):
                item['solid'] = f(x, y)
            elif f:
                w, h, up = f
                item['solid'] = [[x - w // 2, y - up - h, w, h]]
            if extra:
                extra(name, x, y, item)
            objects.append(item)
        (self.out / f'{self.prefix}_map.json').write_text(json.dumps({
            'size': list(scene.size), 'layers': [{'key': f'{self.prefix}_ground'}, {'key': f'{self.prefix}_shadows'}],
            'images': self.images, 'objects': objects, **data,
        }, ensure_ascii=False, indent=1))
        print(len(self.images), 'ảnh,', len(objects), 'vật')
