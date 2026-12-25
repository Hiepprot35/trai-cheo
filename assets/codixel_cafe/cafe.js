/* Quán cà phê pixel 384x256, dùng model người và chó của game. Chạy được cả trong trình duyệt lẫn Node. */
(function (P, root) {
"use strict";
const W = 384, H = 288, T = 64, DELAY = 100; // 10 khung/giây; đèn, khói, lá lặp mỗi 64 khung
const TAU = Math.PI * 2;

// ---------- Bảng màu (hue shift: tối ngả tím/lạnh, sáng ngả vàng) ----------
const ramp = (hue, sat, l0, l1, n = 6, shift = 40) => P.hueRamp(n, { hue, sat, shift, satDrop: 0.2, light: [l0, l1] });
const C = {
  roof:  ramp(18, 0.42, 0.17, 0.60),
  wood:  ramp(27, 0.45, 0.14, 0.62),
  wall:  ramp(34, 0.40, 0.34, 0.82),
  moss:  ramp(105, 0.30, 0.14, 0.56),
  cream: ramp(42, 0.55, 0.45, 0.91),
  stone: ramp(32, 0.11, 0.24, 0.76),
  grass: ramp(92, 0.34, 0.17, 0.52),
  road:  ramp(28, 0.14, 0.22, 0.58),
  amber: ramp(36, 0.85, 0.30, 0.86, 6, 24),
  pot:   ramp(14, 0.50, 0.22, 0.64),
  cup:   ramp(40, 0.25, 0.50, 0.95),
};

// ---------- Công cụ ----------
const at = (b, x, y) => (x >= 0 && y >= 0 && x < W && y < H ? b.px[y * W + x] : 0);
const set = (b, x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) b.px[y * W + x] = c; };
function mul(c, r, g, bl) {
  const [a, b, d] = P.unpack(c);
  return P.rgb(Math.min(255, a * r) | 0, Math.min(255, b * g) | 0, Math.min(255, d * bl) | 0);
}
const SHADE = [null, [0.83, 0.79, 0.89], [0.66, 0.60, 0.78]];
function shade(b, x, y, lv) {
  if (lv > 0 && at(b, x, y)) set(b, x, y, mul(at(b, x, y), ...SHADE[lv]));
}
function shadeEllipse(b, cx, cy, rx, ry) { // bóng đổ 2 bậc dưới chân vật
  for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++)
    for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
      const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
      if (d <= 1.12) shade(b, x, y, d < 0.72 ? 2 : 1);
    }
}
// Vẽ một vật lên lớp riêng rồi viền bằng màu tối của chính nó.
function thing(dst, outline, draw) {
  const l = new P.Buf(W, H);
  draw(l);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (at(l, x, y)) continue;
    if (at(l, x - 1, y) || at(l, x + 1, y) || at(l, x, y - 1) || at(l, x, y + 1)) set(dst, x, y, outline);
  }
  for (let i = 0; i < l.px.length; i++) if (l.px[i]) dst.px[i] = l.px[i];
}
const box = (b, x, y, w, h, c) => b.rect(x, y, x + w, y + h, c);
const disc = (b, cx, cy, rx, ry, c) => {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1) set(b, x, y, c);
};

