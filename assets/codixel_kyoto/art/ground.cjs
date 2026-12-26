// Nền map Kyoto: trời, núi phủ rừng, thác, cỏ, sân, đường, hồ và sông (ô nước + màu chung của trại).
// node ground.cjs -> ground.png
'use strict';
const path = require('path');
const L = require('../../codixel_shared/kit.cjs');
const { P, H, STONE, MOSS, hash, ripple, SEASON_PAL } = L, { hex } = H;

const W = 1152, HH = 720, b = H.canvas(P, W, HH), px = (x, y, c, a) => b.dot(x, y, c, a), box = (x, y, w, h, c, a) => b.box(x, y, w, h, c, a);
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bd = (r, v, x, y) => r[Math.max(0, Math.min(r.length - 1, Math.round(v + ((BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.35)))];

// màu nước, đường và cỏ mùa xuân của trại
const [GB, GD, GH, WB, WR, WE, WH, PB, PD, PH, PE] = ['base', 'd', 'hi', 'pond', 'pondR', 'pondE', 'pondH', 'path', 'pathD', 'pathH', 'pathE'].map(k => hex(SEASON_PAL.spring[k]));

/* trời và ba lớp núi phủ rừng thông */
const SKY = ['#a8cce8', '#b9d7ec', '#cbe2ef', '#dcebef', '#ebf2ee'].map(hex);
for (let y = 0; y < 200; y++) for (let x = 0; x < W; x++) px(x, y, bd(SKY, y / 34, x, y));
const HILLS = [
  { base: 104, amp: 66, len: 210, seed: 3, pal: ['#7c92b0', '#8fa6c0', '#a2b8cc', '#b6c9d8'], tree: 7 },
  { base: 150, amp: 56, len: 160, seed: 9, pal: ['#47707a', '#5a8688', '#6f9c94', '#8ab2a0'], tree: 9 },
  { base: 196, amp: 44, len: 130, seed: 17, pal: ['#294a48', '#386054', '#4a7a58', '#66945c'], tree: 12 },
].map(h => ({ ...h, pal: h.pal.map(hex) }));
for (const h of HILLS) {
  const ridge = x => h.base - h.amp * (P.fbm(x / h.len, h.seed * 3.1, h.seed) * 1.7 - 0.35);
  for (let x = 0; x < W; x++) {
    const top = Math.round(ridge(x)), lit = ridge(x + 14) < ridge(x - 14);
    for (let y = top; y < 240; y++) px(x, y, bd(h.pal, (lit ? 2 : 1) - (y - top) / 90 + (P.fbm(x / 23, y / 17, h.seed + 1) - 0.5) * 1.6, x, y));
  }
  for (let k = 0; k < 1100; k++) {                                   // chấm rừng thông theo sườn
    const x = Math.floor(hash(k, h.seed) * W), y = Math.round(ridge(x) + hash(k, h.seed + 1) ** 1.4 * 70), s = h.tree * (0.6 + hash(k, h.seed + 2) * 0.6);
    for (let j = 0; j < s; j++) { const w = Math.floor(j * 0.45); box(x - w, y + j - s / 2, w + 1, 1, h.pal[2]); box(x + 1, y + j - s / 2, w, 1, h.pal[0]); }
  }
  for (let x = 0; x < W; x++) for (let y = h.base - 6; y < h.base + 26; y++) {   // sương chân núi
    const m = P.fbm(x / 90, y / 9, h.seed + 5) - 0.44 - Math.abs(y - h.base - 8) / 60;
    if (m > 0) px(x, y, hex('#eef3f4'), Math.min(0.75, m * 3));
  }
}
for (let y = 66; y < 230; y++) {                                     // thác trên sườn giữa
  const w = 6 + Math.floor((y - 66) / 26), x = 430 + Math.round(Math.sin(y / 19) * 3);
  for (let i = -w >> 1; i < w >> 1; i++) px(x + i, y, P.noise((x + i) / 2, y / 9, 4) > 0.55 ? WH : WR);
}
for (let k = 0; k < 160; k++) box(402 + hash(k, 2) * 56, 222 + hash(k, 3) * 14, 2 + (k % 3), 1, WH);

/* cỏ */
for (let y = 214; y < HH; y++) for (let x = 0; x < W; x++) {
  if (y < 222 + P.noise(x / 9, 1, 2) * 10) continue;
  const n = P.fbm(x / 46, y / 30, 5);
  px(x, y, n > 0.6 ? GH : n < 0.4 ? GD : GB);
}
for (let k = 0; k < 3400; k++) { const x = hash(k, 11) * W, y = 232 + hash(k, 12) * 486; box(x, y, 1, 2, GD); box(x + 1, y - 1, 1, 2, GH); }
for (let x = -4; x < W; x += 9) {                                    // mép rừng chân núi
  const cx = x + hash(x, 1) * 5, cy = 220 + hash(x, 2) * 12, r = 7 + hash(x, 3) * 6;
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j < r * r * (0.75 + P.noise((cx + i) / 3, (cy + j) / 3, 8) * 0.45))
    px(cx + i, cy + j, bd([hex('#1f3f3c'), hex('#2f5a3e'), hex('#46783c'), hex('#6a9a48')], 1.6 - (i * 0.5 + j) / r * 1.6, Math.round(cx + i), Math.round(cy + j)));
}

/* sân sỏi cào vân, lối đá, đường đất */
const inRound = (x, y, x0, y0, x1, y1, r) => { const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r); return dx * dx + dy * dy <= r * r; };
const GRAVEL = ['#9d9284', '#b6ab99', '#ccc2ac', '#ded5bf', '#ebe4d0'].map(hex);
for (let y = 340; y < 505; y++) for (let x = 420; x < 732; x++) {
  if (!inRound(x, y, 424, 344, 728, 502, 26)) continue;
  const edge = !inRound(x, y, 428, 348, 724, 498, 22);
  const ring = Math.min(Math.hypot(x - 470, (y - 440) * 1.8), Math.hypot(x - 682, (y - 440) * 1.8));
  let v = edge ? 1 : ring < 36 ? (Math.floor(ring / 6) % 2 ? 1.6 : 3.4) : ((y + Math.floor(Math.sin(x / 40) * 2)) % 7 === 0 ? 1.7 : 2.8);
  px(x, y, bd(GRAVEL, v + (hash(x, y) - 0.5) * 0.5, x, y));
}
for (let row = 0; row < 14; row++) for (let i = 0; i < 3; i++) {
  const x = 545 + i * 21 + (row % 2) * 3, y = 344 + row * 13;
  box(x, y, 19, 11, STONE[4]); box(x, y, 19, 1, STONE[5]); box(x, y + 10, 19, 2, STONE[2]); box(x + 18, y, 1, 11, STONE[3]);
}
function trail(pts, w) {
  const d = (x, y) => Math.min(...pts.slice(1).map((q, i) => { const p = pts[i], vx = q[0] - p[0], vy = q[1] - p[1]; const t = Math.max(0, Math.min(1, ((x - p[0]) * vx + (y - p[1]) * vy) / (vx * vx + vy * vy))); return Math.hypot(x - p[0] - vx * t, y - p[1] - vy * t); }));
  for (let y = 230; y < HH; y++) for (let x = 0; x < W; x++) {
    const v = d(x, y) - w / 2 + (P.noise(x / 6, y / 6, 3) - 0.5) * 5;
    if (v > 0) continue;
    px(x, y, v > -2 ? PE : hash(x, y) > 0.93 ? PD : P.fbm(x / 30, y / 20, 9) > 0.56 ? PH : PB);
  }
}
trail([[-20, 672], [200, 660], [430, 668], [576, 664], [760, 672], [960, 658], [1172, 668]], 34);
trail([[576, 618], [576, 664]], 46);
trail([[576, 500], [576, 522]], 46);
trail([[660, 490], [800, 490], [936, 488], [964, 432], [992, 378], [1030, 350]], 30);

