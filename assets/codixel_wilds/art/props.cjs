// Đồ mới của vùng rừng núi, dùng lại được ở map khác: node props.cjs -> *.png cạnh file này.
'use strict';
const path = require('path');
const L = require('../../codixel_shared/kit.cjs');
const { P, H, R, kit, WOOD, STONE, MOSS, GLOW, ROOF, hash } = L, { hex } = H;
const INK = H.INK;

const BARK = WOOD.walnut, LEAF = R('#173832', '#1f4a34', '#2f6b38', '#4a8a3a', '#6faa44', '#a6cc58');
const CANVAS = R('#4a3040', '#7a5a48', '#a88a62', '#ccb080', '#e6d0a0', '#f8ecc4');
const ROPE = R('#3a2230', '#6a4a2c', '#98743c', '#c49c54', '#dcbc74', '#f0d89c');

// bóng thêm sau khi viền, để bóng không bị viền bao
const out = (K, name) => {
  const o = P.selout(K.b, INK, INK);
  for (const [cx, cy, rx, ry] of K.shadows || [])
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
      const i = (cy + y + 1) * o.w + cx + x + 1;
      if ((x / rx) ** 2 + (y / ry) ** 2 <= 1 && !(o.px[i] >>> 24)) o.px[i] = P.rgb(30, 40, 80) & 0x00ffffff | (80 << 24) >>> 0;
    }
  const t = P.trim(o);
  P.save(t, path.join(__dirname, name + '.png'));
  console.log(name, t.w, t.h, P.colorCount(t).length, 'màu');
};
const shadow = (K, cx, cy, rx, ry) => (K.shadows ||= []).push([cx, cy, rx, ry]);
// tảng đá: khối méo, mặt trên sáng, rêu phủ đỉnh
function rock(K, cx, cy, rx, ry, seed, moss = 0.5) {
  for (let y = -ry; y <= ry; y++) for (let x = -rx - 3; x <= rx + 3; x++) {
    const wob = 1 + (P.noise((x + seed) / 7, (y + seed) / 6, seed) - 0.5) * 0.45;
    const d = (x / rx) ** 2 + (y / ry) ** 2;
    if (d > wob) continue;
    const top = y < -ry * 0.25 + (P.noise(x / 9, 1, seed) - 0.5) * 7;       // ranh mặt trên / mặt trước
    let v = top ? 4.1 - (x / rx) * 0.8 : 2.2 - (x / rx) * 1.1 - y / ry * 0.9;
    if (P.noise(x / 4, y / 3, seed + 3) > 0.68) v -= 0.8;
    let c = K.bd(STONE, v, cx + x, cy + y);
    if (y < -ry * 0.45 && P.noise(x / 6, y / 4, seed + 7) > 1 - moss) c = K.bd(MOSS, 2.4 - x / rx + (hash(x, y) - 0.5), cx + x, cy + y);
    K.px(cx + x, cy + y, c);
  }
}

