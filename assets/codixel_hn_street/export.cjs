// Tách phố Golden Palace thành asset game: node export.cjs  (cần python3 + Pillow)
// Art vẽ bằng art.py + extra.py, export.py ghi export/*.webp và export/hns_map.json.
const { execFileSync } = require('child_process'), path = require('path');
execFileSync('python3', [path.join(__dirname, 'export.py')], { stdio: 'inherit' });
