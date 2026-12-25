# node preview_floors.cjs TMP && python3 preview_floors.py TMP  ->  plan/floors_preview.png
import os, sys
from PIL import Image, ImageDraw, ImageFont
NAMES = [('flag', '1. Đá ghép (đang dùng, miễn phí)'), ('slate', '2. Đá phiến xám'), ('cobble', '3. Sỏi cuội'), ('brick', '4. Gạch nung'),
         ('wood', '5. Ván gỗ'), ('tile', '6. Gạch bông'), ('lawn', '7. Thảm cỏ, lối đá')]
W, H, S, TOP = 416, 256, 2, 30
font = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Unicode.ttf', 20)
sheet = Image.new('RGB', (W * S * 2 + 10, (H * S + TOP) * 4), (30, 24, 28))
d = ImageDraw.Draw(sheet)
for i, (key, name) in enumerate(NAMES):
    x, y = (i % 2) * (W * S + 10), (i // 2) * (H * S + TOP)
    im = Image.open(os.path.join(sys.argv[1], f'floor_{key}.png')).convert('RGB').resize((W * S, H * S), Image.NEAREST)
    sheet.paste(im, (x, y + TOP)); d.text((x + 8, y + 15), name, font=font, fill=(255, 244, 214), anchor='lm')
sheet.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'plan', 'floors_preview.png'))