// ---- cây cổ thụ ----
{
  const W = 184, HH = 196, K = kit(W, HH), cx = 92;
  shadow(K, cx, 184, 62, 11);
  // thân loe rễ
  for (let y = 84; y <= 188; y++) {
    const u = (y - 84) / 104, half = Math.round(17 + Math.pow(u, 5) * 26 + Math.sin(y / 11) * 2);
    for (let x = -half; x <= half; x++) {
      const t = x / half, groove = P.noise((x + Math.sin(y / 17) * 3) / 3.2, y / 22, 5);
      let v = 3 - t * 2 + (groove > 0.62 ? -1.4 : groove < 0.34 ? 0.8 : 0);
      if (y > 172 && Math.abs(Math.sin((x + 3) / 9)) < 0.3 && Math.abs(x) > 8) continue;   // khe giữa các rễ
      K.px(cx + x, y, K.bd(BARK, v, cx + x, y));
    }
  }
  // hốc cây
  for (let y = -13; y <= 14; y++) for (let x = -8; x <= 8; x++) {
    const d = (x / 8) ** 2 + (y / 14) ** 2;
    if (d <= 1) K.px(cx + x - 2, 150 + y, d > 0.62 ? BARK[x < 0 ? 4 : 1] : BARK[0]);
  }
  for (const [x0, y0, x1, y1, t] of [[82, 104, 42, 76, 11], [100, 100, 144, 70, 11], [90, 92, 74, 46, 9], [98, 94, 120, 44, 8]])
    K.line(x0, y0, x1, y1, BARK[1], t);
  // tán: nhiều cụm lá chồng nhau, cụm dưới vẽ trước
  const clumps = [[40, 92, 30], [146, 88, 30], [92, 96, 34], [58, 64, 36], [128, 62, 36], [32, 62, 26], [156, 60, 24], [92, 58, 40], [70, 34, 32], [114, 32, 32], [92, 24, 26]];
  clumps.forEach(([x, y, r], i) => {
    for (let j = -r; j <= r; j++) for (let k = -r - 4; k <= r + 4; k++) {
      const d = (k / r) ** 2 + (j / (r * 0.72)) ** 2;
      if (d > 0.72 + P.noise((x + k) / 5, (y + j) / 5, i) * 0.6) continue;
      const leaf = P.noise((x + k) / 2.3, (y + j) / 2.3, i + 40);
      const v = 2.7 - (k / r) * 0.9 - (j / r) * 1.7 + (leaf > 0.63 ? 1 : leaf < 0.33 ? -1 : 0) - (y > 80 ? 0.6 : 0);
      K.px(x + k, y + j, K.bd(LEAF, v, x + k, y + j));
    }
  });
  // dây leo rủ
  for (const [x, y, n] of [[38, 100, 30], [60, 108, 20], [128, 106, 26], [150, 96, 34]])
    for (let j = 0; j < n; j++) { const sx = x + Math.round(Math.sin(j / 5)); K.px(sx, y + j, MOSS[j % 5 < 2 ? 3 : 2]); if (j % 6 === 3) K.box(sx + 1, y + j, 2, 2, MOSS[3]); }
  for (let k = 0; k < 90; k++) { const x = cx - 34 + hash(k, 1) * 68, y = 170 + hash(k, 2) * 18; K.box(x, y, 2, 1, MOSS[2 + (k % 3)]); }
  out(K, 'prop_giant_tree');
}

// ---- tảng đá lớn ----
for (const [name, W, HH, rx, ry, seed] of [['prop_boulder_0', 62, 50, 27, 20, 4], ['prop_boulder_1', 44, 36, 18, 14, 11]]) {
  const K = kit(W, HH), cx = W >> 1;
  shadow(K, cx, HH - 7, rx, 6);
  rock(K, cx, HH - ry - 4, rx, ry, seed);
  for (let k = 0; k < 14; k++) { const x = cx - rx + hash(k, seed) * rx * 2, y = HH - 6 + hash(k, seed + 1) * 3; K.box(x, y - 2, 1, 3, MOSS[2]); K.box(x + 1, y - 1, 1, 2, MOSS[3]); }
  out(K, name);
}

// ---- khúc gỗ đổ ----
{
  const K = kit(86, 34);
  shadow(K, 44, 27, 40, 5);
  for (let y = 0; y < 19; y++) for (let x = 0; x < 68; x++) {
    const bend = Math.round(Math.sin(x / 22) * 1.5), v = y < 7 ? 4.4 - y * 0.15 : 3.2 - (y - 6) * 0.22;
    const g = P.noise(x / 14, y / 2.2, 8);
    K.px(x + 6, y + 8 + bend, K.bd(BARK, v + (g > 0.62 ? -1.2 : g < 0.36 ? 0.7 : 0), x, y));
    if (y < 5 && P.noise(x / 7, y / 3, 21) > 0.58) K.px(x + 6, y + 8 + bend, K.bd(MOSS, 3 - y * 0.3, x, y));
  }
  for (let y = -10; y <= 9; y++) for (let x = -7; x <= 7; x++) {     // mặt cắt có vòng gỗ
    const d = Math.hypot(x / 7.2, y / 9.6);
    if (d <= 1) K.px(74 + x, 18 + y, d > 0.82 ? BARK[1] : WOOD.birch[Math.floor(d * 7) % 2 ? 3 : 4]);
  }
  for (const [x, y] of [[20, 8], [23, 6], [46, 9]]) { K.box(x, y - 2, 6, 3, ROOF.red[4]); K.px(x + 1, y - 2, hex('#fdf6e4')); K.box(x + 2, y + 1, 2, 2, CANVAS[4]); }
  out(K, 'prop_fallen_log');
}

