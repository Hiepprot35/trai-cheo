// Góc nhìn kiểu Stardew Valley: tường chính diện, mái nhìn từ trên xuống (chiều sâu mái đi thẳng lên).
// k.dep là chiều sâu mái; ánh sáng trên-trái nên dốc mái bên phải tối hơn một nấc.
const K = require('./parts.cjs');

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => (BAYER[((y & 3) * 4) + (x & 3)] + 0.5) / 16 - 0.5;
const tone = (v, x, y, n) => clamp(Math.round(v + bay(x, y) * 0.3), 0, n - 1);

const inPoly = (pts, x, y) => {
  let hit = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
};
function poly(b, pts, shade) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++)
    for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++)
      if (inPoly(pts, x + 0.5, y + 0.5)) { const c = shade(x, y); if (c) b.dot(x, y, c); }
}
const line = (b, a, c, color) => {
  const n = Math.max(1, Math.round(Math.max(Math.abs(c[0] - a[0]), Math.abs(c[1] - a[1]))));
  for (let k = 0; k <= n; k++) b.dot(a[0] + (c[0] - a[0]) * k / n, a[1] + (c[1] - a[1]) * k / n, color);
};

/* ---------- tường: (u dọc tường, v cao tính từ chân) ---------- */
const WALL = {
  log(ramp, u, v, x, y, dim, seed) {
    const row = Math.floor(v / 7), r = 6 - (((Math.floor(v) % 7) + 7) % 7);
    let t = tone([4.4, 3.8, 3.2, 3.0, 2.5, 1.8, 0.6][r] + (K.hash(row, seed) - 0.5) * 0.6 - dim, x, y, 5);
    if ((r === 2 || r === 4) && K.hash(Math.floor((u + row * 5) / 9), row + seed) > 0.72 && (u + row * 5) % 9 < 4) t = Math.max(0, t - 1);
    return ramp[t];
  },
  plank(ramp, u, v, x, y, dim, seed) {                   // ván xẻ dựng đứng
    const id = Math.floor(u / 6), c = ((Math.floor(u) % 6) + 6) % 6;
    let t = tone([0.8, 3.8, 3.2, 3.0, 2.8, 2.2][c] + (K.hash(id, seed) - 0.5) * 0.9 - dim, x, y, 5);
    if (c > 1 && K.hash(id, Math.floor(v / 5) + seed) > 0.86) t = Math.max(0, t - 1);
    return ramp[t];
  },
  // vách kính nhà kính: khung gỗ chia ô, chậu cây xếp hai tầng phía sau, vệt sáng chéo
  glass(ramp, u, v, x, y, dim, seed) {
    const U = Math.floor(u), V = Math.floor(v), c = ((U % 12) + 12) % 12;
    if (c === 0 || V === 17) return ramp[dim > 0.2 ? 2 : 3];
    if (c === 1 || V === 18) return ramp[5];
    if (V === 3 || V === 20) return ramp[2];
    const shelf = V < 17 ? V - 3 : V - 20, id = Math.floor(U / 6);
    if (shelf >= 0 && shelf < 10) {
      const du = (U % 6) - 2.5, h = 5 + Math.floor(K.hash(id, seed + (V > 17)) * 4);
      if (shelf < 3 && Math.abs(du) < 2) return K.hex(shelf === 2 ? '#c98052' : '#9a5238');
      if (shelf >= 3 && du * du + (shelf - 4.5) * (shelf - 4.5) * 0.8 < h) {
        if (K.hash(U, V + seed) > 0.9) return [K.ROOF.rose, K.GLOW, K.ROOF.red][id % 3][4];
        return K.MOSS[Math.max(0, Math.min(4, Math.round(2 + (shelf - 5) * 0.4 - du * 0.35)))];
      }
    }
    const sheen = (U + V) % 29;
    const t = sheen < 3 ? 4 : sheen === 6 ? 3 : tone(1.4 + V / 26 - dim, x, y, 4);
    return ['#2b4a5e', '#39677a', '#4f8a92', '#74aca6', '#c4e6da'].map(K.hex)[t];
  },
  stone(ramp, u, v, x, y, dim, seed) {
    const row = Math.floor(v / 6), off = (row & 1) * 5 + Math.floor(K.hash(row, seed) * 3);
    const id = Math.floor((u + off) / 10), c = (((Math.floor(u) + off) % 10) + 10) % 10, r = ((Math.floor(v) % 6) + 6) % 6;
    if (c === 0 || r === 0) return K.STONE[1];
    const t = tone((r === 5 || c === 1 ? 4 : r === 1 ? 2 : 3) + (K.hash(id, row + seed) - 0.5) * 1.2 - dim, x, y, 5);
    return K.STONE[t];
  },
};

