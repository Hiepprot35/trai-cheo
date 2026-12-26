// Tháp năm tầng: node pagoda.cjs -> pagoda.png (bản duyệt, chưa vào game)
'use strict';
const L = require('../../codixel_shared/kit.cjs');
const { H, WOOD, STONE, MOSS, GLOW, hash, RED, DARK, PLASTER, GOLD } = L;

const W = 188, HH = 306, CX = 94, K = L.kit(W, HH, CX), { px, box, bd, roof } = K;
const DEPTH = 30, STEP = 46, E0 = 256;                             // mái sâu 30, mỗi tầng cao 46

function wall(half, y0, y1, ground) {
  for (let y = y0; y < y1; y++) for (let x = CX - half; x < CX + half; x++)
    px(x, y, bd(PLASTER, 4.2 - (x - CX + half) / (2 * half) - (y < y0 + (ground ? 16 : 7) ? 1.5 : 0), x, y));
  for (const x of [-half, -Math.round(half * 0.45), Math.round(half * 0.45) - 4, half - 4]) {
    box(CX + x, y0, 4, y1 - y0, RED[3]); box(CX + x, y0, 1, y1 - y0, RED[4]); box(CX + x + 3, y0, 1, y1 - y0, RED[1]);
  }
}
function lattice(x, y, w, h) {
  box(x, y, w, h, DARK[1]);
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) px(x + i, y + j, bd(GLOW, 3.8 - j / h * 2, i, j));
  for (let i = 4; i < w - 2; i += 4) box(x + i, y + 1, 1, h - 2, DARK[2]);
}
function railing(half, y) {
  box(CX - half, y, half * 2, 2, RED[3]); box(CX - half, y, half * 2, 1, RED[4]); box(CX - half, y + 5, half * 2, 2, RED[1]);
  for (let x = CX - half; x < CX + half; x += 8) { box(x, y - 1, 2, 8, RED[2]); px(x, y - 2, GOLD[4]); px(x + 1, y - 2, GOLD[2]); }
}
function bell(x, y) { box(x, y, 1, 3, DARK[0]); box(x - 1, y + 3, 3, 4, GOLD[3]); px(x - 1, y + 3, GOLD[5]); box(x - 2, y + 6, 5, 1, GOLD[1]); }

// tầng trệt: cửa gỗ cao, hai cửa lưới, thềm đá
wall(52, E0 - 4, E0 + 36, true);
for (const x of [CX - 40, CX + 22]) lattice(x, E0 + 14, 18, 18);
box(CX - 13, E0 + 8, 26, 28, DARK[0]); box(CX - 11, E0 + 10, 10, 26, WOOD.lacquer[2]); box(CX + 1, E0 + 10, 10, 26, WOOD.lacquer[1]);
for (let y = E0 + 14; y < E0 + 34; y += 6) for (const x of [-8, -4, 4, 8]) px(CX + x, y, GOLD[5]);
H.foundation(K.b, CX - 64, CX + 63, E0 + 36, E0 + 43);
for (let i = 0; i < 2; i++) { const h = 18 + i * 4, y = E0 + 40 + i * 4; box(CX - h, y, h * 2, 2, STONE[5]); box(CX - h, y + 2, h * 2, 2, STONE[2]); }

for (let i = 0; i < 5; i++) {
  const eave = E0 - i * STEP, low = 86 - i * 9, ridge = eave - DEPTH;
  roof({ ridge, eave, topHalf: low - 40, lowHalf: low, lift: 10, ribs: Math.round(low / 6), rafter: 2 });
  bell(CX - low + 1, eave - 6); bell(CX + low - 1, eave - 6);
  if (i < 4) {                                                     // thân tầng trên đè lên nóc mái dưới
    const half = low - 36, bottom = ridge + 5;
    wall(half, bottom - 22, bottom);
    lattice(CX - 8, bottom - 14, 16, 12);
    railing(half + 7, bottom - 6);
  }
}
// tướng luân: cột vàng và chín vòng trên đỉnh
const top = E0 - 4 * STEP - DEPTH;
box(CX - 12, top - 5, 24, 8, L.TILE[1]); box(CX - 12, top - 5, 24, 2, L.TILE[4]);
box(CX - 7, top - 10, 14, 6, GOLD[2]); box(CX - 7, top - 10, 14, 2, GOLD[4]);
box(CX - 1, top - 40, 3, 30, GOLD[2]); box(CX - 1, top - 40, 1, 30, GOLD[4]);
for (let i = 0; i < 7; i++) { const w = 12 - i, y = top - 14 - i * 3; box(CX - w / 2, y, w + 1, 2, GOLD[3]); box(CX - w / 2, y, 3, 1, GOLD[5]); }
box(CX - 2, top - 43, 5, 4, GOLD[4]); px(CX - 1, top - 43, GOLD[5]); box(CX - 1, top - 46, 3, 3, RED[3]);
for (let k = 0; k < 60; k++) {
  const x = CX + (k % 2 ? 1 : -1) * (36 + Math.floor(hash(k, 4) * 38)), y = E0 - 16 + Math.floor(hash(k, 3) * 6);
  box(x, y, 2, 1, MOSS[1 + (k % 3)]);
}
K.save('pagoda.png');
