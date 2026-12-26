import { drawFurnitureSprite } from '../../systems/placement/furniture.js';
// Cảnh bên trong các cửa hàng nhỏ (22×13 ô). Khung phòng và quầy dùng chung, đồ đạc mỗi tiệm một kiểu.
// Đồ chỉ đặt sát tường sau (x < 100 hoặc > 252) và hai mép dưới (x < 60 hoặc > 292) để khách còn lối đi.
const W = 352, H = 208, WALL = 72;
// đồ trưng bày dùng đúng ảnh sẽ đặt trong nhà
const show = (g, id, cx, by) => { const s = drawFurnitureSprite(id); g.drawImage(s, Math.round(cx - s.width / 2), by - s.height); };
const INK = '#3b2416', WOOD = '#8a5a35', WOOD_D = '#5a3a22', WOOD_L = '#c58a52', CREAM = '#fff4dc';
const BLOOM = ['#f4a6b8', '#ffd25a', '#c8a0e8', '#ff7a7a', '#fff4dc'];
const PACKS = ['#e86a5a', '#4f9bd8', '#f0c04a', '#7bc47a', '#c8a0e8', '#f48c4a'];

const pick = (list, i) => list[i % list.length];

export function plant(g, x, y) {
  R(g, '#b8643a', x - 5, y - 9, 10, 9); R(g, '#8a4a2a', x - 5, y - 9, 10, 1);
  E_(g, x, y - 16, 7, 7, '#3f7249'); E_(g, x - 4, y - 14, 4, 4, '#4e8a5a'); E_(g, x + 4, y - 14, 4, 4, '#2e5436');
}

