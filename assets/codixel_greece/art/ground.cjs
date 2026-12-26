// Nền map Hy Lạp: trời, núi đá, đồi đền vách đá, cỏ khô, quảng trường, đường, bãi cát, biển. node ground.cjs
'use strict';
const path = require('path');
const G = require('../../codixel_shared/kit.cjs');
const { P, H, MARBLE, STONE, MOSS, SEA, hash, R, ripple } = G;
const W = 1152, HH = 720, K = G.kit(W, HH), { px, box, bd, poly, line, ball } = K;
const SKY = R('#8ec4ea', '#a6d0ee', '#bfddf0', '#d8e9ee', '#f2efe4');
const DRY = R('#646c3c', '#7c8444', '#949a50', '#aaac5e', '#c0bc70');
const SAND = R('#8a6a4c', '#b08c62', '#d0ac78', '#e6c892', '#f4deac', '#fcecc4');
const ROCK = R('#4a3844', '#6c5658', '#8e766a', '#ae947c', '#ccb294', '#e4ceac');
/* trời, mây, hai dãy núi đá có khe sườn sáng tối */
for (let y = 0; y < 190; y++) for (let x = 0; x < W; x++) px(x, y, bd(SKY, y / 36, x, y));
for (let y = 6; y < 70; y++) for (let x = 0; x < W; x++) { const m = P.fbm(x / 120, y / 22, 31) - 0.56 - Math.abs(y - 34) / 160; if (m > 0) px(x, y, m > 0.06 ? H.hex('#ffffff') : H.hex('#e8f2f8'), 0.85); }
for (const h of [
  { base: 126, amp: 84, len: 240, seed: 5, pal: ['#8a90b4', '#9ea4c4', '#b4bad2', '#ccd0de', '#eef0f4'], snow: 1 },
  { base: 188, amp: 62, len: 150, seed: 12, pal: ['#5c6872', '#728080', '#8a968a', '#a6ae94', '#c2c4a2'] },
]) {
  const pal = h.pal.map(H.hex), ridge = x => h.base - h.amp * (P.fbm(x / h.len, h.seed * 2.7, h.seed) * 2 - 0.5) - P.fbm(x / 28, 3, h.seed + 2) * 14;
  for (let x = 0; x < W; x++) {
    const top = Math.round(ridge(x));
    for (let y = top; y < 250; y++) {
      const d = y - top, skew = x + d * (P.fbm(x / 90, 1, h.seed + 4) - 0.5) * 3;
      const slope = ridge(skew + 9) - ridge(skew - 9);                          // sườn quay về bên trái thì sáng
      let v = (slope < 0 ? 2.9 : 1.1) - d / 110 + (P.fbm(x / 11, y / 16, h.seed + 1) - 0.5) * 2.2;
      if (h.snow && d < 9 + P.noise(x / 5, y / 5, 6) * 12 && top < 92) v = slope < 0 ? 4 : 3;
      px(x, y, bd(pal, v, x, y));
    }
  }
}

/* đồng cỏ khô */
for (let y = 206; y < HH; y++) for (let x = 0; x < W; x++) {
  if (y < 214 + P.noise(x / 11, 2, 2) * 10) continue;
  const n = P.fbm(x / 50, y / 32, 15);
  px(x, y, DRY[n > 0.62 ? 3 : n < 0.38 ? 1 : 2]);
}
for (let k = 0; k < 3200; k++) { const x = hash(k, 21) * W, y = 222 + hash(k, 22) * 400; box(x, y, 1, 2, DRY[1]); box(x + 1, y - 1, 1, 2, DRY[4]); }
for (let k = 0; k < 420; k++) { const x = hash(k, 23) * W, y = 228 + hash(k, 24) * 360; box(x, y, 2, 2, H.hex(['#f4f0e0', '#e8d050', '#c86a8a', '#9a86d0'][k % 4])); }
for (let x = -6; x < W; x += 13) {                                              // bụi rậm chân núi
  const cy = 214 + hash(x, 2) * 10, r = 7 + Math.floor(hash(x, 3) * 6);
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j < r * r * (0.7 + P.noise((x + i) / 3, (cy + j) / 3, 8) * 0.5))
    px(x + i, cy + j, bd(R('#26382c', '#3a5236', '#546c3e', '#74884a'), 1.7 - (i * 0.6 + j) / r * 1.5, x + i, Math.round(cy + j)));
}