// ---- lều trại và lửa trại ----
{
  const K = kit(78, 62), cx = 39;
  shadow(K, cx, 54, 36, 7);
  // hai mái vải chạy lùi về phía bắc, cửa lều quay ra trước
  for (const side of [-1, 1]) for (let i = 0; i <= 31; i++) {
    const x = cx + side * i, front = 16 + Math.round(40 * i / 31);
    for (let y = front - 14; y <= front; y++) {
      let v = (side < 0 ? 4.1 : 2.6) - (front - y) / 22;
      if ((front - y) === 7 || i % 11 === 10) v -= 0.9;
      K.px(x, y, K.bd(CANVAS, v, x, y));
    }
  }
  K.poly([[cx, 18], [cx - 28, 56], [cx + 28, 56]], (x, y) => K.bd(CANVAS, 3.4 - (x - cx) / 22, x, y));
  K.poly([[cx, 24], [cx - 13, 56], [cx + 13, 56]], WOOD.walnut[0]);
  K.poly([[cx, 24], [cx - 13, 56], [cx - 5, 56]], CANVAS[2]);
  K.line(cx, 2, cx, 20, WOOD.walnut[3], 2);
  K.box(cx + 2, 3, 9, 5, ROOF.red[3]); K.box(cx + 2, 3, 9, 1, ROOF.red[4]);
  for (const s of [-1, 1]) K.line(cx + s * 30, 50, cx + s * 37, 58, ROPE[3], 1);
  out(K, 'prop_tent');
}
{
  const K = kit(34, 32), cx = 17;
  shadow(K, cx, 24, 15, 6);
  for (let a = 0; a < 9; a++) { const t = a / 9 * Math.PI * 2; K.ball(Math.round(cx + Math.cos(t) * 12), Math.round(23 + Math.sin(t) * 5), 4, 3, STONE, 3.2); }
  K.line(cx - 8, 25, cx + 7, 19, WOOD.cedar[3], 3); K.line(cx - 7, 19, cx + 8, 25, WOOD.cedar[2], 3);
  K.poly([[cx - 6, 21], [cx - 3, 10], [cx - 1, 15], [cx + 1, 4], [cx + 5, 14], [cx + 7, 11], [cx + 6, 21]], GLOW[2]);
  K.poly([[cx - 3, 21], [cx - 1, 13], [cx + 1, 16], [cx + 2, 10], [cx + 4, 21]], GLOW[4]);
  K.box(cx - 1, 17, 3, 4, GLOW[5]);
  out(K, 'prop_campfire');
}

// ---- cầu gỗ ngang: sàn + lan can xa, lan can gần tách riêng để người đi ở giữa ----
{
  const W = 112, deck = kit(W, 62), rail = kit(W, 30);
  const posts = [2, 28, 54, 80, 106];
  const drawRail = (K, base) => {
    for (const x of posts) { K.box(x, base - 18, 5, 18, WOOD.cedar[2]); K.box(x, base - 18, 2, 18, WOOD.cedar[4]); K.box(x - 1, base - 20, 7, 3, WOOD.cedar[5]); }
    for (const y of [base - 15, base - 8]) { K.box(3, y, W - 6, 3, WOOD.cedar[3]); K.box(3, y, W - 6, 1, WOOD.cedar[5]); }
  };
  for (let x = 0; x < W; x++) {
    const plank = x % 8;
    for (let y = 20; y < 52; y++) {
      let v = 4 - (plank === 0 ? 2.4 : plank === 1 ? -0.6 : 0) + (hash(x >> 3, 3) - 0.5) * 1.2 - (y > 48 ? 1 : 0);
      if (P.noise(x / 3, y / 9, 6) > 0.68) v -= 0.7;
      deck.px(x, y, deck.bd(WOOD.honey, v, x, y));
    }
    for (let y = 52; y < 59; y++) deck.px(x, y, deck.bd(WOOD.walnut, y === 52 ? 4 : 2.4 - (y - 53) * 0.3, x, y));
  }
  for (const x of [8, 96]) { deck.box(x, 58, 8, 4, WOOD.walnut[1]); deck.box(x, 58, 2, 4, WOOD.walnut[3]); }
  drawRail(deck, 24);
  drawRail(rail, 28);
  out(deck, 'prop_wood_bridge');
  out(rail, 'prop_wood_bridge_rail');
}

