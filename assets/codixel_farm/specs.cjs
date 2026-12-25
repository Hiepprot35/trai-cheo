// Công trình nông trại dựng bằng bộ dựng nhà gỗ (cùng góc nhìn, ánh sáng, bảng màu với nhà trong làng).
// Toạ độ trong draw/over là thân nhà: x từ 0..w, t.B là chân tường trước.
const K = require('../codixel_log_houses/parts.cjs');

const F = (name, w, h, wood, roof, draw, over) => ({ name, w, h: h + 36, wood, roof, draw, over, flat: true });
const { WOOD, ROOF, GLOW, STONE, INK } = K;
const SHADE = [40, 22, 52];

// Bóng đổ lớn dưới hai mái dốc của đầu hồi: hai nấc phẳng, chỉ dither ở đúng mép bóng.
// k giống khối truyền cho t.blk; profile là dáng mái (như ROOFS.gambrel).
const GAMBREL = [[0, 0], [0.34, 0.66], [1, 1]];
function eaveShadow(b, padx, dy, B, k, profile = [[0, 0], [1, 1]]) {
  const base = k.base === undefined ? B : k.base, eave = base - k.wall, cx = k.x + k.w / 2, o = 6;
  const pts = profile.map(([px, py]) => [k.x - o + px * (k.w / 2 + o), eave + 3 - py * (k.rise + 3)]);
  const roofY = x => {
    const u = x <= cx ? x : 2 * cx - x;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      if (u <= x1) return y0 + (y1 - y0) * (u - x0) / Math.max(1, x1 - x0);
    }
    return pts[pts.length - 1][1];
  };
  for (let x = k.x + 1; x < k.x + k.w; x++) {
    const top = Math.round(roofY(x)) + 7;
    for (let j = 0; j < 8; j++) {
      const y = top + j;
      if (y >= base - 1) break;
      const a = j < 3 ? 0.46 : j < 6 ? 0.28 : ((x + y) & 1 ? 0.28 : 0);
      if (a) b.dot(x + padx, y + dy, SHADE, a);
    }
  }
}

// bó rơm lò xò ở chân tường
function tufts(b, padx, dy, x0, x1, y) {
  for (let x = x0; x < x1; x += 3) {
    const h = 1 + Math.floor(K.hash(x, y) * 3);
    for (let j = 0; j < h; j++) b.dot(x + padx + (j > 1 ? 1 : 0), y - j + dy, ROOF.orange[j === h - 1 ? 5 : 4]);
    b.dot(x + padx + 1, y + dy, ROOF.orange[3]);
  }
}

/* ---------- chuồng bò: nhà gỗ đỏ, mái gambrel nâu, cửa đôi rộng, cửa sổ áp mái ---------- */
const BARN = { x: 12, w: 100, wall: 40, d: 24, rise: 40, roof: 'gambrel', tex: 'plank', gtex: 'plank', cover: 'board', ramp: 'bark', stone: 7 };
const barn = F('house_barn', 124, 108, 'lacquer', 'bark',
  t => {
    t.blk({ ...BARN });
    t.win(54, t.B - 63, 16, 13);            // cửa sổ áp mái
    t.win(18, t.B - 28, 11, 11); t.win(95, t.B - 28, 11, 11);
  },
  (P, b, px, dy) => {
    const B = barn.h - 5, cream = WOOD.birch, wood = WOOD.lacquer;
    eaveShadow(b, px, dy, B, BARN, GAMBREL);
    const box = (x, y, w, h, c, a) => b.box(x + px, y + dy, w, h, c, a);
    // cửa đôi: khung kem, chéo X, khe giữa hắt ánh ấm
    const x0 = 40, w = 44, h = 31, y0 = B - h;
    box(x0 - 3, y0 - 4, w + 6, h + 4, wood[0]);
    box(x0 - 2, y0 - 3, w + 4, 3, cream[4]); box(x0 - 2, y0 - 3, w + 4, 1, cream[5]);
    for (const [lx, side] of [[x0, 0], [x0 + w / 2 + 1, 1]]) {
      const lw = w / 2 - 1;
      for (let i = 0; i < lw; i++) box(lx + i, y0, 1, h, wood[i % 5 === 0 ? 1 : i % 5 === 1 ? (side ? 3 : 4) : (side ? 2 : 3)]);
      box(lx, y0, lw, 2, cream[3]); box(lx, y0 + h - 2, lw, 2, cream[2]); box(lx, y0, 2, h, cream[4]); box(lx + lw - 2, y0, 2, h, cream[2]);
      for (let i = 2; i < lw - 2; i++) {
        const f = (i - 2) / (lw - 5);
        for (const yy of [y0 + 2 + f * (h - 6), y0 + h - 4 - f * (h - 6)]) { box(lx + i, Math.round(yy), 1, 1, cream[4]); box(lx + i, Math.round(yy) + 1, 1, 1, cream[1]); }
      }
      box(side ? lx + lw - 6 : lx + 1, y0 + 6, 5, 2, STONE[1]); box(side ? lx + lw - 6 : lx + 1, y0 + h - 9, 5, 2, STONE[1]);
    }
    box(x0 + w / 2 - 1, y0, 2, h, GLOW[1]); box(x0 + w / 2 - 1, y0 + 8, 1, h - 8, GLOW[3]);
    box(x0 + w / 2 - 4, y0 + 15, 2, 3, STONE[4]); box(x0 + w / 2 + 2, y0 + 15, 2, 3, STONE[4]);
    box(x0 - 4, B, w + 8, 2, STONE[4]); box(x0 - 4, B + 2, w + 8, 2, STONE[2]);
    // xà treo ròng rọc trên cửa sổ áp mái, rơm thò ra ở bậu
    box(56, B - 73, 12, 2, cream[3]); box(56, B - 73, 12, 1, cream[5]); box(61, B - 71, 2, 3, STONE[2]);
    for (let x = 53; x < 72; x += 2) box(x, B - 49 + (x % 4 ? 1 : 0), 1, 2 + (x % 3), ROOF.orange[x % 4 ? 4 : 5]);
    tufts(b, px, dy, 16, 36, B + 3); tufts(b, px, dy, 92, 108, B + 3);
  });