/* đồi đền: mặt đỉnh cỏ và đá, mép lượn, vách đá nứt khối */
const TOP = [[344, 268], [372, 240], [430, 224], [720, 222], [784, 238], [812, 272], [816, 340], [792, 362], [736, 372], [640, 366], [512, 368], [420, 374], [362, 362], [336, 332]];
const inTop = (x, y) => TOP.reduce((r, [ax, ay], i) => { const [bx, by] = TOP[(i + 1) % TOP.length]; return (ay > y) !== (by > y) && x < ax + (bx - ax) * (y - ay) / (by - ay) ? !r : r; }, false);
const top = (x, y) => inTop(x + (P.fbm(x / 14, y / 14, 41) - 0.5) * 16, y + (P.fbm(x / 14, y / 14, 42) - 0.5) * 12);
const rock = P.rockHeight({ sx: 13, sy: 21, seed: 7, crack: 1.2 });
for (let y = 214; y < 430; y++) for (let x = 310; x < 846; x++) {
  if (top(x, y)) {
    const n = P.fbm(x / 26, y / 18, 43), edge = !top(x, y + 4);
    px(x, y, edge ? SAND[5] : bd(SAND, 3.4 + (n - 0.5) * 2.6, x, y));
    continue;
  }
  let d = 0;
  for (let k = 1; k <= 40; k++) if (top(x, y - k)) { d = k; break; }
  const tall = 26 + P.fbm(x / 40, 5, 44) * 16;
  if (!d || d > tall) continue;
  const slope = rock(x + 3, y) - rock(x - 3, y);
  px(x, y, bd(ROCK, 2.6 + slope * 2.4 + (rock(x, y) - 0.5) * 2 - d / tall * 1.6 - (d < 3 ? -1 : 0), x, y));
  if (d > tall - 3) px(x, y, ROCK[0]);
}
for (let k = 0; k < 700; k++) { const x = 340 + hash(k, 51) * 470, y = 226 + hash(k, 52) * 146; if (top(x, y) && (Math.abs(x - 576) > 190 || y > 348)) box(x, y, 3, 2, DRY[2 + (k % 3)]); }
for (let k = 0; k < 240; k++) { const x = 340 + hash(k, 53) * 470, y = 364 + hash(k, 54) * 34; if (!top(x, y) && top(x, y - 14)) box(x, y, 2, 3, MOSS[1 + (k % 3)]); }

/* quảng trường lát đá, viền đậm */
const PLAZA = [[404, 424], [748, 424], [796, 576], [356, 576]];
poly(PLAZA.map(([x, y], i) => [x + (i === 0 || i === 3 ? -7 : 7), y + (i < 2 ? -6 : 7)]), (x, y) => bd(ROCK, 2.6, x, y));
poly(PLAZA, (x, y) => {
  const row = Math.floor((y - 424) / 17), off = (row % 2) * 15, col = Math.floor((x + off) / 30);
  const lx = (x + off) % 30, ly = (y - 424) % 17, ring = Math.hypot(x - 576, (y - 500) * 1.7);
  if (ring < 92) { const a = Math.atan2((y - 500) * 1.7, x - 576); return ring > 86 || Math.abs(ring - 66) < 2 || Math.abs((a * 5.1) % 1) < 0.06 ? MARBLE[1] : bd(MARBLE, (Math.floor(a * 5.1) + (ring > 66)) % 2 ? 2.4 : 3.6, x, y); }
  return lx === 0 || ly === 0 ? MARBLE[1] : bd(MARBLE, 2.7 + (hash(col, row) - 0.5) * 1.4 + (lx === 1 || ly === 1 ? 1 : 0), x, y);
});

