// node preview.cjs TMP : TMP phải có Plants.png (preview.py chuẩn bị). Ra soil_1x.png và soil_body.png.
const fs = require('fs'), path = require('path');
const { P, dress, tile, base, lip } = require('./soil.cjs');
const root = path.join(__dirname, '..', '..'), tmp = process.argv[2];
const sheet = P.load(path.join(tmp, 'Plants.png'));
const soil = P.load(path.join(tmp, 'plowed_soil.png'));
const src = fs.readFileSync(path.join(root, 'src/systems/farm/garden/seeds.js'), 'utf8');
const RECTS = Object.fromEntries([...src.matchAll(/kind: '(\w+)'.*?plantRects: (\[\[.*?\]\])/gs)].map(m => [m[1], JSON.parse(m[2])]));
const over = (dst, s, x, y) => { for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const c = s.px[j * s.w + i], a = c >>> 24; if (a > 250) dst.pset(x + i, y + j, c); else if (a) dst.pset(x + i, y + j, P.col(P.mix(P.unpack(dst.get(x + i, y + j)), P.unpack(c), a / 255))); } };

// cây rau và cây con: đúng cách plantCanvas cắt, mô đất tô lại
function plant(kind, st, dirt) {
  const [x, y, w, h] = RECTS[kind][st];
  const raw = P.crop(sheet, x, y, w, h), bb = P.bounds(raw);
  let im = dress(P.crop(raw, bb.x, bb.y, bb.w, bb.h), { ...dirt, cx: bb.w / 2 });
  const k = Math.min(1, 23 / (im.w - 4), 28 / im.h);
  if (k < 1) im = P.resize(im, Math.round(im.w * k), Math.round(im.h * k), { mode: true });
  const out = new P.Buf(Math.max(24, im.w), 28);
  over(out, im, Math.round((out.w - im.w) / 2), 28 - im.h);
  return out;
}

// cây ăn quả: giữ nguyên hình cũ trong Plants.png (cắt đúng như plantCanvas, đã xoá mảng đất đỏ),
// chỉ thêm đất dưới gốc: vạt đất -> bóng -> cây -> gờ đất đè chân thân. (x, y) = giữa đáy canvas cây.
const SHEET_SOIL = ['854738', '6c3833'].map(h => P.rgb(...[0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))));
function tree(dst, kind, st, x, y) {
  const cw = st === 2 ? 54 : 40, ch = st === 2 ? 72 : 52;
  const [sx, sy, sw, sh] = RECTS[kind][st];
  const raw = P.crop(sheet, sx, sy, sw, sh), bb = P.bounds(raw);
  let im = P.crop(raw, bb.x, bb.y, bb.w, bb.h);
  for (let i = 0; i < im.px.length; i++) if (SHEET_SOIL.includes(im.px[i])) im.px[i] = 0;
  const k = Math.min(1, (cw - 1) / im.w, (ch - 1) / im.h);
  if (k < 1) im = P.resize(im, Math.round(im.w * k), Math.round(im.h * k), { mode: true });
  const ox = x - cw / 2 + Math.round((cw - im.w) / 2), oy = y - 1 - im.h;
  const solid = P.bounds(im), foot = solid.y + solid.h - 1;
  let lo = im.w, hi = 0;
  for (let j = foot - 3; j <= foot; j++) for (let i = 0; i < im.w; i++) if (im.px[j * im.w + i] >>> 24) { lo = Math.min(lo, i); hi = Math.max(hi, i); }
  const fx = ox + Math.round((lo + hi) / 2), fy = oy + foot;
  const rx = st === 2 ? 17 : 12, ry = st === 2 ? 6 : 4, b = base(rx, ry, kind.length + st);
  over(dst, b, fx - rx - 6, fy - 1 - ry - 6);
  const shade = new P.Buf(1, 1); shade.px[0] = (80 << 24 | 16 << 16 | 20 << 8 | 36) >>> 0;
  const sr = st === 2 ? 10 : 7;
  for (let j = -2; j <= 2; j++) for (let i = -sr; i <= sr; i++) if ((i / sr) ** 2 + (j / 2.4) ** 2 <= 1) over(dst, shade, fx + i + 1, fy + j);
  over(dst, im, ox, oy);
  const half = Math.min(st === 2 ? 9 : 6, Math.max(3, Math.round((hi - lo) / 2) + 1)), l = lip(half, st + kind.length);
  over(dst, l, fx - half, fy - 2);
}