// ---- cầu treo qua vực (ngang, võng giữa) ----
{
  const W = 208, deck = kit(W, 76), rail = kit(W, 52), sag = x => Math.round(Math.sin(Math.PI * x / (W - 1)) * 9);
  const ropes = (K, base) => {
    for (let x = 0; x < W; x++) {
      const y = base + sag(x);
      for (const h of [20, 19]) K.px(x, y - h, ROPE[h === 20 ? 4 : 2]);
      K.px(x, y - 8, ROPE[3]);
      if (x % 13 === 6) K.line(x, y - 19, x, y, ROPE[2], 1);
    }
    for (const x of [0, W - 7]) { K.box(x, base - 30, 7, 32, WOOD.cedar[2]); K.box(x, base - 30, 2, 32, WOOD.cedar[4]); K.box(x, base - 33, 7, 4, WOOD.cedar[5]); K.box(x, base - 22, 7, 3, ROPE[3]); }
  };
  for (let x = 4; x < W - 4; x++) {
    if (x % 9 === 0) continue;                                   // khe giữa hai ván thấy vực
    for (let y = 34; y < 58; y++) deck.px(x, y + sag(x), deck.bd(WOOD.honey, 3.8 + (hash((x / 9) | 0, 9) - 0.5) * 1.8 - (y > 54 ? 1.2 : 0) + (x % 9 === 1 ? 0.8 : 0), x, y));
    for (let y = 58; y < 62; y++) deck.px(x, y + sag(x), WOOD.walnut[y === 58 ? 4 : 1]);
  }
  ropes(deck, 35);
  ropes(rail, 36);
  out(deck, 'prop_rope_bridge');
  out(rail, 'prop_rope_bridge_rail');
}

// ---- miếu núi: mái sâu nhìn từ trên, cửa gỗ đỏ ----
{
  const K = kit(116, 112);
  const { px, box, bd } = K;
  shadow(K, 58, 103, 52, 8);
  box(20, 94, 76, 9, STONE[3]); box(20, 94, 76, 3, STONE[5]);
  box(34, 102, 48, 7, STONE[2]); box(34, 102, 48, 2, STONE[4]);
  for (let y = 62; y < 94; y++) for (let x = 26; x < 90; x++) px(x, y, bd(WOOD.honey, (x % 8 === 0 ? 1.6 : 3.2) - (y < 68 ? 1.6 : 0), x, y));
  for (const x of [26, 45, 68, 86]) { box(x, 62, 4, 32, WOOD.lacquer[3]); box(x, 62, 1, 32, WOOD.lacquer[5]); }
  box(49, 68, 19, 26, WOOD.walnut[0]); box(51, 70, 7, 24, WOOD.lacquer[2]); box(59, 70, 7, 24, WOOD.lacquer[2]);
  box(56, 80, 2, 3, GLOW[4]); box(59, 80, 2, 3, GLOW[4]);
  for (const x of [32, 72]) { box(x, 72, 12, 10, WOOD.walnut[1]); box(x + 2, 74, 8, 6, GLOW[3]); box(x + 6, 74, 1, 6, WOOD.walnut[1]); }
  K.roof({ ridge: 8, eave: 62, topHalf: 28, lowHalf: 52, lift: 7, tile: ROOF.green, ribs: 9, rafter: 3 });
  box(30, 4, 56, 6, WOOD.walnut[2]); box(30, 4, 56, 2, WOOD.walnut[4]);
  for (const x of [28, 84]) { box(x, 1, 5, 10, STONE[4]); box(x, 1, 2, 10, STONE[5]); }
  for (let x = 50; x <= 66; x++) box(x, 74 - Math.round(Math.sin((x - 50) / 16 * Math.PI) * -3), 1, 2, ROPE[4]);
  out(K, 'prop_mountain_shrine');
}