/* ---------- khung phòng ---------- */
function floorPlanks(g, a, b, seam) {
  for (let y = WALL; y < H; y += 8) {
    const row = (y - WALL) >> 3;
    R(g, row % 2 ? a : b, 0, y, W, 8); R(g, seam, 0, y + 7, W, 1);
    for (let x = (row * 37) % 56; x < W; x += 56) R(g, seam, x, y, 1, 8);
  }
}
function floorTiles(g, a, b, seam) {
  for (let y = WALL; y < H; y += 16) for (let x = 0; x < W; x += 16) {
    R(g, ((x + y - WALL) >> 4) % 2 ? a : b, x, y, 16, 16);
    R(g, seam, x, y + 15, 16, 1); R(g, seam, x + 15, y, 1, 16);
  }
}
function shell(g, th, look) {
  look.floor(g);
  R(g, look.wall, 0, 0, W, WALL);
  for (let x = 6; x < W; x += 12) R(g, look.stripe, x, 8, 2, 40);
  // ốp gỗ chân tường
  R(g, look.panel, 0, 48, W, WALL - 48); R(g, WOOD_L, 0, 48, W, 2); R(g, INK, 0, WALL - 2, W, 2);
  for (let x = 4; x < W; x += 16) R(g, 'rgba(40,20,8,.25)', x, 52, 1, 17);
  R(g, 'rgba(40,20,8,.18)', 0, WALL, W, 4);
  // xà trần và cột
  R(g, WOOD_D, 0, 0, W, 8); R(g, WOOD, 0, 2, W, 3); R(g, INK, 0, 8, W, 1);
  for (const x of [0, 102, W - 108, W - 6]) { R(g, WOOD_D, x, 0, 6, WALL); R(g, WOOD, x + 1, 8, 2, WALL - 8); }
  R(g, INK, 0, 0, 2, H); R(g, INK, W - 2, 0, 2, H);
  R(g, WOOD_D, 0, H - 6, 160, 6); R(g, WOOD_D, 192, H - 6, W - 192, 6);
  R(g, th.trim, 162, H - 13, 28, 9); R(g, 'rgba(255,255,255,.3)', 164, H - 11, 24, 1);
}
function sign(g, th) {
  const text = pixText(th.sign, '#fff6dc', 8, true);
  const x = Math.round((W - text.width - 14) / 2);
  R(g, INK, x + 6, 8, 1, 4); R(g, INK, x + text.width + 7, 8, 1, 4);
  R(g, INK, x, 11, text.width + 14, 18); R(g, th.trim, x + 1, 12, text.width + 12, 16);
  R(g, 'rgba(255,255,255,.3)', x + 2, 13, text.width + 10, 1);
  g.drawImage(text, x + 7, 15);
}
function menu(g, th) {
  R(g, WOOD_D, 146, 33, 60, 30); R(g, '#2e3c34', 148, 35, 56, 26); R(g, th.trim, 150, 37, 52, 2);
  for (let y = 42; y < 58; y += 5) { R(g, '#e8e2d0', 152, y, 30 + (y % 3) * 4, 1); R(g, '#ffd87a', 193, y, 7, 1); }
}
function rug(g, c1, c2) {
  R(g, c1, 126, 140, 100, 36); R(g, c2, 129, 143, 94, 30); R(g, c1, 133, 147, 86, 22); R(g, c2, 135, 149, 82, 18);
  for (let x = 128; x < 226; x += 6) { R(g, c1, x, 138, 2, 2); R(g, c1, x, 176, 2, 2); }
  for (let x = 146; x < 210; x += 16) R(g, c1, x, 156, 4, 4);
}
function counter(g, th) {
  R(g, 'rgba(40,20,8,.22)', 112, 130, 132, 4);
  R(g, WOOD_D, 110, 110, 132, 20);
  for (let x = 114; x < 236; x += 26) { R(g, WOOD, x, 113, 22, 14); R(g, WOOD_L, x, 113, 22, 1); }
  R(g, INK, 106, 103, 140, 9); R(g, th.trim, 107, 104, 138, 6); R(g, 'rgba(255,255,255,.35)', 107, 104, 138, 1);
  R(g, INK, 213, 92, 18, 13); R(g, '#5a5a66', 214, 93, 16, 11); R(g, '#8fe0a8', 216, 95, 12, 4);
}
function lamp(g, x) { R(g, INK, x, 8, 1, 10); E_(g, x, 21, 9, 5, '#c9955a'); E_(g, x, 23, 5, 2, '#ffe27a'); }
function windowAt(g, x, cloth) {
  R(g, WOOD_D, x, 12, 36, 32); R(g, '#a8d8ee', x + 2, 14, 32, 28); R(g, '#e6f6ff', x + 5, 16, 7, 2);
  R(g, WOOD_D, x + 17, 14, 2, 28); R(g, WOOD_D, x + 2, 27, 32, 2);
  R(g, cloth, x + 2, 14, 6, 24); R(g, cloth, x + 28, 14, 6, 24); R(g, cloth, x + 2, 14, 32, 4);
  R(g, WOOD_L, x - 2, 43, 40, 3);
}
/* tủ kệ đứng sát tường sau; fill(x, y, w) vẽ hàng trên từng tầng */
function cabinet(g, x, y, w, h, tiers, fill) {
  R(g, INK, x, y, w, h); R(g, WOOD_D, x + 1, y + 1, w - 2, h - 2); R(g, '#6e4426', x + 3, y + 3, w - 6, h - 6);
  const step = Math.floor((h - 4) / tiers);
  for (let t = 1; t <= tiers; t++) {
    const base = y + 2 + t * step;
    fill(x + 4, base - 1, w - 8, t);
    R(g, WOOD_L, x + 2, base - 1, w - 4, 2);
  }
  R(g, 'rgba(40,20,8,.25)', x + 2, y + h, w - 2, 3);
}
/* bàn/kệ thấp: mặt bàn ở y, đồ bày vẽ sau */
function table(g, x, y, w, top = WOOD_L) {
  R(g, 'rgba(40,20,8,.22)', x + 2, y + 15, w, 4);
  R(g, INK, x, y, w, 9); R(g, top, x + 1, y + 1, w - 2, 6);
  R(g, WOOD_D, x + 3, y + 9, 4, 8); R(g, WOOD_D, x + w - 7, y + 9, 4, 8);
}

