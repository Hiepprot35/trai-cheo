// Khung nhà kính (Bước 2): sàn, tường đá thấp, khung sồi, vách kính, nắng xiên. build() -> { bg, solids, glows, lighting }
// Vẽ theo "ô màu": mỗi pixel giữ (dải màu, nấc); nắng và bóng chỉ cộng trừ nấc, nên không sinh màu mới.
const path = require('path'), os = require('os');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const W = 416, H = 256, WALL = 64;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const R = {   // tối -> sáng; gỗ và kính lấy đúng màu ngoại thất house_greenhouse
  oak: ['#4a3040', '#80543e', '#a87750', '#c59a66', '#dfbc82', '#f4dfae'],
  stone: ['#4a3040', '#53465a', '#726a72', '#938c86', '#b5ae9a', '#cfc6a8'],
  glass: ['#27616a', '#437889', '#5f9ca0', '#74aca6', '#86bfb4', '#96cdc4', '#c4e6da', '#e6f6e6'],
  flag: ['#5c4648', '#86705f', '#a28c73', '#bca787', '#d0bd98', '#e3d3ac'],
  brick: ['#5e3538', '#84493f', '#a05e46', '#b5734f', '#c6885c', '#daa576'],
  soil: ['#3c2a30', '#564036', '#6e5440', '#86684c'],
  moss: ['#2f5a38', '#4c7c32', '#78a434', '#a8c24c'],
  far: ['#4f8a92', '#5f9c94', '#78b096', '#98c49c', '#b8d8a8'],
};
for (const k in R) R[k] = R[k].map(rgb);
const SUN = {   // cùng nấc, ấm và vàng hơn: chỗ nắng rọi
  flag: ['#6c5048', '#a08562', '#c2a678', '#dcc28e', '#efd9a2', '#fcebbc'],
  brick: ['#6e3e3a', '#9c5640', '#bc7248', '#d38c58', '#e3a468', '#f2c286'],
  soil: ['#4a3430', '#6a4e3a', '#8a6c48', '#a88a5c'],
  moss: ['#3c6834', '#649430', '#94bc38', '#c4d858'],
};
for (const k in SUN) SUN[k] = SUN[k].map(rgb);
for (const [k, base, sun] of [
  ['slate', ['#3c3a50', '#5c6272', '#77808c', '#929aa0', '#acb4b2', '#c6ccc4'], ['#4a4052', '#76706c', '#958e82', '#b2aa98', '#ccc4ac', '#e4dcbe']],
  ['pebble', ['#453844', '#6a5c62', '#877a78', '#a29690', '#bcb0a4', '#d4c9b8'], ['#56424a', '#866e62', '#a48c76', '#bea68a', '#d6c09e', '#ecd8b4']],
  ['wood', ['#4a2c30', '#6e4432', '#8c5c3c', '#a8764a', '#c0905a', '#d6ac72'], ['#5a3430', '#865030', '#a86c3a', '#c48a48', '#dca65a', '#f0c476']],
  ['cream', ['#7a6660', '#a89a86', '#c2b69c', '#d8ceb2', '#e8e0c6', '#f4eeda'], ['#8a705c', '#c2a67e', '#dcc292', '#f0daa8', '#fcebbe', '#fff6d6']],
  ['sage', ['#34464a', '#4e6a5e', '#668672', '#7e9e84', '#98b498', '#b4caac'], ['#46504a', '#6c7c56', '#8a9a66', '#a6b47a', '#c0cc8e', '#d8e0a6']],
  ['lawn', ['#2c4c3c', '#3f6a38', '#558534', '#6e9e3a', '#8ab644', '#aacc56'], ['#3a5a38', '#587c30', '#769a30', '#94b434', '#b2cc3e', '#d0e052']],
]) { R[k] = base.map(rgb); SUN[k] = sun.map(rgb); }
const names = Object.keys(R);
const id = new Uint8Array(W * H), lv = new Int8Array(W * H), lit = new Uint8Array(W * H).fill(1);
const set = (x, y, r, i, canLight = true) => {
  x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return;
  const k = y * W + x; id[k] = names.indexOf(r) + 1; lv[k] = i; lit[k] = canLight ? 1 : 0;
};
const box = (x, y, w, h, r, i, l) => { for (let b = y; b < y + h; b++) for (let a = x; a < x + w; a++) set(a, b, r, i, l); };
const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? null : names[id[y * W + x] - 1]);
let rnd = P.rng(23);