// ---------- Nền ----------
const DX0 = 6, DX1 = 378, DY0 = 156, DY1 = 268;
function ground(b) {
  const G = C.grass, S = C.stone, R = C.road, D = C.wood;
  box(b, 0, 0, W, H, G[2]);
  for (const [x, y, rx, ry] of [[14,20,26,14],[370,96,24,18],[40,104,30,10],[352,140,28,8],[60,8,34,9],[300,8,40,10],[12,150,16,9]]) disc(b, x, y, rx, ry, G[1]);
  const r = P.rng(7);
  for (let i = 0; i < 210; i++) {
    const x = (r() * W) | 0, y = (r() * DY0) | 0;
    set(b, x, y, G[4]); set(b, x - 1, y - 1, G[3]); set(b, x + 1, y - 1, G[3]); set(b, x, y + 1, G[1]);
  }
  for (let y = DY0; y < DY1; y++) for (let x = DX0; x < DX1; x++) {
    const row = ((y - DY0) / 8) | 0, v = (y - DY0) % 8, u = (x + row * 29) % 52;
    const base = P.hash((x + row * 29) / 52 | 0, row, 4) < 0.18 ? 2 : 3;
    set(b, x, y, mul(D[v === 7 || u === 0 ? 1 : v === 0 ? base + 1 : base], 0.93, 0.9, 0.95));
  }
  box(b, DX0 - 1, DY0, 1, DY1 - DY0, D[0]); box(b, DX1, DY0, 1, DY1 - DY0, D[0]);
  box(b, 0, DY1, W, 1, S[5]); box(b, 0, DY1 + 1, W, 5, S[2]); box(b, 0, DY1 + 6, W, 1, S[0]);
  for (let x = 9; x < W; x += 15) box(b, x, DY1 + 1, 1, 5, S[1]);
  box(b, 0, DY1 + 7, W, H - DY1 - 7, R[2]); box(b, 0, DY1 + 7, W, 1, R[1]);
  for (const [x, y] of [[20,280],[74,284],[126,279],[190,283],[238,280],[292,285],[344,279],[372,283]]) { box(b, x, y, 4, 2, R[4]); box(b, x, y + 2, 4, 1, R[1]); }
}
function bush(b, cx, cy, r, sway) {
  const M = C.grass, lobes = [[0,0,r,r*0.8],[-r*0.8,r*0.35,r*0.65,r*0.55],[r*0.8,r*0.3,r*0.7,r*0.6],[r*0.15,-r*0.55,r*0.65,r*0.55]];
  shadeEllipse(b, cx + 3, cy + r * 0.85, r * 1.45, r * 0.45);
  thing(b, M[0], (l) => {
    for (const [dx, dy, rx, ry] of lobes) disc(l, Math.round(cx + dx), Math.round(cy + dy), rx, ry, M[1]);
    for (const [dx, dy, rx, ry] of lobes) disc(l, Math.round(cx + dx - 1), Math.round(cy + dy - 1), rx * 0.75, ry * 0.7, M[2]);
    lobes.forEach(([dx, dy, rx, ry], i) => {
      for (let k = 0; k < 6; k++) {
        const x = Math.round(cx + dx - rx * 0.55 + P.hash(k, i, 1) * rx * 0.9) + ((k + i) % 3 === 0 ? sway : 0);
        const y = Math.round(cy + dy - ry * 0.6 + P.hash(k, i, 2) * ry * 0.7);
        for (const [a, c] of [[0,0],[1,0],[2,0],[1,1],[-1,1]]) set(l, x + a, y + c, M[3]);
        set(l, x, y - 1, M[4]); set(l, x + 1, y - 1, M[4]);
      }
    });
  });
}

// ---------- Tòa quán ----------
const CX = 150, FY = 162;                        // giữa cửa và chân tường
// sheet 8 cột x 4 hàng (độ mở cửa), dựng bởi cafe_house.cjs; có điểm ảnh nửa trong suốt (khói, bóng)
function building(b, sheet, info, tick, open) {
  if (!sheet || !info) return;
  const { fw, fh } = info, col = Math.floor(tick * 0.7) % 8;   // 7 khung/giây như nhà trong game
  for (let j = 0; j < fh; j++) {
    const y = info.y + j;
    if (y < 0 || y >= H) continue;
    for (let i = 0; i < fw; i++) {
      const c = sheet.px[(open * fh + j) * sheet.w + col * fw + i], a = c >>> 24;
      if (!a) continue;
      if (a === 255) set(b, info.x + i, y, c);
      else mixAt(b, info.x + i, y, P.unpack(c), a / 255);
    }
  }
}