/* ---------- mái: (u dọc mép hiên, v từ hiên lên nóc) ---------- */
const COVER = {
  shingle(ramp, u, v, x, y, lit, seed) {
    const row = Math.floor(v / 5), r = ((Math.floor(v) % 5) + 5) % 5, off = (row & 1) * 3 + (row % 3);
    const id = Math.floor((u + off) / 6), c = (((Math.floor(u) + off) % 6) + 6) % 6;
    let t = tone(lit + (K.hash(id, row + seed) - 0.5) * 1.1, x, y, 5);
    if (r === 4) t = Math.min(5, t + 1);
    if (r === 0) t = Math.max(0, t - 2);
    if (c === 0 && r > 0) t = Math.max(0, t - 1);
    return ramp[t];
  },
  board(ramp, u, v, x, y, lit, seed) {                   // ván dài lợp dọc theo dốc
    const id = Math.floor(u / 7), c = ((Math.floor(u) % 7) + 7) % 7;
    let t = tone(lit + (K.hash(id, seed) - 0.5) * 1.3 - v * 0.004, x, y, 5);
    if (c === 0) t = Math.max(0, t - 2);
    if (c === 1) t = Math.min(5, t + 1);
    if ((Math.floor(v) + id * 7) % 17 === 0) t = Math.max(0, t - 1);
    return ramp[t];
  },
  glass(ramp, u, v, x, y, lit, seed) {                   // mái kính: sườn gỗ sáng, ô kính phản trời
    const U = Math.floor(u), V = Math.floor(v), c = ((U % 11) + 11) % 11, r = ((V % 16) + 16) % 16;
    const wood = ['#80543e', '#c59a66', '#f4dfae'].map(K.hex);
    if (c === 0) return wood[1];
    if (c === 1) return wood[lit > 3 ? 2 : 1];
    if (r === 0) return wood[0];
    const sheen = (U * 2 + V) % 31;
    let t = tone(lit - 1.2 + (r / 16) * 0.8 + (K.hash(Math.floor(U / 11), Math.floor(V / 16) + seed) - 0.5) * 0.7, x, y, 4);
    if (sheen < 3) t = 4;
    return ['#2f5468', '#437889', '#5f9ca0', '#86bfb4', '#d2eee0'].map(K.hex)[t];
  },
  bark(ramp, u, v, x, y, lit, seed) {                    // tấm vỏ cây to, mép gồ ghề
    const row = Math.floor((v + K.hash(Math.floor(u / 4), seed) * 3) / 9), r = ((Math.floor(v + K.hash(Math.floor(u / 4), seed) * 3) % 9) + 9) % 9;
    const id = Math.floor((u + row * 6) / 11), c = (((Math.floor(u) + row * 6) % 11) + 11) % 11;
    let t = tone(lit + (K.hash(id, row + seed) - 0.5) * 1.5, x, y, 5);
    if (r === 0 || c === 0) t = Math.max(0, t - 2);
    if (r === 8) t = Math.min(5, t + 1);
    return ramp[t];
  },
};
// một mặt mái: pts là đa giác, o gốc ở hiên, e dọc hiên, s hướng lên dốc
function plane(b, pts, o, e, s, ramp, cover, lit, seed) {
  const det = e[0] * s[1] - e[1] * s[0], el = Math.hypot(...e), sl = Math.hypot(...s);
  poly(b, pts, (x, y) => {
    const px = x + 0.5 - o[0], py = y + 0.5 - o[1];
    const a = (px * s[1] - py * s[0]) / det, c = (e[0] * py - e[1] * px) / det;
    return COVER[cover](ramp, a * el, c * sl, x, y, lit - c * 0.7 - a * 0.25, seed);
  });
}
// thanh viền mái: gỗ dày 3px
const trim = (b, wood, a, c) => { for (const [dy, t] of [[-1, 5], [0, 4], [1, 2], [2, 0]]) line(b, [a[0], a[1] + dy], [c[0], c[1] + dy], wood[t]); };

/* ---------- khối nhà: một hộp 2.5D với kiểu mái ---------- */
// k: { x, w, base, wall, d, rise, roof, tex, gtex, cover, wood, ramp, seed, stone (cao phần chân đá) }
function walls(b, k) {
  const { x, w, base, wall, wood } = k, top = base - wall;
  const face = (u, v, X, Y, dim, seed) => (v < (k.stone || 0) ? WALL.stone(K.STONE, u, v, X, Y, dim, seed) : WALL[k.tex](wood, u, v, X, Y, dim, seed));
  poly(b, [[x, top], [x + w, top], [x + w, base], [x, base]], (X, Y) => face(X - x, base - 1 - Y, X, Y, (X - x) / w * 0.5 - 0.25, k.seed));
  poly(b, [[x - 1, base], [x + w + 1, base], [x + w + 1, base + 4], [x - 1, base + 4]], (X, Y) => ((X % 8 === 0) ? K.STONE[1] : K.STONE[Y === base ? 4 : Y === base + 3 ? 1 : 3]));
}
// đầu mộng gỗ ở các góc
function corners(b, k) {
  if (k.tex !== 'log') return;
  const { x, w, base, wall, wood } = k;
  for (let y = base - 3; y >= base - wall + 6; y -= 7) {
    if (base - y <= (k.stone || 0) + 2) continue;
    K.logEnd(b, wood, x, y); K.logEnd(b, wood, x + w, y);
  }
}
const eaveShade = (b, k, y) => { for (let j = 0; j < 5; j++) b.box(k.x, y + j, k.w, 1, K.INK, 0.46 - j * 0.09); };