/* ---------- sàn: phiến đá ấm kẽ đất ẩm, giữa là lối gạch nung ---------- */
function flagFloor() {
  box(0, WALL, W, H - WALL, 'soil', 2);
  const seeds = [];
  for (let j = -1; j * 20 + WALL < 264; j++) for (let i = -1; i * 26 < W + 30; i++) {
    if (rnd() < .12) continue;                          // bỏ vài hạt: có phiến to phiến nhỏ
    seeds.push({ x: i * 26 + (j % 2) * 13 + (rnd() - .5) * 16, y: WALL + j * 20 + 6 + (rnd() - .5) * 11, tone: rnd() < .1 ? 2 : 3 });
  }
  const cell = new Int16Array(W * H).fill(-1);
  for (let y = WALL; y < 240; y++) for (let x = 17; x < 399; x++) {
    let a = 1e9, b = 1e9, who = -1;
    seeds.forEach((q, n) => {
      const dx = x - q.x, dy = (y - q.y) * 1.25; if (dx > 40 || dx < -40 || dy > 40 || dy < -40) return;
      const d = Math.hypot(dx, dy); if (d < a) { b = a; a = d; who = n; } else if (d < b) b = d;
    });
    if (b - a > 1.4) cell[y * W + x] = who;
  }
  const same = (x, y, c) => x >= 0 && x < W && y >= 0 && y < H && cell[y * W + x] === c;
  for (let y = WALL; y < 240; y++) for (let x = 17; x < 399; x++) {
    const c = cell[y * W + x]; if (c < 0) continue;
    const t = seeds[c].tone;
    set(x, y, 'flag', !same(x, y - 1, c) || !same(x - 1, y, c) ? t + 1 : !same(x, y + 1, c) || !same(x + 1, y, c) ? t - 1 : t);
  }
  // rêu mọc trong kẽ, dày hơn ở gần hai vách (ẩm)
  for (let n = 0; n < 420; n++) {
    const side = rnd() < .65, x = (side ? (rnd() < .5 ? 18 + rnd() * 34 : 362 + rnd() * 34) : 18 + rnd() * 380) | 0, y = (WALL + 2 + rnd() * 172) | 0;
    if ((x > 168 && x < 246) || at(x, y) !== 'soil') continue;
    const len = 2 + ((rnd() * 4) | 0);
    for (let i = 0; i < len; i++) set(x + i, y, 'moss', 1 + (i === 1 ? 1 : 0));
    set(x + 1, y - 1, 'moss', 2); if (rnd() < .5) set(x + 2, y - 1, 'moss', 1);
  }
  // lối gạch nung x 176..240
  box(176, WALL, 64, 240 - WALL, 'brick', 1);
  for (let y = WALL, row = 0; y < 240; y += 8, row++) {
    for (let x = 182 - (row % 2) * 8; x < 234; x += 16) {
      const x0 = Math.max(183, x), x1 = Math.min(233, x + 15), tone = rnd() < .28 ? 2 : 3;
      if (x1 <= x0) continue;
      box(x0, y, x1 - x0, 7, 'brick', tone); box(x0, y, x1 - x0, 1, 'brick', tone + 1); box(x0, y + 6, x1 - x0, 1, 'brick', tone - 1);
    }
  }
  for (const x of [176, 234]) {                       // hàng gạch viền dựng đứng
    for (let y = WALL; y < 240; y += 12) { box(x, y, 6, 11, 'brick', 2); box(x, y, 6, 1, 'brick', 3); box(x, y, 1, 11, 'brick', 3); box(x + 5, y + 1, 1, 10, 'brick', 1); }
  }
}

