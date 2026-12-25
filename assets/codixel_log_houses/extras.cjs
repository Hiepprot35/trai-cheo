// Chi tiết làm mỗi nhà khác nhau: hiên cột, ban công, cửa mái, tháp tròn, ống khói đá, cầu thang, đồ sân.
const K = require('./parts.cjs');
const I = require('./iso.cjs');

// ống khói hộp đá; y0 đỉnh, y1 chân (ở sau mái hoặc chạy suốt tường)
function stack(b, x, y0, y1, w = 9) {
  I.poly(b, [[x, y0], [x + w, y0], [x + w, y1], [x, y1]], (X, Y) => I.WALL.stone(K.STONE, X - x, y1 - Y, X, Y, (X - x) / w - 0.4, 4));
  b.box(x - 1, y0 - 3, w + 2, 3, K.STONE[3]); b.box(x - 1, y0 - 3, w + 2, 1, K.STONE[5]); b.box(x - 1, y0, w + 2, 1, K.STONE[0]);
  b.box(x + 2, y0 - 3, w - 3, 1, K.STONE[0]);
}
// hiên: mái ván thấp đỡ bởi cột gỗ, lan can hai bên cửa
function porch(b, wood, ramp, x0, x1, base, gap) {
  const y = base - 33;
  for (let j = 0; j < 4; j++) b.box(x0 + 1, y + 11 + j, x1 - x0, 1, K.INK, 0.36 - j * 0.08);
  I.plane(b, [[x0 - 4, y + 8], [x1 + 4, y + 8], [x1 + 2, y], [x0 + 2, y]], [x0 - 4, y + 8], [x1 - x0 + 8, 0], [6, -8], ramp, 'board', 3.6, 3);
  I.trim(b, wood, [x0 - 4, y + 9], [x1 + 4, y + 9]);
  const posts = [x0, x1 - 2];
  if (x1 - x0 > 56) posts.push(gap[0] - 5, gap[1] + 2);
  for (const px of posts) { b.box(px, y + 11, 3, base - y - 7, wood[2]); b.box(px, y + 11, 1, base - y - 7, wood[4]); b.box(px + 3, y + 11, 1, base - y - 7, wood[0]); }
  for (const [u, v] of [[x0 + 3, gap[0] - 2], [gap[1] + 2, x1 - 2]]) {
    if (v - u < 8) continue;
    b.box(u, base - 7, v - u, 2, wood[4]); b.box(u, base - 5, v - u, 1, wood[0]);
    for (let px = u + 2; px < v - 1; px += 5) b.box(px, base - 5, 2, 8, wood[2]);
  }
}
function balcony(b, wood, x0, x1, y) {
  b.box(x0 - 2, y, x1 - x0 + 4, 3, wood[4]); b.box(x0 - 2, y + 3, x1 - x0 + 4, 2, wood[1]);
  for (let j = 0; j < 4; j++) b.box(x0, y + 5 + j, x1 - x0, 1, K.INK, 0.34 - j * 0.08);
  for (let x = x0; x <= x1; x += 5) { b.box(x, y - 9, 2, 9, wood[2]); b.box(x, y - 9, 1, 9, wood[4]); }
  b.box(x0 - 2, y - 11, x1 - x0 + 5, 2, wood[5]); b.box(x0 - 2, y - 9, x1 - x0 + 5, 1, wood[0]);
  for (const x of [x0 + 4, x1 - 8]) K.bush(b, x + 2, y - 12, 3);
}
// cửa sổ mái nhô: tường nhỏ có đầu hồi riêng
function dormer(b, wood, ramp, cx, y, lit, w = 14) {
  I.block(b, { x: cx - w / 2, w, base: y, wall: 11, d: 6, rise: 8, roof: 'front', tex: 'plank', cover: 'shingle', wood, ramp, seed: cx | 0 });
  K.windowPane(b, wood, Math.round(cx - 3), Math.round(y - 9), 7, 7, lit);
}
function roundWindow(b, wood, cx, cy, r, lit) {
  for (let j = -r - 2; j <= r + 2; j++) for (let i = -r - 2; i <= r + 2; i++) {
    const d = Math.hypot(i, j);
    if (d <= r + 2.3) b.dot(cx + i, cy + j, d > r + 1 ? wood[0] : d > r - 0.4 ? wood[i + j < 0 ? 5 : 3] : i === 0 || j === 0 ? wood[1] : K.GLOW[Math.max(0, Math.min(5, Math.round(1.8 + lit * 2.6 - (j / r) * 0.6)))]);
  }
}
// tháp tròn ghép ván, chóp nón
function turret(b, wood, ramp, cx, base, r, wall, rise, lit) {
  const top = base - wall;
  for (let y = top; y < base + 4; y++) for (let x = -r; x <= r; x++) {
    const s = x / r, a = Math.asin(Math.max(-1, Math.min(1, s)));
    const u = (a + 1.6) * r, v = base - 1 - y;
    const dim = s * 1.3 + 0.15;
    b.dot(cx + x, y, y >= base ? K.STONE[s > 0.4 ? 2 : 3] : I.WALL.plank(wood, u, v, cx + x, y, dim, 12));
  }
  for (const y of [top + 8, base - 10]) { b.box(cx - r, y, r * 2 + 1, 2, wood[1]); b.box(cx - r, y, r, 1, wood[4]); }
  K.windowPane(b, wood, cx - 6, top + 14, 9, Math.min(12, wall - 40), lit);
  const R = r + 6, apex = top - rise;
  for (let y = apex; y <= top + 3; y++) {
    const t = (y - apex) / (top + 3 - apex), half = R * Math.pow(t, 0.9);
    for (let x = -Math.round(half); x <= Math.round(half); x++) {
      const s = half ? x / half : 0, row = Math.floor((y - apex) / 5);
      let k = Math.round(3.6 - s * 1.7 - t * 0.6 + (K.hash(Math.floor((x + row * 3) / 6), row) - 0.5));
      if ((y - apex) % 5 === 4) k -= 2; if ((y - apex) % 5 === 0) k += 1;
      b.dot(cx + x, y, ramp[y >= top + 2 ? 0 : Math.max(0, Math.min(5, k))]);
    }
  }
  b.box(cx - 1, apex - 5, 2, 6, wood[1]); b.box(cx - 2, apex - 7, 4, 3, K.GLOW[2]);
}
function stairs(b, wood, x, base, n) {
  for (let i = 0; i < n; i++) {
    const y = base - i * 4, px = x + i * 5;
    b.box(px, y, 8, 2, wood[4]); b.box(px, y + 2, 8, 2, wood[1]); b.box(px + 6, y + 4, 2, base - y + 1, wood[2]);
  }
  I.line(b, [x, base - 8], [x + n * 5, base - n * 4 - 8], wood[4]); I.line(b, [x, base - 7], [x + n * 5, base - n * 4 - 7], wood[1]);
}
function barnDoor(b, wood, x, y, w, h, open) {
  b.box(x - 2, y - 2, w + 4, h + 2, wood[0]); b.box(x, y, w, h, K.GLOW[open ? 2 : 0]);
  const leaf = Math.round((w / 2) * [1, 0.7, 0.4, 0.2][open]);
  for (const [lx, flip] of [[x, false], [x + w - leaf, true]]) {
    for (let i = 0; i < leaf; i++) b.box(lx + i, y, 1, h, wood[i % 5 === 0 ? 1 : i % 5 === 1 ? 4 : 3]);
    b.box(lx, y + 2, leaf, 2, wood[1]); b.box(lx, y + h - 5, leaf, 2, wood[1]);
    I.line(b, [lx, flip ? y + 4 : y + h - 6], [lx + leaf - 1, flip ? y + h - 6 : y + 4], wood[1]);
  }
}
function ivy(b, x, y, h, seed) {
  for (let k = 0; k < h; k++) {
    const dx = Math.round(Math.sin(k / 4 + seed) * 3);
    b.dot(x + dx, y - k, K.MOSS[1]);
    if (k % 2) { const side = K.hash(k, seed) > 0.5 ? 1 : -2; b.box(x + dx + side, y - k - 1, 2, 2, K.MOSS[2 + (k % 3 === 0 ? 1 : 0)]); }
  }
}
function logPile(b, wood, x, y, n) {
  for (let r = 0; r < 3; r++) for (let i = 0; i < n - r; i++) K.logEnd(b, wood, x + i * 7 + r * 3.5, y - r * 6);
}
function fence(b, wood, x0, x1, y) {
  b.box(x0, y - 5, x1 - x0, 2, wood[3]); b.box(x0, y - 3, x1 - x0, 1, wood[0]);
  for (let x = x0; x <= x1; x += 7) { b.box(x, y - 9, 3, 11, wood[2]); b.box(x, y - 9, 1, 11, wood[4]); b.box(x, y - 10, 3, 1, wood[5]); }
}
function flag(b, wood, cols, x, y, sway) {
  b.box(x, y, 2, 24, wood[1]); b.box(x - 1, y - 2, 4, 2, K.GLOW[2]);
  const c = cols.map(K.hex);
  for (let i = 0; i < 12; i++) b.box(x + 2 + i, y + 1 + Math.round(Math.sin(i / 3 + sway) * 1.4), 1, 9 - (i > 9 ? i - 9 : 0), c[(i >> 2) & 1]);
}

module.exports = { stack, porch, balcony, dormer, roundWindow, turret, stairs, barnDoor, ivy, logPile, fence, flag };
