// Nhà hát, hai nhà trắng, tượng, cột, bình, đài phun, sạp, thuyền, cây ô liu và bách: node props.cjs
'use strict';
const G = require('../../codixel_shared/kit.cjs');
const { P, H, MARBLE, CLAY, BLUE, SHADE, SEA, GOLD, MOSS, WOOD, STONE, ROOF, PLASTER, hash, R } = G;
const OLIVE = R('#24322c', '#3a4c38', '#546a48', '#708860', '#93a676', '#bcc89a');
const CYPR = R('#0e2028', '#163028', '#214434', '#2e5a3a', '#42744a', '#62925a');
const PINK = R('#6a2c50', '#a8486e', '#d86e8e', '#ee96aa', '#f8bcc8', '#ffe2e6');

{ // nhà hát: sáu bậc ghế đá nửa vòng, thấy cả mặt ngồi và thành bậc
  const W = 344, HH = 216, K = G.kit(W, HH), { px, box, bd } = K, cx = 172, cy = 150;
  const ring = (i, lift) => ({ rx: 168 - i * 19, ry: 128 - i * 15, lift });
  for (let i = 0; i < 6; i++) {
    const a = ring(i), inner = ring(i + 1), h = 22 - i * 3;           // bậc ngoài cao hơn
    for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) {
      const top = ((x - cx) / a.rx) ** 2 + ((y - cy + h) / a.ry) ** 2, face = ((x - cx) / a.rx) ** 2 + ((y - cy) / a.ry) ** 2;
      if (y > cy + 8 - h * 0 && top > 1) continue;
      if (y > cy + 14) continue;
      const hole = ((x - cx) / inner.rx) ** 2 + ((y - cy + h - 3) / inner.ry) ** 2 < 1;
      if (hole) continue;
      const ang = Math.atan2((y - cy) / a.ry, (x - cx) / a.rx), joint = Math.abs((ang * 14) % 1) < 0.07;
      if (top <= 1) {
        const edge = top > 0.93;
        px(x, y, bd(MARBLE, (edge ? 4.8 : 3.6) - (x - cx) / a.rx * 0.6 - (joint ? 1.4 : 0) - (i % 2) * 0.4, x, y));
      } else if (face <= 1 && y >= cy - h) px(x, y, bd(MARBLE, 2 - (x - cx) / a.rx - (joint ? 0.8 : 0), x, y));
    }
  }
  for (const deg of [222, 270, 318]) {                                  // lối bậc thang
    const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
    for (let k = 0; k <= 22; k++) {
      const f = k / 22, x = Math.round(cx + c * (58 + 104 * f)), y = Math.round(cy + s * (40 + 80 * f) - 7 - 15 * f);
      box(x - 6, y, 13, 3, MARBLE[5]); box(x - 6, y + 3, 13, 2, MARBLE[1]);
    }
  }
  for (let y = -34; y <= 34; y++) for (let x = -60; x <= 60; x++) {      // sân diễn lát đá tròn
    const d = Math.hypot(x / 60, y / 34);
    if (d > 1) continue;
    px(cx + x, cy + 12 + y, bd(PLASTER, d > 0.92 ? 1.6 : Math.floor(d * 6) % 2 ? 3 : 3.8, cx + x, cy + 12 + y));
  }
  box(cx - 9, cy + 2, 18, 8, MARBLE[5]); box(cx - 9, cy + 10, 18, 8, MARBLE[2]); box(cx - 2, cy - 4, 4, 6, GOLD[3]);
  for (let k = 0; k < 90; k++) box(8 + hash(k, 1) * 40 + (k % 2) * 286, cy + 6 + hash(k, 2) * 8, 2, 2, MOSS[1 + (k % 3)]);
  K.save('theatre.png');
}