/* ---------- các kiểu nền mua ở tiệm ---------- */
const FX = 16, FY = WALL, FW = 384, FH = 240 - WALL;
const tile = (x, y, w, h, r, t) => {                    // viên vát cạnh: sáng trên-trái, tối dưới-phải
  const x0 = Math.max(FX, x), x1 = Math.min(FX + FW, x + w), y1 = Math.min(240, y + h);
  if (x1 - x0 < 2 || y1 - y < 2) return;
  box(x0, y, x1 - x0, y1 - y, r, t); box(x0, y, x1 - x0, 1, r, t + 1); box(x0, y, 1, y1 - y, r, t + 1);
  box(x0, y1 - 1, x1 - x0, 1, r, t - 1); box(x1 - 1, y + 1, 1, y1 - y - 1, r, t - 1);
};
function voronoi(sx, sy, jit, r, base, gap, seed) {      // đá tròn cạnh ghép sát
  const rn = P.rng(seed), seeds = [];
  for (let j = -1; j * sy + FY < 264; j++) for (let i = -1; i * sx < W + 30; i++)
    seeds.push({ x: i * sx + (j % 2) * sx / 2 + (rn() - .5) * jit, y: FY + j * sy + (rn() - .5) * jit, t: rn() < .25 ? base - 1 : rn() < .15 ? base + 1 : base });
  const cell = new Int16Array(W * H).fill(-1);
  for (let y = FY; y < 240; y++) for (let x = FX; x < FX + FW; x++) {
    let a = 1e9, b = 1e9, who = -1;
    for (let n = 0; n < seeds.length; n++) {
      const dx = x - seeds[n].x, dy = y - seeds[n].y; if (dx > 2 * sx || dx < -2 * sx || dy > 2 * sy || dy < -2 * sy) continue;
      const d = Math.hypot(dx, dy * 1.15); if (d < a) { b = a; a = d; who = n; } else if (d < b) b = d;
    }
    if (b - a > gap) cell[y * W + x] = who;
  }
  const same = (x, y, c) => x >= 0 && x < W && y >= 0 && y < H && cell[y * W + x] === c;
  for (let y = FY; y < 240; y++) for (let x = FX; x < FX + FW; x++) {
    const c = cell[y * W + x]; if (c < 0) continue;
    const t = seeds[c].t;
    set(x, y, r, !same(x, y - 1, c) || !same(x - 1, y, c) ? t + 1 : !same(x, y + 1, c) || !same(x + 1, y, c) ? t - 1 : t);
  }
}
const FLOORS = {
  flag: flagFloor,
  slate() {                                              // đá phiến vuông 32 px, ghép so le
    box(FX, FY, FW, FH, 'slate', 1);
    const rn = P.rng(5);
    for (let y = FY, row = 0; y < 240; y += 24, row++) for (let x = FX - (row % 2) * 16; x < FX + FW; x += 32) {
      const t = rn() < .2 ? 2 : 3;
      tile(x, y, 31, 23, 'slate', t);
      if (rn() < .25) { const cx = x + 6 + (rn() * 16 | 0), cy = y + 6 + (rn() * 9 | 0); if (cx > FX && cx < FX + FW - 8 && cy < 236) { box(cx, cy, 4, 1, 'slate', t - 1); box(cx + 3, cy + 1, 3, 1, 'slate', t - 1); } }
    }
  },
  cobble() { box(FX, FY, FW, FH, 'soil', 1); voronoi(13, 11, 6, 'pebble', 3, 1.3, 41); },
  brick() {                                              // gạch nung xếp so le cả phòng
    box(FX, FY, FW, FH, 'brick', 1);
    const rn = P.rng(9);
    for (let y = FY, row = 0; y < 240; y += 8, row++) for (let x = FX - (row % 2) * 8; x < FX + FW; x += 16) tile(x, y, 15, 7, 'brick', rn() < .28 ? 2 : 3);
  },
  wood() {                                               // ván gỗ dài, mối nối so le
    box(FX, FY, FW, FH, 'wood', 1);
    const rn = P.rng(13);
    for (let y = FY; y < 240; y += 11) {
      let x = FX - (rn() * 60 | 0);
      while (x < FX + FW) {
        const w = 56 + (rn() * 56 | 0), t = rn() < .3 ? 2 : 3;
        tile(x, y, w - 1, 10, 'wood', t);
        for (let k = 0; k < 2; k++) { const gx = x + 6 + (rn() * (w - 24) | 0), gy = y + 3 + k * 3; if (gx > FX && gx + 10 < FX + FW && gy < 238) box(gx, gy, 6 + (rn() * 8 | 0), 1, 'wood', t - 1); }
        for (const nx of [x + 2, x + w - 4]) if (nx > FX && nx < FX + FW - 1 && y + 4 < 240) set(nx, y + 4, 'wood', 0);
        x += w;
      }
    }
  },
  tile() {                                               // gạch bông: kem và xanh cốm xen kẽ, hoa nhỏ giữa viên
    for (let y = FY, j = 0; y < 240; y += 16, j++) for (let x = FX, i = 0; x < FX + FW; x += 16, i++) {
      const r = (i + j) % 2 ? 'sage' : 'cream', o = (i + j) % 2 ? 'cream' : 'sage';
      tile(x, y, 16, 16, r, 3);
      if (y + 10 < 240) { box(x + 7, y + 5, 2, 6, o, 3); box(x + 5, y + 7, 6, 2, o, 3); box(x + 7, y + 7, 2, 2, r, 4); }
    }
  },
  lawn() {                                               // thảm cỏ, lối đá bước ở giữa
    const rn = P.rng(21);
    for (let y = FY; y < 240; y++) for (let x = FX; x < FX + FW; x++) { const n = P.fbm(x * .07, y * .09, 3); set(x, y, 'lawn', n > .63 ? 3 : n > .33 ? 2 : 1); }
    for (let k = 0; k < 700; k++) {                      // túm cỏ 3 lá
      const x = FX + 2 + (rn() * (FW - 6) | 0), y = FY + 4 + (rn() * (FH - 7) | 0), l = lv[y * W + x];
      set(x, y, 'lawn', l + 1); set(x + 1, y - 1, 'lawn', l + 2); set(x + 2, y, 'lawn', l + 1); set(x + 1, y + 1, 'lawn', l - 1);
    }
    for (let y = FY + 6, k = 0; y < 232; y += 28, k++) {
      const cx = 208 + (k % 2 ? 7 : -7);
      for (let j = 0; j < 20; j++) {
        const half = Math.round(17 * Math.sqrt(Math.max(0, 1 - ((j - 9.5) / 10) ** 2)));
        for (let x = cx - half; x < cx + half; x++) set(x, y + j, 'pebble', j < 3 || x < cx - half + 2 ? 4 : j > 16 || x > cx + half - 3 ? 2 : 3);
        if (j > 3) set(cx - half - 1, y + j, 'lawn', 0);
      }
      box(cx - 9, y + 20, 18, 1, 'lawn', 0);
    }
  },
};