// ---------- Ánh sáng, khói ----------
function glow(b, cx, y0, half, spread, depth, k) {
  for (let y = y0; y < y0 + depth && y < DY1; y++) {
    const u = (y - y0) / depth, hw = half + spread * u;
    for (let x = Math.floor(cx - hw); x <= cx + hw; x++) {
      const side = P.clamp((hw - Math.abs(x - cx)) / (hw * 0.45));
      const lv = P.band((1 - u) * (0.35 + 0.65 * side) * k * P.clamp(side * 3), 4, x, y, 0.2);
      if (!lv) continue;
      const c = P.unpack(at(b, x, y));
      set(b, x, y, P.col(P.mix(c, [Math.min(255, c[0] * 1.5), Math.min(255, c[1] * 1.22), c[2] * 0.72], lv * 0.3)));
    }
  }
}
function mixAt(b, x, y, col, a) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  set(b, x, y, P.col(P.mix(P.unpack(at(b, x, y)), col, a)));
}
function steam(b, cx, y0, f, phase) {
  for (let i = 0; i < 12; i++) {
    const u = i / 12, x = Math.round(cx + Math.sin(TAU * (u * 1.3 - f / 32 + phase)) * (0.5 + 2 * u));
    const puff = 0.6 + 0.4 * Math.sin(TAU * (i / 8 - f / 16 + phase));
    mixAt(b, x, y0 - i, [255, 252, 244], Math.min(0.95, 1.3 * (1 - u)) * puff);
    mixAt(b, x + 1, y0 - i, [255, 252, 244], 0.45 * (1 - u) * puff);
  }
}