const W = 300, H = 290, S = 5;
const b = new P.Buf(W, H), rn = P.rng(5);
b.rect(0, 0, W, H, P.rgb(120, 175, 66));
for (let i = 0; i < 2200; i++) { const x = rn() * W | 0, y = rn() * H | 0, c = rn() < 0.5 ? P.rgb(138, 192, 66) : P.rgb(102, 160, 62); b.pset(x, y, c); b.pset(x + 1, y - 1, c); b.pset(x + 2, y, c); }
const hoe = (cells, wet = () => false) => {
  const has = new Set(cells.map(([x, y]) => x + ',' + y));
  for (const [x, y, px, py] of cells.map(([x, y]) => [x, y, x * 16, y * 16])) {
    const mask = (has.has(x + ',' + (y - 1)) ? 1 : 0) | (has.has(x + 1 + ',' + y) ? 2 : 0) | (has.has(x + ',' + (y + 1)) ? 4 : 0) | (has.has(x - 1 + ',' + y) ? 8 : 0);
    over(b, tile(soil, mask, wet(x, y)), px, py);
  }
};
const block = (x0, y0, cols, rows) => Array.from({ length: cols * rows }, (_, i) => [x0 + i % cols, y0 + (i / cols | 0)]);
const put = (kind, st, tx, ty, wet) => { const c = plant(kind, st, { wet }); over(b, c, tx * 16 + 8 - c.w / 2 | 0, ty * 16 + 15 - 28); };

// ruộng 8×3, hàng dưới vừa tưới; thêm ô lẻ và mảng chữ L
hoe(block(1, 1, 8, 3), (x, y) => y === 3);
hoe([[10, 1], [12, 1], [13, 1], [13, 2], [10, 3], [11, 3]], (x, y) => x === 10 && y === 3);
['radish', 'chili', 'wheat', 'cauliflower'].forEach((k, i) => { put(k, i === 3 ? 2 : 0, 1 + i * 2, 1); put(k, 1, 2 + i * 2, 1); });
['radish', 'chili', 'wheat', 'sunflower'].forEach((k, i) => { put(k, 2, 1 + i * 2, 2); put(k, 0, 2 + i * 2, 3, true); });
put('onion', 2, 13, 2); put('radish', 2, 10, 1);

// cây ăn quả: cây non và cây lớn
['apple_tree', 'plum_tree', 'lemon_tree'].forEach((k, i) => { tree(b, k, 1, 26 + i * 100, 148); tree(b, k, 2, 72 + i * 100, 148); });
['coconut_tree', 'banana_tree'].forEach((k, i) => { tree(b, k, 1, 26 + i * 100, 230); tree(b, k, 2, 72 + i * 100, 230); });

// nhà kính: chậu và luống gỗ
const pot = P.load(path.join(root, 'assets/codixel_greenhouse/export/gh_pot_soil.png')), bed = P.load(path.join(root, 'assets/codixel_greenhouse/export/gh_bed_small.png'));
const gh = (kind, st) => plant(kind, st, { pal: 'gh', maxHalf: 5 });
[['radish', 2, 30], ['chili', 2, 62], ['wheat', 1, 94]].forEach(([k, st, x]) => { over(b, pot, x - pot.w / 2 | 0, 286 - pot.h); const c = gh(k, st); over(b, c, x - c.w / 2 | 0, 278 - c.h); });
over(b, bed, 150, 244);
[['onion', 2, 13, -23], ['onion', 1, 35, -23], ['radish', 0, 13, -12], ['chili', 2, 35, -12]].forEach(([k, st, x, oy]) => { const c = plant(k, st, { pal: 'gh' }); over(b, c, 150 + x - c.w / 2 | 0, 244 + 40 + oy - c.h); });

P.save(b, path.join(tmp, 'soil_1x.png'));
P.save(b.scaled(S), path.join(tmp, 'soil_body.png'));