/* ---------- vách kính sau: vườn ngoài trời nhìn qua kính ---------- */
function garden() {
  // trời: ba dải, chỉ rắc ô cờ ở ranh
  for (let y = 0; y < 52; y++) for (let x = 0; x < W; x++) set(x, y, 'glass', 6 + (P.band(1 - y / 40, 2, x, y, .06) > 0 ? 1 : 0), false);
  // rặng cây xa: viền đỉnh nhấp nhô từ sprite cây thật, tô một màu mờ
  const stamp = (name, cx, base, fn) => {
    const s = P.load(path.join(__dirname, 'src', name + '.png'));
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      const c = s.px[j * s.w + i]; if ((c >>> 24) < 200) continue;
      const x = cx - (s.w >> 1) + i, y = base - s.h + j; if (y < 0 || y >= 52 || x < 0 || x >= W) continue;
      const [r, g, b] = P.unpack(c); fn(x, y, (r * 3 + g * 6 + b) / 10);
    }
  };
  for (let x = -6, i = 0; x < W + 30; x += 31, i++) stamp('cx_tree_summer_' + (i % 2), x, 72 + (i * 7) % 11, (a, b, l) => set(a, b, 'far', l > 105 ? 4 : 3, false));
  box(0, 39, W, 13, 'far', 3, false);
  for (let x = 40, i = 0; x < W; x += 96, i++) stamp('cx_tree_summer_' + (2 + (i % 2)), x, 82 + (i * 5) % 8, (a, b, l) => set(a, b, 'far', l > 130 ? 3 : l > 85 ? 2 : 1, false));
  for (let x = 6, i = 0; x < W; x += 31, i++) stamp('cx_bush_summer_' + (i % 2), x, 54 + (i % 3) * 2, (a, b, l) => set(a, b, l > 125 ? 'moss' : 'far', l > 125 ? 2 : 1, false));
  for (let x = 46, i = 0; x < W; x += 96, i++) stamp('cx_flower_summer_' + (i % 2), x, 48, (a, b, l) => set(a, b, l > 150 ? 'glass' : 'moss', l > 150 ? 7 : 2, false));
}
function glints() {                                    // vệt loá chéo trên mặt kính
  for (const [x0, w] of [[40, 4], [47, 1], [230, 4], [237, 1], [368, 4]])
    for (let y = 9; y < 45; y++) for (let i = 0; i < w; i++) {
      const x = x0 + ((y - 9) * .7 | 0) - 14 + i;
      if (x < 16 || x >= 400 || at(x, y) === 'oak') continue;
      set(x, y, 'glass', 7, false);
    }
}