// ---------- Đồ ngoài trời ----------
function lamp(b, x, base, k) {
  const D = C.wood, A = C.amber, t = base - 48;
  shadeEllipse(b, x + 3, base, 8, 3);
  for (let y = t - 12; y < t + 26; y++) for (let px = x - 18; px <= x + 18; px++) {
    const d = Math.hypot(px - x, y - t - 8) * (1 - k);
    if (d < 17) mixAt(b, px, y, [255, 196, 96], d < 11 ? 0.24 : 0.11);
  }
  thing(b, D[0], (l) => {
    box(l, x - 2, t + 14, 4, base - t - 16, D[2]); box(l, x - 2, t + 14, 1, base - t - 16, D[4]);
    box(l, x - 6, base - 3, 12, 3, D[2]); box(l, x - 6, base - 3, 12, 1, D[4]);
    box(l, x - 6, t, 12, 3, D[2]); box(l, x - 3, t - 3, 6, 3, D[3]);
    box(l, x - 4, t + 3, 8, 9, A[k > 0.02 ? 5 : 4]); box(l, x - 2, t + 5, 4, 5, C.cream[5]); box(l, x - 1, t + 3, 1, 9, D[2]);
    box(l, x - 6, t + 12, 12, 2, D[1]);
  });
}
function fence(b, x0, x1, y) {
  const D = C.wood;
  for (let x = x0; x < x1; x++) { shade(b, x + 2, y + 16, 1); shade(b, x + 2, y + 17, 1); }
  thing(b, D[0], (l) => {
    box(l, x0, y + 4, x1 - x0, 3, D[2]); box(l, x0, y + 4, x1 - x0, 1, D[4]);
    box(l, x0, y + 11, x1 - x0, 2, D[1]);
    for (let x = x0; x <= x1 - 4; x += 12) { box(l, x, y, 4, 16, D[2]); box(l, x, y, 1, 16, D[3]); box(l, x, y, 4, 2, D[5]); }
  });
}
function sideFence(b, x) {
  const D = C.wood;
  for (let y = DY0 + 6; y < DY1 - 4; y++) shade(b, x + 5, y, 1);
  thing(b, D[0], (l) => {
    box(l, x, DY0, 2, DY1 - DY0 - 4, D[2]);
    for (let y = DY0; y < DY1 - 8; y += 16) { box(l, x - 1, y, 5, 10, D[2]); box(l, x - 1, y, 1, 10, D[3]); box(l, x - 1, y, 5, 2, D[5]); }
  });
}
function gatePost(b, x) {
  const D = C.wood;
  shadeEllipse(b, x + 5, 272, 8, 2);
  thing(b, D[0], (l) => {
    box(l, x - 3, 246, 8, 26, D[2]); box(l, x - 3, 246, 2, 26, D[4]);
    box(l, x - 5, 243, 12, 3, D[4]); box(l, x - 3, 240, 8, 3, D[3]); box(l, x - 1, 238, 4, 2, D[5]);
  });
}
function plant(b, cx, base, sway, flower) {
  const R = C.pot, M = C.moss;
  shadeEllipse(b, cx + 3, base, 12, 3.5);
  thing(b, R[0], (l) => {
    for (let i = 0; i < 13; i++) {
      const s = i > 10 ? 2 : i > 7 ? 1 : 0;
      box(l, cx - 8 + s, base - 13 + i, 16 - 2 * s, 1, R[2]); box(l, cx - 8 + s, base - 13 + i, 4, 1, R[3]); box(l, cx + 4 - s, base - 13 + i, 4, 1, R[1]);
    }
    box(l, cx - 10, base - 16, 20, 4, R[3]); box(l, cx - 10, base - 16, 20, 1, R[5]);
  });
  const top = base - 16;
  thing(b, M[0], (l) => {
    [[-10,-7,2],[9,-9,2],[-7,-17,3],[7,-19,3],[0,-24,4],[-3,-12,3],[5,-8,3],[-8,-2,2],[8,-2,2],[0,-5,4],[1,-15,2]].forEach(([dx, dy, t], i) => {
      const x = cx + dx + (i % 2 ? sway : 0), y = top + dy;
      for (let k = 1; k < 6; k++) set(l, Math.round(cx + (x - cx) * k / 6), Math.round(top + (y - top) * k / 6), M[1]);
      disc(l, x, y, 4, 2.6, M[t]); box(l, x - 2, y - 2, 3, 1, M[Math.min(5, t + 1)]); box(l, x - 1, y + 2, 4, 1, M[t - 1]);
    });
    if (flower) for (const [dx, dy] of [[-6,-12],[5,-15],[1,-5]]) { box(l, cx + dx, top + dy, 4, 4, C.pot[4]); box(l, cx + dx + 1, top + dy + 1, 2, 2, C.cream[5]); }
  });
}
// bàn tròn phủ khăn; base = hàng sàn nơi chân bàn chạm
function table(b, cx, base, R, cups) {
  const K = C.cream, U = C.cup, top = base - 17;
  shadeEllipse(b, cx + 4, base + 1, 18, 4.5);
  thing(b, R[0], (l) => {
    for (let x = cx - 14; x <= cx + 14; x++) {
      const e = Math.sqrt(1 - ((x - cx) / 14.5) ** 2), y1 = Math.round(base - 7 + 7 * e), fold = (x - cx + 14) % 7;
      for (let y = top; y <= y1; y++) set(l, x, y, R[fold === 0 ? 1 : fold === 3 ? 3 : 2]);
      box(l, x, y1 - 3, 1, 2, K[fold === 0 ? 2 : 3]);
    }
    disc(l, cx, top, 14, 6, R[4]); disc(l, cx, top, 12, 4, R[3]);
  });
  for (const side of [-1, 1]) {
    if (!cups[side < 0 ? 0 : 1]) continue;
    const x = cx + side * 6 - 3, y = top - 5;
    for (let i = 1; i < 7; i++) shade(b, x + i, top + 2, 1);
    thing(b, R[0], (l) => {
      disc(l, x + 3, top + 1, 5, 1.5, U[4]);
      box(l, x, y, 6, 6, U[4]); box(l, x, y, 2, 6, U[5]); box(l, x + 4, y + 1, 2, 5, U[2]);
      box(l, x + 1, y, 4, 2, C.wood[1]); box(l, x, y + 3, 6, 1, C.moss[4]);
      box(l, side < 0 ? x - 2 : x + 6, y + 2, 2, 1, U[4]);
    });
  }
}
// ghế nhìn nghiêng. dir = -1 lưng bên trái, 1 bên phải
function chair(b, cx, base, dir) {
  const A = C.wall, q = (l, i, y, w, h, c) => box(l, dir < 0 ? cx + i : cx - i - w + 1, y, w, h, c);
  shadeEllipse(b, dir < 0 ? cx + 8 : cx - 8, base, 11, 3);
  thing(b, C.wood[0], (l) => {
    q(l, 0, base - 15, 17, 2, A[5]); q(l, 0, base - 13, 17, 1, A[4]); q(l, 0, base - 12, 17, 3, A[2]);
    q(l, 0, base - 31, 4, 31, A[3]); q(l, 3, base - 31, 1, 31, A[2]); q(l, 0, base - 33, 4, 3, A[5]);
    q(l, 4, base - 26, 3, 3, A[4]); q(l, 4, base - 20, 3, 3, A[4]);
    q(l, 13, base - 9, 4, 9, A[3]); q(l, 16, base - 9, 1, 9, A[2]);
  });
}

