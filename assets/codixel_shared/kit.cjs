// Đồ dựng chung của các map vẽ bằng codixel: dải màu, nét vẽ, khối, mái, ô nước của trại.
'use strict';
const path = require('path'), os = require('os');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const H = require('../codixel_log_houses/parts.cjs');
const { WOOD, ROOF, STONE, MOSS, GLOW, INK, hex, hash } = H;
const R = (...c) => c.map(hex);
const TILE = ROOF.slate, RED = WOOD.lacquer, DARK = WOOD.walnut;
const PLASTER = R('#5c5366', '#8a8290', '#b8b0ac', '#dad3c4', '#efe8d8', '#fdf8ea');
const GOLD = R('#4a2a28', '#7c4a22', '#b07a24', '#dca830', '#f4d25a', '#fff0a4');
const MARBLE = R('#5c5668', '#87808e', '#b3acaa', '#d6cfc0', '#ece6d6', '#fdf9ec');
const CLAY = R('#47202a', '#6e3030', '#9a4632', '#bd6238', '#d98648', '#eeae68');
const BLUE = R('#1c2850', '#263e72', '#345c94', '#4a7cb0', '#6ea2c8', '#a4cadc');
const SHADE = R('#1a1626', '#262032', '#342c40', '#443a4e', '#564a5e', '#6a5e70');
const SEA = R('#123458', '#184a76', '#1e6492', '#2a82a8', '#46a4bc', '#a8dce0');

const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