/* bậc thang rộng từ đỉnh đồi xuống quảng trường */
for (let i = 0; i < 9; i++) {
  const y = 362 + i * 7, half = 54 + i * 4;
  box(576 - half, y, half * 2, 3, MARBLE[4]); box(576 - half, y, half * 2, 1, MARBLE[5]);
  box(576 - half, y + 3, half * 2, 4, MARBLE[2]); box(576 - half, y + 6, half * 2, 1, MARBLE[1]);
  for (const s of [-1, 1]) { box(576 + s * half - (s < 0 ? 10 : 0), y - 3, 10, 10, ROCK[3]); box(576 + s * half - (s < 0 ? 10 : 0), y - 3, 10, 2, ROCK[5]); }
}

/* đường đất lượn, sỏi ven đường */
function trail(pts, w) {
  const curve = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let t = 0; t < 1; t += 0.04) curve.push([0, 1].map(k => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t)));
  }
  const xs = curve.map(c => c[0]), ys = curve.map(c => c[1]);
  for (let y = Math.floor(Math.min(...ys)) - w; y < Math.max(...ys) + w; y++) for (let x = Math.floor(Math.min(...xs)) - w; x < Math.max(...xs) + w; x++) {
    let d = 1e9;
    for (const [cx, cy] of curve) d = Math.min(d, (cx - x) ** 2 + (cy - y) ** 2);
    const v = Math.sqrt(d) - w / 2 + (P.noise(x / 6, y / 6, 3) - 0.5) * 8;
    if (v > 0) continue;
    px(x, y, v > -2 ? SAND[1] : hash(x, y) > 0.95 ? SAND[5] : SAND[P.fbm(x / 28, y / 18, 19) > 0.56 ? 3 : 2]);
  }
}
trail([[-30, 612], [170, 596], [380, 608], [576, 602], [790, 610], [980, 592], [1180, 606]], 32);
trail([[576, 576], [578, 604]], 48);
trail([[372, 520], [320, 528], [262, 556], [240, 600]], 26);
trail([[782, 516], [850, 500], [930, 500], [1010, 478], [1062, 462]], 26);
trail([[930, 500], [912, 440], [904, 404]], 22);

/* bãi cát, sóng bọt, biển ba độ sâu */
const shore = x => 640 + Math.sin(x / 96) * 9 + Math.sin(x / 29) * 3 + (P.fbm(x / 40, 1, 61) - 0.5) * 12;
for (let x = 0; x < W; x++) {
  const s = shore(x);
  for (let y = Math.round(s - 24 - P.noise(x / 9, 4, 62) * 8); y < HH; y++) {
    const d = y - s;
    if (d < 0) { px(x, y, d > -6 ? SAND[2] : bd(SAND, 4 + (P.noise(x / 4, y / 3, 63) - 0.5), x, y)); continue; }
    if (d < 3) { px(x, y, H.hex('#ffffff')); continue; }
    const deep = bd(SEA, 4.4 - d / 14 + (ripple(x, y) === 3 ? 1 : ripple(x, y) === 2 ? 0.4 : 0), x, y);
    const foam = (d > 8 && d < 11 && P.noise(x / 11, 9, 64) > 0.45) || (d > 24 && d < 26 && P.noise(x / 14, 11, 65) > 0.62);
    px(x, y, foam ? SEA[5] : deep);
  }
}
for (let k = 0; k < 150; k++) { const x = hash(k, 66) * W, y = shore(x) - 6 - hash(k, 67) * 18; box(x, y, 2 + (k % 2), 2, k % 5 ? ROCK[4] : H.hex('#f4a6a0')); }
P.save(K.b, path.join(__dirname, 'ground.png'));
console.log('ground ok');