/* ---------- chuồng gà: nhà nhỏ kê cao, mái ngói ấm, cửa gà và ván dốc, ổ đẻ bên hông ---------- */
const COOP = { x: 9, w: 52, wall: 24, d: 14, rise: 22, roof: 'front', cover: 'shingle', tex: 'plank', gtex: 'plank', ramp: 'orange' };
const coop = F('house_coop', 82, 62, 'honey', 'orange',
  t => {
    const B = t.B;
    t.post(12, B - 9, B + 4); t.post(55, B - 9, B + 4);
    t.blk({ ...COOP, base: B - 9 });
    t.round(35, B - 42, 4);
    t.win(44, B - 27, 11, 9);
  },
  (P, b, px, dy) => {
    const B = coop.h - 5, wood = WOOD.honey, tile = ROOF.orange;
    eaveShadow(b, px, dy, B, { ...COOP, base: B - 9 });
    const box = (x, y, w, h, c, a) => b.box(x + px, y + dy, w, h, c, a);
    // cửa gà bo vòm, ván trượt kéo lên
    const cx = 25, base = B - 12;
    for (let j = 0; j < 15; j++) {
      const half = j < 5 ? 4 + Math.round(Math.sqrt(j / 5) * 3) : 7;
      box(cx - half, base - 14 + j, half * 2 + 1, 1, wood[0]);
      if (j > 1) box(cx - half + 2, base - 14 + j, half * 2 - 3, 1, INK);
    }
    box(cx - 4, base - 11, 9, 4, wood[3]); box(cx - 4, base - 11, 9, 1, wood[5]); box(cx - 1, base - 9, 2, 1, wood[1]);
    box(cx - 4, base - 1, 9, 2, tile[4]); box(cx - 3, base - 3, 3, 2, tile[5]); box(cx + 1, base - 2, 3, 1, tile[3]);
    // ván dốc có nấc từ cửa xuống đất
    for (let i = 0; i < 15; i++) {
      const x = cx - 3 + i, y = base + 1 + Math.round(i * 14 / 14);
      box(x, y, 8, 1, wood[i % 4 === 0 ? 1 : 3]); box(x, y - 1, 1, 1, wood[5]);
    }
    // ổ đẻ: hộc nhô bên phải, mái lật, trứng nằm trên rơm
    box(56, B - 28, 24, 19, wood[0]); box(57, B - 27, 22, 17, wood[3]); box(57, B - 27, 22, 1, wood[5]);
    for (let i = 0; i < 22; i += 5) box(57 + i, B - 26, 1, 16, wood[1]);
    for (let j = 0; j < 6; j++) { box(54 + j, B - 34 + j, 28 - j, 1, tile[j === 0 ? 5 : j < 3 ? 4 : 2]); }
    box(55, B - 29, 26, 1, tile[0]);
    box(59, B - 22, 18, 9, INK); box(60, B - 16, 16, 3, tile[4]); box(61, B - 17, 4, 1, tile[5]); box(70, B - 17, 4, 1, tile[5]);
    for (const [ex, c] of [[61, WOOD.birch[5]], [66, [255, 246, 220]], [71, WOOD.birch[4]]]) { box(ex + 1, B - 21, 2, 1, c); box(ex, B - 20, 4, 3, c); box(ex + 1, B - 17, 2, 1, c); box(ex + 3, B - 19, 1, 2, WOOD.birch[2]); box(ex + 1, B - 20, 1, 1, [255, 255, 244]); }
    box(56, B - 10, 24, 2, wood[1]); box(56, B - 12, 24, 1, wood[5]);
    box(73, B - 8, 3, 13, wood[3]); box(73, B - 8, 1, 13, wood[5]); box(76, B - 8, 1, 13, wood[0]); box(73, B + 5, 4, 1, wood[0]);
    tufts(b, px, dy, 8, 18, B + 4); tufts(b, px, dy, 44, 70, B + 4);
  });

