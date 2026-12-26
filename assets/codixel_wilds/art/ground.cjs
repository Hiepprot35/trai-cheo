// Nền 2 map vùng rừng núi: trời, núi xa, vách đá, bậc thang, vực, hồ, suối, đường mòn.
// node ground.cjs -> ground_forest.png, ground_peak.png, geo.json (ô không đi được, sinh từ chính hình vẽ)
'use strict';
const fs = require('fs'), path = require('path');
const L = require('../../codixel_shared/kit.cjs');
const { P, H, R, STONE, MOSS, WOOD, hash, ripple, SEASON_PAL } = L, { hex } = H;

const W = 1536, HH = 960;
const pal = Object.fromEntries(Object.entries(SEASON_PAL.spring).filter(([k]) => typeof SEASON_PAL.spring[k] === 'string').map(([k, v]) => [k, hex(v)]));
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bd = (r, v, x, y) => r[Math.max(0, Math.min(r.length - 1, Math.round(v + ((BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.3)))];
const ROCK = R('#2f2238', '#4a3a4e', '#665560', '#847472', '#a39484', '#c2b398');
const FOREST = R('#1f3f3c', '#2f5a3e', '#46783c', '#6a9a48');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// khoảng cách tới đường gấp khúc
const dist = (pts, x, y) => {
  let m = 1e9;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], vx = bx - ax, vy = by - ay;
    const t = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy), 0, 1);
    m = Math.min(m, Math.hypot(x - ax - vx * t, y - ay - vy * t));
  }
  return m;
};

