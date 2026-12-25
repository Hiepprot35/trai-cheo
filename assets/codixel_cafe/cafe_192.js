/* Quán cà phê pixel 192x128. Chạy được cả trong trình duyệt lẫn Node. */
(function (P, root) {
"use strict";
const W = 192, H = 128, T = 48, DELAY = 125; // 48 khung x 125ms = vòng lặp 6 giây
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

// ---------- Nền: cỏ, sân gỗ, đường ----------
const DX0 = 3, DX1 = 189, DY0 = 58, DY1 = 117;
function ground(b) {
  const G = C.grass, S = C.stone, R = C.road, D = C.wood;
  box(b, 0, 0, W, H, G[2]);
  for (const [x, y, rx, ry] of [[8,10,13,7],[186,48,10,9],[30,46,14,5],[162,44,12,5],[40,4,16,4],[150,2,22,4]]) disc(b, x, y, rx, ry, G[1]);
  const r = P.rng(7);
  for (let i = 0; i < 55; i++) {
    const x = (r() * W) | 0, y = (r() * DY0) | 0;
    set(b, x, y, G[4]); set(b, x - 1, y - 1, G[3]); set(b, x + 1, y - 1, G[3]); set(b, x, y + 1, G[1]);
  }
  // sân gỗ: ván ngang, mạch so le
  for (let y = DY0; y < DY1; y++) for (let x = DX0; x < DX1; x++) {
    const row = ((y - DY0) / 6) | 0, v = (y - DY0) % 6, u = (x + row * 17) % 34;
    const base = P.hash((x + row * 17) / 34 | 0, row, 4) < 0.15 ? 2 : 3;
    set(b, x, y, mul(D[v === 5 || u === 0 ? 2 : base], 0.95, 0.93, 0.98));
  }
  box(b, DX0 - 1, DY0, 1, DY1 - DY0, D[0]); box(b, DX1, DY0, 1, DY1 - DY0, D[0]);
  // chân đá của sàn + đường
  box(b, 0, 117, W, 1, S[5]); box(b, 0, 118, W, 3, S[2]); box(b, 0, 121, W, 1, S[0]);
  for (let x = 7; x < W; x += 11) box(b, x, 118, 1, 3, S[1]);
  box(b, 0, 122, W, 6, R[2]); box(b, 0, 122, W, 1, R[1]);
  for (const [x, y] of [[12,125],[46,126],[79,124],[117,126],[146,124],[179,126]]) { box(b, x, y, 3, 1, R[4]); box(b, x, y + 1, 3, 1, R[1]); }
}

// hàng rào gỗ sẫm
function fence(b, x0, x1, y) {
  const D = C.wood;
  for (let x = x0; x < x1; x++) shade(b, x + 2, y + 9, 1);
  thing(b, D[0], (l) => {
    box(l, x0, y + 2, x1 - x0, 2, D[2]); box(l, x0, y + 2, x1 - x0, 1, D[3]);
    box(l, x0, y + 6, x1 - x0, 1, D[1]);
    for (let x = x0; x <= x1 - 2; x += 7) { box(l, x, y, 2, 9, D[2]); box(l, x, y, 1, 9, D[3]); box(l, x, y, 2, 1, D[5]); }
  });
}
// đèn cột
function lamp(b, x, base, k) {
  const D = C.wood, A = C.amber, t = base - 24;
  shadeEllipse(b, x + 2, base + 1, 4, 1.5);
  for (let y = t - 6; y < t + 13; y++) for (let px = x - 9; px <= x + 9; px++) {
    const d = Math.hypot(px - x, y - t - 4) * (1 - k);
    if (d < 8) mixAt(b, px, y, [255, 196, 96], d < 5 ? 0.26 : 0.12);
  }
  thing(b, D[0], (l) => {
    box(l, x - 1, t + 7, 2, base - t - 8, D[2]); box(l, x - 3, base - 2, 6, 2, D[2]); box(l, x - 3, base - 2, 6, 1, D[4]);
    box(l, x - 3, t, 6, 2, D[2]); box(l, x - 2, t - 1, 4, 1, D[3]);
    box(l, x - 2, t + 2, 4, 4, A[k > 0.02 ? 5 : 4]); box(l, x - 1, t + 3, 2, 2, C.cream[5]);
    box(l, x - 3, t + 6, 6, 1, D[1]);
  });
}

// ---------- Người ----------
const SKIN = ramp(24, 0.55, 0.45, 0.82), INK = P.rgb(58, 34, 48);
const SHIRT = [ramp(215, 0.35, 0.25, 0.66), ramp(350, 0.45, 0.28, 0.66), ramp(42, 0.65, 0.35, 0.72), ramp(270, 0.25, 0.28, 0.66), ramp(170, 0.35, 0.22, 0.60)];
const HAIR = [ramp(18, 0.45, 0.10, 0.40), ramp(36, 0.70, 0.30, 0.68), ramp(260, 0.20, 0.10, 0.34), ramp(8, 0.60, 0.22, 0.52)];
// khách ngồi trên ghế (cùng toạ độ i như ghế), quay mặt vào bàn
function guest(b, cx, base, dir, o, f) {
  const S = SHIRT[o.shirt], Hr = HAIR[o.hair], pants = C.road[1];
  const sip = (f + o.phase) % 48 < 14;              // thỉnh thoảng nâng ly uống
  const bob = (f + o.phase) % 24 < 12 ? 0 : 1;      // nhịp thở 1px
  const x = (i) => (dir < 0 ? cx + i : cx - i);
  const q = (l, i, y, w, h, c) => box(l, dir < 0 ? cx + i : cx - i - w + 1, y, w, h, c);
  thing(b, C.wood[0], (l) => {
    q(l, 3, base - 10, 6, 3, pants); q(l, 7, base - 8, 2, 7, pants); q(l, 7, base - 1, 3, 2, INK); // chân
    q(l, 2, base - 16 + bob, 5, 8 - bob, S[3]); q(l, 2, base - 16 + bob, 2, 8 - bob, S[2]);          // thân
    const h = base - 24 + bob;
    q(l, 1, h + 1, 7, 7, SKIN[4]); q(l, 2, h, 5, 1, Hr[3]);
    q(l, 1, h + 1, 7, 2, Hr[3]); q(l, 1, h + 3, 3, o.long ? 8 : 4, Hr[2]); q(l, 3, h, 3, 1, Hr[4]);
    set(l, x(6), h + 4, INK); set(l, x(6), h + 6, SKIN[2]);
    const hy = sip ? h + 7 : base - 12;             // tay
    q(l, 4, base - 14 + bob, 2, 3, S[4]);
    q(l, 5, sip ? h + 8 : base - 12, 3, 2, S[4]); q(l, 7, hy, 2, 2, SKIN[3]);
    if (sip) q(l, 8, hy - 2, 2, 3, C.cup[5]);
  });
}
// nhân viên đi qua lại trước cửa, bưng khay
function waiter(b, f) {
  const half = T / 2, going = f < half, u = going ? f / half : (f - half) / half;
  const x = Math.round(going ? 78 + 36 * u : 114 - 36 * u), d = going ? 1 : -1, base = 92;
  const step = (f >> 2) % 2, up = (f >> 1) % 2, U = C.cup, M = C.moss, Hr = HAIR[0];
  shadeEllipse(b, x + 1, base, 6, 2);
  thing(b, C.wood[0], (l) => {
    box(l, x - 3, base - 6, 2, step ? 5 : 6, C.road[1]); box(l, x + 1, base - 6, 2, step ? 6 : 5, C.road[1]);
    set(l, x - 3, base - 1 - step, INK); set(l, x + 2, base - 2 + step, INK);
    const t = base - 14 - up;
    box(l, x - 4, t, 8, 9, U[4]); box(l, x - 4, t, 2, 9, U[5]); box(l, x - 3, t + 3, 6, 6, M[3]); box(l, x - 3, t + 3, 1, 6, M[4]);
    const h = t - 8;
    box(l, x - 4, h + 1, 8, 7, SKIN[4]); box(l, x - 3, h, 6, 1, Hr[3]); box(l, x - 4, h + 1, 8, 2, Hr[3]);
    box(l, x - 4, h + 3, 1, 4, Hr[2]); box(l, x + 3, h + 3, 1, 4, Hr[2]); box(l, x - 2, h, 3, 1, Hr[4]);
    set(l, x - 2 + d, h + 4, INK); set(l, x + 1 + d, h + 4, INK); box(l, x - 1 + d, h + 6, 2, 1, SKIN[2]);
    box(l, x + d * 4 - 1, t + 3, 3, 2, SKIN[3]);           // tay bưng
    box(l, x + d * 6 - 3, t + 2, 7, 1, C.wood[5]); box(l, x + d * 6 - 1, t - 1, 3, 3, U[5]); box(l, x + d * 6 - 1, t - 1, 3, 1, C.wood[1]);
  });
}
// hàng rào dọc hai bên sân
function sideFence(b, x) {
  const D = C.wood;
  for (let y = 62; y < 116; y++) shade(b, x + 3, y, 1);
  thing(b, D[0], (l) => {
    box(l, x, 58, 1, 60, D[2]);
    for (let y = 58; y < 112; y += 9) { box(l, x - 1, y, 3, 6, D[2]); box(l, x - 1, y, 1, 6, D[3]); box(l, x - 1, y, 3, 1, D[5]); }
  });
}
function gatePost(b, x) {
  const D = C.wood;
  shadeEllipse(b, x + 3, 119, 4, 1.5);
  thing(b, D[0], (l) => {
    box(l, x - 1, 105, 4, 14, D[2]); box(l, x - 1, 105, 1, 14, D[3]);
    box(l, x - 2, 104, 6, 2, D[4]); box(l, x - 1, 102, 4, 2, D[3]); box(l, x, 101, 2, 1, D[5]);
  });
}

// ---------- Bụi cây phía sau ----------
function bush(b, cx, cy, r, sway) {
  const M = C.grass, lobes = [[0,0,r,r*0.8],[-r*0.8,r*0.35,r*0.65,r*0.55],[r*0.8,r*0.3,r*0.7,r*0.6],[r*0.15,-r*0.55,r*0.65,r*0.55]];
  shadeEllipse(b, cx + 3, cy + r * 0.85, r * 1.45, r * 0.45);
  thing(b, M[0], (l) => {
    for (const [dx, dy, rx, ry] of lobes) disc(l, Math.round(cx + dx), Math.round(cy + dy), rx, ry, M[1]);
    for (const [dx, dy, rx, ry] of lobes) disc(l, Math.round(cx + dx - 1), Math.round(cy + dy - 1), rx * 0.7, ry * 0.65, M[2]);
    let i = 0;
    for (const [dx, dy, rx, ry] of lobes) {
      const s = i++ % 2 ? sway : 0, x = Math.round(cx + dx - rx * 0.35) + s, y = Math.round(cy + dy - ry * 0.45);
      for (const [a, c] of [[0,0],[1,0],[0,1],[-2,2],[3,-1],[4,1]]) set(l, x + a, y + c, M[3]);
      set(l, x, y - 1, M[4]); set(l, x + 1, y - 1, M[4]);
    }
  });
}

// ---------- Mái đầu hồi: mặt tam giác hướng ra trước, hai mái dốc chạy lùi ra sau ----------
const CX = 96, APEX = 14, HALF = 58, DEPTH = 12, TH = 7;
const front = (x) => APEX + (Math.floor(Math.abs(x + 0.5 - CX)) >> 1); // bậc 2:1, pixel đều
function roof(b) {
  const R = C.roof, W1 = C.wood, cl = (v) => R[Math.max(0, Math.min(5, v))];
  thing(b, R[0], (l) => {
    for (let x = CX - HALF; x < CX + HALF; x++) {
      const left = x < CX, f = front(x), d = Math.abs(x + 0.5 - CX) | 0;
      // mặt mái: ngói vảy to 9x7, mép dưới bo tròn, chạy song song mép đầu hồi
      for (let y = f - DEPTH; y < f; y++) {
        const k = f - 1 - y, base = left ? 3 : 2;
        const row = (k / 7) | 0, u = (d + (row % 2) * 5) % 9;
        const v = (k % 7) - [3, 1, 0, 0, 0, 0, 0, 1, 3][u];
        let t = v < 0 ? base - 1 : v === 0 ? base - 3 : v === 1 ? base + 1 : base;
        if (v >= 2 && u === 0) t = base - 2;           // khe giữa hai viên
        set(l, x, y, cl(t));
      }
      set(l, x, f - DEPTH, R[left ? 5 : 4]);                           // mép sau bắt sáng
      // độ dày mái ở đầu hồi: diềm ngói + ván gỗ
      set(l, x, f, R[5]); set(l, x, f + 1, R[left ? 4 : 3]);
      set(l, x, f + 2, R[1]); set(l, x, f + 3, R[0]);
      set(l, x, f + 4, W1[left ? 5 : 4]); set(l, x, f + 5, W1[3]); set(l, x, f + 6, W1[1]);
    }
    // nóc chạy thẳng ra sau: từng viên ngói úp
    for (let y = APEX - DEPTH - 1; y < APEX + 2; y++) {
      const v = (y - APEX + DEPTH + 1) % 5;
      for (let i = -3; i < 3; i++) set(l, CX + i, y, R[v === 4 ? 1 : i < -1 ? 5 : i < 1 ? 4 : 2]);
      set(l, CX - 4, y, R[1]); set(l, CX + 3, y, R[0]);
    }
    // chân mái hai bên
    for (const x of [CX - HALF, CX + HALF - 1]) box(l, x, front(x) - DEPTH, 1, DEPTH + TH, R[1]);
  });
}
function chimney(b) {
  const R = C.pot, S = C.stone;
  for (let y = 18; y < 29; y++) for (let x = 139; x < 143; x++) shade(b, x, y, 1);
  thing(b, C.roof[0], (l) => {
    for (let x = 129; x < 139; x++) {
      const bot = 25 + ((x - 129) >> 1);
      for (let y = 9; y < bot; y++) set(l, x, y, y % 4 === 0 || (x + ((y / 4) | 0) * 4) % 8 === 0 ? R[1] : R[x < 133 ? 3 : 2]);
    }
    box(l, 127, 5, 14, 5, S[4]); box(l, 127, 5, 14, 1, S[5]); box(l, 127, 9, 14, 1, S[2]);
    box(l, 130, 6, 8, 2, S[0]);
  });
}

// ---------- Mặt tiền ----------
const WX0 = 54, WX1 = 138, FY = 76;
function wall(b) {
  const D = C.wood, S = C.stone, A = C.wall;
  thing(b, D[0], (l) => {
    for (let x = WX0; x < WX1; x++) {
      const top = front(x) + 4, u = (x - WX0) % 6;
      for (let y = top; y < 72; y++) set(l, x, y, u === 0 ? A[2] : u === 1 ? A[4] : A[3]);
      for (let y = front(x) + TH; y < front(x) + TH + 3; y++) set(l, x, y, mul(at(l, x, y), ...SHADE[y < front(x) + TH + 2 ? 2 : 1]));
    }
    for (const x of [WX0, WX1 - 4]) { box(l, x, 43, 4, 29, D[2]); box(l, x, 43, 1, 29, D[4]); box(l, x + 3, 43, 1, 29, D[1]); }
    box(l, WX0, 72, WX1 - WX0, 4, S[2]); box(l, WX0, 72, WX1 - WX0, 1, S[4]);
    for (let x = WX0 + 5; x < WX1; x += 9) box(l, x, 73, 1, 3, S[1]);
  });
}
function attic(b, k) {
  const D = C.wood;
  thing(b, D[0], (l) => {
    box(l, 87, 23, 18, 11, D[3]); box(l, 87, 23, 18, 1, D[5]);
    glass(l, 89, 25, 14, 8, k);
    box(l, 95, 25, 2, 8, D[3]);
  });
}
// cửa sổ: nội thất ấm, độ sáng theo k (0..1)
function glass(l, x0, y0, w, h, k) {
  const A = C.amber;
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const d = Math.hypot((x - x0 - w / 2) / (w * 0.75), (y - y0 - 2) / (h * 1.05));
    set(l, x, y, A[2 + P.band(P.clamp(1.15 - d + k), 3, x, y, 0.2)]);
  }
}
function win(b, x0, k, mirror) {
  const D = C.wood, A = C.amber, w = 20, y0 = 60, h = 11;
  thing(b, D[0], (l) => {
    box(l, x0 - 1, y0 - 1, w + 2, h + 2, D[3]);
    glass(l, x0, y0, w, h, k);
    const lx = x0 + (mirror ? 14 : 5);
    box(l, lx, y0, 1, 3, D[1]); box(l, lx - 1, y0 + 3, 3, 1, D[1]); set(l, lx, y0 + 4, C.cream[5]);
    box(l, x0, y0 + 8, w, 3, D[2]); box(l, x0, y0 + 8, w, 1, D[4]);
    box(l, x0 + (mirror ? 3 : 13), y0 + 5, 4, 3, D[1]);
    for (const [dx, c] of [[0, C.cup[4]], [3, C.moss[4]]]) box(l, x0 + (mirror ? 12 : 3) + dx, y0 + 6, 2, 2, c);
    box(l, x0 + w / 2 - 1, y0, 1, h, D[3]);
    for (let i = 0; i < 4; i++) set(l, x0 + 1 + i, y0 + 6 - i, A[5]);
    box(l, x0 - 2, y0 + h + 1, w + 4, 1, D[4]);
  });
}
function door(b, k) {
  const D = C.wood;
  thing(b, D[0], (l) => {
    box(l, 85, 57, 22, 19, D[4]); box(l, 87, 59, 18, 17, D[2]); box(l, 87, 59, 1, 17, D[3]);
    glass(l, 89, 61, 14, 9, k);
    box(l, 95, 61, 2, 9, D[2]); box(l, 89, 65, 14, 1, D[2]);
    box(l, 89, 72, 14, 3, D[1]); box(l, 89, 72, 14, 1, D[3]);
    box(l, 102, 70, 2, 2, C.amber[4]);
  });
  thing(b, C.stone[0], (l) => { box(l, 83, 76, 26, 3, C.stone[3]); box(l, 83, 76, 26, 1, C.stone[5]); });
}
function awning(b) {
  const M = C.moss, K = C.cream, x0 = 56, x1 = 136, y0 = 49;
  for (let y = 56; y < 65; y++) for (let x = WX0; x < WX1; x++) shade(b, x, y, P.band(P.clamp((64 - y) / 4), 3, x, y, 0.25));
  thing(b, M[0], (l) => {
    for (let x = x0; x < x1; x++) {
      const green = (((x - x0) / 8) | 0) % 2 === 0, R = green ? M : K, u = (x - x0) % 8, base = green ? 3 : 4;
      for (let y = y0; y < y0 + 7; y++) {
        const edge = y < y0 + 3 && (x < x0 + 3 - (y - y0) || x >= x1 - 3 + (y - y0));
        if (edge) continue;
        let t = base - (y === y0 ? 2 : y < y0 + 2 ? 1 : 0) + (y === y0 + 5 ? 1 : 0) - (y === y0 + 6 ? 1 : 0) - (u === 7 ? 1 : 0);
        set(l, x, y, R[Math.max(0, Math.min(5, t))]);
      }
      const depth = [1, 2, 3, 3, 3, 3, 2, 1][u];
      for (let d = 0; d < depth; d++) set(l, x, y0 + 7 + d, R[(green ? 2 : 3) - (u === 7 ? 1 : 0)]);
    }
  });
}
function sign(b) {
  const D = C.wood, K = C.cream[5];
  for (let x = 80; x < 114; x++) shade(b, x, 47, 2);
  thing(b, D[0], (l) => {
    box(l, 79, 37, 34, 9, D[3]); box(l, 79, 37, 34, 1, D[5]); box(l, 79, 45, 34, 1, D[2]);
    box(l, 83, 41, 5, 3, K); box(l, 88, 41, 1, 2, K); box(l, 82, 44, 7, 1, C.cream[3]);
    set(l, 84, 39, C.cream[3]); set(l, 86, 38, C.cream[3]);
    P.text(l, 93, 39, "CAFE", K);
  });
}

// ---------- Đồ ngoài trời ----------
// bàn tròn phủ khăn; base = hàng sàn nơi chân bàn chạm
function table(b, cx, base, cloth) {
  const R = cloth, K = C.cream, U = C.cup, top = base - 9;
  shadeEllipse(b, cx + 2, base + 1, 10, 2.5);
  thing(b, R[0], (l) => {
    for (let x = cx - 7; x <= cx + 7; x++) {
      const e = Math.sqrt(1 - ((x - cx) / 7.5) ** 2), y1 = Math.round(base - 4 + 4 * e), fold = (x - cx + 8) % 5;
      for (let y = top; y <= y1; y++) set(l, x, y, R[fold === 0 ? 1 : fold === 2 ? 3 : 2]);
      set(l, x, y1 - 1, K[3]);
    }
    disc(l, cx, top, 7, 3, R[4]);
    disc(l, cx, top, 5, 2, R[3]);
  });
  shade(b, cx + 2, top + 1, 1); shade(b, cx + 3, top + 1, 1);
  thing(b, R[0], (l) => {
    const x = cx - 2, y = top - 3;
    box(l, x, y, 4, 4, U[4]); box(l, x, y, 1, 4, U[5]); box(l, x + 3, y + 1, 1, 3, U[2]);
    box(l, x + 1, y, 2, 1, C.wood[1]);
    set(l, x + 4, y + 1, U[4]); set(l, x + 4, y + 2, U[3]);
  });
}
// ghế nhìn nghiêng: tựa lưng đứng, mặt ngồi ngang, hai chân. dir = -1 lưng bên trái
function chair(b, cx, base, dir) {
  const A = C.wall;
  const x = (i) => (dir < 0 ? cx + i : cx - i);   // i = 0 là mép lưng ghế
  shadeEllipse(b, x(4), base + 1, 6, 2);
  thing(b, C.wood[0], (l) => {
    const px = (i, y, h, c) => box(l, x(i), y, 1, h, c);
    for (let i = 0; i < 9; i++) {
      px(i, base - 8, 1, A[5]); px(i, base - 7, 1, A[4]); px(i, base - 6, 2, A[2]); // mặt ngồi
    }
    px(0, base - 18, 18, A[3]); px(1, base - 18, 18, A[2]);                          // lưng + chân sau
    px(0, base - 19, 1, A[5]); px(1, base - 19, 1, A[4]);
    px(7, base - 4, 4, A[3]); px(8, base - 4, 4, A[2]);                              // chân trước
  });
}
function seating(b, cx, base, cloth) {
  chair(b, cx - 17, base - 1, -1);
  chair(b, cx + 17, base - 1, 1);
  table(b, cx, base, cloth);
}

// chậu cây: lá mọc thành từng chiếc, ngọn đung đưa 1px
function plant(b, cx, base, size, sway, flower) {
  const R = C.pot, M = C.moss, h = size > 1 ? 8 : 6, w = size > 1 ? 9 : 7, half = w >> 1;
  shadeEllipse(b, cx + 2, base + 1, half + 4, 2.5);
  thing(b, R[0], (l) => {
    for (let i = 0; i < h; i++) {
      const s = i > h - 3 ? 1 : 0;
      box(l, cx - half + s, base - h + i, w - 2 * s, 1, R[2]);
      box(l, cx - half + s, base - h + i, 2, 1, R[3]);
      box(l, cx + half - s - 1, base - h + i, 2, 1, R[1]);
    }
    box(l, cx - half - 1, base - h - 1, w + 2, 2, R[3]);
    box(l, cx - half - 1, base - h - 1, w + 2, 1, R[5]);
  });
  const top = base - h - 1;
  const leaves = size > 1
    ? [[-6,-4,2],[5,-5,2],[-4,-9,3],[4,-10,3],[0,-12,4],[-2,-6,3],[3,-4,3],[-5,-1,2],[5,-1,2],[0,-5,4]]
    : [[-4,-3,2],[4,-4,2],[-2,-7,3],[2,-8,4],[0,-3,3],[-3,-1,2],[3,-1,2]];
  thing(b, M[0], (l) => {
    leaves.forEach(([dx, dy, tone], i) => {
      const s = dy < -4 && i % 2 ? sway : dy < -8 ? sway : 0;
      const x = cx + dx + s, y = top + dy;
      // cuống + phiến lá
      const n = 4;
      for (let k = 1; k < n; k++) set(l, Math.round(cx + (x - cx) * k / n), Math.round(top + (y - top) * k / n), M[1]);
      box(l, x - 1, y, 4, 2, M[tone]); box(l, x, y - 1, 2, 1, M[Math.min(5, tone + 1)]); box(l, x, y + 2, 2, 1, M[tone - 1]);
    });
    if (flower) for (const [dx, dy] of [[-3,-6],[3,-8],[1,-3]]) {
      box(l, cx + dx, top + dy, 2, 2, C.pot[4]); set(l, cx + dx, top + dy, C.pot[5]);
    }
  });
}

// ---------- Ánh sáng hắt xuống vỉa hè ----------
function glow(b, cx, half, spread, depth, k) {
  const y0 = 79;
  for (let y = y0; y < y0 + depth && y < DY1; y++) {
    const u = (y - y0) / depth, hw = half + spread * u;
    for (let x = Math.floor(cx - hw); x <= cx + hw; x++) {
      const side = P.clamp((hw - Math.abs(x - cx)) / (hw * 0.45));
      const lv = P.band((1 - u) * (0.35 + 0.65 * side) * k * P.clamp(side * 3), 4, x, y, 0.35);
      if (!lv) continue;
      const c = P.unpack(at(b, x, y)), a = lv * 0.15;
      set(b, x, y, P.col(P.mix(c, [Math.min(255, c[0] * 1.5), Math.min(255, c[1] * 1.22), c[2] * 0.72], a * 2.1)));
    }
  }
}

// ---------- Khói ----------
function mixAt(b, x, y, col, a) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  set(b, x, y, P.col(P.mix(P.unpack(at(b, x, y)), col, a)));
}
function chimneySmoke(b, f) {
  const n = 6;
  for (let i = 0; i < n; i++) {
    const u = ((f + (i * T) / n) % T) / T;           // tuổi 0..1, sống 6 giây
    const x = 133.5 + 14 * u * u + 1.6 * Math.sin(TAU * (u * 1.5)), y = 4 - 4 * u;
    const r = 1.6 + 2.8 * u, a = 0.9 * Math.min(1, u * 6) * (1 - u * u);
    for (let py = Math.floor(y - r); py <= y + r; py++) for (let px = Math.floor(x - r); px <= x + r; px++) {
      const d = Math.hypot(px - x, py - y) / r;
      if (d <= 1) mixAt(b, px, py, [232, 226, 236], a * (d < 0.6 ? 1 : 0.55));
    }
  }
}
function steam(b, cx, y0, f, phase) {
  for (let i = 0; i < 8; i++) {
    const u = i / 8;
    const x = Math.round(cx + Math.sin(TAU * (u * 1.3 - f / 24 + phase)) * (0.4 + 1.4 * u));
    // cụm hơi đi lên: 2 nhịp mỗi giây vòng lặp
    const puff = 0.6 + 0.4 * Math.sin(TAU * (i / 8 - f / 16 + phase));
    mixAt(b, x, y0 - i, [255, 252, 244], Math.min(0.95, 1.3 * (1 - u)) * puff);
    if (i > 2 && i < 8) mixAt(b, x + 1, y0 - i, [255, 250, 240], 0.45 * (1 - u) * puff);
  }
}

