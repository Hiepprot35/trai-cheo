// Ảnh soi lỗi bản rộng: node preview.cjs [thư mục ra]
const path = require('path'), os = require('os'), fs = require('fs');
const { P, scene } = require('./load.cjs');
const out = process.argv[2] || path.join(os.tmpdir(), 'market_wide');
fs.mkdirSync(out, { recursive: true });
const all = { ground: 1, stalls: 1, props: 1, nature: 1, npcs: 1, fx: 1 };
let full;
for (let i = 1; i <= 24; i++) full = scene.frame(all, i / 8);
P.save(full, path.join(__dirname, 'preview.png'));
P.save(P.crop(full, 256, 180, 640, 400).scaled(2), path.join(out, 'centre.png'));
console.log(out);