const ROOFS = {
  // đầu hồi quay ra trước: hai dốc mái trải ngược lên theo chiều sâu, nóc chạy thẳng đứng
  front(b, k, profile) {
    const { x, w, base, wall, rise, wood, ramp } = k, eave = base - wall, cx = x + w / 2, o = 6, dep = Math.round(Math.max(k.dep, 22) * 1.5);
    const half = profile || [[0, 0], [1, 1]];
    const left = half.map(([px, py]) => [x - o + px * (w / 2 + o), eave + 3 - py * (rise + 3)]);
    const right = left.slice(0, -1).reverse().map(p => [2 * cx - p[0], p[1]]);
    const pts = [...left, ...right], back = p => [p[0], p[1] - dep];
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1], lit = q[1] < p[1] ? 3.9 : 2.3, low = p[1] > q[1] ? p : q, high = low === p ? q : p;
      plane(b, [p, q, back(q), back(p)], low, [0, -dep], [high[0] - low[0], high[1] - low[1]], ramp, k.cover, lit, k.seed + i);
      trim(b, wood, back(p), back(q));
    }
    const gable = [[x, eave], ...pts.slice(1, -1), [x + w, eave]];
    poly(b, gable, (X, Y) => WALL[k.gtex || k.tex](wood, X - x, base - 1 - Y, X, Y, (X - x) / w * 0.5 - 0.1, k.seed + 2));
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1];
      for (let j = 2; j < 7; j++) line(b, [p[0], p[1] + j], [q[0], q[1] + j], ramp[j === 2 ? 4 : j === 6 ? 0 : 2]);
      trim(b, wood, p, q);
    }
    const apex = pts[half.length - 1];
    for (const dx of [-1, 0, 1]) line(b, [apex[0] + dx, apex[1]], [apex[0] + dx, apex[1] - dep], wood[dx < 0 ? 5 : dx ? 1 : 3]);
    K.logEnd(b, wood, apex[0], apex[1] + 3);
    K.logEnd(b, wood, pts[0][0] + 3, pts[0][1]); K.logEnd(b, wood, pts[pts.length - 1][0] - 3, pts[0][1]);
    k.apex = [apex[0], apex[1] - dep]; k.moss = [[apex[0] - 6, apex[1] - dep * 0.5], [pts[0][0] + 6, eave - rise * 0.25]];
  },
  gambrel(b, k) { ROOFS.front(b, k, [[0, 0], [0.34, 0.66], [1, 1]]); },
  // nóc ngang: một dốc mái lớn hướng ra người xem
  side(b, k) {
    const { x, w, base, wall, rise, wood, ramp } = k, eave = base - wall, o = 6, ry = eave - rise - Math.round(k.dep * .7);
    const a = [x - o, eave + 4], c = [x + w + o, eave + 4], cr = [x + w + o - 5, ry], ar = [x - o + 5, ry];
    plane(b, [a, c, cr, ar], a, [c[0] - a[0], 0], [ar[0] - a[0], ar[1] - a[1]], ramp, k.cover, 3.6, k.seed);
    // dốc sau lộ phía trên nóc: cho thấy mái dài vào trong
    const far = Math.round(k.dep * .55), br = [cr[0] - 3, ry - far], bl = [ar[0] + 3, ry - far];
    plane(b, [ar, cr, br, bl], ar, [cr[0] - ar[0], 0], [0, -far], ramp, k.cover, 2.2, k.seed + 9);
    trim(b, wood, ar, bl); trim(b, wood, cr, br); trim(b, wood, bl, br);
    line(b, a, ar, ramp[5]); line(b, c, cr, ramp[0]);
    trim(b, wood, a, ar); trim(b, wood, c, cr);
    for (let j = 1; j < 5; j++) line(b, [a[0], a[1] + j], [c[0], c[1] + j], ramp[j === 1 ? 4 : j === 4 ? 0 : 1]);
    for (let j = 0; j < 3; j++) line(b, [ar[0] - 2, ry + j], [cr[0] + 2, ry + j], wood[j === 0 ? 5 : j === 1 ? 3 : 1]);
    K.logEnd(b, wood, ar[0] - 2, ry + 1); K.logEnd(b, wood, cr[0] + 2, ry + 1);
    k.apex = [x + w / 2, ry]; k.moss = [[x + 8, ry - 1], [x + w * 0.62, eave - rise * 0.3], [x + 4, eave - 3]];
  },
  // mái bốn dốc cân hai bên; curve > 0 thì góc hiên hếch lên kiểu Á Đông
  hip(b, k) {
    const { x, w, base, wall, rise, wood, ramp } = k, eave = base - wall, o = 7, curve = k.curve || 0;
    const ry = eave - rise - Math.round(k.dep * .9), inset = Math.min(w * 0.22, 20), l = x - o + inset, r = x + w + o - inset;
    const a = [x - o, eave + 3], c = [x + w + o, eave + 3];
    const lip = Array.from({ length: 17 }, (_, i) => { const t = i / 16; return [a[0] + (c[0] - a[0]) * t, a[1] - curve * Math.pow(Math.abs(t * 2 - 1), 4)]; });
    plane(b, [...lip, [r, ry], [l, ry]], a, [c[0] - a[0], 0], [l - a[0], ry - a[1]], ramp, k.cover, 3.7, k.seed);
    plane(b, [lip[16], [r, ry], [r - 2, eave - rise * 0.2]], c, [0, -rise], [r - c[0], ry - c[1]], ramp, k.cover, 2.1, k.seed + 1);
    for (let i = 0; i < lip.length - 1; i++) for (let j = 1; j < 4; j++) line(b, [lip[i][0], lip[i][1] + j], [lip[i + 1][0], lip[i + 1][1] + j], j === 1 ? wood[4] : j === 2 ? wood[2] : wood[0]);
    trim(b, wood, lip[0], [l, ry]); trim(b, wood, lip[16], [r, ry]); trim(b, wood, [l, ry], [r, ry]);
    if (curve) {
      for (const [p, dx] of [[[l, ry], -1], [[r, ry], 1]]) for (let j = 0; j < 3; j++) line(b, [p[0], p[1] - j], [p[0] + dx * 5, p[1] - 4 - j], ramp[j === 2 ? 4 : 1]);
      for (const [p, dx] of [[lip[0], -1], [lip[16], 1]]) line(b, p, [p[0] + dx * 2, p[1] - 4], ramp[4]);
    } else { K.logEnd(b, wood, l, ry); K.logEnd(b, wood, r, ry); }
    k.apex = [(l + r) / 2, ry]; k.moss = [[l + 5, ry - 1], [x + w * 0.6, eave - rise * 0.3]];
  },
  // chái mái dốc ra trước
  shed(b, k) {
    const { x, w, base, wall, rise, wood, ramp } = k, eave = base - wall, ry = eave - rise - k.dep / 4;
    const a = [x - 3, eave + 3], c = [x + w + 3, eave + 3], cr = [x + w + 1, ry], ar = [x - 1, ry];
    plane(b, [a, c, cr, ar], a, [c[0] - a[0], 0], [ar[0] - a[0], ar[1] - a[1]], ramp, k.cover, 3.5, k.seed);
    trim(b, wood, a, c); trim(b, wood, ar, cr); line(b, a, ar, ramp[5]); line(b, c, cr, ramp[0]);
    k.apex = ar; k.moss = [[x + 6, ry]];
  },
  none() {},
};
function block(b, k) {
  k.dep = k.d || 0;
  walls(b, k);
  corners(b, k);
  eaveShade(b, k, k.base - k.wall);
  ROOFS[k.roof](b, k);
}

// cửa sổ trên mặt bên: hình bình hành nghiêng theo tường
function sideWindow(b, wood, x, y, w, h, lit) {
  const q = (dx0, dy0, dx1, dy1) => [[x + dx0, y + dy0 - dx0 / 2], [x + dx1, y + dy0 - dx1 / 2], [x + dx1, y + dy1 - dx1 / 2], [x + dx0, y + dy1 - dx0 / 2]];
  poly(b, q(-2, -2, w + 2, h + 2), () => wood[0]);
  poly(b, q(-1, -1, w + 1, h + 1), () => wood[3]);
  poly(b, q(0, 0, w, h), (X, Y) => K.GLOW[tone(1.2 + lit * 2.4 - (Y - y + (X - x) / 2) / h * 0.6, X, Y, 6)]);
  for (let j = 0; j < h; j++) b.dot(x + Math.floor(w / 2), y + j - Math.floor(w / 2) / 2, wood[1]);
  for (let i = 0; i < w; i++) b.dot(x + i, y + h / 2 - i / 2, wood[1]);
  poly(b, q(-2, h + 2, w + 2, h + 4), () => wood[4]);
}

module.exports = { poly, line, block, plane, sideWindow, trim, WALL };