function house(name, seed, trim) {
  const W = 132, HH = 148, K = G.kit(W, HH), { px, box, bd, poly, line, ball } = K, cx = 66;
  K.gableRoof(cx, 62, 80, 28, 44);
  poly([[10, 80], [cx, 56], [122, 80]], (x, y) => bd(PLASTER, 4.6 - (x - 10) / 130, x, y));
  line(5, 80, cx, 52, MARBLE[5], 4); line(cx, 52, 127, 80, MARBLE[4], 4);
  for (let y = 80; y < 134; y++) for (let x = 10; x < 122; x++) px(x, y, bd(PLASTER, 4.4 - (x - 10) / 140 - (y < 86 ? 1.8 : 0) + (P.fbm(x / 14, y / 11, seed) - 0.5) * 1.2, x, y));
  ball(cx, 70, 7, 7, trim, 3); ball(cx, 70, 3, 3, BLUE, 4);
  ball(cx, 101, 13, 9, trim, 3); box(cx - 13, 101, 27, 33, trim[2]); box(cx - 13, 101, 3, 33, trim[4]);
  box(cx, 94, 1, 40, trim[0]); for (const y of [106, 122]) box(cx - 10, y, 21, 2, trim[1]); box(cx - 5, 114, 2, 3, GOLD[5]); box(cx + 4, 114, 2, 3, GOLD[5]);
  for (const x of [19, 93]) {
    box(x - 1, 95, 22, 25, MARBLE[3]); box(x + 1, 97, 18, 21, SHADE[1]);
    for (let j = 0; j < 17; j++) for (let i = 0; i < 14; i++) px(x + 3 + i, 99 + j, bd(G.GLOW, 3.6 - j / 9, i, j));
    box(x + 9, 99, 2, 17, trim[1]); box(x + 3, 107, 14, 1, trim[1]);
    for (const s of [-6, 19]) { box(x + s, 97, 7, 21, trim[2]); for (let j = 99; j < 117; j += 4) box(x + s + 1, j, 5, 1, trim[4]); }
    box(x - 3, 120, 26, 3, MARBLE[5]); box(x - 3, 123, 26, 2, MARBLE[2]);
  }
  H.foundation(K.b, 7, 124, 133, 141);
  box(cx - 18, 141, 36, 3, MARBLE[5]); box(cx - 18, 144, 36, 2, MARBLE[2]);
  const left = seed % 2;
  for (let k = 0; k < 300; k++) {                                         // giàn hoa giấy rủ một góc
    const x = (left ? 6 : 88) + hash(k, seed) * 38, y = 76 + hash(k, seed + 1) ** 1.8 * 46 + (left ? Math.max(0, x - 20) : Math.max(0, 112 - x)) * -0.1;
    box(x, y, 3, 2, k % 4 === 0 ? G.MOSS[2] : PINK[1 + (k % 4)]);
  }
  for (const x of [left ? 108 : 14]) { ball(x, 135, 7, 7, CLAY, 3); box(x - 4, 126, 9, 3, CLAY[4]); ball(x, 122, 7, 5, OLIVE, 3); }
  K.save(`${name}.png`);
}
house('house_blue', 1, BLUE);
house('house_green', 2, R('#1c3430', '#285044', '#3a7058', '#52906c', '#74b088', '#a4d0ac'));

