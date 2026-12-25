// 25 ngôi nhà, mỗi nhà một hình khối riêng. w x h giữ đúng ảnh cũ để không đổi chỗ đặt và va chạm.
// t.B là chân tường trước; khối: x, w (mặt trước), wall (cao tường), d (sâu), rise (cao mái).
const S = (name, w, h, wood, roof, draw) => ({ name, w, h, wood, roof, draw });
// các nhà dùng trong game: thiết kế chính diện (ghi đè bản cũ cùng tên)
const FRONT = require('./specs_front.cjs');

module.exports = [
  S('house_home', 131, 128, 'honey', 'red', t => {          // chữ L, hiên cột, ống khói đá ngoài hông
    const m = t.blk({ x: 34, w: 66, wall: 42, d: 24, rise: 36, roof: 'side' });
    t.side(m, 7, 14, 9, 13); t.chim(114, 34, t.B - 12, 1);
    t.dormer(86, t.B - 56);
    t.win(84, t.B - 27, 11, 13, { shut: 1 }); t.door(66);
    t.porch(56, 101, [66, 81]);
    const g = t.blk({ x: 8, w: 46, wall: 42, d: 10, rise: 40, roof: 'front', base: t.B + 1 });
    t.round(31, t.B - 57, 7); t.win(20, t.B - 29, 22, 16, { box: 1 });
    t.ivy(11, t.B, 34); t.logs(108, t.B + 1, 3); t.bush(9, 4); t.fence(108, 128);
  }),
  S('house_villa_a', 109, 122, 'birch', 'blue', t => {      // biệt thự chân đá, ban công suốt mặt tiền
    const m = t.blk({ x: 9, w: 72, wall: 62, d: 20, rise: 30, roof: 'side', stone: 30 });
    t.chim(30, t.B - 104, t.B - 66); t.side(m, 6, 40, 10, 14); t.side(m, 6, 10, 10, 13);
    t.dormer(60, t.B - 68);
    t.win(18, t.B - 55, 14, 17); t.win(58, t.B - 55, 14, 17);
    t.door(37, { w: 17 }); t.win(16, t.B - 22, 12, 12, { box: 1 }); t.win(63, t.B - 22, 12, 12, { box: 1 });
    t.balcony(11, 80, t.B - 33); t.bush(6, 6); t.bush(84, 4); t.barrel(92);
  }),
  S('house_villa_b', 99, 134, 'honey', 'blue', t => {       // nhà chữ A cao, sàn gỗ và cầu thang
    t.blk({ x: 11, w: 58, wall: 24, d: 22, rise: 80, roof: 'front', cover: 'board', base: t.B - 8 });
    t.round(40, t.B - 89, 6); t.win(27, t.B - 68, 26, 18); t.win(17, t.B - 30, 14, 16, { shut: 0 }); t.door(46, { base: t.B - 8 });
    t.balcony(24, 56, t.B - 44);
    t.deck(5, 74, t.B - 8); t.stairs(62, t.B - 6, 3); t.chim(82, t.B - 70, t.B - 16); t.bush(10, 5); t.logs(22, t.B + 2, 4);
  }),
  S('house_apartment', 98, 164, 'cedar', 'slate', t => {    // ba tầng, hai ban công, mái bốn dốc
    const m = t.blk({ x: 7, w: 66, wall: 104, d: 20, rise: 34, roof: 'hip', stone: 30 });
    t.chim(72, t.B - 154, t.B - 112);
    for (const v of [14, 46, 80]) t.side(m, 6, v, 9, 14);
    t.dormer(30, t.B - 108); t.dormer(58, t.B - 112);
    for (const y of [t.B - 92, t.B - 60]) { t.win(15, y, 13, 17); t.win(52, y, 13, 17); }
    t.balcony(11, 70, t.B - 71); t.balcony(11, 70, t.B - 39);
    t.door(32, { w: 17 }); t.win(13, t.B - 23, 12, 13); t.win(56, t.B - 23, 12, 13); t.lantern(28, t.B - 22); t.bush(8, 4);
  }),
  S('house_row', 222, 107, 'honey', 'green', t => {         // ba căn khác nhau dính liền
    const a = t.blk({ x: 8, w: 58, wall: 34, d: 16, rise: 36, roof: 'front' });
    t.round(37, t.B - 50, 6); t.door(12, { w: 14 }); t.win(33, t.B - 24, 24, 13, { goods: 1 });
    t.blk({ x: 72, w: 68, wall: 44, d: 14, rise: 30, roof: 'side', wood: 'walnut', ramp: 'bark' });
    t.dormer(112, t.B - 50); t.chim(96, t.B - 92, t.B - 60);
    t.door(98, { w: 16, main: 1 }); t.win(78, t.B - 23, 12, 12); t.win(122, t.B - 23, 12, 12); t.porch(74, 139, [98, 114]);
    t.blk({ x: 147, w: 52, wall: 32, d: 17, rise: 40, roof: 'gambrel', wood: 'cedar', ramp: 'red' });
    t.win(166, t.B - 56, 14, 11); t.win(152, t.B - 24, 24, 13, { goods: 1 }); t.door(181, { w: 14 });
    t.awn(['#3f7249', '#f5f0dc'], 148, 198, t.B - 34); t.sign('beer', 65, t.B - 40); t.barrel(68); t.barrel(138); t.crate(206, 0); t.bush(4, 4);
  }),
  S('house_flower', 111, 112, 'honey', 'rose', t => {       // mái hai độ dốc, nhà kính bên hông
    t.blk({ x: 9, w: 58, wall: 32, d: 20, rise: 40, roof: 'gambrel' });
    t.chim(78, t.B - 82, t.B - 46);
    t.win(31, t.B - 58, 15, 13, { box: 1 }); t.door(46); t.win(14, t.B - 23, 24, 14, { goods: 1 });
    t.awn(['#d85678', '#fff1f4'], 11, 65, t.B - 34);
    t.blk({ x: 68, w: 26, wall: 21, d: 12, rise: 11, roof: 'shed' });
    t.win(72, t.B - 18, 18, 14, { goods: 1 });
    t.sign('flower', 85, t.B - 46); t.ivy(11, t.B, 46); t.flowers(6, 40); t.flowers(68, 92); t.bush(101, 5);
  }),
  S('house_boba', 102, 128, 'birch', 'teal', t => {         // tháp tròn bên trái
    const m = t.blk({ x: 28, w: 47, wall: 50, d: 18, rise: 32, roof: 'side' });
    t.chim(66, t.B - 100, t.B - 62); t.side(m, 5, 26, 9, 14);
    t.win(50, t.B - 46, 13, 12, { box: 1 }); t.door(57); t.win(37, t.B - 24, 16, 14, { goods: 1 });
    t.awn(['#48a68a', '#f2fcf8'], 33, 76, t.B - 33);
    t.turret(19, 13, 62, 34);
    t.sign('boba', 77, t.B - 48); t.crate(38, 1); t.bush(88, 5); t.lantern(54, t.B - 22);
  }),
  S('house_cafe', 112, 125, 'walnut', 'bark', t => {        // tầng hai nhô ra, sân hiên bàn ghế
    const m = t.blk({ x: 10, w: 68, wall: 34, d: 22, rise: 0, roof: 'none', stone: 12 });
    t.side(m, 7, 9, 10, 13); t.door(52); t.win(18, t.B - 24, 26, 15, { goods: 1 });
    const u = t.blk({ x: 7, w: 74, wall: 28, d: 22, rise: 30, roof: 'side', tex: 'plank', base: t.B - 34 });
    t.chim(24, t.B - 102, t.B - 70); t.side(u, 7, 7, 10, 13);
    t.win(17, t.B - 56, 13, 15, { shut: 0, box: 1 }); t.win(56, t.B - 56, 13, 15, { shut: 0, box: 1 });
    t.dormer(48, t.B - 66, 18);
    t.awn(['#8a5630', '#f2e0c4'], 9, 79, t.B - 35); t.sign('cup', 87, t.B - 42); t.table(92, t.B - 2); t.bush(5, 5); t.flag(100, t.B - 30, ['#8a5630', '#f2e0c4']);
  }),
  S('house_furniture', 112, 95, 'cedar', 'orange', t => {   // xưởng mái gambrel, chái trưng bày
    t.blk({ x: 8, w: 62, wall: 30, d: 20, rise: 34, roof: 'gambrel', cover: 'board' });
    t.win(31, t.B - 52, 16, 12); t.barn(38, 22, 28); t.win(13, t.B - 23, 20, 15, { goods: 1 });
    t.chim(82, t.B - 66, t.B - 30);
    t.blk({ x: 72, w: 26, wall: 25, d: 10, rise: 10, roof: 'shed', tex: 'plank' });
    t.win(76, t.B - 21, 18, 15, { goods: 1 }); t.sign('chair', 60, t.B - 40); t.logs(100, t.B + 1, 2); t.barrel(1);
  }),
  S('house_bakery', 96, 99, 'honey', 'orange', t => {       // mái vỏ cây dày, lò bánh đá
    const m = t.blk({ x: 10, w: 56, wall: 32, d: 20, rise: 34, roof: 'hip', cover: 'bark' });
    t.side(m, 5, 9, 9, 12); t.dormer(44, t.B - 38);
    t.door(48); t.win(17, t.B - 24, 24, 15, { goods: 1 });
    t.awn(['#c0473a', '#fff2df'], 12, 66, t.B - 33);
    t.oven(80, t.B - 4); t.chim(83, t.B - 58, t.B - 26); t.sign('bread', 1, t.B - 40); t.crate(8, 0); t.crate(19, 1);
  }),
  S('house_storage', 79, 90, 'walnut', 'green', t => {      // kho thóc cửa đôi
    const m = t.blk({ x: 8, w: 46, wall: 28, d: 18, rise: 34, roof: 'gambrel', tex: 'plank', gtex: 'log', cover: 'board' });
    t.side(m, 5, 8, 8, 10); t.barn(18, 26, 25, 1); t.round(31, t.B - 45, 5);
    t.hay(58, t.B); t.logs(62, t.B + 1, 2); t.sign('crate', 56, t.B - 36); t.barrel(1); t.chim(62, t.B - 62, t.B - 40);
  }),
  S('house_grocery', 114, 126, 'honey', 'orange', t => {    // nhà góc phố sâu, sạp dọc hông
    const m = t.blk({ x: 9, w: 56, wall: 54, d: 34, rise: 34, roof: 'front' });
    t.chim(78, t.B - 108, t.B - 80);
    for (const u of [6, 22]) { t.side(m, u, 32, 9, 13); t.side(m, u, 7, 9, 13); }
    t.win(30, t.B - 80, 14, 13); t.win(15, t.B - 50, 12, 14, { shut: 0, box: 1 }); t.win(47, t.B - 50, 12, 14, { shut: 0, box: 1 });
    t.door(46); t.win(14, t.B - 24, 24, 15, { goods: 1 }); t.awn(['#e08b3b', '#fff6e6'], 8, 66, t.B - 34);
    t.sign('bag', 97, t.B - 52); t.crate(8, 0); t.crate(19, 1); t.crate(74, 1, t.B - 14); t.crate(86, 0, t.B - 20); t.barrel(100, t.B - 26);
  }),
  S('house_market', 142, 108, 'birch', 'blue', t => {       // chợ dài, đầu hồi giữa, mái hiên rộng
    const m = t.blk({ x: 9, w: 108, wall: 38, d: 20, rise: 30, roof: 'side' });
    t.side(m, 6, 10, 9, 14); t.chim(108, t.B - 90, t.B - 52); t.dormer(28, t.B - 46); t.dormer(98, t.B - 46);
    t.blk({ x: 43, w: 40, wall: 42, d: 8, rise: 26, roof: 'front', base: t.B + 1 });
    t.round(63, t.B - 51, 7); t.door(55, { w: 17 });
    t.win(16, t.B - 25, 22, 16, { goods: 1 }); t.win(90, t.B - 25, 22, 16, { goods: 1 });
    t.awn(['#3b74b8', '#f4f8ff'], 8, 46, t.B - 36); t.awn(['#3b74b8', '#f4f8ff'], 80, 118, t.B - 36);
    t.sign('cart', 126, t.B - 44); t.crate(12, 0); t.crate(23, 1); t.crate(96, 0); t.crate(107, 1); t.barrel(130);
  }),
  S('house_pharmacy', 110, 122, 'birch', 'green', t => {    // đầu hồi cao cạnh chái thấp, vườn thuốc
    t.blk({ x: 9, w: 36, wall: 34, d: 12, rise: 24, roof: 'side' });
    t.win(17, t.B - 24, 18, 15, { goods: 1 });
    const m = t.blk({ x: 43, w: 43, wall: 56, d: 17, rise: 34, roof: 'front', base: t.B + 1 });
    t.side(m, 5, 30, 8, 13); t.side(m, 5, 6, 8, 13); t.chim(22, t.B - 82, t.B - 46);
    t.win(58, t.B - 79, 13, 12); t.win(52, t.B - 50, 26, 15, { box: 1 }); t.door(57);
    t.awn(['#3f9c6b', '#f2fff6'], 44, 86, t.B - 30); t.sign('cross', 90, t.B - 66); t.herbs(6, 42, t.B + 2); t.ivy(84, t.B, 40); t.bush(100, 5);
  }),

  S('fr_bakery', 102, 122, 'cedar', 'orange', t => {        // chân đá, gác gỗ đua ra
    t.blk({ x: 10, w: 64, wall: 36, d: 18, rise: 0, roof: 'none', stone: 36 });
    t.door(52); t.win(17, t.B - 25, 27, 16, { goods: 1 });
    const u = t.blk({ x: 7, w: 70, wall: 26, d: 18, rise: 42, roof: 'front', tex: 'plank', base: t.B - 36 });
    t.round(42, t.B - 77, 6); t.win(17, t.B - 55, 13, 13, { box: 1 }); t.win(54, t.B - 55, 13, 13, { box: 1 });
    t.beam(5, 79, t.B - 36); t.awn(['#c0473a', '#fff2df'], 12, 72, t.B - 34); t.oven(88, t.B - 4); t.chim(90, t.B - 66, t.B - 26); t.sign('bread', 1, t.B - 38); t.crate(12, 0);
  }),
  S('fr_cafe', 98, 121, 'birch', 'slate', t => {            // mái mansard, hai cửa mái, bàn ngoài hiên
    const m = t.blk({ x: 9, w: 60, wall: 56, d: 18, rise: 36, roof: 'hip', cover: 'board' });
    t.chim(20, t.B - 108, t.B - 70); t.side(m, 5, 34, 8, 14); t.side(m, 5, 8, 8, 14);
    t.dormer(30, t.B - 62, 16); t.dormer(56, t.B - 62, 16);
    t.win(17, t.B - 51, 13, 14, { shut: 0 }); t.win(48, t.B - 51, 13, 14, { shut: 0 }); t.balcony(13, 66, t.B - 35);
    t.door(32, { w: 16 }); t.win(13, t.B - 23, 13, 15, { goods: 1 }); t.win(53, t.B - 23, 13, 15, { goods: 1 });
    t.awn(['#3f7249', '#f5f0dc'], 10, 69, t.B - 32); t.table(78, t.B - 1); t.sign('cup', 81, t.B - 46);
  }),
  S('fr_fashion', 100, 113, 'birch', 'blue', t => {         // hai đầu hồi đôi
    t.blk({ x: 8, w: 37, wall: 48, d: 10, rise: 34, roof: 'front' });
    const m = t.blk({ x: 45, w: 34, wall: 52, d: 14, rise: 30, roof: 'front', wood: 'honey' });
    t.side(m, 4, 28, 7, 13); t.side(m, 4, 6, 7, 13); t.chim(32, t.B - 100, t.B - 72);
    t.round(27, t.B - 62, 5); t.win(19, t.B - 45, 15, 14, { box: 1 }); t.win(55, t.B - 46, 14, 14, { box: 1 });
    t.win(13, t.B - 24, 27, 17, { goods: 1 }); t.door(55);
    t.awn(['#3b74b8', '#fdf6e4'], 9, 78, t.B - 33); t.sign('shirt', 82, t.B - 46); t.bush(5, 4); t.bush(94, 4); t.lantern(50, t.B - 22);
  }),

  S('jp_fashion', 102, 121, 'walnut', 'slate', t => {       // hai tầng mái cong
    const m = t.blk({ x: 8, w: 68, wall: 34, d: 18, rise: 13, roof: 'hip', curve: 6, cover: 'board' });
    t.side(m, 5, 8, 8, 13); t.door(54); t.win(15, t.B - 25, 31, 17, { goods: 1 });
    t.blk({ x: 17, w: 50, wall: 30, d: 14, rise: 28, roof: 'hip', curve: 8, base: t.B - 45, cover: 'board' });
    t.win(23, t.B - 69, 16, 13); t.win(45, t.B - 69, 16, 13); t.balcony(19, 65, t.B - 54);
    t.noren(52, t.B - 27, 20, '#b23c4c'); t.lantern(9, t.B - 30); t.lantern(79, t.B - 30); t.chim(26, t.B - 98, t.B - 62); t.sign('shirt', 82, t.B - 72);
  }),
  S('jp_ramen', 106, 80, 'cedar', 'slate', t => {           // quán thấp, rèm noren, đèn lồng
    const m = t.blk({ x: 10, w: 66, wall: 29, d: 21, rise: 22, roof: 'hip', curve: 8, cover: 'board' });
    t.chim(30, t.B - 68, t.B - 38); t.side(m, 7, 8, 10, 12);
    t.win(16, t.B - 23, 30, 13, { goods: 1 }); t.door(54); t.noren(15, t.B - 28, 33, '#b23c4c'); t.noren(52, t.B - 28, 19, '#b23c4c');
    t.lantern(8, t.B - 20); t.lantern(79, t.B - 24); t.bench(16, t.B + 2, 28); t.sign('bowl', 87, t.B - 40); t.barrel(94);
  }),
  S('jp_tea', 94, 86, 'honey', 'green', t => {              // trà thất trên sàn gỗ
    const m = t.blk({ x: 15, w: 50, wall: 26, d: 20, rise: 28, roof: 'hip', curve: 6, base: t.B - 7 });
    t.side(m, 6, 6, 10, 12); t.door(22, { base: t.B - 7, h: 22 }); t.win(43, t.B - 27, 17, 14);
    t.deck(8, 72, t.B - 7); t.stairs(66, t.B - 6, 3); t.chim(68, t.B - 72, t.B - 40); t.bush(7, 6); t.bush(87, 5); t.sign('cup', 1, t.B - 40); t.lantern(65, t.B - 24);
  }),
  S('jp_pagoda', 86, 138, 'lacquer', 'teal', t => {         // tháp ba tầng
    const tiers = [[11, 52, t.B, 28, 12], [17, 40, t.B - 40, 22, 12], [23, 28, t.B - 72, 18, 20]];
    tiers.forEach(([x, w, base, wall, rise], i) => {
      const k = t.blk({ x, w, base, wall, d: 13, rise, roof: 'hip', curve: 6, cover: 'board' });
      t.side(k, 4, 5, 6, 9);
      if (i) { t.win(x + 7, base - wall + 8, 8, 9); t.win(x + w - 15, base - wall + 8, 8, 9); }
    });
    t.door(30, { w: 15, h: 22 }); t.win(16, t.B - 22, 8, 12); t.win(50, t.B - 22, 8, 12);
    t.finial(43, t.B - 112); t.censer(75, t.B - 2); t.lantern(8, t.B - 26); t.lantern(68, t.B - 26);
  }),

  S('kr_fashion', 102, 91, 'birch', 'slate', t => {         // hanok chữ L
    const m = t.blk({ x: 24, w: 54, wall: 28, d: 18, rise: 22, roof: 'hip', curve: 7, cover: 'board' });
    t.side(m, 5, 7, 9, 12); t.chim(68, t.B - 68, t.B - 36); t.door(55); t.win(40, t.B - 22, 11, 14);
    t.awn(['#d85678', '#fff1f4'], 39, 78, t.B - 30);
    t.blk({ x: 7, w: 30, wall: 30, d: 8, rise: 24, roof: 'front', base: t.B + 1 });
    t.win(13, t.B - 23, 19, 16, { goods: 1 }); t.round(22, t.B - 40, 4); t.sign('shirt', 84, t.B - 34); t.lantern(37, t.B - 20); t.flowers(80, 98);
  }),
  S('kr_food', 102, 109, 'cedar', 'slate', t => {           // quán hai tầng, quầy đường phố
    const m = t.blk({ x: 9, w: 66, wall: 48, d: 20, rise: 30, roof: 'hip', curve: 8, cover: 'board' });
    t.chim(24, t.B - 98, t.B - 60); t.side(m, 6, 28, 9, 13); t.side(m, 6, 5, 9, 13);
    t.win(17, t.B - 45, 14, 12); t.win(52, t.B - 45, 14, 12); t.door(56);
    t.win(14, t.B - 24, 34, 13, { goods: 1 }); t.counter(12, t.B - 9, 40); t.awn(['#c0473a', '#fff2df'], 9, 75, t.B - 32);
    t.sign('bowl', 82, t.B - 46); t.flag(94, t.B - 30, ['#c0473a', '#ffd45a']); t.barrel(84); t.lantern(4, t.B - 26);
  }),
  S('kr_hanok', 130, 90, 'lacquer', 'slate', t => {         // nhà rộng hàng cột trên nền đá
    const m = t.blk({ x: 12, w: 90, wall: 27, d: 20, rise: 26, roof: 'hip', curve: 9, cover: 'board', base: t.B - 6 });
    t.side(m, 6, 6, 9, 13); t.chim(96, t.B - 68, t.B - 42);
    t.win(21, t.B - 28, 14, 16); t.win(40, t.B - 28, 10, 16); t.door(57, { base: t.B - 6, h: 24 }); t.win(78, t.B - 28, 14, 16);
    for (const x of [14, 37, 53, 74, 96]) t.post(x, t.B - 32, t.B - 6);
    t.platform(8, 106, t.B - 6); t.stairs(100, t.B - 5, 2); t.barrel(1); t.bush(122, 5);
  }),
  S('kr_tea', 94, 98, 'honey', 'teal', t => {               // chữ A nhỏ có chái
    t.blk({ x: 9, w: 50, wall: 22, d: 17, rise: 48, roof: 'front', cover: 'bark' });
    t.round(34, t.B - 49, 7); t.door(36, { h: 22 }); t.win(15, t.B - 20, 15, 12, { goods: 1 });
    t.blk({ x: 61, w: 18, wall: 20, d: 8, rise: 12, roof: 'shed' });
    t.win(65, t.B - 16, 10, 10); t.chim(72, t.B - 60, t.B - 36); t.awn(['#48a68a', '#f2fcf8'], 9, 56, t.B - 27);
    t.sign('cup', 77, t.B - 44); t.bush(4, 5); t.crate(62, 1); t.flowers(72, 90);
  }),
].map(s => FRONT.find(f => f.name === s.name) || s);
