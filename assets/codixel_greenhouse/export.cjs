// node export.cjs -> export/gh_*.png (build nạp vào HOUSES) và src/maps/interiors/greenhouseData.js (khung phòng cho cảnh Greenhouse)
const fs = require('fs'), path = require('path'), os = require('os');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const { W, H, build, FLOOR_IDS } = require('./room.cjs');
const { items } = require('./furnish.cjs');
const out = path.join(__dirname, 'export');
fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(out)) if (/^gh_.*\.png$/.test(f)) fs.unlinkSync(path.join(out, f));
const room = build();                                   // không bóng đồ: đồ đạc dời được, game tự vẽ bóng
P.save(room.bg, path.join(out, 'gh_room.png'));
// mỗi kiểu nền mua ở tiệm là một ảnh phòng riêng; 'flag' chính là gh_room
for (const id of FLOOR_IDS) if (id !== 'flag') P.save(build({ floor: id }).bg, path.join(out, `gh_floor_${id}.png`));
const sprites = items();
for (const n in sprites) P.save(sprites[n], path.join(out, n + '.png'));
const list = a => '[\n' + a.map(v => '    ' + JSON.stringify(v)).join(',\n') + ',\n  ]';
fs.writeFileSync(path.join(__dirname, '..', '..', 'src', 'maps', 'interiors', 'greenhouseData.js'), `// Sinh bởi assets/codixel_greenhouse/export.cjs — không sửa tay.
export const GREENHOUSE = {
  w: ${W}, h: ${H}, bg: 'gh_room', door: { x0: 192, x1: 224 },
  solids: ${list(room.solids)},
  glows: ${list(room.glows)},
  lighting: ${JSON.stringify(room.lighting)},
};
`);
console.log('gh_room +', FLOOR_IDS.length - 1, 'nền +', Object.keys(sprites).length, 'sprite');
