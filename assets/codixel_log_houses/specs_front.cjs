// Nhà chính diện kiểu Stardew Valley. d là chiều sâu mái; t.B là chân tường trước.
const F = (name, w, h, wood, roof, draw) => ({ name, w, h: h + 36, wood, roof, draw, flat: true });   // +36: chỗ cho mái dài

// quán cà phê hai gian đầu hồi, biển CAFE; cũng dùng cho bản chơi assets/codixel_cafe
function cafe() {
  const DOOR_X = 72, AWN = ['#3f7249', '#f5f0dc'];
  const spec = F('house_cafe', 230, 122, 'honey', 'bark', t => {
    const B = t.B;
    t.blk({ x: 132, w: 88, wall: 46, d: 24, rise: 38, roof: 'front', stone: 12 });   // gian phụ, tủ kính lớn
    t.chim(194, B - 101, B - 80); t.round(176, B - 60, 7);
    t.win(146, B - 29, 58, 19, { goods: 1 }); t.awn(AWN, 138, 214, B - 44);
    t.blk({ x: 10, w: 124, wall: 74, d: 26, rise: 44, roof: 'front', stone: 12 });   // gian chính hai tầng
    t.round(DOOR_X, B - 98, 8);
    for (const x of [24, 64, 104]) t.win(x, B - 67, 16, 15, { box: 1 });
    t.door(DOOR_X - 11, { w: 22, h: 32, main: 1 });
    t.win(22, B - 28, 28, 17, { goods: 1 }); t.win(94, B - 28, 28, 17, { goods: 1 });
    t.awn(AWN, 14, 130, B - 46); t.sign('cup', 136, B - 34);
    t.bush(9, 6); t.bush(221, 6);
  });
  // biển gỗ CAFE ở đầu hồi: vẽ đè sau cùng, dy là chỗ trống phía trên cộng "nhịp thở"
  spec.over = (P, b, padx, dy) => {
    const W = [[44, 27, 44], [76, 43, 40], [102, 57, 42], [132, 80, 47], [162, 108, 60], [196, 146, 88]], K = [255, 246, 220];
    const cx = DOOR_X + padx, y = spec.h - 5 - 86 + dy;
    b.rect(cx - 27, y, cx + 27, y + 15, W[0]); b.rect(cx - 26, y + 1, cx + 26, y + 14, W[3]);
    b.rect(cx - 26, y + 1, cx + 26, y + 2, W[5]); b.rect(cx - 26, y + 13, cx + 26, y + 14, W[1]);
    b.rect(cx - 22, y + 7, cx - 14, y + 12, K); b.rect(cx - 14, y + 8, cx - 12, y + 11, K);
    b.rect(cx - 20, y + 3, cx - 19, y + 6, W[5]); b.rect(cx - 17, y + 4, cx - 16, y + 6, W[5]);
    P.text(b, cx - 9, y + 3, 'CAFE', K, 2);
  };
  return spec;
}

