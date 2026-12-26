// node export.cjs -> assets/images/sheets/soil_tiles.webp (ô cuốc) và soil_trees.webp (đất gốc cây ăn quả).
// soil_tiles: 16 cột theo mask, hàng 0 khô, hàng 1 ướt, ô 16×16.
// soil_trees: cột = TREES, hàng = (cỡ 1 sau, cỡ 1 trước, cỡ 2 sau, cỡ 2 trước), ô 56×80. Khung cây của
// plantCanvas (40×52 hoặc 54×72) nằm giữa theo chiều ngang, đáy khung ở hàng 72; thứ tự TREES và cỡ ô
// phải khớp với src/systems/farm/garden/seeds.js.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { P, tile, base, lip } = require('./soil.cjs');
const root = path.join(__dirname, '..', '..'), sheets = path.join(root, 'assets/images/sheets');
const TREES = ['apple_tree', 'plum_tree', 'lemon_tree', 'coconut_tree', 'banana_tree'], CW = 56, CH = 80, BOTTOM = 72;
const src = fs.readFileSync(path.join(root, 'src/systems/farm/garden/seeds.js'), 'utf8');
const RECTS = Object.fromEntries([...src.matchAll(/kind: '(\w+)'.*?plantRects: (\[\[.*?\]\])/gs)].map(m => [m[1], JSON.parse(m[2])]));
const plants = P.load(path.join(sheets, 'Plants.png'));
const SHEET_SOIL = ['854738', '6c3833'].map(h => P.rgb(...[0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))));

// chồng điểm ảnh, giữ đúng độ trong suốt (bóng nằm trên nền trống vẫn trong mờ)
const over = (dst, s, x, y) => {
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const c = s.px[j * s.w + i], a = (c >>> 24) / 255, X = x + i, Y = y + j;
    if (!a || X < 0 || Y < 0 || X >= dst.w || Y >= dst.h) continue;
    const d = dst.px[Y * dst.w + X], da = (d >>> 24) / 255, oa = a + da * (1 - a);
    const mix = k => Math.round((((c >>> k) & 255) * a + ((d >>> k) & 255) * da * (1 - a)) / oa);
    dst.px[Y * dst.w + X] = ((Math.round(oa * 255) << 24) | (mix(16) << 16) | (mix(8) << 8) | mix(0)) >>> 0;
  }
};

const soil = P.load(path.join(root, 'assets/submission_daneeklu/tilesets/plowed_soil.png'));
const tiles = new P.Buf(256, 32);
for (let m = 0; m < 16; m++) for (const wet of [0, 1]) over(tiles, tile(soil, m, !!wet), m * 16, wet * 16);

const trees = new P.Buf(CW * TREES.length, CH * 4);
TREES.forEach((kind, col) => [1, 2].forEach(st => {
  const cw = st === 2 ? 54 : 40, ch = st === 2 ? 72 : 52;
  // đúng cách plantCanvas đặt hình cây: khung bao tính cả đất, canh đáy, rồi mới xoá đất
  const [sx, sy, sw, sh] = RECTS[kind][st];
  const raw = P.crop(plants, sx, sy, sw, sh), bb = P.bounds(raw);
  let im = P.crop(raw, bb.x, bb.y, bb.w, bb.h);
  for (let i = 0; i < im.px.length; i++) if (SHEET_SOIL.includes(im.px[i])) im.px[i] = 0;
  const k = Math.min(1, (cw - 1) / im.w, (ch - 1) / im.h);
  if (k < 1) im = P.resize(im, Math.round(im.w * k), Math.round(im.h * k), { mode: true });
  const ox = Math.round((cw - im.w) / 2), oy = ch - 1 - im.h, solid = P.bounds(im), foot = solid.y + solid.h - 1;
  let lo = im.w, hi = 0;
  for (let j = foot - 3; j <= foot; j++) for (let i = 0; i < im.w; i++) if (im.px[j * im.w + i] >>> 24) { lo = Math.min(lo, i); hi = Math.max(hi, i); }
  const fx = ox + Math.round((lo + hi) / 2), fy = oy + foot;
  const x0 = col * CW + (CW - cw) / 2, row = (st - 1) * 2, y0 = BOTTOM - ch;
  const rx = st === 2 ? 17 : 12, ry = st === 2 ? 6 : 4;
  const back = new P.Buf(CW, CH), front = new P.Buf(CW, CH), bx = (CW - cw) / 2;
  over(back, base(rx, ry, kind.length + st), bx + fx - rx - 6, y0 + fy - 1 - ry - 6);
  const shade = new P.Buf(1, 1); shade.px[0] = (80 << 24 | 16 << 16 | 20 << 8 | 36) >>> 0;
  const sr = st === 2 ? 10 : 7;
  for (let j = -2; j <= 2; j++) for (let i = -sr; i <= sr; i++) if ((i / sr) ** 2 + (j / 2.4) ** 2 <= 1) over(back, shade, bx + fx + i + 1, y0 + fy + j);
  const half = Math.min(st === 2 ? 9 : 6, Math.max(3, Math.round((hi - lo) / 2) + 1));
  over(front, lip(half, st + kind.length), bx + fx - half, y0 + fy - 2);
  over(trees, back, x0 - bx, row * CH);
  over(trees, front, x0 - bx, (row + 1) * CH);
}));

for (const [name, buf] of [['soil_tiles', tiles], ['soil_trees', trees]]) {
  P.save(buf, path.join(sheets, name + '.png'));
  execFileSync('python3', [path.join(root, 'scripts/to_webp.py'), path.join(sheets, name + '.png')]);
}
console.log('soil_tiles + soil_trees ->', path.relative(root, sheets));
