# python3 preview.py TMP : đổi sheet webp sang png cho preview.cjs, chạy nó -> plan/preview.png
import os, sys, shutil, subprocess
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.join(here, '..', '..'); tmp = sys.argv[1]
for name in ('Plants', 'plowed_soil'):
    Image.open(os.path.join(root, f'assets/images/sheets/{name}.webp' if name == 'plowed_soil' else f'assets/images/sheets/{name}.png')).convert('RGBA').save(os.path.join(tmp, name + '.png'))
subprocess.run(['node', os.path.join(here, 'preview.cjs'), tmp], check=True)
shutil.copy(os.path.join(tmp, 'soil_body.png'), os.path.join(here, 'plan', 'preview.png'))