// ---------- Người, chó: lấy từ model của game ----------
// ô NPC 48x48: hàng 0 nhìn xuống, 1 trái, 2 phải, 3 lên; cột 0-3 là 4 khung bước
const CW = 48, CH = 48;
function cell(sheet, row, col) {
  return P.crop(sheet, col * CW, row * CH, CW, CH);
}
const lum = (c) => { const [r, g, b] = P.unpack(c); return r * 0.3 + g * 0.6 + b * 0.1; };
function blit(dst, src, x, y, rows = src.h) {
  for (let j = 0; j < rows; j++) for (let i = 0; i < src.w; i++) {
    const c = src.px[j * src.w + i];
    if (c >>> 24) set(dst, x + i, y + j, c);
  }
}
// màu quần: màu phổ biến nhất (không phải viền) ở phần chân của model
function legColor(img, b) {
  const m = new Map();
  for (let y = b.y + b.h - 8; y < b.y + b.h - 2; y++) for (let x = 0; x < img.w; x++) {
    const c = img.px[y * img.w + x];
    if (c >>> 24 && lum(c) > 45) m.set(c, (m.get(c) || 0) + 1);
  }
  return [...m].sort((p, q) => q[1] - p[1])[0]?.[0] ?? C.road[1];
}
// khách ngồi: giữ nửa trên của model (nhìn nghiêng), vẽ thêm đùi và cẳng chân theo màu quần
function guest(b, sprites, name, cx, base, dir, f, phase) {
  const sheet = sprites[name];
  if (!sheet) return;
  const img = cell(sheet, dir < 0 ? 2 : 1, 0), bb = P.bounds(img), cut = bb.y + bb.h - 9;
  const bob = (f + phase) % 32 < 16 ? 0 : 1, sx = dir < 0 ? cx + 9 : cx - 9, m = -dir;
  const pants = legColor(img, bb), seat = base - 14;
  thing(b, C.wood[0], (l) => {
    box(l, m > 0 ? sx - 3 : sx - 10, seat - 3, 14, 5, pants);
    box(l, sx + m * 9 - 2, seat, 5, seat - base + 25, pants);
    box(l, sx + m * 9 - 2 + (m > 0 ? 0 : -2), base - 3, 7, 3, C.wood[1]);
  });
  blit(b, img, sx - CW / 2, seat + 1 - cut + bob, cut);
}
const ROW = { down: 0, left: 1, right: 2, up: 3 };
function tray(b, x, y, side, cups, dy) {
  const U = C.cup;
  thing(b, C.wood[0], (l) => {
    const tx = x + side * 11, ty = y - 16 - dy;
    box(l, tx - 7, ty, 15, 2, C.wood[5]);
    for (const dx of cups > 1 ? [-6, 2] : [-2]) { box(l, tx + dx, ty - 6, 5, 6, U[5]); box(l, tx + dx, ty - 6, 5, 1, C.wood[1]); }
  });
}
// người đang đứng hoặc đi; (x, y) là chỗ bàn chân chạm sàn
function walker(b, x, y, img, dir, cups, step, takeaway) {
  const bb = P.bounds(img), U = C.cup, side = dir === "left" ? -1 : dir === "right" ? 1 : 0;
  shadeEllipse(b, x + 1, y, 10, 3);
  if (cups && dir === "up") tray(b, x, y, side, cups, step % 2); // quay lưng: khay ở phía trước mặt
  blit(b, img, x - (img.w >> 1), y - bb.y - bb.h);
  if (cups && dir !== "up") tray(b, x, y, side, cups, step % 2);
  if (takeaway) thing(b, C.wood[0], (l) => {                     // ly mang đi
    const tx = x + (side || 1) * 9 - 2, ty = y - 18;
    box(l, tx, ty, 5, 7, U[4]); box(l, tx, ty, 5, 2, C.wood[2]); box(l, tx, ty + 3, 5, 2, C.moss[4]);
  });
}
function actor(b, sprites, a, cups = 0) {
  const sheet = sprites[a.name];
  if (!sheet) return;
  const step = a.moving ? Math.floor(a.dist / 6) % 4 : 0;
  walker(b, Math.round(a.x), Math.round(a.y), cell(sheet, ROW[a.dir], step), a.dir, cups, step, a.cup);
}
// chủ quán = nhân vật chính của game (hero.png); ô và hàng lấy từ hero.json
function ownerActor(b, sprites, o, info, tick) {
  const sheet = sprites.owner;
  if (!sheet || !info) return;
  const [cw, ch] = info.cell, anim = o.moving ? info.rows.walk : info.rows.idle;
  const step = o.moving ? Math.floor(o.dist / 8) % anim.count : Math.floor(tick / 6) % anim.count;
  const col = info.directions.indexOf(o.dir) * info.slots + step;
  const x = Math.round(o.x), y = Math.round(o.y);
  const img = P.crop(sheet, col * cw, anim.row * ch, cw, ch), bb = P.bounds(img);
  walker(b, x, y, img, o.dir, o.cups, o.moving ? step : 0, false);
  arrow(b, x, y - bb.h - 9 - (tick % 10 < 5 ? 1 : 0), C.amber[4]); // mũi tên để nhận ra mình
}
function arrow(b, x, y, color) {
  thing(b, C.wood[0], (l) => { box(l, x - 3, y, 7, 2, color); box(l, x - 2, y + 2, 5, 1, color); box(l, x - 1, y + 3, 3, 1, color); set(l, x, y + 4, color); });
}
function bubble(b, x, y, kind, left) {
  const U = C.cup;
  thing(b, C.wood[0], (l) => {
    box(l, x - 8, y, 17, 13, U[5]); box(l, x - 9, y + 2, 19, 9, U[5]); box(l, x - 2, y + 13, 4, 2, U[5]); box(l, x - 1, y + 15, 2, 1, U[5]);
    if (kind === "?") { // phông pixel không có dấu hỏi nên vẽ tay
      const q = C.pot[2];
      box(l, x - 2, y + 2, 5, 2, q); box(l, x - 3, y + 3, 2, 2, q); box(l, x + 2, y + 3, 2, 3, q);
      box(l, x, y + 5, 3, 2, q); box(l, x, y + 6, 2, 2, q); box(l, x, y + 10, 2, 2, q);
    }
    else {
      box(l, x - 4, y + 6, 8, 5, C.wood[2]); box(l, x + 4, y + 7, 2, 2, C.wood[2]); box(l, x - 5, y + 11, 10, 1, C.wood[3]);
      box(l, x - 2, y + 2, 1, 3, C.wood[4]); box(l, x + 1, y + 3, 1, 2, C.wood[4]);
    }
    if (left !== null) {
      box(l, x - 8, y - 4, 17, 3, C.wood[0]);
      box(l, x - 8, y - 4, Math.max(1, Math.round(17 * left)), 3, left > 0.5 ? C.moss[4] : left > 0.25 ? C.amber[4] : C.pot[3]);
    }
  });
}
// thú: ảnh sẵn của game, sleeping = thở (nửa trên nhấp 1px)
function animal(b, sprites, name, x, base, f, breathe) {
  const img = sprites[name];
  if (!img) return;
  shadeEllipse(b, x + 3, base, img.w * 0.5, 4);
  const y = base - img.h, up = breathe && f % 16 < 8 ? 1 : 0, mid = img.h >> 1;
  for (let j = 0; j < img.h; j++) for (let i = 0; i < img.w; i++) {
    const c = img.px[j * img.w + i];
    if (!(c >>> 24)) continue;
    set(b, x - (img.w >> 1) + i, y + j - (j < mid ? up : 0), c);
    if (up && j === mid - 1) set(b, x - (img.w >> 1) + i, y + j, c);
  }
}
// mèo: chưa có model trong game nên vẽ bằng code
const FUR = [ramp(30, 0.65, 0.22, 0.80), ramp(35, 0.12, 0.30, 0.90)];
function catSit(b, x, base, R, f, phase) {
  const tail = Math.round(2 * Math.sin(TAU * ((f / 32) + phase)));
  shadeEllipse(b, x + 2, base, 11, 3);
  thing(b, C.wood[0], (l) => {
    for (const [dx, dy] of [[7,-2],[9,-3],[11,-4],[12,-6],[12 + (tail > 0 ? 1 : 0),-8],[12 + tail,-10]]) box(l, x + dx, base + dy, 3, 3, R[3]);
    disc(l, x, base - 6, 7, 6, R[3]); disc(l, x - 1, base - 7, 4, 4, R[4]); box(l, x - 5, base - 3, 4, 3, R[5]); box(l, x + 2, base - 3, 4, 3, R[5]);
    disc(l, x, base - 16, 6, 5, R[3]);
    for (const s of [-1, 1]) { box(l, x + s * 5 - 1, base - 22, 3, 3, R[3]); set(l, x + s * 6, base - 23, R[3]); set(l, x + s * 5, base - 21, C.pot[4]); }
    box(l, x - 2, base - 21, 1, 3, R[1]); box(l, x + 2, base - 21, 1, 3, R[1]);
    const blink = (f + Math.round(phase * 64)) % 32 < 2;
    for (const ex of [x - 3, x + 2]) box(l, ex, base - (blink ? 15 : 17), 2, blink ? 1 : 3, INK);
    box(l, x - 1, base - 14, 2, 1, C.pot[4]); box(l, x - 3, base - 13, 7, 2, R[5]);
  });
}
const INK = P.rgb(58, 34, 48);