// ---- cổ thụ khổng lồ ở đỉnh núi: thân vượt khỏi mép trên map, chỉ thấy thân và rễ ----
{
  const W = 480, HH = 336, K = kit(W, HH), cx = 240, BASE = 318;
  const half = y => 112 + Math.pow(Math.max(0, (y - 120) / (BASE - 120)), 3.4) * 74 + (P.noise(y / 23, 3, 5) - 0.5) * 16;
  const bark = (x, y, t, lift = 0) => {
    // gờ vỏ chạy dọc, toè theo thân; rãnh sâu ngắt quãng
    const u = t * 15 + (P.noise(y / 31, t * 3, 9) - 0.5) * 2.4, f = u - Math.floor(u);
    let v = 3.3 - t * 1.9 + lift + (f < 0.16 ? -1.9 : f < 0.34 ? 0.9 : f > 0.84 ? -0.7 : 0);
    v += (P.noise(u * 1.7, y / 9, 12) - 0.5) * 1.3 - Math.pow(Math.abs(t), 6) * 1.4;
    return K.bd(BARK, v, x, y);
  };
  shadow(K, cx, BASE - 2, 215, 15);
  for (let y = 0; y <= BASE - 8; y++) {
    const h = half(y);
    for (let x = Math.floor(cx - h); x <= cx + h; x++) K.px(x, y, bark(x, y, (x - cx) / h));
  }
  // rễ bạnh toả ra hai bên và ra trước
  const root = (pts, w0, w1) => {
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.ceil(Math.hypot(bx - ax, by - ay));
      for (let s = 0; s <= n; s++) {
        const k = (i - 1 + s / n) / (pts.length - 1), r = (w0 + (w1 - w0) * k) / 2, x = ax + (bx - ax) * s / n, y = ay + (by - ay) * s / n;
        for (let d = -r; d <= r; d++) {
          const t = d / r;
          K.px(x + d, y, K.bd(BARK, 3.2 - t * 1.8 + (Math.abs(t) > 0.82 ? -1.2 : 0) + (P.noise((x + d) / 3, y / 8, 4) - 0.5) * 1.4, Math.round(x + d), Math.round(y)));
          if (t < 0.1 && P.noise((x + d) / 8, y / 5, 33) > 0.62) K.px(x + d, y, K.bd(MOSS, 2.6 - t, Math.round(x + d), Math.round(y)));
        }
      }
    }
  };
  root([[150, 222], [96, 272], [50, 296], [8, 312]], 46, 7);
  root([[330, 222], [386, 270], [434, 292], [474, 308]], 46, 7);
  root([[170, 254], [132, 298], [104, 322]], 34, 7);
  root([[314, 250], [350, 300], [386, 324]], 34, 7);
  root([[212, 274], [200, 308], [176, 328]], 28, 8);
  root([[272, 272], [290, 310], [316, 328]], 28, 8);
  // cửa hốc: đủ cao cho người chui vào, bên trong hắt ánh ấm
  const arch = (w, top, c) => { for (let y = top; y <= BASE - 8; y++) { const k = Math.min(1, (y - top) / 26), wd = Math.round(w * Math.sqrt(k * (2 - k))); K.box(cx - wd, y, wd * 2 + 1, 1, c); } };
  arch(31, 244, BARK[1]); arch(28, 248, BARK[4]); arch(24, 251, BARK[0]); arch(17, 262, hex('#4a2a28')); arch(11, 274, GLOW[1]); arch(6, 286, GLOW[2]);
  for (const [y, w] of [[308, 26], [314, 32]]) { K.box(cx - w, y, w * 2, 6, STONE[3]); K.box(cx - w, y, w * 2, 2, STONE[5]); }
  // dây thừng thiêng vắt ngang thân, treo giấy trắng
  for (let x = Math.floor(cx - half(208)) + 1; x < cx + half(208); x++) {
    const t = (x - cx) / half(208), y = Math.round(204 + (1 - t * t) * 14);
    for (let j = 0; j < 9; j++) K.px(x, y + j, K.bd(ROPE, 4.4 - j * 0.42 - ((x + j) % 7 < 2 ? 1.5 : 0) - t * 0.6, x, y + j));
    if ((x - cx + 300) % 44 === 22) for (let s = 0; s < 4; s++) K.box(x - 3 + (s % 2) * 4, y + 9 + s * 5, 6, 5, hex(s % 2 ? '#d8d2c4' : '#fdf9ec'));
  }
  // rêu bám từng mảng
  for (let y = 40; y < BASE - 10; y++) for (let x = cx - 190; x < cx + 190; x++) {
    const i = y * W + x;
    if (!(K.b.px[i] >>> 24) || Math.abs(x - cx) < 34 && y > 240) continue;
    const m = P.noise(x / 17, y / 26, 44) + P.noise(x / 4, y / 4, 45) * 0.25 + (cx - x) / 900 + (y - 180) / 1400;
    if (m > 0.93 && !(y > 200 && y < 232) && P.noise(x / 2.5, y / 3, 46) > 0.36) K.px(x, y, K.bd(MOSS, 1.1 - (x - cx) / 160 + (m > 1.02 ? 0.8 : 0), x, y));
  }
  // dây leo rủ và tầng lá thấp nhất ló ở mép trên
  for (const [x, n] of [[150, 96], [172, 54], [306, 72], [336, 128], [128, 62], [358, 48]])
    for (let j = 0; j < n; j++) { const sx = x + Math.round(Math.sin(j / 9 + x) * 2.4); K.box(sx, j + 20, 1, 1, MOSS[1]); if (j % 7 < 3) K.box(sx + (j % 14 < 7 ? 1 : -2), j + 20, 2, 2, MOSS[j % 3 ? 3 : 2]); }
  [[44, 4, 46], [100, -2, 52], [150, -8, 40], [196, -18, 34], [292, -16, 34], [338, -6, 42], [388, 0, 54], [444, 6, 44], [72, 26, 28], [414, 30, 30]].forEach(([x, y, r], i) => {
    for (let j = -r; j <= r; j++) for (let k = -r - 4; k <= r + 4; k++) {
      if ((k / r) ** 2 + (j / (r * 0.7)) ** 2 > 0.7 + P.noise((x + k) / 5, (y + j) / 5, i) * 0.65) continue;
      const leaf = P.noise((x + k) / 2.3, (y + j) / 2.3, i + 40);
      K.px(x + k, y + j, K.bd(LEAF, 2.4 - (k / r) * 0.8 - (j / r) * 1.5 + (leaf > 0.63 ? 1 : leaf < 0.33 ? -1 : 0), x + k, y + j));
    }
  });
  out(K, 'prop_world_tree');
}