function world(horizon) {
  const b = H.canvas(P, W, HH);
  const px = (x, y, c, a) => b.dot(x, y, c, a), box = (x, y, w, h, c, a) => b.box(x, y, w, h, c, a);
  const blocked = new Uint8Array(W * HH);               // 1 = không đi được
  const block = (x, y, v = 1) => { if (x >= 0 && y >= 0 && x < W && y < HH) blocked[y * W + x] = v; };

  // cỏ
  for (let y = horizon; y < HH; y++) for (let x = 0; x < W; x++) {
    const n = P.fbm(x / 54, y / 34, 5);
    px(x, y, n > 0.6 ? pal.hi : n < 0.4 ? pal.d : pal.base);
  }
  for (let k = 0; k < 8000; k++) { const x = hash(k, 11) * W, y = horizon + hash(k, 12) * (HH - horizon); box(x, y, 1, 2, pal.d); box(x + 1, y - 1, 1, 2, pal.hi); }

  /** Trời, núi xa phủ rừng, sương. sea = biển mây che chân núi. */
  function horizonView({ sea = false } = {}) {
    const SKY = ['#8fbfe4', '#a8cce8', '#bfdcee', '#d4e8f0', '#e8f2ee'].map(hex);
    for (let y = 0; y < horizon; y++) for (let x = 0; x < W; x++) px(x, y, bd(SKY, y / horizon * 4, x, y));
    const layers = sea
      ? [{ base: 92, amp: 86, len: 170, seed: 21, pal: ['#7288ac', '#8aa0c0', '#c4d4e4', '#eef4f8'], snow: true },
         { base: 132, amp: 60, len: 130, seed: 5, pal: ['#4e6886', '#62809a', '#7d9cac', '#9ab8bc'] }]
      : [{ base: 78, amp: 62, len: 220, seed: 3, pal: ['#7c92b0', '#8fa6c0', '#a2b8cc', '#b6c9d8'] },
         { base: 112, amp: 48, len: 160, seed: 9, pal: ['#47707a', '#5a8688', '#6f9c94', '#8ab2a0'] }];
    for (const h of layers) {
      const col = h.pal.map(hex);
      const ridge = x => h.base - h.amp * (P.fbm(x / h.len, h.seed * 3.1, 4, h.seed) * 1.9 - 0.55);
      for (let x = 0; x < W; x++) {
        const top = Math.round(ridge(x));
        for (let y = Math.max(0, top); y < horizon; y++) {
          // sống núi chạy chéo xuống: nắng theo độ dốc lấy lệch dần theo chiều cao
          const sx = x + (y - top) * 0.7 + (P.fbm(x / 19, y / 19, 3, h.seed + 2) - 0.5) * 34;
          const lit = clamp((ridge(sx - 9) - ridge(sx + 9)) / 7, -1, 1);
          let c = bd(col, 1.5 + lit * 0.9 - (y - top) / 130 + (P.fbm(x / 17, y / 23, h.seed + 1) - 0.5) * 0.7, x, y);
          if (h.snow && y - top < 16 + P.noise(x / 5, y / 7, 3) * 14 && top < h.base - 24) c = lit > 0 ? hex('#f6f9fc') : hex('#c6d6e8');
          px(x, y, c);
        }
      }
    }
    // mây quanh chân núi
    const y0 = sea ? horizon - 66 : horizon - 46;
    for (let y = y0; y < (sea ? horizon + 4 : horizon); y++) for (let x = 0; x < W; x++) {
      const puff = P.fbm(x / 46, y / 17, 4, 31) + (y - y0) / 90 - 0.62;
      if (puff <= 0) continue;
      if (sea) px(x, y, puff > 0.2 ? hex('#fbfdfd') : puff > 0.08 ? hex('#e6eef4') : hex('#cbdbe8'));
      else px(x, y, hex('#eef3f4'), Math.min(0.8, puff * 3));
    }
  }

  /** Bờ rừng dày: tán lá chồng nhau dọc một dải. */
  function canopy(x0, x1, yOf, rows = 1) {
    for (let row = 0; row < rows; row++) for (let x = x0 - 6; x < x1; x += 10) {
      const cx = x + hash(x, row) * 6, cy = yOf(x) + row * 9 + hash(x, row + 2) * 8, r = 8 + hash(x, row + 3) * 7;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++)
        if (i * i + j * j < r * r * (0.75 + P.noise((cx + i) / 3, (cy + j) / 3, 8) * 0.45))
          px(cx + i, cy + j, bd(FOREST, 1.6 - (i * 0.5 + j) / r * 1.6, Math.round(cx + i), Math.round(cy + j)));
    }
  }

  /**
   * Vách đá nhìn từ trên: mép cỏ ở edge(x), mặt đá cao face bên dưới. stairs: tâm các bậc thang xẻ vào vách.
   */
  function cliff({ edge, face, x0 = 0, x1 = W, stairs = [], seed = 1 }) {
    const rh = P.rockHeight({ sx: 22, sy: 30, seed, crack: 0.14, tilt: 1.6, warp: 7 });
    const rb = new P.Buf(W, HH);
    const inFace = (x, y) => x >= x0 && x < x1 && y >= Math.round(edge(x)) && y < Math.round(edge(x)) + face;
    let lo = HH, hi = 0;
    for (let x = x0; x < x1; x++) { lo = Math.min(lo, edge(x)); hi = Math.max(hi, edge(x) + face); }
    P.surface(rb, { height: rh, cols: ROCK, moss: MOSS.slice(0, 4), mossUp: 0.3, mossCut: 0.52, mask: inFace, x0, x1, y0: Math.floor(lo), y1: Math.ceil(hi), relief: 3.2, gain: 1.18, ambient: 0.34 });
    for (let x = x0; x < x1; x++) {
      const e = Math.round(edge(x));
      for (let y = e; y < e + face; y++) {
        const c = rb.px[y * W + x];
        if (c >>> 24) b.px[y * W + x] = c;
        const d = y - e;
        if (d < 7) px(x, y, hex('#1e1830'), 0.42 - d * 0.05);                      // bóng dưới gờ cỏ
        if (d > face - 14) px(x, y, hex('#1e1830'), (d - face + 14) / 36);        // chân vách tối
      }
      // gờ cỏ rủ
      const hang = 2 + Math.round(P.noise(x / 5, seed, 4) * 7);
      for (let y = e - 4; y < e + hang; y++) px(x, y, y < e - 2 ? pal.hi : y > e + hang - 2 ? MOSS[1] : MOSS[2 + (P.noise(x / 3, y / 3, 2) > 0.5 ? 1 : 0)]);
      px(x, e - 5, MOSS[4] || MOSS[3]);
      for (let y = e + face; y < e + face + 9; y++) px(x, y, hex('#1e2850'), 0.32 - (y - e - face) * 0.033);
      for (let y = e - 7; y < e + face + 4; y++) block(x, y);
    }
    for (let k = 0; k < (x1 - x0) / 9; k++) {                                        // đá lở chân vách
      const x = x0 + Math.floor(hash(k, seed) * (x1 - x0)), y = Math.round(edge(x)) + face + hash(k, seed + 1) * 6, r = 2 + hash(k, seed + 2) * 4;
      for (let j = -r; j <= r * 0.7; j++) for (let i = -r; i <= r; i++)
        if ((i / r) ** 2 + (j / (r * 0.75)) ** 2 <= 1) px(x + i, y + j, bd(STONE, 3 - (i + j) / r * 1.3, Math.round(x + i), Math.round(y + j)));
    }
    for (const sx of stairs) {                                                       // bậc đá
      const top = Math.round(edge(sx)) - 8, bot = Math.round(edge(sx)) + face + 6;
      for (let y = top; y < bot; y++) {
        const s = (y - top) % 9, row = (y - top) / 9 | 0;
        for (let x = sx - 24; x < sx + 24; x++) {
          let v = s < 5 ? 4.2 : s === 5 ? 5 : 1.8;
          if ((x - sx + 24 + row * 7) % 17 === 0 && s < 5) v = 2.6;
          px(x, y, bd(STONE, v + (hash(x, row) - 0.5) * 0.4, x, y));
          block(x, y, 0);
        }
        for (const [wx, lit] of [[sx - 31, 4], [sx + 24, 2]]) {                      // tường hai bên
          for (let i = 0; i < 7; i++) px(wx + i, y, bd(STONE, y % 11 === 0 ? 1 : lit - i / 4, wx + i, y));
          for (let i = 0; i < 7; i++) block(wx + i, y);
        }
      }
      for (const wx of [sx - 32, sx + 23]) for (const y of [top - 3, bot - 5]) { box(wx, y, 10, 8, STONE[3]); box(wx, y, 10, 3, STONE[5]); box(wx, y + 7, 10, 1, STONE[1]); }
    }
  }

  /** Vực nứt dọc giữa x0..x1: hai thành đá, đáy chìm trong sương. */
  function gorge(x0, x1, y0, y1) {
    for (let y = y0; y < y1; y++) {
      const end = Math.min(1, (y - y0) / 96), mid = (x0 + x1) / 2, half = (x1 - x0) / 2 * (0.1 + 0.9 * Math.pow(end, 0.45));
      const l = Math.round(mid - half + (P.fbm(y / 38, 2, 3, 61) - 0.5) * 30), r = Math.round(mid + half + (P.fbm(y / 38, 9, 3, 67) - 0.5) * 30);
      for (let x = l; x < r; x++) {
        const d = Math.min(x - l, r - 1 - x), wall = clamp(1 - d / 46, 0, 1);
        // thành vực: cột đá đứng, gờ ngang so le; đáy tối dần
        const col = Math.floor((x + P.noise(y / 23, 1, 63) * 12) / 11), ledge = (y + Math.floor(hash(col, 5) * 40)) % 27;
        let v = wall * 5.2 - 0.4 + (x - l < r - x ? -0.5 : 0.5) + (hash(col, 3) - 0.5) * 2.2 * wall;
        v += wall > 0.12 ? (ledge < 2 ? 1.4 : ledge > 23 ? -1.3 : 0) : 0;
        const c = bd(ROCK, v, x, y);
        px(x, y, c);
        const mist = P.fbm(x / 40, y / 14, 4, 71) - 0.62 + (d - 46) / 260;
        if (mist > 0) px(x, y, hex('#9fb6cc'), Math.min(0.7, mist * 3));
        block(x, y);
      }
      for (const [ex, s] of [[l, -1], [r, 1]]) {                                      // mép cỏ
        const n = 3 + Math.round(P.noise(y / 4, s, 5) * 4);
        for (let i = -3; i < n; i++) px(ex - s * i, y, i < 0 ? pal.hi : i > n - 2 ? MOSS[1] : MOSS[2 + (hash(i, y >> 1) > 0.5 ? 1 : 0)]);
        for (let i = 0; i < 8; i++) block(ex + s * i, y);
      }
    }
    for (let y = y1 - 26; y < y1 + 26; y++) for (let x = x0 - 50; x < x1 + 50; x++) {     // mây tràn ra cửa vực
      const m = P.fbm(x / 24, y / 13, 4, 77) - 0.32 - Math.hypot((x - (x0 + x1) / 2) / 130, (y - y1 + 4) / 30) * 0.5;
      if (m > 0) px(x, y, hex('#e6eff5'), Math.min(0.9, m * 5));
    }
  }

  /** Nước: ô gợn và màu chung của trại, bờ đá tròn. inside(x, y) là mặt nước. */
  function water(inside, y0, y1) {
    for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) {
      if (!inside(x, y)) continue;
      const near = !inside(x, y - 4) ? 0 : !inside(x, y - 9) ? 1 : 2, r = ripple(x, y);
      px(x, y, near === 0 ? pal.pondE : near === 1 ? P.mix(pal.pond, pal.pondE, 0.45) : r === 3 ? pal.pondR : r === 2 ? P.mix(pal.pond, pal.pondR, 0.5) : pal.pond);
      block(x, y);
    }
    const stones = [];
    for (let y = y0; y < y1; y += 1) for (let x = 0; x < W; x += 1) if (!inside(x, y) && (inside(x + 4, y) || inside(x - 4, y) || inside(x, y + 4) || inside(x, y - 4))
      && !(blocked[y * W + x]) && stones.every(([a, c]) => Math.hypot(a - x, (c - y) * 1.4) > 13)) stones.push([x, y]);
    for (const [x, y] of stones) {
      const rx = 5 + hash(x, y) * 4, ry = 3 + hash(y, x) * 3;
      for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) {
        const d = (i / rx) ** 2 + (j / ry) ** 2;
        if (d <= 1) px(x + i, y + j, bd(STONE, d > 0.7 && j > 0 ? 0.6 : 3 - (i / rx + j / ry) * 1.3, Math.round(x + i), Math.round(y + j)));
      }
      if (hash(x + 3, y) > 0.7) box(x - 3, y - ry, 6, 2, MOSS[3]);
    }
  }

  /** Đường mòn đất; bỏ qua mặt nước, vách, bậc đá. */
  function trail(pts, w) {
    const keep = (x, y) => blocked[y * W + x];
    for (let y = horizon; y < HH; y++) for (let x = 0; x < W; x++) {
      const v = dist(pts, x, y) - w / 2 + (P.noise(x / 6, y / 6, 3) - 0.5) * 6;
      if (v > 0 || keep(x, y)) continue;
      px(x, y, v > -2 ? pal.pathE : hash(x, y) > 0.93 ? pal.pathD : P.fbm(x / 30, y / 20, 9) > 0.56 ? pal.pathH : pal.path);
    }
  }
  const flowers = (cx, cy, rx, ry, n) => {
    for (let k = 0; k < n; k++) {
      const a = hash(k, cx) * Math.PI * 2, r = Math.sqrt(hash(k, cy)), x = Math.round(cx + Math.cos(a) * r * rx), y = Math.round(cy + Math.sin(a) * r * ry);
      if (blocked[y * W + x]) continue;
      const c = hex(SEASON_PAL.spring.speck[k % 3]);
      box(x - 1, y, 3, 1, c); box(x, y - 1, 1, 3, c); px(x, y, hex('#e0a030')); box(x, y + 2, 1, 2, pal.d);
    }
  };
  // nước đổ xuống đâu thì chỗ đó có vũng bọt
  const foam = (cx, cy, rx) => { for (let k = 0; k < rx * 4; k++) box(cx - rx + hash(k, cx) * rx * 2, cy + hash(k, cy) * 12, 2 + (k % 3), 1, pal.pondH); };

  // gộp điểm chặn thành ít hình chữ nhật (lưới 8 px)
  function solids() {
    const C = 8, rows = [];
    for (let j = 0; j < HH / C; j++) {
      let start = -1;
      for (let i = 0; i <= W / C; i++) {
        let n = 0;
        if (i < W / C) for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) n += blocked[(j * C + y) * W + i * C + x];
        const on = n > C * C / 2;
        if (on && start < 0) start = i;
        if (!on && start >= 0) {
          const x = start * C, w = (i - start) * C, prev = rows.find(r => r[0] === x && r[2] === w && r[1] + r[3] === j * C);
          if (prev) prev[3] += C; else rows.push([x, j * C, w, C]);
          start = -1;
        }
      }
    }
    return rows;
  }
  return { b, px, box, block, horizonView, canopy, cliff, gorge, water, trail, flowers, foam, solids, blocked };
}