// ---------- Ghép cảnh ----------
function draw(b, sim, sprites = {}, cast = { dogs: [] }) {
  const o = sim.owner;
  const f = sim.tick % T, p = f / T;
  const k = 0.035 * Math.sin(TAU * 4 * p) + 0.025 * Math.sin(TAU * 9 * p + 1.3);
  const sway = Math.round(0.9 * Math.sin(TAU * 3 * p)), sway2 = Math.round(0.9 * Math.sin(TAU * 3 * p + 2.1));
  const w = sim.waiter;
  // cửa mở dần theo người đến gần
  let open = 0;
  for (const a of [w, ...sim.people, ...(o ? [o] : [])]) {
    if (!a.moving || a.state === "inside" || Math.abs(a.x - CX) >= 8) continue;
    open = Math.max(open, a.y < 170 ? 3 : a.y < 176 ? 2 : a.y < 182 ? 1 : 0);
  }

  // nền và ngôi nhà
  ground(b);
  bush(b, 34, 46, 22, sway); bush(b, 22, 108, 17, sway2); bush(b, 50, 136, 13, sway);
  bush(b, 358, 42, 20, sway2); bush(b, 362, 112, 16, sway); bush(b, 340, 138, 12, sway2);
  bush(b, 62, 16, 14, sway2); bush(b, 262, 22, 15, sway);
  fence(b, 8, 68, 146); fence(b, 324, 378, 146);
  // bóng tòa nhà đổ sang phải và xuống chân tường
  for (let y = 112; y < FY; y++) for (let x = 298; x < 307; x++) shade(b, x, y, x < 303 ? 2 : 1);
  for (let y = FY; y < FY + 5; y++) for (let x = 90; x < 306; x++) if (x < CX - 16 || x >= CX + 16) shade(b, x, y, y < FY + 3 ? 2 : 1);
  building(b, sprites.house, cast.houseInfo, sim.tick, open);
  const lit = 1 + k * 2.2;
  glow(b, CX, FY + 8, 20, 20, 38, lit * 0.65);
  glow(b, 114, FY + 5, 16, 7, 16, lit * 0.55);
  glow(b, 186, FY + 5, 16, 7, 16, lit * 0.55);
  glow(b, 253, FY + 5, 32, 9, 20, lit * 0.55);
  sideFence(b, 6); sideFence(b, 376);

  // mọi thứ trong sân xếp theo hàng sàn: càng thấp trên màn hình thì vẽ sau
  const layers = [], add = (y, fn) => layers.push([y, fn]);
  add(170, () => plant(b, 66, 170, sway, false));
  add(168, () => plant(b, 329, 168, sway2, true));
  add(184, () => lamp(b, 90, 184, k));
  add(184, () => lamp(b, 213, 184, -k));
  add(176, () => catSit(b, 122, 176, FUR[0], f, 0));
  add(270, () => catSit(b, 188, 267, FUR[1], f, 0.5));
  for (const d of cast.dogs) add(d.y, () => animal(b, sprites, d.name, d.x, d.y, f, d.breathe));

  const bubbles = [];
  sim.tables.forEach((t, i) => add(t.y, () => {
    if (!t.open) return;
    chair(b, t.x - 29, t.y - 1, -1); chair(b, t.x + 29, t.y - 1, 1);
    t.seats.forEach((g, j) => {
      if (!g || (g.state !== "wait" && g.state !== "ordered" && g.state !== "drink")) return;
      guest(b, sprites, g.name, t.x + g.side * 29, t.y - 1, g.side, g.state === "drink" ? sim.tick : 40, i * 7 + j * 29);
      if (g.state === "drink") return;
      const limit = g.state === "wait" ? 400 : 500;
      bubbles.push([t.x + g.side * 20, t.y - 60 - (f % 16 < 8 ? 1 : 0), g.state === "wait" ? "?" : "cup",
        sim.game && g.claimed !== "waiter" ? P.clamp(1 - g.t / limit) : null]);
    });
    const cups = t.seats.map((g) => !!g && g.state === "drink");
    table(b, t.x, t.y, C[t.cloth], cups);
    cups.forEach((has, j) => { if (has) steam(b, t.x + (j ? 6 : -6), t.y - 24, f, i * 0.17 + j * 0.4); });
  }));
  for (const g of sim.people) if (g.state === "arrive" || g.state === "toShop" || g.state === "leave") add(g.y, () => actor(b, sprites, g));
  if (sim.hired && w.state !== "inside") add(w.y, () => actor(b, sprites, w, w.state === "deliver" || w.state === "serve" ? w.orders.length : 0));
  if (o && o.state !== "inside") add(o.y + 0.5, () => ownerActor(b, sprites, o, cast.ownerInfo, sim.tick));
  add(269, () => { fence(b, 6, CX - 24, 253); fence(b, CX + 26, 380, 253); });
  add(272, () => { gatePost(b, CX - 24); gatePost(b, CX + 24); });
  layers.sort((a, z) => a[0] - z[0]).forEach(([, fn]) => fn());

  for (const [x, y, kind, left] of bubbles) bubble(b, x, y, kind, left);
  if (o) { // việc đang xếp hàng: mũi tên trắng trên đầu khách, số đơn trên cửa
    for (const j of [o.state === "going" ? o.job : null, ...o.queue]) {
      if (j?.type === "guest" && j.g.table) arrow(b, j.g.table.x + j.g.side * 20, j.g.table.y - 74, C.cup[5]);
      if (j?.type === "door") arrow(b, CX, 112, C.cup[5]);
    }
    const toPour = sim.people.filter((g) => g.state === "ordered" && g.claimed === "owner").length;
    if (o.state === "inside") bubble(b, CX, 126 - (f % 8 < 4 ? 1 : 0), "cup", P.clamp(1 - o.t / 15));
    else if (toPour > o.cups) bubble(b, CX, 126, "cup", null);
  }
  for (const p of sim.pops) {
    const x = Math.round(p.x) - p.text.length * 4, y = Math.round(p.y) - p.t;
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) P.text(b, x + dx, y + dy, p.text, C.wood[0], 2);
    P.text(b, x, y, p.text, p.good ? C.amber[5] : C.pot[4], 2);
  }
  return b;
}

const api = { W, H, T, DELAY, draw, parts: { table, chair, lamp, plant, fence, sideFence, gatePost, catSit, FUR, C, mul, set, box } };
if (typeof module !== "undefined") module.exports = api;
else root.Cafe = api;
})(typeof require !== "undefined" ? require("./pixel.js") : globalThis.P, typeof globalThis !== "undefined" ? globalThis : this);
