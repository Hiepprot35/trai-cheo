// biểu tượng món soba lạnh (zaru soba) cho túi đồ: node icon_soba.cjs  →  assets/ui/icons/items/item_soba.webp
const os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const K = require('../codixel_log_houses/parts.cjs');

const OUT = '#3a2430';
const WOOD = ['#5a3524', '#8a5a35', '#b37a4c', '#d9a66a'];
const NOODLE = ['#7d6a58', '#a8947a', '#cdbb9b', '#e8dbbd'];
const NORI = ['#16241c', '#27402c'];
const CUP = ['#27304f', '#3d4c78', '#62739f', '#d8ddec'];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

const c = K.canvas(P, 64, 64);
const dot = (x, y, col) => c.dot(x, y - 8, rgb(col));   // dịch lên cho ngang tâm các biểu tượng khác
const ellipse = (cx, cy, rx, ry, col) => {
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1.02) dot(cx + x, cy + y, col(x, y));
};

// khay tre: vành gỗ, lòng đan nan
ellipse(28, 40, 18, 10, () => OUT);
ellipse(28, 39, 17, 9, (x, y) => (y > 3 ? WOOD[0] : y < -4 ? WOOD[3] : WOOD[2]));
ellipse(28, 38, 14, 7, x => (((x + 28) % 4 === 0) ? WOOD[0] : WOOD[1]));
// ổ mì: các vòng sợi chồng nhau, sáng phía trên trái
ellipse(27, 35, 12, 7, () => NOODLE[0]);
ellipse(27, 34, 11, 6, () => NOODLE[1]);
for (const [cx, cy, rx, ry] of [[22, 34, 6, 3], [31, 35, 7, 3], [26, 32, 7, 3], [29, 37, 6, 2], [23, 36, 5, 2]]) {
  for (let a = 0; a < 40; a++) {
    const t = a / 40 * Math.PI * 2, x = Math.round(cx + Math.cos(t) * rx), y = Math.round(cy + Math.sin(t) * ry);
    dot(x, y, Math.sin(t) < -0.3 ? NOODLE[3] : Math.cos(t) < 0 ? NOODLE[2] : NOODLE[0]);
  }
}
// rong biển thái sợi
for (const [x, y] of [[23, 29], [27, 28], [31, 30], [25, 31]]) for (let i = 0; i < 4; i++) { dot(x + i, y + (i >> 1), NORI[i < 2 ? 1 : 0]); dot(x + i, y + (i >> 1) + 1, NORI[0]); }
// chén nước chấm
ellipse(46, 37, 7, 3, () => OUT);
for (let y = 37; y <= 45; y++) {
  const w = y < 42 ? 7 : 7 - (y - 41);
  dot(46 - w - 1, y, OUT); dot(46 + w + 1, y, OUT);
  for (let x = -w; x <= w; x++) dot(46 + x, y, x < -3 ? CUP[2] : x > 3 ? CUP[0] : CUP[1]);
}
for (let x = -3; x <= 3; x++) dot(46 + x, 46, OUT);
ellipse(46, 37, 6, 2, () => CUP[3]);
ellipse(46, 37, 4, 1, () => '#4a2c1e');
for (let x = -5; x <= 5; x++) if (x % 2 === 0) dot(46 + x, 41, CUP[3]);
// đôi đũa gác trước khay
for (let i = 0; i < 30; i++) {
  const x = 12 + i, y = 51 - Math.round(i * 0.22);
  dot(x, y, WOOD[3]); dot(x, y + 1, WOOD[0]);
  if (i < 26) { dot(x + 2, y + 3, WOOD[2]); dot(x + 2, y + 4, OUT); }
}

const png = path.join(__dirname, '../ui/icons/items/item_soba.png');
P.save(c, png);
execFileSync('python3', [path.join(__dirname, '../../scripts/to_webp.py'), png]);