const wave = (y, amp, seed) => x => y + (P.fbm(x / 110, seed, 3, seed) - 0.5) * amp;
// mép vách phẳng ở quanh bậc thang và thác để ảnh khớp
const flat = (f, spots) => x => {
  for (const [c, half] of spots) {
    const t = clamp((Math.abs(x - c) - half) / 50, 0, 1);
    if (t < 1) return Math.round(f(c) * (1 - t) + f(x) * t);
  }
  return Math.round(f(x));
};

/* ==== Map 1: Rừng Thác ==== */
function forest() {
  const M = world(150);
  M.horizonView();
  const EXIT = 1336;
  const upper = flat(wave(194, 34, 3), [[EXIT, 34], [722, 96]]);
  const lower = flat(wave(298, 44, 8), [[EXIT, 34], [722, 96]]);
  M.canopy(0, W, x => (Math.abs(x - EXIT) < 60 ? -60 : 150), 3);
  M.cliff({ edge: upper, face: 62, stairs: [EXIT], seed: 2 });
  M.cliff({ edge: lower, face: 66, stairs: [EXIT], seed: 9 });
  M.foam(722, upper(722) + 66, 66);
  const pool = (x, y) => ((x - 726) / 170) ** 2 + ((y - 428) / 66) ** 2 < 1 + (P.fbm(x / 40, y / 24, 3, 6) - 0.5) * 0.45
    && y > lower(x) + 66;
  const STREAM = [[840, 452], [916, 520], [942, 600], [940, 720], [912, 820], [950, 980]];
  M.water((x, y) => pool(x, y) || dist(STREAM, x, y) < 28 + (P.noise(x / 17, y / 17, 12) - 0.5) * 10, 366, HH);
  M.foam(722, lower(722) + 68, 70);
  M.trail([[-20, 866], [200, 858], [360, 800], [520, 690], [700, 662], [880, 660]], 34);
  M.trail([[1000, 660], [1140, 650], [1280, 590], [1336, 500], [1336, 396]], 34);
  M.trail([[520, 690], [500, 570], [560, 500]], 28);
  M.trail([[360, 800], [262, 700], [246, 560]], 28);
  M.trail([[1140, 650], [1200, 760], [1270, 800]], 28);
  M.trail([[EXIT, 186], [EXIT, -20]], 40);
  M.flowers(1140, 480, 130, 66, 260);
  M.flowers(130, 700, 80, 40, 70);
  // chỉ đi được mặt trước vách, trừ hành lang bậc đá dẫn lên lối ra phía bắc
  const limit = x => upper(x) - 7;
  for (let x = 0; x < W; x++) for (let y = 0; y < limit(x); y++) M.block(x, y, Math.abs(x - EXIT) < 24 ? 0 : 1);
  for (let y = lower(EXIT) - 90; y < lower(EXIT) - 8; y++) {                        // thềm giữa: hai bên hành lang
    for (let x = 0; x < W; x++) M.block(x, y, Math.abs(x - EXIT) < 24 ? 0 : 1);
  }
  for (let y = 648; y < 688; y++) for (let x = 885; x < 998; x++) M.block(x, y, 0);       // mặt cầu gỗ
  return { M, name: 'ground_forest', falls: [[690, upper(690)], [754, upper(754)], [690, lower(690)], [754, lower(754)]] };
}

