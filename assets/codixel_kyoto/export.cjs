// Vẽ lại và tách map Kyoto thành asset game: node export.cjs  (cần python3 + Pillow, thư viện codixel)
const { execFileSync } = require('child_process'), path = require('path');
for (const f of ['shrine', 'pavilion', 'pagoda', 'stage', 'small', 'ground']) execFileSync('node', [path.join(__dirname, 'art', f + '.cjs')], { stdio: 'inherit' });
execFileSync('python3', [path.join(__dirname, 'export.py')], { stdio: 'inherit' });