module.exports = [
  F('house_home', 131, 128, 'honey', 'red', t => {          // nhà chính: đầu hồi trái, hiên cửa bên phải
    t.blk({ x: 44, w: 76, wall: 40, d: 28, rise: 34, roof: 'front' });
    t.chim(102, t.B - 92, t.B - 60); t.round(82, t.B - 54, 6);
    t.door(80); t.win(100, t.B - 27, 14, 14, { shut: 1 }); t.porch(66, 119, [80, 95]);
    t.blk({ x: 12, w: 52, wall: 42, d: 18, rise: 36, roof: 'front', base: t.B + 1 });
    t.round(38, t.B - 55, 7); t.win(27, t.B - 29, 22, 16, { box: 1 });
    t.bush(9, 5); t.bush(122, 4); t.logs(108, t.B + 2, 2);
  }),
  F('house_villa_a', 109, 122, 'birch', 'blue', t => {
    t.blk({ x: 10, w: 90, wall: 60, d: 24, rise: 34, roof: 'front', stone: 28 });
    t.chim(80, t.B - 100, t.B - 66); t.round(55, t.B - 74, 7);
    t.win(20, t.B - 54, 14, 17); t.win(76, t.B - 54, 14, 17); t.win(46, t.B - 54, 18, 17);
    t.balcony(13, 97, t.B - 32); t.door(47, { w: 16 }); t.win(20, t.B - 22, 16, 12, { box: 1 }); t.win(74, t.B - 22, 16, 12, { box: 1 });
    t.bush(8, 6); t.bush(102, 6);
  }),
  F('house_villa_b', 99, 134, 'honey', 'blue', t => {       // đầu hồi cao
    t.blk({ x: 11, w: 77, wall: 44, d: 26, rise: 58, roof: 'front', cover: 'board' });
    t.chim(74, t.B - 92, t.B - 60); t.round(49, t.B - 84, 7); t.win(36, t.B - 66, 27, 17, { box: 1 });
    t.door(42); t.win(18, t.B - 29, 16, 17, { shut: 0 }); t.win(65, t.B - 29, 16, 17, { shut: 0 });
    t.beam(8, 91, t.B - 40); t.bush(9, 5); t.bush(90, 5);
  }),
  F('house_apartment', 98, 164, 'cedar', 'slate', t => {
    t.blk({ x: 10, w: 78, wall: 104, d: 24, rise: 32, roof: 'front', stone: 30 });
    t.chim(70, t.B - 146, t.B - 112); t.round(49, t.B - 116, 8);
    for (const y of [t.B - 92, t.B - 60]) { t.win(19, y, 14, 17); t.win(42, y, 14, 17); t.win(65, y, 14, 17); }
    t.balcony(14, 84, t.B - 71); t.balcony(14, 84, t.B - 39);
    t.door(41, { w: 16 }); t.win(17, t.B - 23, 14, 13); t.win(67, t.B - 23, 14, 13); t.lantern(37, t.B - 22); t.lantern(58, t.B - 22);
  }),
  F('house_row', 222, 107, 'honey', 'green', t => {         // ba căn liền
    t.blk({ x: 7, w: 68, wall: 34, d: 18, rise: 34, roof: 'front' });
    t.round(41, t.B - 48, 6); t.win(14, t.B - 24, 28, 14, { goods: 1 }); t.door(51);
    t.blk({ x: 78, w: 70, wall: 40, d: 24, rise: 30, roof: 'front', wood: 'walnut', ramp: 'bark' });
    t.chim(130, t.B - 82, t.B - 56); t.round(113, t.B - 51, 6);
    t.door(105, { w: 16, main: 1 }); t.win(84, t.B - 24, 14, 13); t.win(128, t.B - 24, 14, 13); t.porch(80, 146, [105, 121]);
    t.blk({ x: 151, w: 64, wall: 32, d: 18, rise: 38, roof: 'gambrel', wood: 'cedar', ramp: 'red' });
    t.win(176, t.B - 54, 14, 11); t.door(156, { w: 14 }); t.win(178, t.B - 24, 30, 14, { goods: 1 });
    t.awn(['#3f7249', '#f5f0dc'], 153, 213, t.B - 34); t.sign('beer', 68, t.B - 40); t.barrel(75); t.barrel(147); t.bush(4, 4); t.bush(218, 4);
  }),
  F('house_flower', 111, 112, 'honey', 'rose', t => {
    t.blk({ x: 14, w: 82, wall: 36, d: 22, rise: 40, roof: 'gambrel' });
    t.chim(80, t.B - 82, t.B - 56); t.win(45, t.B - 60, 20, 14, { box: 1 });
    t.door(48); t.win(19, t.B - 24, 24, 14, { goods: 1 }); t.win(68, t.B - 24, 24, 14, { goods: 1 });
    t.awn(['#d85678', '#fff1f4'], 15, 95, t.B - 35); t.sign('flower', 98, t.B - 44); t.flowers(14, 42); t.flowers(68, 96); t.ivy(16, t.B, 40);
  }),
  F('house_boba', 102, 128, 'birch', 'teal', t => {
    t.blk({ x: 13, w: 76, wall: 46, d: 26, rise: 44, roof: 'front' });
    t.chim(72, t.B - 92, t.B - 62); t.round(51, t.B - 67, 10);
    t.door(44); t.win(18, t.B - 25, 22, 15, { goods: 1 }); t.win(62, t.B - 25, 22, 15, { goods: 1 });
    t.awn(['#48a68a', '#f2fcf8'], 14, 88, t.B - 36); t.sign('boba', 88, t.B - 46); t.lantern(40, t.B - 22); t.crate(14, 1); t.bush(94, 5);
  }),
  cafe(),
  F('house_furniture', 112, 95, 'cedar', 'orange', t => {   // kho xưởng mái gambrel rộng
    t.blk({ x: 11, w: 90, wall: 30, d: 18, rise: 36, roof: 'gambrel', cover: 'board' });
    t.chim(84, t.B - 70, t.B - 46); t.win(47, t.B - 50, 18, 13);
    t.barn(45, 22, 28); t.win(17, t.B - 23, 22, 15, { goods: 1 }); t.win(73, t.B - 23, 22, 15, { goods: 1 });
    t.sign('chair', 98, t.B - 38); t.logs(2, t.B + 1, 2); t.barrel(102);
  }),
  F('house_bakery', 96, 99, 'honey', 'orange', t => {
    t.blk({ x: 11, w: 74, wall: 34, d: 26, rise: 34, roof: 'front', cover: 'bark' });
    t.chim(70, t.B - 76, t.B - 50); t.round(48, t.B - 49, 6);
    t.door(58); t.win(17, t.B - 24, 30, 15, { goods: 1 });
    t.awn(['#c0473a', '#fff2df'], 13, 83, t.B - 34); t.sign('bread', 1, t.B - 40); t.crate(12, 0); t.crate(24, 1); t.barrel(84);
  }),
  F('house_storage', 79, 90, 'walnut', 'green', t => {
    t.blk({ x: 10, w: 59, wall: 28, d: 16, rise: 34, roof: 'gambrel', tex: 'plank', gtex: 'log', cover: 'board' });
    t.round(39, t.B - 44, 6); t.barn(27, 25, 25, 1); t.hay(56, t.B + 2); t.barrel(5); t.sign('crate', 58, t.B - 34);
  }),
  F('house_grocery', 114, 126, 'honey', 'orange', t => {
    t.blk({ x: 13, w: 88, wall: 52, d: 26, rise: 40, roof: 'front' });
    t.chim(84, t.B - 98, t.B - 70); t.round(57, t.B - 74, 8);
    for (const x of [21, 50, 79]) t.win(x, t.B - 50, 14, 14, { shut: x === 50 ? undefined : 0, box: 1 });
    t.door(49); t.win(18, t.B - 24, 26, 15, { goods: 1 }); t.win(70, t.B - 24, 26, 15, { goods: 1 });
    t.awn(['#e08b3b', '#fff6e6'], 12, 102, t.B - 34); t.sign('bag', 101, t.B - 50); t.crate(15, 0); t.crate(27, 1); t.crate(80, 0); t.crate(92, 1);
  }),
  F('house_market', 142, 108, 'birch', 'blue', t => {
    t.blk({ x: 10, w: 122, wall: 38, d: 28, rise: 38, roof: 'front' });
    t.chim(112, t.B - 90, t.B - 60); t.round(71, t.B - 54, 8); t.door(63, { w: 17 });
    t.win(17, t.B - 25, 26, 16, { goods: 1 }); t.win(99, t.B - 25, 26, 16, { goods: 1 });
    t.awn(['#3b74b8', '#f4f8ff'], 9, 50, t.B - 36); t.awn(['#3b74b8', '#f4f8ff'], 92, 133, t.B - 36);
    t.sign('cart', 130, t.B - 44); t.crate(14, 0); t.crate(26, 1); t.crate(104, 0); t.crate(116, 1);
  }),
  F('house_pharmacy', 110, 122, 'birch', 'green', t => {
    t.blk({ x: 8, w: 40, wall: 34, d: 20, rise: 26, roof: 'front' });
    t.win(17, t.B - 24, 20, 15, { goods: 1 });
    t.blk({ x: 44, w: 58, wall: 50, d: 20, rise: 36, roof: 'front', base: t.B + 1 });
    t.chim(20, t.B - 74, t.B - 46); t.win(66, t.B - 72, 14, 13); t.win(59, t.B - 47, 28, 15, { box: 1 }); t.door(65);
    t.awn(['#3f9c6b', '#f2fff6'], 45, 101, t.B - 29); t.sign('cross', 100, t.B - 60); t.herbs(7, 42, t.B + 2); t.ivy(98, t.B, 38);
  }),
  F('jp_fashion', 102, 121, 'walnut', 'slate', t => {
    t.blk({ x: 11, w: 80, wall: 34, d: 16, rise: 18, roof: 'front', cover: 'board' });
    t.door(44); t.win(17, t.B - 25, 22, 17, { goods: 1 }); t.win(64, t.B - 25, 22, 17, { goods: 1 });
    t.blk({ x: 21, w: 60, wall: 28, d: 16, rise: 24, roof: 'front', base: t.B - 46, cover: 'board' });
    t.win(29, t.B - 68, 17, 13); t.win(56, t.B - 68, 17, 13); t.balcony(23, 79, t.B - 53);
    t.noren(41, t.B - 27, 21, '#b23c4c'); t.lantern(12, t.B - 30); t.lantern(90, t.B - 30); t.sign('shirt', 90, t.B - 66);
  }),
  F('jp_ramen', 106, 80, 'cedar', 'slate', t => {
    t.blk({ x: 13, w: 80, wall: 29, d: 18, rise: 28, roof: 'front', cover: 'board' });
    t.chim(72, t.B - 62, t.B - 40); t.door(46); t.win(17, t.B - 23, 25, 13, { goods: 1 }); t.win(65, t.B - 23, 25, 13, { goods: 1 });
    t.noren(15, t.B - 28, 29, '#b23c4c'); t.noren(44, t.B - 28, 19, '#b23c4c'); t.noren(63, t.B - 28, 29, '#b23c4c');
    t.lantern(8, t.B - 22); t.lantern(97, t.B - 22); t.sign('bowl', 90, t.B - 40); t.bench(18, t.B + 2, 24);
  }),
  F('jp_tea', 94, 86, 'honey', 'green', t => {
    t.blk({ x: 16, w: 62, wall: 26, d: 16, rise: 28, roof: 'front', base: t.B - 7 });
    t.door(40, { base: t.B - 7, h: 22 }); t.win(20, t.B - 27, 15, 14); t.win(59, t.B - 27, 15, 14);
    t.deck(10, 84, t.B - 7); t.chim(64, t.B - 66, t.B - 42); t.bush(7, 6); t.bush(87, 6); t.sign('cup', 1, t.B - 40); t.lantern(78, t.B - 24);
  }),
  F('jp_pagoda', 86, 138, 'lacquer', 'teal', t => {
    const tiers = [[13, 60, t.B, 28, 12], [19, 48, t.B - 40, 22, 12], [26, 34, t.B - 72, 18, 20]];
    tiers.forEach(([x, w, base, wall, rise], i) => {
      t.blk({ x, w, base, wall, d: 12, rise, roof: 'hip', curve: 6, cover: 'board' });
      if (i) { t.win(x + 7, base - wall + 8, 9, 9); t.win(x + w - 16, base - wall + 8, 9, 9); }
    });
    t.door(36, { w: 15, h: 22 }); t.win(19, t.B - 22, 10, 12); t.win(58, t.B - 22, 10, 12);
    t.finial(43, t.B - 109); t.censer(79, t.B - 2); t.lantern(10, t.B - 26); t.lantern(76, t.B - 26);
  }),
];