/* ==== Map 2: Núi Mây ==== */
function peak() {
  const M = world(196);
  M.horizonView({ sea: true });
  const S1 = 1300, S2 = 460, S3 = 1050, FALL = 1262;
  const top = flat(wave(356, 30, 4), [[S3, 34], [FALL, 70]]);
  const mid = flat(wave(532, 40, 11), [[S2, 34], [FALL, 70]]);
  const low = flat(wave(748, 44, 6), [[S1, 34]]);
  M.cliff({ edge: top, face: 64, stairs: [S3], seed: 5 });
  M.cliff({ edge: mid, face: 64, stairs: [S2], seed: 13 });
  M.cliff({ edge: low, face: 66, stairs: [S1], seed: 17 });
  const lake = (x, y) => ((x - 1256) / 122) ** 2 + ((y - 652) / 40) ** 2 < 1 + (P.fbm(x / 30, y / 20, 3, 6) - 0.5) * 0.4 && y > mid(x) + 62;
  const creek = [[FALL, 396], [FALL, 530]];
  M.water((x, y) => y > top(x) + 62 && y < mid(x) - 4 && dist(creek, x, y) < 30, 390, 540);
  M.water(lake, 596, 700);
  M.foam(FALL, top(FALL) + 66, 34);
  M.foam(FALL, mid(FALL) + 66, 36);
  M.gorge(700, 868, top(784) + 24, mid(784) + 66);
  M.trail([[150, 980], [176, 900], [420, 870], [760, 888], [1080, 866], [S1, 846], [S1, 816]], 32);
  M.trail([[S1, 736], [1180, 716], [900, 700], [620, 694], [S2, 648], [S2, 600]], 30);
  M.trail([[S2, 520], [430, 474], [330, 466]], 28);
  M.trail([[430, 474], [580, 466], [690, 466]], 28);
  M.trail([[878, 466], [1000, 460], [S3, 420], [S3, 398]], 28);
  M.trail([[S3, 344], [980, 326], [840, 330], [720, 326], [646, 312]], 30);
  M.trail([[720, 326], [520, 334], [360, 300]], 24);
  M.flowers(300, 640, 150, 40, 120);
  M.flowers(520, 280, 170, 34, 150);
  M.flowers(1340, 280, 130, 34, 90);
  const limit = x => Math.max(232, 196 + 40 + P.noise(x / 40, 1, 3) * 10);
  for (let x = 0; x < W; x++) for (let y = 0; y < limit(x); y++) M.block(x, y);
  // rìa đỉnh núi phía bắc: mỏm đá rơi xuống biển mây
  for (let x = 0; x < W; x++) {
    const y = Math.round(206 + P.fbm(x / 44, 3, 3, 8) * 34);
    for (let j = 172; j < y - 14; j++) {
      const n = P.fbm(x / 46, j / 14, 4, 33);
      if (j < 204 && n < 0.3 + (204 - j) / 90) continue;            // mép trên tan vào biển mây, không thành đường thẳng
      M.px(x, j, hex(n > 0.56 ? '#fbfdfd' : n > 0.44 ? '#e6eef4' : '#cbdbe8'));
    }
    for (let j = -16; j < 8; j++) M.px(x, y + j, bd(ROCK, 3.4 - (j + 16) / 9 + (P.noise(x / 7, (y + j) / 11, 9) - 0.5) * 2, x, y + j));
    M.box(x, y + 8, 1, 3, MOSS[2]); M.px(x, y + 8, MOSS[3]);
  }
  for (let y = 450; y < 490; y++) for (let x = 676; x < 892; x++) M.block(x, y, 0);       // mặt cầu treo
  return { M, name: 'ground_peak', falls: [[FALL, top(FALL)], [FALL, mid(FALL)]] };
}

const geo = {};
for (const build of [forest, peak]) {
  const { M, name, falls } = build();
  P.save(M.b, path.join(__dirname, name + '.png'));
  geo[name] = { solids: M.solids(), falls };
  console.log(name, geo[name].solids.length, 'ô chặn');
}
fs.writeFileSync(path.join(__dirname, 'geo.json'), JSON.stringify(geo));