/* ---------- đồ bày ---------- */
const jars = g => (x, y, w, t) => { for (let i = 1; i < w - 6; i += 9) { R(g, '#cfe6ee', x + i, y - 9, 7, 9); R(g, pick(PACKS, i + t), x + i + 1, y - 6, 5, 5); R(g, INK, x + i + 1, y - 10, 5, 2); } };
const boxes = g => (x, y, w, t) => { for (let i = 0; i < w - 7; i += 9) { const h = 8 + ((i + t) % 3); R(g, pick(PACKS, (i / 9 | 0) + t), x + i, y - h, 8, h); R(g, CREAM, x + i + 1, y - h + 3, 6, 2); } };
const bottles = g => (x, y, w, t) => { for (let i = 1; i < w - 4; i += 7) { const c = pick(['#f4f8ff', '#8fd0a8', '#e8a0c8', '#f0d070', '#8fb8d8'], (i / 7 | 0) + t); R(g, c, x + i, y - 8, 5, 8); R(g, CREAM, x + i, y - 5, 5, 2); R(g, INK, x + i + 1, y - 10, 3, 2); } };
const loaves = g => (x, y, w, t) => { for (let i = 0; i < w - 11; i += 13) { E_(g, x + i + 6, y - 4, 6, 4, (i / 13 | 0) % 2 === t % 2 ? '#d9a05a' : '#b97a38'); R(g, '#f0c880', x + i + 3, y - 6, 6, 1); } };
function bloom(g, x, y, c) { R(g, '#3f7a3f', x, y + 2, 1, 6); E_(g, x, y, 3, 3, c); R(g, '#ffe680', x, y, 1, 1); }
function bucket(g, x, y, c) {
  for (const [dx, dy] of [[-4, -14], [0, -18], [4, -14], [-2, -11], [3, -10]]) bloom(g, x + dx, y + dy, c);
  R(g, INK, x - 7, y - 7, 14, 10); R(g, '#8fb8d8', x - 6, y - 6, 12, 8); R(g, '#c8e0f0', x - 4, y - 6, 2, 8);
}
function basket(g, x, y, items) {
  R(g, INK, x, y, 24, 14); R(g, WOOD, x + 1, y + 1, 22, 12);
  for (let i = 3; i < 22; i += 4) R(g, WOOD_D, x + i, y + 2, 1, 10);
  items.forEach((c, i) => E_(g, x + 4 + i * 5, y - (i % 2), 3, 3, c));
}
function sack(g, x, y, c) {
  E_(g, x, y - 6, 9, 9, INK); E_(g, x, y - 6, 8, 8, '#d8c49a'); R(g, INK, x - 5, y - 16, 10, 3); E_(g, x, y - 13, 5, 2, c);
}
function stool(g, x, y, c) { R(g, WOOD_D, x - 1, y, 2, 7); E_(g, x, y, 6, 3, INK); E_(g, x, y - 1, 5, 2, c); }
function cooler(g, x, y, w) {
  R(g, INK, x, y, w, 62); R(g, '#c8d4e0', x + 1, y + 1, w - 2, 60);
  for (let dx = 4; dx + 24 <= w; dx += 28) {
    R(g, '#4a6a88', x + dx, y + 8, 24, 48); R(g, '#b8e0f0', x + dx + 2, y + 10, 20, 44);
    for (let r = 0; r < 3; r++) { bottles(g)(x + dx + 2, y + 24 + r * 14, 21, r + dx); R(g, '#8fa8bc', x + dx + 2, y + 24 + r * 14, 20, 1); }
    R(g, 'rgba(255,255,255,.35)', x + dx + 4, y + 11, 3, 42);
  }
  R(g, '#3b74b8', x + 2, y + 2, w - 4, 4);
}

/* ---------- từng tiệm ---------- */
const BACK = [{ x: 8, y: 72, w: 92, h: 34 }, { x: 252, y: 72, w: 92, h: 34 }];
const SIDES = [{ x: 8, y: 144, w: 52, h: 20 }, { x: 292, y: 144, w: 52, h: 20 }];

