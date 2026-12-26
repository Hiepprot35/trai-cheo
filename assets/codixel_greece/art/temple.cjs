// Đền Doric: node temple.cjs -> temple.png
'use strict';
const G = require('../../codixel_shared/kit.cjs');
const { H, MARBLE, CLAY, BLUE, SHADE, GOLD, MOSS, WOOD, hash } = G;

const W = 336, HH = 290, CX = 168, HALF = 158, EAVE = 152, RISE = 54;
const K = G.kit(W, HH), { px, box, bd, poly, line, ball } = K;
const COLTOP = EAVE + 30, COLH = 70, FLOOR = COLTOP + COLH;

K.gableRoof(CX, HALF, EAVE, RISE, 78);
// đầu hồi: khung cẩm thạch, lòng xanh, phù điêu
poly([[CX - HALF, EAVE], [CX, EAVE - RISE], [CX + HALF, EAVE]], (x, y) => bd(MARBLE, 4.3 - (x - CX) / HALF * 0.6, x, y));
poly([[CX - 126, EAVE - 6], [CX, EAVE - RISE + 11], [CX + 126, EAVE - 6]], (x, y) => bd(BLUE, 1.6 + (y - EAVE + 40) / 30, x, y));
line(CX - 126, EAVE - 6, CX, EAVE - RISE + 11, BLUE[0], 2); line(CX, EAVE - RISE + 11, CX + 126, EAVE - 6, BLUE[0], 2);
for (const [dx, s] of [[0, 30], [-24, 23], [24, 23], [-46, 17], [46, 17], [-66, 12], [66, 12]]) {   // các vị thần
  const x = CX + dx, b = EAVE - 7, t = b - s, side = dx < 0 ? -1 : 1;
  poly([[x - 3, t + 7], [x + 3, t + 7], [x + 6, b], [x - 6, b]], (i, j) => bd(MARBLE, 4.6 - (i - x + 4) / 5, i, j));
  line(x - 1, t + 9, x - 3, b - 1, MARBLE[2]); line(x + 2, t + 11, x + 3, b - 1, MARBLE[2]);
  ball(x, t + 3, 3, 3, MARBLE, 4); box(x - 3, t, 7, 2, MARBLE[2]);
  line(x + side * 3, t + 9, x + side * 9, t + (dx ? 13 : 2), MARBLE[4], 2);
}
for (const side of [-1, 1]) { const x = CX + side * 90; poly([[x - side * 8, EAVE - 14], [x + side * 24, EAVE - 8], [x + side * 24, EAVE - 6], [x - side * 8, EAVE - 6]], MARBLE[4]); ball(x - side * 10, EAVE - 16, 3, 3, MARBLE, 4); }
line(CX - HALF, EAVE - 1, CX, EAVE - RISE - 1, MARBLE[5], 3); line(CX, EAVE - RISE - 1, CX + HALF, EAVE - 1, MARBLE[5], 3);
line(CX - HALF, EAVE + 2, CX, EAVE - RISE + 3, MARBLE[2]); line(CX, EAVE - RISE + 3, CX + HALF, EAVE + 2, MARBLE[2]);
for (const [x, y] of [[CX, EAVE - RISE - 2], [CX - HALF + 5, EAVE - 2], [CX + HALF - 5, EAVE - 2]]) {   // cành cọ vàng trên nóc
  box(x - 4, y - 5, 9, 6, GOLD[2]); box(x - 4, y - 5, 9, 1, GOLD[4]);
  for (const [dx, h] of [[-5, 8], [-2, 12], [1, 15], [4, 12], [7, 8]]) { line(x, y - 5, x + dx - 1, y - 5 - h, GOLD[3], 2); px(x + dx - 1, y - 5 - h, GOLD[5]); }
}
// dầm, dải triglyph và ô phù điêu
box(8, EAVE, W - 16, 7, MARBLE[4]); box(8, EAVE, W - 16, 2, MARBLE[5]);
box(8, EAVE + 7, W - 16, 15, MARBLE[3]);
for (let x = 14, n = 0; x < W - 24; x += 26, n++) {
  box(x, EAVE + 7, 11, 15, BLUE[2]); box(x, EAVE + 7, 11, 2, BLUE[4]);
  for (const i of [2, 5, 8]) box(x + i, EAVE + 10, 1, 11, BLUE[0]);
  if (x + 26 < W - 14) { box(x + 14, EAVE + 9, 9, 11, CLAY[2]); box(x + 17, EAVE + 11 + n % 2, 3, 8 - n % 2, MARBLE[4]); box(x + 17, EAVE + 10 + n % 2, 3, 2, MARBLE[5]); }
}
box(8, EAVE + 22, W - 16, 4, MARBLE[5]); box(8, EAVE + 26, W - 16, 2, MARBLE[1]);
for (let x = 11; x < W - 12; x += 8) box(x, EAVE + 28, 3, 2, MARBLE[3]);
// gian thờ sau hàng cột
for (let y = COLTOP; y < FLOOR; y++) for (let x = 16; x < W - 16; x++) px(x, y, bd(SHADE, (y - COLTOP) / 24 - ((x % 13) === 0 ? -0.8 : 0), x, y));
box(CX - 21, FLOOR - 56, 42, 56, GOLD[1]); box(CX - 23, FLOOR - 58, 46, 3, MARBLE[3]);
for (const s of [-18, 1]) { box(CX + s, FLOOR - 53, 17, 53, WOOD.honey[2]); box(CX + s, FLOOR - 53, 2, 53, WOOD.honey[4]); for (let j = FLOOR - 48; j < FLOOR - 4; j += 10) for (const i of [4, 11]) { box(CX + s + i, j, 2, 2, GOLD[4]); } }
box(CX - 4, FLOOR - 28, 2, 4, GOLD[5]); box(CX + 3, FLOOR - 28, 2, 4, GOLD[5]);
for (const x of [20, 59, 98, 131, 191, 224, 263, 302]) K.column(x, COLTOP, COLH);
for (const x of [CX - 68, CX + 68]) {                                      // chậu lửa đồng
  line(x - 5, FLOOR, x, FLOOR - 18, GOLD[1], 2); line(x + 5, FLOOR, x, FLOOR - 18, GOLD[1], 2);
  box(x - 8, FLOOR - 24, 17, 6, GOLD[2]); box(x - 8, FLOOR - 24, 17, 2, GOLD[4]);
  poly([[x - 6, FLOOR - 24], [x - 4, FLOOR - 36], [x - 1, FLOOR - 30], [x + 2, FLOOR - 40], [x + 6, FLOOR - 30], [x + 7, FLOOR - 24]], CLAY[4]);
  poly([[x - 3, FLOOR - 24], [x, FLOOR - 33], [x + 4, FLOOR - 24]], GOLD[5]);
}
for (let i = 0; i < 4; i++) {                                              // thềm bốn bậc
  const x = 14 - i * 4, y = FLOOR + i * 8;
  box(x, y, W - x * 2, 3, MARBLE[5]);
  for (let j = y + 3; j < y + 8; j++) for (let k = x; k < W - x; k++) px(k, j, bd(MARBLE, 2.6 - (k - x) / W - (j === y + 7 ? 1 : 0), k, j));
  for (let k = x + 13 + (i % 2) * 13; k < W - x - 4; k += 29) box(k, y + 3, 1, 5, MARBLE[1]);
}
for (let k = 0; k < 260; k++) {                                            // rêu chân thềm
  const x = (k % 2 ? 8 : W - 62) + Math.floor(hash(k, 1) * 54), y = FLOOR + 31 - Math.floor(hash(k, 2) ** 2 * 10);
  box(x, y, 2, 1, MOSS[1 + (k % 3)]);
}
K.save('temple.png');
