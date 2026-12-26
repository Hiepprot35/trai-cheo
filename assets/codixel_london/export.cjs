// Tách phố London thành asset game: node export.cjs  (cần python3 + Pillow)
// Art vẽ bằng london_art.py, export.py ghi export/*.webp và export/ldn_map.json.
const { execFileSync } = require('child_process'), path = require('path');
execFileSync('python3', [path.join(__dirname, 'export.py')], { stdio: 'inherit' });