function kit(W, HH, CX = W >> 1) {
  const b = H.canvas(P, W, HH);
  const px = (x, y, c, a) => b.dot(x, y, c, a);
  const box = (x, y, w, h, c, a) => b.box(x, y, w, h, c, a);
  // dải phẳng, chỉ dither một dải mỏng ở ranh giới
  const bd = (r, v, x, y) => r[Math.max(0, Math.min(r.length - 1, Math.round(v + ((BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.3)))];

  /** Mái cong: nóc (nửa rộng topHalf) ở ridge, hiên (lowHalf) ở eave, góc hếch lift. */
  function roof({ ridge, eave, topHalf, lowHalf, lift, tile = TILE, ribs = 19, trim = GOLD, rafter = 7 }) {
    const eaveY = x => Math.round(eave - lift * Math.pow(Math.min(1, Math.abs(x - CX) / lowHalf), 3.2));
    const halfAt = y => topHalf + (lowHalf - topHalf) * Math.pow(Math.max(0, Math.min(1, (y - ridge) / (eave - lift - ridge))), 1.7);
    for (let x = CX - lowHalf; x <= CX + lowHalf; x++) {
      const ey = eaveY(x);
      for (let y = ridge; y <= ey; y++) {
        const u = (x - CX) / halfAt(y);
        if (Math.abs(u) > 1) continue;
        const col = u * ribs, ph = col - Math.floor(col);            // ống ngói xoè dần xuống hiên
        const drop = (y - ridge) / (ey - ridge), row = (drop * (ey - ridge) / 8) % 1;
        let v = 2.6 - u * 0.7 - drop * 0.35;
        v += ph < 0.2 ? -1.5 : ph < 0.45 ? 0.2 : ph < 0.65 ? 1.1 : -0.1;
        if (row < 0.16) v -= 0.9; else if (row < 0.3) v += 0.5;
        if (hash(Math.floor(col), Math.floor((y - ridge) / 8)) > 0.9) v += 0.6;
        px(x, y, bd(tile, v, x, y));
      }
    }
    for (const s of [-1, 1]) {                                     // bờ dải hai bên
      for (let y = ridge; y <= eave - lift; y++) {
        const x = Math.round(CX + s * halfAt(y)) - (s > 0 ? 6 : 0);
        box(x, y, 7, 1, tile[1]); box(x + 1, y, 3, 1, tile[s < 0 ? 4 : 3]);
        if (y % 7 === 0) box(x, y, 7, 2, tile[0]);
      }
      const tx = CX + s * lowHalf, ty = eave - lift;               // đầu đao hếch
      for (let i = 0; i < 10; i++) box(tx - s * (6 - i) - 2, ty - i + 3, 5 - (i >> 2), 3, tile[i > 6 ? 4 : 1]);
      box(tx + s * 3 - 2, ty - 9, 4, 4, trim[3]); px(tx + s * 3 - 1, ty - 9, trim[5]);
    }
    for (let x = CX - lowHalf + 2; x <= CX + lowHalf - 2; x++) {   // diềm hiên
      const y = eaveY(x);
      box(x, y + 1, 1, 3, tile[1]); px(x, y, tile[4]);
      if ((x - CX + 700) % 7 === 0) { box(x - 2, y - 1, 5, 5, tile[2]); box(x - 1, y, 3, 3, tile[4]); px(x, y + 1, tile[1]); px(x - 1, y, tile[5]); }
      box(x, y + 5, 1, 2, trim[(x >> 2) % 2 ? 2 : 3]);
      const raf = (x - CX + 700) % 9 < 4;                          // đầu rui sơn son dưới hiên
      box(x, y + 7, 1, rafter, raf ? RED[3] : DARK[0]);
      if (raf) { px(x, y + 6 + rafter, trim[3]); px(x, y + 7, RED[1]); }
      box(x, y + 7 + rafter, 1, 2, DARK[0], 0.6);
    }
    return eaveY;
  }

  function save(name) {
    const out = P.selout(b, INK, INK);
    P.save(out, path.resolve(path.dirname(require.main.filename), name));
    console.log(path.basename(name), out.w, out.h, P.colorCount(out).length, 'màu');
  }
  const K = { b, px, box, bd, roof, save };
  const inside = (x, y, pts) => pts.reduce((r, [ax, ay], i) => {
    const [bx, by] = pts[(i + 1) % pts.length];
    return (ay > y) !== (by > y) && x < ax + (bx - ax) * (y - ay) / (by - ay) ? !r : r;
  }, false);
  K.poly = (pts, c) => {                       // c: màu, hoặc (x, y) -> màu
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++)
      if (inside(x + 0.5, y + 0.5, pts)) K.px(x, y, typeof c === 'function' ? c(x, y) : c);
  };
  K.line = (x0, y0, x1, y1, c, t = 1) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) K.box(Math.round(x0 + (x1 - x0) * i / n - (t - 1) / 2), Math.round(y0 + (y1 - y0) * i / n), t, t, c);
  };
  // khối elip chiếu sáng từ trên-trái
  K.ball = (cx, cy, rx, ry, ramp, mid = 3) => {
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
      const d = (x / (rx + 0.3)) ** 2 + (y / (ry + 0.3)) ** 2;
      if (d <= 1) K.px(cx + x, cy + y, K.bd(ramp, mid - (x / rx + y / ry) * 1.3 - d * 0.5, cx + x, cy + y));
    }
  };
  // thân trụ đứng: sáng bên trái, tối bên phải
  K.tube = (x, y, w2, h2, ramp, flute = 0) => {
    for (let j = 0; j < h2; j++) for (let i = 0; i < w2; i++)
      K.px(x + i, y + j, K.bd(ramp, 5 - i / w2 * 3.6 - (flute && i % flute === flute - 1 ? 1.2 : 0), x + i, y + j));
  };
  K.column = (x, y, h2, w2 = 14) => {
    K.box(x - 3, y, w2 + 6, 4, MARBLE[5]); K.box(x - 3, y + 3, w2 + 6, 1, MARBLE[2]);
    K.tube(x - 1, y + 4, w2 + 2, 3, MARBLE);
    K.tube(x, y + 7, w2, h2 - 11, MARBLE, 3);
    K.tube(x - 1, y + h2 - 4, w2 + 2, 2, MARBLE);
    K.box(x - 2, y + h2 - 2, w2 + 4, 2, MARBLE[2]);
  };
  // mái hai dốc đầu hồi quay ra trước: hai mặt ngói chạy ngược lên phía bắc `depth` px
  K.gableRoof = (cx, half, eave, rise, depth) => {
    const apex = eave - rise;
    for (const side of [-1, 1]) for (let i = 0; i <= half; i++) {
      const x = cx + side * i, front = Math.round(apex + rise * i / half), u = half - i;
      for (let y = front - depth; y < front; y++) {
        const v = front - y;
        let t = (side < 0 ? 3.2 : 2.1) - v / depth * 0.5;
        t += v % 9 === 0 ? -1.8 : v % 9 === 8 ? 0.9 : v % 9 === 1 ? -0.6 : 0;
        t += u % 8 === 0 ? -1.2 : u % 8 === 1 ? 1 : u % 8 > 5 ? -0.4 : 0;
        const id = H.hash(Math.floor(u / 8) + side * 40, Math.floor(v / 9));
        t += id > 0.86 ? 0.9 : id < 0.12 ? -0.8 : 0;
        K.px(x, y, K.bd(CLAY, t, x, y));
      }
      K.box(x, front - depth - 3, 1, 3, MARBLE[side < 0 ? 4 : 3]);
      if (u % 8 === 4) K.box(x - 2, front - depth - 6, 5, 4, CLAY[side < 0 ? 4 : 2]);
    }
    for (const side of [-1, 1]) K.box(cx + side * half - 1, eave - depth, 3, depth, CLAY[1]);
    K.box(cx - 3, apex - depth - 4, 7, depth + 2, CLAY[2]); K.box(cx - 3, apex - depth - 4, 2, depth + 2, CLAY[5]); K.box(cx + 3, apex - depth - 4, 1, depth + 2, CLAY[0]);
  };
  return K;
}

// màu mùa và ô gợn nước (0..3) của trại
const { SEASON_PAL, WATER_TILE, WATER_TILE_W, WATER_TILE_H } = require('../../src/maps/farm/palette.js');
const ripple = (x, y) => WATER_TILE[(y % WATER_TILE_H) * WATER_TILE_W + (x % WATER_TILE_W)];

module.exports = { P, H, R, kit, ripple, SEASON_PAL, WOOD, ROOF, STONE, MOSS, GLOW, hash, TILE, RED, DARK, PLASTER, GOLD, MARBLE, CLAY, BLUE, SHADE, SEA };
