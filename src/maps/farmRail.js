// Trại → biển: đất bồi, lối đi bộ, đường ray, sân ga và cổng ga của trại Chẻo.
import { RAIL_Y } from './station.js';

const R = (g, c, x, y, w = 1, h = 1) => { if (w > 0 && h > 0) { g.fillStyle = c; g.fillRect(x, y, w, h); } };
const rnd = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const hash = (x, y) => { let n = (x * 374761393 + y * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const smooth = t => t * t * (3 - 2 * t);
function vnoise(x, y, s) {
  const gx = Math.floor(x / s), gy = Math.floor(y / s), tx = smooth(x / s - gx), ty = smooth(y / s - gy);
  const a = hash(gx, gy), b = hash(gx + 1, gy), c = hash(gx, gy + 1), d = hash(gx + 1, gy + 1);
  return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
}
const clamp01 = v => Math.max(0, Math.min(1, v));

const SAND = ['#b99464', '#d3b57c', '#e5cf91', '#f1e0ab'];
const GRASS = ['#48993b', '#76bc2e', '#a1d636', '#d2ee58'];
const STONE = ['#3f3b37', '#5f5a50', '#857f70', '#aaa390', '#c9c2ad'];
const FOAM = '#dff6ff', FOAM2 = '#a5e4ec', SHAL1 = '#43abca', SHAL2 = '#2f93b8';

export const LAND = { coast: 352, end: 392, rail: RAIL_Y };
export const BEACH_ROAD = { x: 24, y0: 1088, y1: 1168, y: 1112 };   // bước qua mép này là sang bãi biển
export const isCausewayTile = (tx, ty) => tx >= 0 && tx < 22 && ty >= 68 && ty <= 72;
export const onCauseway = (x, y) => { if (x >= LAND.coast || y < 1052 || y >= 1200) return false; const [n, s] = edges(x | 0); return y >= n && y <= s; };

// mép bắc / mép nam của dải đất theo x: càng gần bờ càng loe rộng như phù sa bồi
function edges(x) {
  const t = smooth(clamp01((x - 215) / (LAND.coast - 215)));
  const n = 1076 - 22 * t + (vnoise(x, 3, 22) - 0.5) * 11 + (vnoise(x, 9, 7) - 0.5) * 3;
  const s = 1171 + 20 * t + (vnoise(x, 40, 26) - 0.5) * 10 + (vnoise(x, 70, 8) - 0.5) * 3;
  return [Math.round(n), Math.round(s)];
}
const GRASS_SRC = { x: 390, w: 90 };                        // dải cỏ trống trên đất liền dùng để lát tiếp

// coastAt(y): x của mép nước hiện có; grass(x, y, len, sx): chép một đoạn cỏ thật của nền từ cột sx
export function drawCauseway(g, coastAt, grass) {
  const top = 1052, bot = 1200, W = LAND.end, H = bot - top;
  const land = new Uint8Array(W * H);
  for (let x = 0; x < W; x++) {
    const [n, s] = edges(x);
    for (let y = top; y < bot; y++) land[(y - top) * W + x] = y >= n && y <= s ? 1 : 0;
  }
  const at = (x, y) => (y < top || y >= bot ? 0 : x >= coastAt(y) ? 1 : x < 0 ? land[(y - top) * W] : land[(y - top) * W + x]);
  // khoảng cách tới ranh giới đất - nước (tối đa 16)
  const dist = (x, y, want) => {
    for (let r = 1; r <= 16; r++) for (let dx = -r; dx <= r; dx++) {
      const dy = Math.round(Math.sqrt(r * r - dx * dx));
      if (at(x + dx, y + dy) === want || at(x + dx, y - dy) === want) return r;
    }
    return 17;
  };
  const green = (x, y) => vnoise(x, y, 17) * 0.65 + vnoise(x + 90, y, 6) * 0.35 + clamp01((x - 150) / 170) * 0.6;
  for (let y = top; y < bot; y++) {
    let from = -1;
    const flush = x => {                                    // đoạn cỏ liền nhau trên một hàng
      for (let a = from; from >= 0 && a < x;) {
        const off = a % GRASS_SRC.w, len = Math.min(x - a, GRASS_SRC.w - off);
        grass(a, y, len, GRASS_SRC.x + off); a += len;
      }
      from = -1;
    };
    for (let x = 0; x < W; x++) {
      const [n, s] = edges(x), inside = y >= n && y <= s, shore = coastAt(y), dith = (x + y) & 1;
      if (!inside) {                                        // nước nông viền quanh, chỉ trên mặt nước
        flush(x);
        if (x >= shore - 1) continue;
        const d = dist(x, y, 1);
        if (d <= 1) R(g, FOAM, x, y);
        else if (d <= 2) R(g, FOAM2, x, y);
        else if (d <= 6 || (d === 7 && dith)) R(g, SHAL1, x, y);
        else if (d <= 11 || (d === 12 && dith)) R(g, SHAL2, x, y);
        continue;
      }
      const d = x >= shore ? 17 : dist(x, y, 0), k = green(x, y);
      if (d > 5 && (k > 0.7 || (k > 0.66 && dith))) { if (from < 0) from = x; continue; }
      flush(x);
      if (x > shore + 16) continue;                        // đã là đất liền
      const v = vnoise(x, y, 6);
      R(g, d <= 1 ? SAND[0] : d <= 3 ? SAND[1] : v > 0.68 ? SAND[3] : v < 0.22 ? SAND[1] : SAND[2], x, y);
    }
    flush(W);
  }
  // nhúm cỏ và sỏi
  const r = rnd(77);
  for (let i = 0; i < 520; i++) {
    const x = 2 + Math.floor(r() * (LAND.coast - 24)), y = top + 4 + Math.floor(r() * (H - 10));
    const [n, s] = edges(x);
    if (y < n + 6 || y > s - 6) continue;
    const k = green(x, y);
    if (k > 0.56 && k <= 0.66) { R(g, GRASS[0], x, y, 1, 2); R(g, GRASS[0], x + 3, y, 1, 2); R(g, GRASS[1], x + 1, y - 2, 1, 3); R(g, GRASS[2], x + 2, y - 1); }
    else if (k < 0.5 && r() < 0.3) { R(g, STONE[1], x, y + 1, 3); R(g, STONE[3], x, y, 2); }
  }
  // kè đá mặt nam (mặt trước duy nhất nhìn thấy): đá tảng to nhỏ xen nhau, thấp dần khi vào bờ
  const face = rnd(5);
  const rock = (cx, cy, rx, ry) => {
    for (let y = -ry - 1; y <= ry + 1; y++) for (let x = -rx - 1; x <= rx + 1; x++) {
      const e = (x / (rx + 0.4)) ** 2 + (y / (ry + 0.4)) ** 2;
      if (e > 1) { if ((x / (rx + 1.4)) ** 2 + (y / (ry + 1.4)) ** 2 <= 1) R(g, STONE[0], cx + x, cy + y); continue; }
      const l = -x / rx - y / ry;                              // sáng từ trên-trái
      R(g, l > 0.85 ? STONE[4] : l > 0.15 || (l > 0 && (x + y) & 1) ? STONE[3] : l > -0.7 ? STONE[2] : STONE[1], cx + x, cy + y);
    }
  };
  for (let x = -2; x < LAND.coast - 16;) {
    const k = 1 - smooth(clamp01((x - 270) / 66));
    const rx = Math.max(2, Math.round((2.5 + face() * 4) * (0.55 + 0.45 * k))), ry = Math.max(2, Math.round((2 + face() * 2.6) * (0.5 + 0.5 * k)));
    const s = edges(x + rx)[1], cy = s + Math.round(face() * 3);
    R(g, FOAM, x, cy + ry + 2, 2 * rx); R(g, FOAM2, x + 2, cy + ry + 3, 2 * rx - 2);
    rock(x + rx, cy, rx, ry);
    if (face() < 0.35 * k) rock(x + 2 * rx - 1, cy + ry, 2, 2);
    x += 2 * rx + (face() < 0.25 ? 3 : 0);
  }
  // lau sậy mép bắc
  for (const [rx, ry] of [[58, 1079], [64, 1082], [150, 1078], [236, 1074], [243, 1071], [88, 1077]]) {
    R(g, '#4e8a3a', rx, ry - 9, 1, 10); R(g, '#4e8a3a', rx + 3, ry - 6, 1, 7); R(g, '#76bc2e', rx - 2, ry - 5, 1, 6);
    R(g, '#6b4a2a', rx, ry - 11, 1, 4); R(g, '#6b4a2a', rx + 3, ry - 8, 1, 3); R(g, FOAM2, rx - 3, ry + 1, 8);
  }
  // khúc gỗ trôi và vỏ sò
  R(g, '#4a2c1a', 118, 1160, 26, 5); R(g, '#8a5a35', 119, 1159, 24, 4); R(g, '#a8764a', 120, 1159, 21, 1); R(g, '#d9b880', 142, 1159, 2, 4);
  for (const [sx, sy] of [[44, 1162], [203, 1160], [262, 1172], [168, 1086]]) { R(g, '#f4c7bd', sx, sy, 3, 2); R(g, '#fff0ea', sx + 1, sy, 1, 1); R(g, '#b07c6e', sx, sy + 2, 3, 1); }
}

// lối đất đi bộ sát phía bắc đường ray
export function drawPath(g, x0, x1) {
  for (let x = x0; x < x1; x++) {
    const end = clamp01((x - x1 + 44) / 44), pinch = Math.round(8 * end * end + end * (vnoise(x, 8, 5) - 0.5) * 5);
    const a = 1103 + Math.round((vnoise(x, 1, 19) - 0.5) * 4) + pinch, b = 1121 + Math.round((vnoise(x, 2, 13) - 0.5) * 3) - pinch;
    if (b - a < 2) continue;
    R(g, '#a9824f', x, a - 1, 1, b - a + 2);
    R(g, '#c9a36a', x, a, 1, b - a);
    for (let y = a + 1; y < b - 1; y++) {
      const v = vnoise(x, y, 5);
      if (v > 0.66) R(g, '#d9b880', x, y); else if (v < 0.24) R(g, '#bb945c', x, y);
    }
    if (hash(x, 31) > 0.9) { const y = a + 3 + Math.floor(hash(x, 7) * (b - a - 7)); R(g, '#8d6a40', x, y + 1, 2); R(g, '#e8cd9a', x, y, 2); }
  }
}

export function drawRail(g, x0, x1, y = LAND.rail) {
  // nền đá dăm có vai dốc
  for (let x = x0; x < x1; x++) {
    const j = hash(x, 3) > 0.5 ? 1 : 0;
    R(g, STONE[3], x, y - 11 - j, 1, 1 + j); R(g, STONE[2], x, y - 10, 1, 21); R(g, STONE[1], x, y + 11, 1, 2 + j); R(g, STONE[0], x, y + 13 + j, 1, 1);
  }
  for (let x = x0; x < x1; x += 2) for (let k = -9; k < 11; k += 2) {
    const v = hash(x, k + 50);
    if (v > 0.72) R(g, STONE[3], x + (k & 1), y + k); else if (v < 0.2) R(g, STONE[1], x, y + k + 1, 2);
  }
  for (let x = x0 + 1; x < x1; x += 10) {                // tà vẹt
    R(g, '#4a3120', x - 1, y - 9, 5, 19);
    R(g, '#7a4e2d', x, y - 9, 4, 18); R(g, '#a5713f', x, y - 9, 4, 2); R(g, '#8f5f36', x, y - 7, 1, 15);
    if (hash(x, 9) > 0.5) R(g, '#5c3820', x + 2, y - 4, 1, 7);
  }
  for (const ry of [y - 6, y + 3]) {                     // hai thanh ray
    R(g, '#f2f7ff', x0, ry, x1 - x0, 1); R(g, '#aeb7c2', x0, ry + 1, x1 - x0, 1); R(g, '#6b7480', x0, ry + 2, x1 - x0, 1);
    R(g, '#2f2a26', x0, ry + 3, x1 - x0, 1);
    for (let x = x0 + 2; x < x1; x += 10) { R(g, '#4c545f', x, ry + 3, 2, 1); }
  }
}

// biển chỉ đường cuối dải đất (vật đứng: chân biển ở giữa đáy ảnh)
export function signImg(text = 'Bãi biển') {
  const label = pixText(text, '#fff6dc', 8, true), w = label.width + 18, mid = w >> 1;
  const [c, g] = mk(w, 34);
  R(g, 'rgba(30,40,80,.3)', mid - 10, 31, 22, 3);
  R(g, '#3a2416', mid - 3, 12, 6, 21); R(g, '#8a5a35', mid - 2, 12, 3, 20); R(g, '#a8764a', mid - 2, 12, 1, 20);
  R(g, '#3a2416', 0, 1, w, 16); R(g, '#a8764a', 1, 2, w - 2, 14); R(g, '#c9905a', 1, 2, w - 2, 2); R(g, '#8a5a35', 1, 14, w - 2, 2);
  for (let i = 0; i < 4; i++) R(g, '#fff6dc', 3 + i, 9 - i, 1, 1 + i * 2);       // mũi tên sang trái
  g.drawImage(label, 12, 3);
  return c;
}

export function drawPlatform(g, cx, y = LAND.rail) {
  const x = cx - 68, py = y - 30, w = 136;
  R(g, '#3a2416', x - 1, py - 1, w + 2, 22);
  R(g, '#b9905c', x, py, w, 18); R(g, '#d0a870', x, py, w, 1);
  for (let i = 0; i < w; i += 11) { R(g, '#8f6a41', x + i, py, 1, 18); R(g, '#cfa56e', x + i + 1, py + 1, 1, 16); R(g, '#6b4a2a', x + i + 5, py + 3, 1, 1); R(g, '#6b4a2a', x + i + 5, py + 14, 1, 1); }
  R(g, STONE[0], x, py + 18, w, 8); R(g, '#e8c14a', x, py + 16, w, 2); R(g, STONE[3], x, py + 20, w, 2);
  for (let i = 1; i < w; i += 14) { R(g, STONE[2], x + i, py + 22, 12, 3); R(g, STONE[3], x + i, py + 22, 12, 1); }
}

// cổng ga: cột gỗ tròn, mái ngói xanh, đầu hồi giữa có đồng hồ, bảng tên và đèn lồng
export const GATE = { w: 156, h: 84 };
export function drawStationGate(g, label, textW) {
  const { w, h } = GATE, mid = w >> 1, INK = '#2b2320';
  const SL = ['#22364c', '#2f4660', '#3f5a78', '#5a7ea4', '#86a8c8'];
  R(g, 'rgba(30,40,80,.3)', 10, h - 4, w - 20, 4);
  // ghế chờ phía sau
  for (const [by, bh] of [[64, 4], [70, 5]]) { R(g, INK, mid - 31, by - 1, 62, bh + 2); R(g, '#b98552', mid - 30, by, 60, bh); R(g, '#d9a96c', mid - 30, by, 60, 1); R(g, '#8a5a35', mid - 30, by + bh - 1, 60, 1); }
  for (const lx of [mid - 28, mid + 24]) R(g, '#4a2c1a', lx, 75, 4, 6);
  for (const px of [14, w - 24]) {                       // cột
    R(g, INK, px - 1, 40, 12, 38);
    R(g, '#8a5a35', px, 40, 10, 37); R(g, '#b98552', px + 1, 40, 2, 37); R(g, '#6b4127', px + 7, 40, 3, 37);
    for (let y = 48; y < 76; y += 9) R(g, '#5a3a22', px + 1, y, 8, 1);
    R(g, INK, px - 3, 75, 16, 8); R(g, STONE[2], px - 2, 76, 14, 6); R(g, STONE[4], px - 2, 76, 14, 2); R(g, STONE[1], px + 8, 78, 4, 4);
    const d = px < mid ? 1 : -1, bx = px < mid ? px + 10 : px - 1;   // chống xà
    for (let i = 0; i < 9; i++) R(g, '#6b4127', bx + d * i, 56 - i, 2, 3);
  }
  // mái: mặt trên ngói vảy, hẹp dần lên nóc
  for (let y = 14; y < 38; y++) {
    const inset = Math.round((38 - y) * 0.62), row = Math.floor((y - 14) / 5), k = (y - 14) % 5;
    R(g, INK, inset - 1, y, w - 2 * inset + 2, 1);
    R(g, k === 0 ? SL[0] : k === 1 ? SL[3] : SL[2], inset, y, w - 2 * inset, 1);
    for (let x = inset + (row % 2 ? 4 : 0); x < w - inset; x += 8) { R(g, SL[1], x, y, 1, 1); if (k === 4) R(g, SL[1], x - 1, y, 3, 1); if (k === 1) R(g, SL[4], x + 2, y, 2, 1); }
  }
  R(g, INK, 13, 9, w - 26, 7); R(g, SL[2], 14, 10, w - 28, 5); R(g, SL[4], 14, 10, w - 28, 1); R(g, SL[0], 14, 14, w - 28, 1);
  for (const ex of [10, w - 18]) { R(g, INK, ex, 6, 8, 11); R(g, SL[3], ex + 1, 7, 6, 9); R(g, SL[4], ex + 1, 7, 6, 2); }
  R(g, INK, 0, 38, w, 6); R(g, '#8a5a35', 1, 39, w - 2, 3); R(g, '#b98552', 1, 39, w - 2, 1);
  // đầu hồi chữ A ở giữa + đồng hồ
  for (let y = 0; y < 38; y++) {
    const half = Math.round(y * 0.82) + 2;
    R(g, INK, mid - half - 2, y, 2 * half + 4, 1);
    R(g, SL[3], mid - half, y, 5, 1); R(g, SL[1], mid + half - 5, y, 5, 1);
    if (half > 6) { R(g, y % 5 === 4 ? '#c9a06a' : '#e2bd85', mid - half + 5, y, 2 * half - 10, 1); }
    if (y % 5 === 0) { R(g, SL[0], mid - half, y, 5, 1); R(g, SL[0], mid + half - 5, y, 5, 1); }
  }
  const E = (c, cx, cy, rad) => { for (let y = -rad; y <= rad; y++) { const hx = Math.floor(Math.sqrt(rad * rad + rad - y * y)); R(g, c, cx - hx, cy + y, 2 * hx + 1, 1); } };
  E(INK, mid, 24, 9); E('#c99a3e', mid, 24, 8); E('#fff6dc', mid, 24, 6);
  R(g, INK, mid, 19, 1, 6); R(g, INK, mid, 24, 4, 1); for (const [dx, dy] of [[0, -6], [6, 0], [0, 6], [-6, 0]]) R(g, '#8a5a35', mid + dx, 24 + dy, 1, 1);
  // bảng tên treo
  const bw = Math.max(84, textW + 16), bx = mid - (bw >> 1);
  for (const cx of [bx + 6, bx + bw - 8]) R(g, INK, cx, 43, 2, 5);
  R(g, INK, bx, 47, bw, 15); R(g, '#a8764a', bx + 1, 48, bw - 2, 13); R(g, '#5a3a22', bx + 3, 50, bw - 6, 9); R(g, '#c9905a', bx + 1, 48, bw - 2, 1);
  label(mid - (textW >> 1), 52);
  for (const lx of [30, w - 31]) {                       // đèn lồng
    R(g, INK, lx, 43, 1, 5); E(INK, lx, 54, 6); E('#d8324a', lx, 54, 5); R(g, '#f06a6a', lx - 3, 51, 2, 6);
    R(g, '#ffd25a', lx - 3, 48, 7, 2); R(g, '#ffd25a', lx - 3, 59, 7, 2); R(g, '#e8c14a', lx, 61, 1, 4);
  }
}

// ảnh cổng ga và vị trí hai đèn lồng tính từ giữa ảnh
export function gateImg(name) {
  const [c, g] = mk(GATE.w, GATE.h), label = pixText(name, '#fff6dc', 8, true);
  drawStationGate(g, (x, y) => g.drawImage(label, x, y - 2), label.width);
  return { img: c, lanterns: [30, GATE.w - 31].map(x => x - (GATE.w >> 1)) };
}
