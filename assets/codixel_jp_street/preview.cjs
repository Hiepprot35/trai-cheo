// Ảnh soi lỗi: node preview.cjs [thư mục ra] — toàn cảnh ×3, từng layer, các khung hoạt ảnh.
const path = require('path'), os = require('os'), fs = require('fs');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const H = { render: require('../codixel_log_houses/house.cjs').render, K: require('../codixel_log_houses/parts.cjs'), I: require('../codixel_log_houses/iso.cjs'), PADX: 8, HEAD: 32 };
const scene = require('./scene.cjs')(P, H, require('./palette.cjs'), require('./machiya.cjs')).create();

const out = process.argv[2] || path.join(os.tmpdir(), 'jp_street');
fs.mkdirSync(out, { recursive: true });
const all = { ground: 1, buildings: 1, props: 1, trees: 1, fx: 1 };
const full = scene.frame(all, 1.0);
P.save(full.scaled(3), path.join(out, 'full.png'));
P.save(full, path.join(out, 'full_1x.png'));
const only = k => scene.frame({ [k]: 1 }, 1.0);
P.save(P.sheet(['ground', 'buildings', 'props', 'trees', 'fx'].map(k => ({ buf: only(k), label: k.toUpperCase(), scale: 1 })), { cols: 2 }), path.join(out, 'layers.png'));
P.save(P.sheet([0, 4.45, 4.7, 5.2, 6, 8].map(t => ({ buf: scene.frame(all, t), label: 'T ' + t, scale: 2 })), { cols: 3 }), path.join(out, 'frames.png'));
console.log(out);