// ---------- Ghép cảnh ----------
function draw(b, frame) {
  const f = ((frame % T) + T) % T, p = f / T;
  // nhấp nháy nhẹ, lặp kín
  const k = 0.035 * Math.sin(TAU * 3 * p) + 0.025 * Math.sin(TAU * 7 * p + 1.3);
  const sway = Math.round(0.8 * Math.sin(TAU * 2 * p));
  const sway2 = Math.round(0.8 * Math.sin(TAU * 2 * p + 2.1));

  ground(b);
  bush(b, 17, 30, 11, sway); bush(b, 175, 28, 11, sway2);
  bush(b, 26, 10, 8, sway2); bush(b, 167, 10, 7, sway);
  fence(b, 4, 54, 52); fence(b, 138, 189, 52);
  for (let y = 50; y < 76; y++) for (let x = WX1; x < WX1 + 6; x++) shade(b, x, y, x < WX1 + 4 ? 2 : 1);
  wall(b);
  attic(b, k);
  win(b, 60, k, false); win(b, 112, k * 0.8, true);
  door(b, k * 1.2);
  for (let y = FY; y < FY + 3; y++) for (let x = WX0; x < WX1 + 5; x++) if (x < 83 || x >= 109) shade(b, x, y, y < FY + 2 ? 2 : 1);
  const lit = 1 + k * 2.2;
  glow(b, 96, 11, 10, 22, lit * 0.62);
  glow(b, 70, 11, 4, 9, lit * 0.6);
  glow(b, 122, 11, 4, 9, lit * 0.6);
  awning(b);
  sign(b);
  roof(b);
  chimney(b);
  sideFence(b, 3); sideFence(b, 188);
  lamp(b, 48, 82, k); lamp(b, 144, 82, -k);

  // [x bàn, hàng sàn, màu khăn, khách trái, khách phải]
  const G = (shirt, hair, phase, long) => ({ shirt, hair, phase, long });
  const tables = [
    [26, 84, C.pot, G(0, 1, 0, true), null], [166, 84, C.moss, null, G(2, 0, 20, false)],
    [24, 106, C.moss, G(1, 2, 31, false), G(3, 3, 7, true)], [68, 106, C.pot, G(2, 3, 40, false), null],
    [124, 106, C.moss, null, G(4, 1, 12, true)], [168, 106, C.pot, G(3, 0, 25, false), G(0, 2, 36, true)],
  ];
  const sit = ([cx, base, cloth, gl, gr], i) => {
    seating(b, cx, base, cloth);
    if (gl) guest(b, cx - 17, base - 1, -1, gl, f);
    if (gr) guest(b, cx + 17, base - 1, 1, gr, f);
    steam(b, cx, base - 13, f, i * 0.17);
  };
  tables.slice(0, 2).forEach(sit);
  waiter(b, f);
  tables.slice(2).forEach((t, i) => sit(t, i + 2));

  fence(b, 3, 82, 109); fence(b, 111, 190, 109);
  gatePost(b, 82); gatePost(b, 108);
  plant(b, 75, 121, 1, sway, true); plant(b, 118, 121, 1, sway2, true);
  chimneySmoke(b, f);
  return b;
}

const api = { W, H, T, DELAY, draw };
if (typeof module !== "undefined") module.exports = api;
else root.Cafe = api;
})(typeof require !== "undefined" ? require("./pixel.js") : globalThis.P, typeof globalThis !== "undefined" ? globalThis : this);