function backWall() {
  garden(); glints();
  // đố ngang và đố đứng phụ
  box(16, 25, 384, 1, 'oak', 5); box(16, 26, 384, 1, 'oak', 3); box(16, 27, 384, 1, 'oak', 0);
  for (let x = 48; x < 400; x += 64) { box(x - 1, 8, 1, 38, 'oak', 4); box(x, 8, 1, 38, 'oak', 2); box(x + 1, 8, 1, 38, 'oak', 0); }
  // bậu cửa
  box(16, 45, 384, 1, 'oak', 0); box(16, 46, 384, 2, 'oak', 5); box(16, 48, 384, 2, 'oak', 2); box(16, 50, 384, 1, 'oak', 0);
  // chân tường đá hai hàng
  box(0, 51, W, 13, 'stone', 1);
  for (let row = 0; row < 2; row++) {
    for (let x = row ? -9 : 0; x < W;) {
      const w = 16 + ((rnd() * 3) | 0) * 4, y = 51 + row * 6, t = rnd() < .3 ? 2 : 3;
      box(x + 1, y, w - 1, 5, 'stone', t); box(x + 1, y, w - 2, 1, 'stone', t + 1); box(x + 1, y + 4, w - 1, 1, 'stone', t - 1);
      if (rnd() < .22) { box(x + 3, y, 5, 1, 'moss', 2); box(x + 4, y + 1, 2, 1, 'moss', 1); set(x + 8, y, 'moss', 1); }
      x += w;
    }
  }
  box(0, 63, W, 1, 'stone', 0);
  // cột sồi và xà trên
  for (let x = 16; x <= 400; x += 64) {
    const a = Math.min(x, 397) - 3;
    box(a, 6, 7, 45, 'oak', 3); box(a, 6, 1, 45, 'oak', 0); box(a + 1, 6, 2, 45, 'oak', 5); box(a + 5, 6, 1, 45, 'oak', 2); box(a + 6, 6, 1, 45, 'oak', 0);
    box(a - 1, 48, 9, 3, 'oak', 2); box(a - 1, 48, 9, 1, 'oak', 4); box(a - 1, 51, 9, 1, 'oak', 0);
  }
  box(0, 0, W, 9, 'oak', 2); box(0, 0, W, 1, 'oak', 0); box(0, 1, W, 2, 'oak', 5); box(0, 3, W, 3, 'oak', 3); box(0, 8, W, 1, 'oak', 0);
  for (let x = 16; x <= 400; x += 64) {                // chốt gỗ tròn ở đầu cột
    const c = Math.min(x, 397);
    box(c - 3, 2, 7, 7, 'oak', 0); box(c - 2, 1, 5, 9, 'oak', 0); box(c - 2, 2, 5, 7, 'oak', 4); box(c - 2, 2, 3, 3, 'oak', 5); box(c + 1, 6, 2, 3, 'oak', 2); box(c - 1, 4, 2, 2, 'oak', 1);
  }
  // bóng xà đổ xuống kính
  box(16, 9, 384, 1, 'glass', 2, false);
}

