// Vẽ lại và tách 2 map vùng rừng núi thành asset game: node export.cjs  (cần python3 + Pillow, thư viện codixel)
const { execFileSync } = require('child_process'), path = require('path');
for (const f of ['props', 'ground']) execFileSync('node', [path.join(__dirname, 'art', f + '.cjs')], { stdio: 'inherit' });
execFileSync('python3', [path.join(__dirname, 'export.py')], { stdio: 'inherit' });
