// Sân khấu gỗ trên hàng cột cao: node stage.cjs -> stage.png (bản duyệt, chưa vào game)
'use strict';
const L = require('../../codixel_shared/kit.cjs');
const { H, WOOD, ROOF, STONE, MOSS, GLOW, hash, RED, DARK, PLASTER, GOLD } = L;

const W = 250, HH = 214, CX = 125, K = L.kit(W, HH, CX), { px, box, bd, roof } = K;
const W2 = WOOD.walnut, W3 = WOOD.honey;

// giàn cột: cột tròn, xà ngang hai tầng, nêm đầu xà
box(CX - 112, 148, 224, 56, DARK[0], 0.55);
for (const y of [170, 188]) {
  box(CX - 114, y, 228, 5, W2[2]); box(CX - 114, y, 228, 1, W2[4]); box(CX - 114, y + 4, 228, 1, W2[0]);
}
for (let i = 0; i < 8; i++) {
  const x = CX - 109 + i * 31;
  for (let k = 0; k < 7; k++) box(x + k, 150, 1, 54, W2[[2, 4, 4, 3, 2, 1, 0][k]]);
  for (const y of [170, 188]) { box(x - 2, y + 1, 3, 3, W3[4]); box(x + 6, y + 1, 3, 3, W3[2]); }
  box(x - 2, 202, 11, 6, STONE[2]); box(x - 2, 202, 11, 2, STONE[4]);
}
for (let k = 0; k < 220; k++) {                                    // rêu chân cột
  const x = CX - 114 + Math.floor(hash(k, 1) * 228), y = 210 - Math.floor(hash(k, 2) ** 2 * 7);
  box(x, y, 2, 2, MOSS[k % 3]);
}

// sàn gỗ nhìn từ trên, ván chạy dọc
for (let y = 124; y < 148; y++) for (let x = CX - 118; x < CX + 118; x++) {
  const id = Math.floor((x - CX + 600) / 9);
  let v = 3.9 - (x - CX + 118) / 236 - (y < 130 ? 1.4 : 0) + (hash(id, 5) - 0.5) * 0.8;
  if ((x - CX + 600) % 9 === 0) v -= 1.3;
  px(x, y, bd(W3, v, x, y));
}
box(CX - 118, 148, 236, 3, W3[2]); box(CX - 118, 148, 236, 1, W3[5]); box(CX - 118, 151, 236, 3, W2[1]);

// gian nhà: vách gỗ, cửa lùa sáng đèn
for (let y = 88; y < 126; y++) for (let x = CX - 84; x < CX + 84; x++)
  px(x, y, bd(PLASTER, 4 - (x - CX + 84) / 200 - (y < 110 ? 1.6 : 0), x, y));
box(CX - 84, 106, 168, 4, W2[2]); box(CX - 84, 106, 168, 1, W2[4]);
for (const x of [-72, -44, 22, 50]) {
  box(CX + x, 110, 22, 16, DARK[1]);
  for (let j = 0; j < 13; j++) for (let i = 0; i < 18; i++) px(CX + x + 2 + i, 112 + j, bd(GLOW, 3.8 - j / 7, i, j));
  for (let i = 6; i < 20; i += 6) box(CX + x + i, 112, 1, 13, DARK[2]);
}
box(CX - 18, 108, 36, 18, DARK[0]); for (let x = CX - 14; x < CX + 16; x += 7) box(x, 110, 2, 16, DARK[2]);
for (const x of [-86, -50, -22, 17, 45, 80]) { box(CX + x, 96, 6, 32, W2[2]); box(CX + x, 96, 2, 32, W2[4]); box(CX + x + 5, 96, 1, 32, W2[0]); }

roof({ ridge: 26, eave: 94, topHalf: 58, lowHalf: 108, lift: 14, tile: ROOF.bark, ribs: 30, rafter: 3 });
box(CX - 62, 18, 124, 12, ROOF.bark[1]); box(CX - 62, 18, 124, 3, ROOF.bark[4]); box(CX - 62, 28, 124, 2, ROOF.bark[0]);
for (let x = CX - 56; x < CX + 54; x += 9) box(x, 23, 5, 4, ROOF.bark[3]);
for (const s of [-1, 1]) {                                         // đầu nóc bắt chéo (chigi)
  for (let i = 0; i < 14; i++) box(CX + s * (50 + i) - 2, 20 - i, 4, 3, W2[i > 11 ? 4 : 2]);
  box(CX + s * 63 - 2, 5, 4, 3, GOLD[4]);
}

// lan can trước mép sàn, đầu cột bịt đồng
box(CX - 118, 134, 236, 3, W2[3]); box(CX - 118, 134, 236, 1, W2[5]); box(CX - 118, 142, 236, 2, W2[2]);
for (let x = CX - 118; x <= CX + 114; x += 17.8) {
  const i = Math.round(x);
  box(i, 131, 4, 19, W2[2]); box(i, 131, 1, 19, W2[4]); box(i, 128, 4, 3, GOLD[3]); px(i + 1, 128, GOLD[5]);
}
K.save('stage.png');