const ROOMS = {
  flower: {
    wall: '#f0cdd6', stripe: '#e9bcc8', panel: '#c99aa6',
    floor: g => floorPlanks(g, '#c99a64', '#bd8d58', '#9a6c40'),
    deco(g, th) {
      for (const x of [14, W - 50]) windowAt(g, x, th.trim);
      // dây leo và giỏ treo
      for (let x = 8; x < W - 8; x += 5) { const y = 9 + Math.round(Math.sin(x / 11) * 2); E_(g, x, y, 3, 2, x % 10 ? '#4e8a5a' : '#3f7249'); if (x % 30 === 8) bloom(g, x, y + 1, pick(BLOOM, x)); }
      for (const x of [68, 88, 264, 284]) { R(g, INK, x, 8, 1, 18); R(g, '#b8643a', x - 6, 28, 13, 7); for (const d of [-5, 0, 5]) bloom(g, x + d, 26, pick(BLOOM, x + d)); }
      // kệ tầng bên trái, xô hoa cắt cành bên phải
      cabinet(g, 12, 56, 84, 46, 2, (x, y, w, t) => { for (let i = 5; i < w - 3; i += 11) { R(g, '#b8643a', x + i - 4, y - 7, 9, 7); bloom(g, x + i, y - 13, pick(BLOOM, i / 11 + t | 0)); } });
      [268, 290, 312, 332].forEach((x, i) => bucket(g, x, 92, BLOOM[i]));
      [278, 302, 324].forEach((x, i) => bucket(g, x, 108, BLOOM[(i + 2) % 5]));
      // bàn chậu hoa hai mép
      for (const x of [8, 292]) {
        table(g, x, 148, 52);
        for (let i = 0; i < 4; i++) { R(g, '#b8643a', x + 3 + i * 12, 141, 10, 9); bloom(g, x + 8 + i * 12, 134, pick(BLOOM, i + x)); E_(g, x + 8 + i * 12, 140, 5, 3, '#4e8a5a'); }
        bucket(g, x + 26, 194, pick(BLOOM, x));
      }
      rug(g, th.trim, CREAM);
    },
    top(g) {
      for (const [x, c] of [[120, '#f4a6b8'], [130, '#8fd0a8'], [140, '#ffd25a']]) R(g, c, x, 92, 6, 12);
      bloom(g, 160, 94, '#ff7a7a'); bloom(g, 165, 96, '#fff4dc'); bloom(g, 155, 96, '#c8a0e8'); R(g, '#8fb8d8', 156, 99, 9, 6);
    },
    solids: [...BACK, ...SIDES],
  },

  boba: {
    wall: '#cfe8dd', stripe: '#c0dfd2', panel: '#8a5a35',
    floor: g => floorTiles(g, '#e7dcc4', '#d5c3a0', '#c4b08c'),
    deco(g, th) {
      for (const x of [14, W - 50]) windowAt(g, x, th.trim);
      // bình ủ trà sau quầy
      cabinet(g, 56, 26, 44, 74, 3, jars(g));
      R(g, INK, 254, 66, 88, 38); R(g, th.trim, 255, 67, 86, 36);
      ['#c8843c', '#8a5a35', '#8fd0a8'].forEach((c, i) => {
        const x = 260 + i * 27;
        R(g, INK, x, 40, 22, 28); R(g, '#c8d4dc', x + 1, 41, 20, 26); R(g, c, x + 3, 48, 16, 14); R(g, INK, x + 9, 66, 4, 6); R(g, 'rgba(255,255,255,.4)', x + 4, 43, 3, 22);
      });
      for (let x = 260; x < 336; x += 10) { R(g, '#f4f8ff', x, 80, 7, 10); R(g, '#d8a878', x + 1, 84, 5, 5); R(g, INK, x + 1, 87, 2, 1); R(g, th.trim, x + 3, 76, 1, 4); }
      // bàn tròn và ghế đẩu cho khách ngồi
      for (const x of [34, 318]) {
        stool(g, x - 18, 158, '#f4a6b8'); stool(g, x + 18, 158, '#f0c04a');
        R(g, WOOD_D, x - 2, 150, 4, 16); E_(g, x, 166, 8, 3, WOOD_D); E_(g, x, 149, 15, 7, INK); E_(g, x, 148, 14, 6, CREAM);
        for (const d of [-6, 4]) { R(g, '#f4f8ff', x + d, 139, 6, 9); R(g, '#c8843c', x + d + 1, 142, 4, 5); R(g, th.trim, x + d + 3, 135, 1, 4); }
      }
      plant(g, 20, 200); plant(g, W - 20, 200); plant(g, 20, 112);
      rug(g, th.trim, CREAM);
    },
    top(g) {
      for (let i = 0; i < 3; i++) R(g, '#f4f8ff', 122, 98 - i * 4, 9, 4);
      R(g, INK, 138, 88, 18, 17); E_(g, 147, 96, 7, 8, '#cfe6ee'); for (let i = 0; i < 8; i++) E_(g, 143 + (i % 4) * 3, 98 + (i >> 2) * 3, 1, 1, '#3a2418');
    },
    solids: [...BACK, { x: 8, y: 146, w: 52, h: 22 }, { x: 292, y: 146, w: 52, h: 22 }],
  },

  market: {
    wall: '#dbe7f6', stripe: '#cfdcef', panel: '#7f9bc0',
    floor: g => floorTiles(g, '#e4e8ee', '#d3d9e2', '#bcc4d0'),
    deco(g, th) {
      // dãy tủ mát bên trái, kệ hàng khô bên phải
      cooler(g, 10, 40, 90);
      cabinet(g, 254, 28, 88, 76, 4, boxes(g));
      // bảng khuyến mãi
      for (const x of [112, 212]) { R(g, INK, x, 34, 28, 22); R(g, '#ffd25a', x + 1, 35, 26, 20); R(g, '#d8483a', x + 4, 39, 20, 4); R(g, INK, x + 6, 47, 16, 2); }
      // hai dãy kệ giữa sàn mỗi bên
      for (const x of [8, 292]) for (const y of [126, 170]) cabinet(g, x, y, 52, 30, 2, y < 150 ? jars(g) : boxes(g));
      // quầy rau quả cạnh cửa
      basket(g, 100, 186, ['#e86a5a', '#e86a5a', '#f48c4a', '#e86a5a']); basket(g, 228, 186, ['#7bc47a', '#f0c04a', '#7bc47a', '#f0c04a']);
      rug(g, th.trim, '#e8f0fa');
    },
    top(g, th) {
      R(g, '#3a424d', 116, 104, 56, 5); for (let x = 118; x < 170; x += 6) R(g, '#5a6472', x, 105, 3, 3);
      R(g, '#e86a5a', 124, 96, 10, 9); R(g, '#f0c04a', 138, 98, 8, 7); E_(g, 156, 101, 4, 4, '#7bc47a');
      for (let i = 0; i < 3; i++) { R(g, INK, 182, 101 - i * 5, 20, 5); R(g, th.trim, 183, 102 - i * 5, 18, 3); }
    },
    solids: [...BACK, { x: 8, y: 130, w: 52, h: 28 }, { x: 292, y: 130, w: 52, h: 28 }, { x: 8, y: 176, w: 52, h: 26 }, { x: 292, y: 176, w: 52, h: 26 }, { x: 100, y: 188, w: 24, h: 14 }, { x: 228, y: 188, w: 24, h: 14 }],
  },

  pharmacy: {
    wall: '#e4f3ea', stripe: '#d6ebdf', panel: '#6f9a80',
    floor: g => floorTiles(g, '#eef3ee', '#dbe6de', '#c6d4ca'),
    deco(g, th) {
      // tủ thuốc nam nhiều ngăn kéo
      R(g, INK, 10, 28, 90, 76); R(g, WOOD_D, 11, 29, 88, 74);
      for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) {
        const x = 14 + c * 14, y = 32 + r * 14;
        R(g, WOOD, x, y, 12, 12); R(g, WOOD_L, x, y, 12, 1); R(g, CREAM, x + 3, y + 3, 6, 3); R(g, '#ffd87a', x + 5, y + 8, 2, 2);
      }
      cabinet(g, 254, 28, 88, 76, 4, bottles(g));
      R(g, 'rgba(200,232,244,.28)', 258, 32, 38, 68); R(g, INK, 297, 30, 2, 72);
      // chữ thập xanh và bó thảo dược phơi
      for (const x of [126, 226]) { R(g, INK, x - 9, 34, 18, 18); R(g, '#f8fff8', x - 8, 35, 16, 16); R(g, th.trim, x - 2, 37, 4, 12); R(g, th.trim, x - 6, 41, 12, 4); }
      for (const x of [28, 46, 64, 288, 306, 324]) { R(g, INK, x, 8, 1, 7); E_(g, x, 19, 4, 6, x % 36 < 18 ? '#7a9a48' : '#a8843c'); R(g, '#d8483a', x - 1, 14, 3, 2); }
      // ghế chờ, cân sức khoẻ
      R(g, INK, 8, 140, 52, 12); R(g, WOOD_L, 9, 141, 50, 9); table(g, 8, 156, 52, th.trim);
      R(g, INK, 310, 128, 8, 40); R(g, '#c8d4dc', 311, 129, 6, 38); E_(g, 314, 128, 10, 10, INK); E_(g, 314, 128, 8, 8, '#f8fff8'); R(g, '#d8483a', 314, 122, 1, 7);
      R(g, INK, 300, 166, 30, 8); R(g, '#8fa0ac', 301, 167, 28, 5);
      plant(g, 20, 200); plant(g, W - 20, 200);
      rug(g, th.trim, '#eefaf2');
    },
    top(g) {
      // cân thuốc và cối giã
      R(g, '#c9a24a', 134, 90, 2, 14); R(g, '#c9a24a', 122, 91, 26, 1); for (const x of [123, 147]) { R(g, '#c9a24a', x, 92, 1, 5); E_(g, x, 98, 5, 2, '#e8c870'); }
      R(g, INK, 160, 96, 14, 9); R(g, '#b8b0a8', 161, 97, 12, 7); R(g, WOOD_L, 168, 89, 3, 9);
    },
    solids: [...BACK, { x: 8, y: 144, w: 52, h: 24 }, { x: 298, y: 152, w: 34, h: 20 }],
  },

  bakery_shop: {
    wall: '#f2ddb8', stripe: '#ead0a4', panel: '#9a6238',
    floor: g => floorPlanks(g, '#b9814e', '#ad7544', '#8a5a30'),
    deco(g, th) {
      // lò gạch đang đỏ lửa
      R(g, INK, 10, 22, 90, 82); R(g, '#a8503a', 11, 23, 88, 80);
      for (let y = 28; y < 102; y += 8) { R(g, '#7c3428', 11, y, 88, 1); for (let x = 11 + (y % 16 ? 6 : 0); x < 98; x += 16) R(g, '#7c3428', x, y - 5, 1, 5); }
      E_(g, 55, 74, 28, 22, INK); R(g, INK, 27, 74, 56, 24); E_(g, 55, 76, 24, 18, '#5a2418'); R(g, '#5a2418', 31, 76, 48, 20);
      for (let x = 34; x < 76; x += 7) { E_(g, x + 3, 92, 4, 6, '#e8582a'); E_(g, x + 3, 94, 2, 4, '#ffd25a'); }
      R(g, '#6e6460', 24, 97, 62, 5); E_(g, 45, 72, 7, 4, '#d9a05a'); E_(g, 64, 72, 7, 4, '#d9a05a'); R(g, INK, 34, 76, 42, 1);
      cabinet(g, 254, 28, 88, 76, 4, loaves(g));
      // hai kệ mứt cạnh bảng giá
      for (const x of [112, 214]) { jars(g)(x, 46, 30, x); R(g, WOOD_D, x - 2, 46, 30, 4); R(g, WOOD_L, x - 2, 46, 30, 1); }
      // tủ kính bánh ngọt bên trái, bàn bánh mì bên phải
      R(g, INK, 8, 138, 52, 32); R(g, WOOD, 9, 156, 50, 13); R(g, '#d8eef5', 9, 139, 50, 17);
      for (let i = 0; i < 4; i++) { const x = 16 + i * 12; E_(g, x, 150, 5, 3, pick(['#f4a6b8', '#fff4dc', '#8a5a35', '#ffd25a'], i)); R(g, '#d8483a', x, 146, 2, 2); }
      R(g, '#8fb8d8', 9, 154, 50, 2); R(g, 'rgba(255,255,255,.5)', 12, 141, 3, 12);
      table(g, 292, 150, 52, CREAM);
      for (let i = 0; i < 3; i++) { E_(g, 302 + i * 16, 147, 7, 4, '#d9a05a'); R(g, '#f0c880', 299 + i * 16, 145, 6, 1); }
      sack(g, 20, 202, '#fff8e8'); sack(g, 40, 202, '#e8c47a');
      // giỏ bánh mì dài
      for (let i = 0; i < 5; i++) { R(g, INK, 310 + i * 5, 174 + (i % 2) * 3, 4, 16); R(g, '#d9a05a', 311 + i * 5, 175 + (i % 2) * 3, 2, 14); }
      basket(g, 308, 188, []);
      rug(g, th.trim, CREAM);
    },
    top(g) {
      R(g, INK, 120, 92, 52, 13); R(g, '#d8eef5', 121, 93, 50, 11);
      E_(g, 130, 101, 5, 3, '#d9a05a'); E_(g, 146, 101, 5, 3, '#f4a6b8'); E_(g, 162, 101, 5, 3, '#c98842'); R(g, 'rgba(255,255,255,.5)', 123, 94, 3, 8);
    },
    solids: [...BACK, { x: 8, y: 142, w: 52, h: 28 }, { x: 292, y: 152, w: 52, h: 18 }, { x: 8, y: 190, w: 44, h: 14 }, { x: 306, y: 188, w: 28, h: 14 }],
  },

  // dùng khi ảnh vẽ sẵn của tạp hoá chưa nạp được
  grocery: {
    wall: '#f3dcae', stripe: '#ebd09c', panel: '#9a6238',
    floor: g => floorPlanks(g, '#c79a66', '#b98c5a', '#946840'),
    deco(g, th) {
      cabinet(g, 12, 28, 86, 76, 4, jars(g)); cabinet(g, 254, 28, 88, 76, 4, boxes(g));
      for (const x of [20, 40, 312, 332]) sack(g, x, 170, '#e8c47a');
      rug(g, th.trim, CREAM);
    },
    top() {},
    solids: [...BACK, ...SIDES],
  },
};