{ // nữ thần cầm giáo và khiên
  const K = G.kit(48, 96), { box, poly, line, ball, bd } = K;
  box(9, 70, 30, 5, MARBLE[5]); K.tube(12, 75, 24, 15, MARBLE); box(8, 90, 32, 4, MARBLE[2]); box(8, 90, 32, 1, MARBLE[4]);
  box(18, 79, 12, 6, GOLD[2]); box(18, 79, 12, 2, GOLD[4]);
  poly([[18, 32], [30, 32], [35, 70], [13, 70]], (x, y) => bd(MARBLE, 4.8 - (x - 13) / 8, x, y));
  for (const [a, b] of [[20, 17], [24, 24], [28, 32]]) line(a, 42, b, 69, MARBLE[2]);
  line(19, 40, 30, 44, GOLD[3], 2);
  ball(24, 23, 5, 6, MARBLE, 4); ball(24, 17, 6, 4, GOLD, 3); box(23, 8, 3, 6, CLAY[3]); box(20, 6, 9, 4, CLAY[4]); box(20, 6, 9, 1, CLAY[5]);
  line(39, 9, 39, 70, GOLD[2], 2); poly([[36, 11], [40, 0], [44, 11]], GOLD[4]); line(29, 36, 39, 42, MARBLE[4], 3);
  ball(12, 47, 10, 13, GOLD, 3); ball(12, 47, 6, 9, BLUE, 3); ball(12, 47, 2, 3, GOLD, 4);
  K.save('statue.png');
}
for (const [name, broken] of [['pillar', false], ['pillar_broken', true]]) {
  const K = G.kit(30, 86), top = broken ? 38 : 4;
  K.column(8, top, 76 - top);
  if (broken) for (let x = 0; x < 30; x++) for (let y = top; y < top + 4 + (x * 7) % 9; y++) K.b.px[y * 30 + x] = 0;
  K.box(3, 76, 24, 4, MARBLE[5]); K.tube(3, 80, 24, 5, MARBLE);
  for (let k = 0; k < 30; k++) K.box(3 + hash(k, 5) * 22, 79 + hash(k, 6) * 5, 2, 2, MOSS[1 + (k % 3)]);
  K.save(`${name}.png`);
}
{ const K = G.kit(40, 26); K.tube(5, 6, 26, 14, MARBLE, 4); K.box(5, 6, 26, 3, MARBLE[5]); K.ball(31, 13, 5, 7, MARBLE, 3); K.ball(31, 13, 2, 3, MARBLE, 2); K.save('drum.png'); }
for (const [name, body, band] of [['amphora_0', CLAY, SHADE], ['amphora_1', G.WOOD.honey, CLAY], ['amphora_2', MARBLE, BLUE]]) {
  const K = G.kit(20, 32), { box, line, ball } = K;
  ball(10, 19, 7, 9, body, 3); K.tube(7, 4, 6, 7, body); box(5, 2, 10, 3, body[4]); box(7, 28, 7, 3, body[1]);
  line(7, 5, 2, 11, body[2], 2); line(2, 11, 4, 15, body[2], 2); line(13, 5, 17, 11, body[1], 2); line(17, 11, 15, 15, body[1], 2);
  box(3, 17, 15, 5, band[2]); for (let x = 4; x < 16; x += 3) box(x, 18 + (x % 2), 2, 2, GOLD[4]);
  K.save(`${name}.png`);
}
{ // đài phun nước hai tầng
  const K = G.kit(116, 100), { box, line, ball, px, bd } = K, cx = 58;
  const basin = (y, rx, ry, depth) => {
    for (let j = -ry; j <= ry + depth; j++) for (let i = -rx; i <= rx; i++) {
      const top = (i / rx) ** 2 + (j / ry) ** 2, low = (i / rx) ** 2 + ((j - depth) / ry) ** 2, water = (i / (rx - 6)) ** 2 + (j / (ry - 4)) ** 2;
      if (water <= 1) px(cx + i, y + j, bd(SEA, 2.2 + Math.sin(i / 4 + j) * 0.5 + (j < -ry / 3 ? -1 : 0.4), cx + i, y + j));
      else if (top <= 1) px(cx + i, y + j, bd(MARBLE, 4.6 - (i / rx + j / ry) * 0.6, cx + i, y + j));
      else if (j > 0 && (low <= 1 || j <= depth)) px(cx + i, y + j, bd(MARBLE, 3.2 - i / rx * 1.6 - (((i + 200) % 16) === 0 ? 1.2 : 0), cx + i, y + j));
    }
  };
  basin(70, 56, 20, 9);
  K.tube(cx - 6, 36, 12, 34, MARBLE, 4);
  basin(38, 27, 10, 5);
  K.tube(cx - 3, 17, 7, 20, MARBLE); ball(cx, 14, 6, 6, GOLD, 3);
  for (const s of [-1, 1]) {
    line(cx + s * 4, 18, cx + s * 13, 20, SEA[5], 2); line(cx + s * 13, 20, cx + s * 18, 34, SEA[5], 2);
    line(cx + s * 25, 40, cx + s * 32, 49, SEA[5], 2); line(cx + s * 32, 49, cx + s * 35, 66, SEA[4], 2);
    for (let k = 0; k < 6; k++) box(cx + s * (30 + k * 2), 66 + (k % 3) * 2, 2, 1, SEA[5]);
  }
  K.save('fountain.png');
}
{ // sạp bán gốm và quả
  const K = G.kit(92, 78), { box, poly, ball } = K;
  for (const x of [9, 79]) K.tube(x, 20, 4, 54, WOOD.walnut);
  box(12, 24, 68, 26, SHADE[2]);
  box(6, 48, 80, 8, WOOD.honey[4]); box(6, 48, 80, 2, WOOD.honey[5]);
  for (let x = 8; x < 84; x += 12) { K.tube(x, 56, 11, 18, WOOD.honey); box(x + 11, 56, 1, 18, WOOD.walnut[1]); }
  for (let i = 0; i < 18; i++) ball(52 + (i % 6) * 5, 47 - Math.floor(i / 6) * 4, 3, 3, [OLIVE, CLAY, GOLD][Math.floor(i / 6)], 3);
  for (const [x, ramp] of [[15, CLAY], [28, MARBLE], [40, CLAY]]) { ball(x, 40, 5, 7, ramp, 3); box(x - 2, 29, 5, 5, ramp[3]); box(x - 3, 28, 7, 2, ramp[4]); }
  for (let i = 0; i < 7; i++) {
    const c = i % 2 ? MARBLE : CLAY, a = 2 + i * 12.6, b2 = 12 + i * 9.7;
    poly([[b2, 4], [b2 + 9.7, 4], [a + 12.6, 24], [a, 24]], (x, y) => K.bd(c, 4 - (y - 4) / 12, x, y));
    ball(Math.round(a + 6), 24, 6, 5, c, 3);
  }
  box(12, 2, 68, 3, WOOD.walnut[3]);
  K.save('stall.png');
}
for (const [name, seed, r] of [['olive_0', 3, 30], ['olive_1', 8, 27], ['olive_2', 14, 24]]) {
  const K = G.kit(96, 92), { line, ball } = K, cx = 48;
  line(cx, 88, cx - 3, 66, WOOD.walnut[2], 9); line(cx - 2, 86, cx - 5, 66, WOOD.walnut[4], 2);      // thân vặn
  for (const [x, y] of [[-20, 46], [4, 36], [22, 48]]) { line(cx - 3, 68, cx + x, y, WOOD.walnut[2], 5); line(cx - 4, 66, cx + x - 1, y, WOOD.walnut[3], 2); }
  const k0 = r / 30;
  [[-22, 44, 18, 13], [23, 45, 18, 13], [0, 30, 24, 16], [-10, 50, 14, 10], [12, 51, 13, 9]].forEach(([dx, y, rx, ry], c) => {   // chùm lá
    for (let k = 0; k < 110; k++) {
      const a = hash(k, seed + c) * 6.283, d = Math.sqrt(hash(k, seed + c + 9));
      const u = Math.cos(a) * d, v = Math.sin(a) * d, lv = 2.6 - (u + v * 1.2) * 1.4 + (hash(k, c) - 0.5) * 1.4;
      ball(Math.round(cx + dx * k0 + u * rx * k0), Math.round(y + v * ry * k0), 3, 2, OLIVE, Math.max(1, Math.min(4, Math.round(lv))));
    }
  });
  for (let k = 0; k < 46; k++) { const x = 16 + Math.floor(hash(k, seed) * 64), y = 16 + Math.floor(hash(k, seed + 1) * 40); if (K.b.px[y * 96 + x] >>> 24) K.box(x, y, 2, 2, k % 3 ? OLIVE[5] : SHADE[2]); }
  K.save(`${name}.png`);
}
for (const [name, h, rx] of [['cypress_0', 104, 13], ['cypress_1', 86, 11]]) {
  const K = G.kit(36, 120), cx = 18, base = 114;
  K.tube(cx - 2, base - 10, 5, 12, WOOD.walnut);
  for (let k = 0; k < 420; k++) {                                          // tán hình ngọn lửa, lá mọc chếch lên
    const f = hash(k, h) , y = base - 8 - f * h, half = rx * Math.pow(Math.sin(Math.PI * Math.min(0.96, f * 0.82 + 0.12)), 0.8) * (1 - f * 0.25);
    const x = cx + (hash(k, rx) * 2 - 1) * half, lv = 2.6 - (x - cx) / rx * 1.7 + (hash(k, 3) - 0.5) * 1.6;
    K.ball(Math.round(x), Math.round(y), 3, 4, CYPR, Math.max(1, Math.min(4, Math.round(lv))));
  }
  K.save(`${name}.png`);
}
{ // thuyền buồm: thân nhìn từ trên (chung với Kyoto), buồm sọc kéo cao khỏi boong
  const K = G.kit(150, 74), { box, poly, line, ball } = K;
  box(73, 2, 5, 70, WOOD.honey[2]); box(73, 2, 2, 70, WOOD.honey[4]);
  box(34, 8, 82, 4, WOOD.honey[3]); box(34, 8, 82, 1, WOOD.honey[5]);
  poly([[40, 12], [110, 12], [106, 34], [103, 52], [75, 59], [47, 52], [44, 34]], (x, y) => {
    const stripe = Math.floor((x - 40) / 10) % 2, belly = Math.sin((x - 40) / 70 * Math.PI);
    return K.bd(stripe ? CLAY : MARBLE, 2.4 + belly * 2 - (y - 12) / 40, x, y);
  });
  line(44, 34, 106, 34, SHADE[4]); ball(75, 33, 12, 12, GOLD, 3); ball(75, 33, 6, 6, BLUE, 3);
  K.save('sail.png');
}