/* ---------- hai vách kính bên, nhìn từ trên xuống ---------- */
function sideWalls() {
  for (const right of [false, true]) {
    const X = x => (right ? W - 1 - x : x), col = (x, y, h, r, i) => { for (let b = y; b < y + h; b++) set(X(x), b, r, i, false); };
    col(0, 0, H, 'oak', 0);
    col(1, 6, H - 6, 'oak', right ? 3 : 5); col(2, 6, H - 6, 'oak', 3); col(3, 6, H - 6, 'oak', 2); col(4, 6, H - 6, 'oak', 0);
    for (let x = 5; x < 12; x++) for (let y = WALL; y < 244; y++) {
      const n = P.fbm(x * .07 + (right ? 40 : 0), y * .035, 5);
      set(X(x), y, n > .58 ? 'moss' : 'far', n > .58 ? 1 : n > .42 ? 2 : 4, false);
    }
    for (let y = WALL; y < 236; y += 32) for (let i = 0; i < 9; i++) set(X(6 + (i >> 1)), y + 8 + i, 'glass', 6, false);
    col(12, WALL, H - WALL, 'oak', 0);
    col(13, WALL, H - WALL, 'stone', right ? 3 : 5); col(14, WALL, H - WALL, 'stone', 4); col(15, WALL, H - WALL, 'stone', 2); col(16, WALL, H - WALL, 'stone', 0);
    for (let y = WALL + 9; y < 240; y += 18) for (let x = 13; x < 16; x++) set(X(x), y, 'stone', 2, false);
    for (let y = WALL; y < 236; y += 32) for (let x = 4; x < 13; x++) {
      set(X(x), y, 'oak', 5, false); set(X(x), y + 1, 'oak', 3, false); set(X(x), y + 2, 'oak', 2, false); set(X(x), y + 3, 'oak', 0, false);
    }
  }
}

/* ---------- tường thấp phía trước và cửa ---------- */
function front() {
  for (const [a, b] of [[0, 188], [228, W]]) {
    box(a, 240, b - a, 16, 'stone', 1); box(a, 240, b - a, 1, 'stone', 0);
    for (let x = a; x < b; x += 22) {                     // mặt trên: phiến đá sáng
      const w = Math.min(21, b - x - 1); if (w < 2) continue;
      box(x, 241, w, 5, 'stone', 4); box(x, 241, w, 1, 'stone', 5); box(x, 245, w, 1, 'stone', 3);
    }
    for (let x = a - 8, i = 0; x < b; x += 18, i++) {     // mặt trước: đá tối hơn
      const x1 = Math.max(a, x), w = Math.min(b, x + 17) - x1; if (w < 2) continue;
      box(x1, 247, w, 8, 'stone', 2); box(x1, 247, w, 1, 'stone', 3); box(x1, 254, w, 1, 'stone', 1);
      if (i % 4 === 1) { box(x1 + 2, 245, 5, 2, 'moss', 1); box(x1 + 3, 245, 3, 1, 'moss', 2); }
    }
    box(a, 255, b - a, 1, 'stone', 0);
  }
  box(192, 240, 32, 16, 'oak', 2); for (let y = 244; y < 256; y += 4) box(192, y, 32, 1, 'oak', 1); box(192, 240, 32, 1, 'oak', 4);
  for (const x of [188, 224]) {                           // hai trụ cửa sồi
    box(x - 1, 233, 6, 23, 'oak', 0); box(x, 234, 4, 21, 'oak', 3); box(x, 234, 1, 21, 'oak', 5); box(x + 3, 234, 1, 21, 'oak', 2);
    box(x, 234, 4, 2, 'oak', 5); box(x, 253, 4, 2, 'oak', 1);
  }
  box(194, 229, 28, 9, 'oak', 0); box(195, 230, 26, 7, 'moss', 1); box(195, 230, 26, 1, 'moss', 2);
  for (let x = 197; x < 220; x += 3) box(x, 232, 1, 3, 'moss', 2);
}