/* hồ và sông: ô gợn chung, bờ kè đá */
function water(inside) {
  for (let y = 380; y < 640; y++) for (let x = 0; x < W; x++) {
    if (!inside(x, y)) continue;
    const near = !inside(x, y - 4) ? 0 : !inside(x, y - 9) ? 1 : 2, r = ripple(x, y);
    px(x, y, near === 0 ? WE : near === 1 ? P.mix(WB, WE, 0.45) : r === 3 ? WR : r === 2 ? P.mix(WB, WR, 0.5) : WB);
  }
  const stones = [];
  for (let y = 384; y < 640; y += 1) for (let x = 0; x < W; x += 1) if (!inside(x, y) && (inside(x + 4, y) || inside(x - 4, y) || inside(x, y + 4) || inside(x, y - 4))
    && stones.every(([a, c]) => Math.hypot(a - x, (c - y) * 1.4) > 12)) stones.push([x, y]);
  for (const [x, y] of stones) {
    const rx = 6 + hash(x, y) * 3, ry = 4 + hash(y, x) * 2;
    for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) {
      const d = (i / rx) ** 2 + (j / ry) ** 2;
      if (d <= 1) px(x + i, y + j, bd(STONE, d > 0.7 && j > 0 ? 0.6 : 3 - (i / rx + j / ry) * 1.3, Math.round(x + i), Math.round(y + j)));
    }
    if (hash(x + 3, y) > 0.7) box(x - 3, y - ry, 6, 2, MOSS[3]);
  }
}
const wob = (x, s) => (P.fbm(x / 60, s, s) - 0.5) * 22;
water((x, y) => ((x - 222) / 188) ** 2 + ((y - 482) / 48) ** 2 < 1 + (P.fbm(x / 40, y / 24, 6) - 0.5) * 0.4);
water((x, y) => y > 544 + wob(x, 2) && y < 614 + wob(x, 7));
for (let k = 0; k < 260; k++) {                                      // lá súng và hoa
  const x = 46 + hash(k, 41) * 360, y = 452 + hash(k, 42) * 66;
  if (k < 22 && ((x - 222) / 170) ** 2 + ((y - 482) / 38) ** 2 < 1 && Math.abs(x - 216) > 130) { box(x - 4, y, 9, 3, MOSS[2]); box(x - 3, y - 1, 7, 1, MOSS[3]); if (k % 3 === 0) box(x, y - 2, 3, 2, hex('#f4a6c0')); }
}
P.save(b, path.join(__dirname, 'ground.png'));
console.log('ground ok');
