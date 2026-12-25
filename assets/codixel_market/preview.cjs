// Ảnh soi lỗi: node preview.cjs [thư mục ra] — toàn cảnh, từng layer, các khung hoạt ảnh.
const path = require('path'), os = require('os'), fs = require('fs');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const lib = require('./scene.cjs')(P, Object.fromEntries(['kit', 'ground', 'stalls', 'props', 'npcs'].map(n => [n, require(`./${n}.cjs`)])));
const scene = lib.create();

const out = process.argv[2] || path.join(os.tmpdir(), 'market');
fs.mkdirSync(out, { recursive: true });
const all = { ground: 1, stalls: 1, props: 1, npcs: 1, fx: 1 };
const full = scene.frame(all, 1.0);
P.save(full.scaled(4), path.join(out, 'full.png'));
P.save(full, path.join(out, 'full_1x.png'));
const only = k => scene.frame({ [k]: 1 }, 1.0);
P.save(P.sheet(['ground', 'stalls', 'props', 'npcs', 'fx'].map(k => ({ buf: only(k), label: k.toUpperCase(), scale: 2 })), { cols: 2 }), path.join(out, 'layers.png'));
P.save(P.sheet([0, 0.25, 0.5, 0.75, 4, 11.5].map(t => ({ buf: scene.frame(all, t), label: 'T ' + t, scale: 2 })), { cols: 3 }), path.join(out, 'frames.png'));
console.log(out);