/* ---------- nắng xiên, bóng khung kính, bóng chân tường ---------- */
const SHAFTS = [[30, 100], [156, 214], [288, 358]];       // bề ngang (tính ở y = 64) của ba dải nắng
function light() {
  const lf = new Int8Array(W * H), sun = new Uint8Array(W * H);
  for (let y = WALL; y < 240; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x; if (!lit[k]) continue;
    const u = x - (y - WALL) * .55, v = (y - WALL + 8) % 60, dith = (x + y) % 2;
    let d = -99;
    for (const [a, b] of SHAFTS) { const m = (a + b) / 2; d = Math.max(d, Math.min(u - a, m - 2.5 - u), Math.min(u - m - 2.5, b - u)); }
    d = Math.min(d, v - 3, 57 - v, 224 - y);
    if (d >= 0.8 || (d >= -0.8 && dith)) sun[k] = 1;
    // bóng dưới chân tường sau, mép hai vách
    if (y >= WALL && y < WALL + 7 && (y < WALL + 4 || dith)) lf[k] -= 1;
    if (y >= WALL && ((x >= 17 && x < 22) || (x === 22 && dith) || (x >= 396 && x < 399))) lf[k] -= 1;
  }
  return { lf, sun };
}

function build({ shadows = [], floor = 'flag' } = {}) {
  id.fill(0); lv.fill(0); lit.fill(1); rnd = P.rng(23);
  FLOORS[floor](); backWall(); sideWalls(); front();
  const { lf, sun } = light(), bg = new P.Buf(W, H);
  // bóng tiếp đất của đồ đạc: hạ một nấc, mép rắc ô cờ
  const shade = new Uint8Array(W * H);
  for (const s of shadows) for (let y = Math.floor(s.y); y < s.y + s.h + 4; y++) for (let x = Math.floor(s.x) - 3; x < s.x + s.w + 5; x++) {
    if (x < 16 || x >= 400 || y < WALL || y >= 240) continue;
    const d = s.round ? (1 - Math.hypot((x - s.x - s.w / 2 - 1) / (s.w / 2 + 3), (y - s.y - s.h + 2) / 6)) * 6
      : Math.min(x - s.x + 1, s.x + s.w + 3 - x, y - s.y, s.y + s.h + 4 - y);
    if (d >= 1.5 || (d >= .2 && (x + y) % 2)) shade[y * W + x] = 1;
  }
  for (let k = 0; k < W * H; k++) {
    const n = names[id[k] - 1], r = (sun[k] && SUN[n]) || R[n] || R.stone;
    bg.px[k] = P.col(r[Math.max(0, Math.min(r.length - 1, lv[k] + lf[k] - shade[k]))]);
  }
  return {
    bg,
    solids: [{ x: 0, y: 0, w: W, h: WALL }, { x: 0, y: 0, w: 16, h: H }, { x: 400, y: 0, w: 16, h: H }, { x: 0, y: 240, w: 192, h: 16 }, { x: 224, y: 240, w: 192, h: 16 }],
    glows: [{ x: 70, y: 34, r: 44, c: 1 }, { x: 208, y: 34, r: 52, c: 1 }, { x: 336, y: 34, r: 44, c: 1 }, { x: 96, y: 150, r: 56, c: 1 }, { x: 250, y: 120, r: 50, c: 1 }, { x: 344, y: 190, r: 56, c: 1 }],
    lighting: { mode: 'indoor', tint: 0xfff4de, glowMax: 0.1, flicker: false },
  };
}
module.exports = { W, H, build, FLOOR_IDS: Object.keys(FLOORS) };
