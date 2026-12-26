// Gác Vàng ba tầng mái vỏ bách: node pavilion.cjs -> pavilion.png (bản duyệt, chưa vào game)
'use strict';
const L = require('../../codixel_shared/kit.cjs');
const { H, WOOD, ROOF, STONE, MOSS, GLOW, hash, RED, DARK, PLASTER, GOLD } = L;

const CX = 124, K = L.kit(248, 278, CX), { px, box, bd, roof } = K;
const BARK = { tile: ROOF.bark, ribs: 24, rafter: 2 };

// tường dát vàng: ván đứng, sáng bên trái, tối dưới hiên
function goldWall(half, y0, y1, shadow) {
  for (let y = y0; y < y1; y++) for (let x = CX - half; x < CX + half; x++) {
    let v = 3.7 - (x - CX + half) / (2 * half) * 1.3 - (y < y0 + shadow ? 1.3 : 0) + ((x - CX + 600) % 8 === 0 ? -0.9 : 0);
    px(x, y, bd(GOLD, v, x, y));
  }
  for (const x of [CX - half, CX - Math.round(half / 3), CX + Math.round(half / 3) - 5, CX + half - 5]) {
    box(x, y0, 5, y1 - y0, GOLD[3]); box(x, y0, 2, y1 - y0, GOLD[5]); box(x + 4, y0, 1, y1 - y0, GOLD[1]);
  }
}
function window_(x, y, w, h, cusp) {
  box(x, y, w, h, GOLD[1]);
  for (let j = 2; j < h - 1; j++) for (let i = 2; i < w - 2; i++) {
    if (cusp && j < 7 && Math.abs(i - w / 2 + 0.5) > 2 + (j - 2) * 1.6) continue;   // cửa hoa đầu
    px(x + i, y + j, bd(GLOW, 3.8 - j / h * 2, i, j));
  }
  box(x + w / 2, y + 3, 1, h - 4, DARK[2]); box(x + 2, y + Math.round(h * 0.6), w - 4, 1, DARK[2]);
}
function railing(half, y) {
  box(CX - half, y + 8, half * 2, 3, WOOD.honey[2]); box(CX - half, y + 8, half * 2, 1, WOOD.honey[4]);
  box(CX - half, y, half * 2, 2, GOLD[3]); box(CX - half, y, half * 2, 1, GOLD[5]);
  for (let x = CX - half; x < CX + half - 2; x += 10) { box(x, y - 2, 3, 12, GOLD[2]); box(x, y - 2, 1, 12, GOLD[4]); }
}
function hip(ridge, half) {                                        // nóc ngắn giữa mái
  box(CX - half - 3, ridge - 5, half * 2 + 6, 8, ROOF.bark[1]);
  box(CX - half - 3, ridge - 5, half * 2 + 6, 2, ROOF.bark[4]);
  for (const s of [-1, 1]) { box(CX + s * (half + 2) - 3, ridge - 8, 6, 9, GOLD[3]); box(CX + s * (half + 2) - 3, ridge - 8, 2, 9, GOLD[5]); }
}

/* tầng 1: gỗ mộc, cửa mở ra hiên trên mặt hồ */
function ground() {
  for (let y = 214; y < 260; y++) for (let x = CX - 90; x < CX + 90; x++) px(x, y, bd(PLASTER, 4.1 - (x - CX + 90) / 220 - (y < 232 ? 1.6 : 0), x, y));
  box(CX - 90, 233, 180, 4, DARK[2]); box(CX - 90, 233, 180, 1, DARK[4]);
  for (const x of [CX - 80, CX - 52, CX + 30, CX + 58]) window_(x, 238, 22, 20);
  box(CX - 22, 236, 44, 24, DARK[0]); for (let x = CX - 18; x < CX + 20; x += 8) box(x, 238, 2, 20, DARK[2]);
  for (const x of [-90, -56, -26, 22, 52, 85]) { box(CX + x, 222, 5, 40, DARK[2]); box(CX + x, 222, 2, 40, DARK[4]); }
  box(CX - 106, 260, 212, 3, WOOD.honey[4]); box(CX - 106, 263, 212, 3, WOOD.honey[1]);
  for (let x = CX - 100; x < CX + 100; x += 22) { box(x, 266, 5, 6, DARK[1]); box(x, 266, 2, 6, DARK[3]); }
  H.foundation(K.b, CX - 108, CX + 107, 271, 275);
}
function phoenix() {
  const y = 34;
  box(CX - 5, y - 4, 10, 6, GOLD[2]); box(CX - 5, y - 4, 10, 1, GOLD[4]);                   // đế
  box(CX - 1, y - 9, 2, 5, GOLD[2]);
  box(CX - 5, y - 16, 10, 7, GOLD[3]); box(CX - 4, y - 16, 6, 2, GOLD[5]);                   // thân
  box(CX - 7, y - 22, 4, 8, GOLD[4]); box(CX - 10, y - 21, 3, 2, GOLD[2]); box(CX - 6, y - 24, 3, 2, RED[3]);
  for (let i = 0; i < 9; i++) {                                                             // cánh giương và đuôi
    box(CX + 1 + i, y - 17 - i, 3, 4, GOLD[i % 3 ? 4 : 3]);
    box(CX + 4 + i, y - 12 - Math.round(i * i / 10), 2, 2, GOLD[i % 2 ? 3 : 5]);
  }
}

ground();
roof({ ridge: 180, eave: 224, topHalf: 74, lowHalf: 118, lift: 13, ...BARK });
goldWall(66, 154, 188, 10);                                        // tầng 2 dát vàng
for (const x of [CX - 52, CX - 14, CX + 24]) window_(x, 160, 28, 22);
railing(78, 176);
roof({ ridge: 109, eave: 153, topHalf: 50, lowHalf: 94, lift: 12, ...BARK });
goldWall(44, 82, 117, 10);                                         // tầng 3 dát vàng
for (const x of [CX - 32, CX - 9, CX + 14]) window_(x, 89, 18, 23, true);
railing(54, 105);
roof({ ridge: 38, eave: 81, topHalf: 8, lowHalf: 66, lift: 11, ...BARK });
hip(38, 8);
phoenix();
for (let k = 0; k < 90; k++) {                                     // rêu trên mái dưới
  const y = 207 + Math.floor(hash(k, 3) * 8), x = CX + (k % 2 ? 1 : -1) * (30 + Math.floor(hash(k, 4) * 68));
  box(x, y, 2, 1, MOSS[1 + (k % 3)]);
}
K.save('pavilion.png');