ROOMS.furniture = {
  wall: '#ead9bd', stripe: '#dfcaa8', panel: '#8a5a35',
  floor: g => floorPlanks(g, '#c79a66', '#b98c5a', '#946840'),
  deco(g, th) {
    for (const x of [104, W - 140]) windowAt(g, x, th.trim);
    show(g, 'wardrobe', 26, 96); show(g, 'bookshelf', 66, 98); show(g, 'floor_lamp', 94, 102);
    show(g, 'wood_bed', 276, 108); show(g, 'mini_tree', 308, 100); show(g, 'wardrobe', 330, 96);
    rug(g, th.trim, CREAM);
    show(g, 'sofa_cream', 32, 164); show(g, 'coffee_table', 32, 188);
    show(g, 'wood_chair', 304, 164); show(g, 'coffee_table', 326, 168); show(g, 'wood_chair', 340, 186);
    show(g, 'dog_bed', 76, 200); show(g, 'plant_pot', 20, 204); show(g, 'plant_pot', W - 20, 204);
  },
  top(g) { show(g, 'plant_pot', 128, 105); R(g, INK, 150, 98, 24, 8); R(g, CREAM, 151, 99, 22, 5); R(g, '#c4475a', 162, 99, 1, 5); },
  solids: [...BACK, ...SIDES, { x: 8, y: 166, w: 52, h: 22 }, { x: 292, y: 168, w: 52, h: 18 }],
};

export function buildRoom(id, th) {
  const look = ROOMS[id];
  const [bg, g] = mk(W, H);
  shell(g, th, look);
  look.deco(g, th);
  sign(g, th); menu(g, th);
  counter(g, th); look.top(g, th);
  lamp(g, 122); lamp(g, 230);
  return { bg, solids: [{ x: 108, y: 106, w: 136, h: 24 }, ...look.solids] };
}