/* ---------- nhà kính: khung gỗ sáng, vách và mái kính, cây xếp bên trong ---------- */
const GLASS = { x: 12, w: 84, wall: 32, d: 24, rise: 28, roof: 'front', tex: 'glass', gtex: 'glass', cover: 'glass', stone: 7 };
const greenhouse = F('house_greenhouse', 108, 82, 'birch', 'teal',
  t => {
    t.blk({ ...GLASS });
    t.door(46, { w: 15 });
    t.bush(9, 5); t.bush(99, 5);
  },
  (P, b, px, dy) => {
    const B = greenhouse.h - 5;
    // ô kính trên cánh cửa
    b.box(49 + px, B - 22 + dy, 9, 9, [150, 205, 196]); b.box(49 + px, B - 22 + dy, 9, 1, [224, 246, 232]); b.box(53 + px, B - 22 + dy, 1, 9, WOOD.birch[1]);
  });

/* ---------- xưởng thợ mộc ---------- */
const carpenter = F('house_carpenter', 116, 92, 'walnut', 'green',
  t => {
    const B = t.B;
    t.blk({ x: 10, w: 84, wall: 36, d: 20, rise: 32, roof: 'front', cover: 'board', stone: 6 });
    t.chim(76, B - 80, B - 54); t.round(52, B - 50, 6);
    t.door(44, { w: 16 }); t.win(16, B - 26, 22, 15, { goods: 1 }); t.win(68, B - 26, 19, 15);
    t.sign('saw', 94, B - 40); t.logs(96, B + 1, 3);
    t.barrel(3);
  },
  (P, b, px, dy) => {
    const B = carpenter.h - 5, wood = WOOD.honey;
    eaveShadow(b, px, dy, B, { x: 10, w: 84, wall: 36, rise: 32 });
    const box = (x, y, w, h, c) => b.box(x + px, y + dy, w, h, c);
    // bàn mộc và chồng ván trước hiên
    box(13, B - 5, 28, 3, wood[4]); box(13, B - 5, 28, 1, wood[5]); box(13, B - 2, 28, 1, wood[1]);
    box(15, B - 1, 3, 5, wood[2]); box(36, B - 1, 3, 5, wood[2]);
    box(20, B - 8, 9, 3, STONE[4]); box(20, B - 8, 9, 1, STONE[5]); box(29, B - 9, 3, 4, ROOF.red[3]);
    for (let i = 0; i < 3; i++) { box(66 + i * 2, B + 2 - i * 3, 30 - i * 4, 3, wood[0]); box(66 + i * 2, B + 2 - i * 3, 30 - i * 4, 2, wood[4 - (i & 1)]); box(66 + i * 2, B + 2 - i * 3, 30 - i * 4, 1, wood[5]); }
  });

/* ---------- nhà chính nâng cấp: hai tầng, ban công, hai chái ---------- */
const mainplus = F('house_mainplus', 156, 138, 'honey', 'red',
  t => {
    const B = t.B;
    t.blk({ x: 8, w: 46, wall: 40, d: 20, rise: 30, roof: 'front', stone: 10 });
    t.blk({ x: 108, w: 40, wall: 40, d: 20, rise: 28, roof: 'front', stone: 10 });
    t.chim(28, B - 88, B - 58); t.chim(122, B - 86, B - 56);
    t.blk({ x: 46, w: 68, wall: 74, d: 28, rise: 40, roof: 'front', stone: 12, base: B + 1 });
    t.round(80, B - 96, 8);
    t.win(56, B - 64, 14, 17); t.win(90, B - 64, 14, 17); t.win(74, B - 64, 12, 17);
    t.balcony(48, 112, B - 40);
    t.door(72, { w: 16 }); t.win(53, B - 28, 13, 15, { box: 1 }); t.win(94, B - 28, 13, 15, { box: 1 });
    t.lantern(67, B - 24); t.lantern(92, B - 24);
    t.win(18, B - 30, 24, 16, { box: 1 }); t.win(118, B - 30, 20, 16, { box: 1 });
    t.round(31, B - 52, 5); t.round(128, B - 51, 5);
    t.flowers(12, 44); t.flowers(116, 144); t.bush(6, 6); t.bush(150, 6);
  });

module.exports = [barn, coop, greenhouse, carpenter, mainplus];
