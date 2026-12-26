// Quán trà, hành lang, cầu đỏ, khoang thuyền mái: node small.cjs -> *.png
'use strict';
const L = require('../../codixel_shared/kit.cjs');
const { H, WOOD, ROOF, STONE, MOSS, GLOW, hash, RED, DARK, PLASTER, GOLD } = L;

function lattice(K, x, y, w, h) {
  K.box(x, y, w, h, DARK[1]);
  for (let j = 2; j < h - 2; j++) for (let i = 2; i < w - 2; i++) K.px(x + i, y + j, K.bd(GLOW, 3.8 - j / h * 2, i, j));
  for (let i = 6; i < w - 2; i += 6) K.box(x + i, y + 2, 1, h - 4, DARK[2]);
  K.box(x + 2, y + Math.round(h / 2), w - 4, 1, DARK[2]);
}
const wall = (K, x0, x1, y0, y1, shadow) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) K.px(x, y, K.bd(PLASTER, 4.2 - (x - x0) / (x1 - x0) * 0.8 - (y < y0 + shadow ? 1.6 : 0), x, y)); };
const post = (K, x, y0, y1, r) => { for (let i = 0; i < 6; i++) K.box(x + i, y0, 1, y1 - y0, r[[2, 4, 3, 2, 1, 0][i]]); K.box(x - 1, y1 - 3, 8, 3, STONE[2]); K.box(x - 1, y1 - 3, 8, 1, STONE[5]); };

{ // quán trà: vách gỗ, rèm chàm, quầy bày trà
  const CX = 80, K = L.kit(160, 132, CX), { box, px } = K;
  wall(K, 24, 136, 66, 118, 18);
  lattice(K, 30, 88, 28, 24); box(62, 84, 40, 34, DARK[0]);
  for (let x = 62; x < 102; x += 10) { box(x, 84, 9, 15, ROOF.blue[2]); box(x, 84, 9, 2, ROOF.blue[4]); box(x + 8, 84, 1, 15, ROOF.blue[0]); box(x + 3, 90, 3, 3, PLASTER[5]); }
  box(106, 100, 28, 4, WOOD.honey[4]); box(106, 104, 28, 14, WOOD.honey[2]);
  for (const x of [109, 117, 126]) { box(x, 94, 5, 6, PLASTER[4]); box(x, 94, 5, 1, PLASTER[5]); box(x + 1, 92, 2, 2, MOSS[3]); }
  for (const x of [24, 58, 102, 130]) post(K, x, 66, 119, WOOD.walnut);
  H.foundation(K.b, 18, 141, 118, 126);
  K.roof({ ridge: 18, eave: 72, topHalf: 40, lowHalf: 74, lift: 9, tile: ROOF.bark, ribs: 22, rafter: 2 });
  box(CX - 44, 12, 88, 10, ROOF.bark[1]); box(CX - 44, 12, 88, 3, ROOF.bark[4]);
  box(138, 80, 1, 5, DARK[0]); box(134, 85, 9, 14, RED[3]); box(134, 85, 3, 14, RED[4]); box(135, 90, 7, 3, GLOW[4]); box(135, 99, 7, 2, DARK[2]);
  K.save('teahouse.png');
}
{ // hành lang: mái ngói trên cột son, vách lửng
  const CX = 60, K = L.kit(120, 116, CX), { box } = K;
  wall(K, 14, 106, 58, 104, 17);
  for (const x of [22, 50, 78]) lattice(K, x, 78, 20, 18);
  box(14, 74, 92, 3, RED[2]); box(14, 98, 92, 4, RED[2]); box(14, 98, 92, 1, RED[4]);
  for (const x of [14, 43, 71, 100]) post(K, x, 58, 104, RED);
  H.foundation(K.b, 8, 111, 103, 111);
  K.roof({ ridge: 16, eave: 64, topHalf: 36, lowHalf: 56, lift: 7, ribs: 15, rafter: 2 });
  box(CX - 40, 10, 80, 10, L.TILE[1]); box(CX - 40, 10, 80, 3, L.TILE[4]);
  for (const s of [-1, 1]) { box(CX + s * 40 - 3, 5, 6, 15, GOLD[3]); box(CX + s * 40 - 3, 5, 2, 15, GOLD[5]); }
  K.save('corridor.png');
}
{ // cầu đỏ bắc nam: ván vồng giữa sáng hơn, lan can hai bên
  const CX = 46, K = L.kit(92, 156, CX), { px, box, bd } = K;
  for (let y = 16; y < 150; y++) {
    const t = (y - 16) / 134, bulge = Math.sin(Math.PI * t), half = 27 + Math.round(bulge * 5);
    for (let x = CX - half; x < CX + half; x++) {
      let v = 2.4 + Math.cos(Math.PI * t) * -0.2 + bulge * 1.4 - (x - CX + half) / (2 * half) * 0.8 + (hash(Math.floor(y / 7), 9) - 0.5) * 0.7;
      if (y % 7 === 0) v -= 1.6; else if (y % 7 === 1) v += 0.6;
      px(x, y, bd(WOOD.honey, v, x, y));
    }
    for (const s of [-1, 1]) {
      const x = CX + s * half - (s < 0 ? 7 : 0);
      box(x, y, 7, 1, RED[2]); box(x + 1, y, 2, 1, RED[4]); box(x + 6, y, 1, 1, RED[0]);
    }
  }
  for (const t of [0, 0.25, 0.5, 0.75, 1]) for (const s of [-1, 1]) {
    const y = Math.round(16 + t * 134), x = CX + s * (27 + Math.round(Math.sin(Math.PI * t) * 5)) - (s < 0 ? 8 : 1);
    box(x, y - 14, 9, 18, RED[2]); box(x, y - 14, 3, 18, RED[4]); box(x + 8, y - 14, 1, 18, RED[0]);
    box(x - 1, y - 16, 11, 3, DARK[1]); box(x + 2, y - 23, 5, 7, GOLD[3]); box(x + 3, y - 23, 2, 2, GOLD[5]);
  }
  K.save('bridge.png');
}
{ // khoang thuyền mái, đặt lên thân thuyền
  const CX = 62, K = L.kit(124, 58, CX), { box, px, bd } = K;
  box(24, 30, 76, 26, DARK[0]);
  for (const x of [29, 47, 65, 83]) lattice(K, x, 33, 13, 19);
  for (const x of [22, 98]) post(K, x, 28, 56, RED);
  K.roof({ ridge: 8, eave: 31, topHalf: 30, lowHalf: 56, lift: 5, tile: ROOF.bark, ribs: 16, rafter: 1 });
  box(CX - 33, 4, 66, 7, ROOF.bark[1]); box(CX - 33, 4, 66, 2, ROOF.bark[4]);
  for (let x = 30; x < 100; x += 17) { box(x, 36, 7, 9, RED[3]); box(x, 36, 2, 9, RED[4]); box(x + 2, 39, 3, 3, GLOW[4]); }
  K.save('cabin.png');
}