// ---- thêm loại cây và cây bụi cho rừng dày ----
// tán gồm các cụm lá elip, cụm khai sau nằm trước
function crown(K, clumps, ramp, seed) {
  clumps.forEach(([x, y, rx, ry], i) => {
    for (let j = -ry - 3; j <= ry + 3; j++) for (let k = -rx - 3; k <= rx + 3; k++) {
      if ((k / rx) ** 2 + (j / ry) ** 2 > 0.7 + P.noise((x + k) / 4, (y + j) / 4, seed + i) * 0.65) continue;
      const leaf = P.noise((x + k) / 2.1, (y + j) / 2.1, seed + 40 + i);
      K.px(x + k, y + j, K.bd(ramp, 2.6 - (k / rx) * 0.9 - (j / ry) * 1.5 + (leaf > 0.63 ? 1 : leaf < 0.33 ? -1 : 0), x + k, y + j));
    }
  });
}
const trunk = (K, cx, y0, y1, w, ramp) => {
  for (let y = y0; y <= y1; y++) {
    const hw = w / 2 + Math.pow((y - y0) / (y1 - y0), 6) * w * 0.7;
    for (let x = -Math.round(hw); x <= hw; x++) K.px(cx + x, y, K.bd(ramp, 3.4 - x / hw * 1.8 + (P.noise((cx + x) / 2, y / 8, 3) - 0.5) * 1.3, cx + x, y));
  }
};
{ // thông cao
  const K = kit(52, 108), cx = 26;
  shadow(K, cx, 100, 19, 5);
  trunk(K, cx, 76, 101, 9, BARK);
  const DEEP = R('#10262e', '#163a3a', '#1f5044', '#2c6a4a', '#448650', '#6aa65c');
  for (let tier = 5; tier >= 0; tier--) {
    const top = 4 + tier * 12, h = 26 + tier, w = 9 + tier * 2.9;
    for (let j = 0; j < h; j++) {
      const half = w * Math.pow(j / h, 0.85) + (j % 5 < 2 ? 1.5 : -0.5);
      for (let x = -Math.round(half); x <= half; x++) {
        if (j > h - 5 && (x + tier * 3 + 40) % 7 < 3) continue;
        K.px(cx + x, top + j, K.bd(DEEP, 3 - x / w * 1.6 - (j / h) * 1.2 + (P.noise((cx + x) / 2, (top + j) / 3, 6) - 0.5) * 1.8 + (j < 7 ? 0.8 : 0), cx + x, top + j));
      }
    }
  }
  out(K, 'prop_tall_fir');
}
{ // bạch dương
  const K = kit(54, 86), cx = 27;
  shadow(K, cx, 79, 17, 4);
  const WHITE = R('#4a3c4c', '#857a82', '#b8b0ac', '#dcd5c8', '#f0ebdc', '#fffaf0');
  trunk(K, cx, 30, 80, 7, WHITE);
  for (const y of [42, 51, 56, 67, 73]) K.box(cx - 3 + (y % 3) * 2, y, 4, 2, WHITE[0]);
  crown(K, [[18, 38, 12, 10], [37, 36, 12, 11], [27, 27, 15, 13], [20, 18, 11, 10], [35, 17, 11, 10], [27, 10, 10, 8]], R('#2c4a30', '#44662c', '#66862c', '#8fa832', '#bac844', '#e2e070'), 12);
  out(K, 'prop_birch_tree');
}
{ // cây tán rộng
  const K = kit(96, 92), cx = 48;
  shadow(K, cx, 84, 32, 6);
  trunk(K, cx, 46, 85, 13, BARK);
  K.line(cx - 3, 58, cx - 20, 42, BARK[2], 5); K.line(cx + 3, 54, cx + 22, 40, BARK[1], 5);
  crown(K, [[24, 46, 20, 14], [72, 44, 21, 14], [48, 42, 22, 15], [26, 30, 19, 14], [70, 29, 19, 14], [48, 25, 25, 18], [38, 14, 15, 11], [60, 15, 15, 11]], R('#102a2e', '#17403a', '#235a3c', '#35743c', '#549440', '#88b84c'), 23);
  out(K, 'prop_broad_tree');
}
for (const [name, seed, ramp] of [['prop_fern_0', 3, LEAF], ['prop_fern_1', 8, R('#1c3a34', '#2a5436', '#42743a', '#649a3c', '#94bc48', '#c4da6a')]]) {
  const K = kit(30, 24), cx = 15;
  for (let f = 0; f < 9; f++) {
    const a = -Math.PI * (0.05 + f / 8 * 0.9), len = 10 + hash(f, seed) * 5;
    for (let s = 0; s <= len; s++) {
      const x = cx + Math.cos(a) * s, y = 20 + Math.sin(a) * s * 1.1 + (s / len) ** 2 * 6, w = Math.max(1, Math.round((1 - s / len) * 3));
      K.box(Math.round(x), Math.round(y) - (s % 2), 1, w, ramp[Math.min(5, 1 + Math.round(s / len * 3) + (Math.cos(a) < 0 ? 1 : 0))]);
    }
  }
  out(K, name);
}
{ // cụm nấm
  const K = kit(24, 20);
  for (const [x, y, r] of [[8, 9, 6], [17, 12, 4], [12, 15, 3]]) {
    K.box(x - 1, y, 3, 18 - y, CANVAS[4]); K.box(x + 1, y, 1, 18 - y, CANVAS[2]);
    for (let j = -r; j <= 1; j++) for (let i = -r; i <= r; i++) if ((i / r) ** 2 + (j / r) ** 2 <= 1) K.px(x + i, y + j, K.bd(ROOF.red, 3.4 - (i + j) / r, x + i, y + j));
    K.box(x - r + 2, y - r + 2, 2, 2, CANVAS[5]); K.box(x + 1, y - 2, 2, 1, CANVAS[5]);
  }
  out(K, 'prop_red_mushrooms');
}
