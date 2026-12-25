# sơ đồ bố trí Bước 1 (chỉ để duyệt, không nạp vào game): python3 layout.py
import json, os
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')
W, H, S = 416, 256, 3
F = lambda n: ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Unicode.ttf', n)
def img(p): return Image.open(os.path.join(ROOT, p)).convert('RGBA')

base = Image.new('RGBA', (W, H), (176, 150, 112, 255)); d = ImageDraw.Draw(base)
d.rectangle([0, 0, W - 1, 63], fill=(122, 172, 170, 255))                 # vách kính sau
for x in range(16, W - 8, 32): d.line([x, 4, x, 52], fill=(232, 201, 142, 255), width=3)
d.rectangle([0, 28, W, 30], fill=(232, 201, 142, 255)); d.rectangle([0, 0, W, 4], fill=(201, 154, 94, 255))
d.rectangle([0, 52, W, 63], fill=(132, 126, 130, 255))                   # chân tường đá
for x in (0, 400): d.rectangle([x, 0, x + 15, H], fill=(96, 140, 140, 255))
d.rectangle([0, 240, 191, H], fill=(132, 126, 130, 255)); d.rectangle([224, 240, W, H], fill=(132, 126, 130, 255))
d.rectangle([176, 64, 239, H - 1], fill=(198, 126, 88, 255))              # trục gạch nung giữa
d.rectangle([192, 240, 223, H - 1], fill=(122, 82, 52, 255))              # cửa

beds = [(64, 112), (256, 112), (64, 176), (256, 176)]
for x, y in beds:
    d.rectangle([x, y, x + 95, y + 31], fill=(112, 76, 56, 255), outline=(214, 164, 98, 255), width=3)
    for i in range(1, 6): d.line([x + i * 16, y + 3, x + i * 16, y + 28], fill=(88, 58, 44, 255))

def put(path, cx, base_y, box=None):
    a = img(path)
    if box: a = a.crop(box)
    a = a.crop(a.getbbox()); base.alpha_composite(a, (int(cx - a.width / 2), int(base_y - a.height)))
M, I, C, FM = 'assets/images/props/srw_market/', 'assets/images/props/interior/', 'assets/images/props/cafe/', 'assets/images/props/farm/'
# bàn ươm (vẽ bằng code ở Bước 3)
d.rectangle([32, 64, 111, 79], fill=(214, 164, 98, 255), outline=(78, 48, 40, 255))
put(FM + 'ff_sack_grain.webp', 126, 80) if False else put(I + 'cpi_sacks.webp', 128, 80)
put(I + 'cpi_bookcase_empty.webp', 160, 80); put(I + 'cpi_bookcase_empty.webp', 256, 80)
put(M + 'srw_mkt_table_flower.png', 304, 80)
d.rectangle([344, 62, 383, 79], fill=(132, 126, 130, 255), outline=(60, 50, 60, 255)); d.rectangle([348, 66, 379, 74], fill=(90, 170, 200, 255))  # bể nước
for x in (80, 144, 272, 336):                                             # giỏ treo (chờ ảnh mẫu)
    d.line([x, 4, x, 14], fill=(78, 48, 40, 255)); d.ellipse([x - 9, 14, x + 9, 28], outline=(34, 70, 44, 255), width=2)
for y in (128, 192):                                                      # chậu dọc hai vách
    put(M + 'srw_mkt_plant_tall.png', 24, y); put(M + 'srw_mkt_plant_tall.png', 392, y)
put(C + 'cafe_plant.webp', 30, 238); put(C + 'cafe_plant_flower.webp', 386, 206)
put(M + 'srw_mkt_bucket_water.png', 52, 238); put(I + 'cpi_stool_front.webp', 374, 238); put(I + 'cpi_plant_pot.webp', 24, 100)
# nhân vật chính (ô 64, tỉ lệ 0.85) và cún (dog_sit) đúng cỡ trong game
def fit(a, scale=None, height=None):
    a = a.crop(a.getbbox()); k = scale if scale else height / a.height
    return a.resize((max(1, round(a.width * k)), max(1, round(a.height * k))), Image.NEAREST)
hero = fit(img('assets/codixel_villagers/export/hero.png').crop((0, 0, 64, 64)), scale=.85)
base.alpha_composite(hero, (198 - hero.width // 2, 232 - hero.height))
dog = img([os.path.join('assets/dogs', f) for f in sorted(os.listdir(os.path.join(ROOT, 'assets/dogs'))) if f.startswith('dog_sit-')][0])
dog = fit(dog, height=18); base.alpha_composite(dog, (222 - dog.width // 2, 232 - dog.height))
out = base.resize((W * S, H * S), Image.NEAREST); o = ImageDraw.Draw(out, 'RGBA')
for x in range(0, W + 1, 16): o.line([x * S, 0, x * S, H * S], fill=(255, 255, 255, 28))
for y in range(0, H + 1, 16): o.line([0, y * S, W * S, y * S], fill=(255, 255, 255, 28))
def tag(x, y, text, size=15):
    f = F(size); box = o.textbbox((x * S, y * S), text, font=f, anchor='mm')
    o.rectangle([box[0] - 5, box[1] - 3, box[2] + 5, box[3] + 3], fill=(40, 24, 30, 220))
    o.text((x * S, y * S), text, font=f, fill=(255, 244, 214, 255), anchor='mm')
for i, (x, y) in enumerate(beds): tag(x + 48, y + 16, f'LUỐNG {i + 1}  6×2 ô = 12 cây')
tag(72, 86, 'A. Bàn ươm + bao đất'); tag(160, 58, 'B. Kệ tầng'); tag(280, 58, 'B. Kệ + khay hoa'); tag(364, 86, 'C. Bể nước, vòi')
tag(208, 36, 'vách kính sau: thấp thoáng vườn'); tag(208, 20, 'D. giỏ treo (cần ảnh mẫu) ○', 13)
tag(208, 150, 'trục đi giữa'); tag(208, 249, 'CỬA (x 192–223)', 14); tag(208, 188, 'nhân vật + cún (đúng cỡ)', 13)
tag(52, 160, '2 ô', 13); tag(208, 96, '2 ô', 13); tag(112, 160, '2 ô', 13); tag(112, 224, '2 ô', 13)
canvas = Image.new('RGBA', (W * S, H * S + 40), (30, 24, 28, 255)); canvas.alpha_composite(out, (0, 40))
ImageDraw.Draw(canvas).text((10, 20), 'NHÀ KÍNH 416×256 (26×16 ô, ô 16px) — sơ đồ, chưa phải tranh thật', font=F(18), fill=(255, 244, 214, 255), anchor='lm')
canvas.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'step1_layout.png'))
