// Đồ chuồng trại: rào gỗ (rim sáng ở thành rào, bóng đổ dưới chân), cổng, máng, rơm, ổ trứng, nền đất, bóng nhà.
// Sáng từ trên-trái; dải màu tối ngả tím, sáng ngả vàng; viền màu tối của chính vật liệu, không dùng đen.
const { P } = require('../codixel_log_houses/house.cjs');
const K = require('../codixel_log_houses/parts.cjs');

const { WOOD, STONE, ROOF, INK } = K;
const R = (...c) => c.map(K.hex);
const STRAW = R('#4f2e3a', '#7c4a2e', '#aa742c', '#d09c32', '#ebc44e', '#fbe58a');
const DIRT = R('#5c3c3a', '#7a5238', '#966a40', '#ac824a', '#bf9a5c');
const WATER = R('#2c3f66', '#3c6a94', '#5a9cbc', '#8cd0d4', '#d6f6e8');
const SHADOW = [30, 40, 80], SA = 80 / 255;
const W = WOOD.honey;

const canvas = (w, h) => K.canvas(P, w, h);
function outline(b, col = W[0]) {
  const src = b.px.slice(), full = i => (src[i] >>> 24) === 255;
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
    const i = y * b.w + x;
    if (full(i)) continue;
    if ((x > 0 && full(i - 1)) || (x < b.w - 1 && full(i + 1)) || (y > 0 && full(i - b.w)) || (y < b.h - 1 && full(i + b.w))) b.dot(x, y, col);
  }
  return b;
}
// đặt hình lên trên bóng: bóng chỉ điền vào chỗ còn trống
function over(shadowFn, b) {
  const s = canvas(b.w, b.h);
  shadowFn(s);
  for (let i = 0; i < b.px.length; i++) if (!(b.px[i] >>> 24) && (s.px[i] >>> 24)) b.px[i] = s.px[i];
  return b;
}
const shade = (s, x, y) => { const i = y * s.w + x; if (x >= 0 && y >= 0 && x < s.w && y < s.h) s.px[i] = ((80 << 24) | (SHADOW[2] << 16) | (SHADOW[1] << 8) | SHADOW[0]) >>> 0; };
const shadeBox = (s, x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) shade(s, x + i, y + j); };
const shadeEll = (s, cx, cy, rx, ry) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x / rx) ** 2 + (y / ry) ** 2 <= 1) shade(s, cx + x, cy + y); };

/* ---------- rào ---------- */
// cọc đứng: đầu cọc nhìn từ trên (2 hàng sáng), thân sáng trái tối phải
function post(b, x, top, foot) {
  b.box(x, top, 4, 2, W[5]); b.box(x + 3, top + 1, 1, 1, W[4]);
  b.box(x, top + 2, 4, 1, W[2]);
  for (let y = top + 3; y <= foot; y++) { b.dot(x, y, W[4]); b.dot(x + 1, y, W[3]); b.dot(x + 2, y, W[3]); b.dot(x + 3, y, W[1]); }
  for (let y = top + 6; y < foot - 1; y += 6) b.box(x + 2, y, 1, 3, W[1]);
  b.box(x, foot, 4, 1, W[1]);
}
// thanh ngang: hàng trên cùng là rim sáng
function railH(b, x0, x1, y) { b.box(x0, y, x1 - x0, 1, W[5]); b.box(x0, y + 1, x1 - x0, 1, W[3]); b.box(x0, y + 2, x1 - x0, 1, W[1]); }
// thanh chạy vào chiều sâu (bắc-nam): thấy mặt trên, sáng bên trái
function railV(b, y0, y1) { b.box(7, y0, 1, y1 - y0, W[5]); b.box(8, y0, 1, y1 - y0, W[4]); b.box(9, y0, 1, y1 - y0, W[1]); }

function fence(dirs, tall = 0, px = 6) {
  const h = 24 + tall, b = canvas(16, h), foot = h - 4, top = 5;
  if (dirs.includes('n')) railV(b, 0, top + tall);
  if (dirs.includes('w')) { railH(b, 0, px, 9 + tall); railH(b, 0, px, 15 + tall); }
  if (dirs.includes('e')) { railH(b, px + 4, 16, 9 + tall); railH(b, px + 4, 16, 15 + tall); }
  post(b, px, top, foot);
  if (dirs.includes('s')) railV(b, 14 + tall, h);
  if (tall) { const cx = Math.max(0, Math.min(10, px - 1)); b.box(cx, top - 2, 6, 2, W[5]); b.box(cx, top, 6, 1, W[2]); b.box(cx + 2, top - 4, 2, 2, K.GLOW[4]); }
  // viền chỉ ở hai bên thanh, không chặn đầu thanh ở mép ô để mảnh nối liền
  outline(b);
  for (let y = 0; y < h; y++) for (const [x, inner, d] of [[0, 1, 'w'], [15, 14, 'e']]) if (dirs.includes(d) && (b.px[y * 16 + inner] >>> 24) === 255) b.px[y * 16 + x] = b.px[y * 16 + inner];
  return over(s => {
    shadeEll(s, px + 4, foot + 1, 5, 2);
    if (dirs.includes('w')) shadeBox(s, 0, foot, px + 2, 3);
    if (dirs.includes('e')) shadeBox(s, px + 2, foot, 14 - px, 3);
    if (dirs.includes('s')) shadeBox(s, 10, foot, 3, h - foot);
    if (dirs.includes('n')) shadeBox(s, 10, 0, 3, top + tall);
    shadeBox(s, px, foot + 3, 7, 1);
  }, b);
}

/* ---------- cổng: hai cánh khép hoặc mở vào trong sân ---------- */
function gateClosed() {
  const b = canvas(48, 24), foot = 20;
  for (const [x0, flip] of [[1, 0], [24, 1]]) {
    for (const x of [x0, x0 + 20]) { b.box(x, 8, 3, foot - 8, W[2]); b.box(x, 8, 1, foot - 8, W[4]); b.box(x, 7, 3, 1, W[5]); }
    railH(b, x0, x0 + 23, 9); railH(b, x0, x0 + 23, 16);
    for (let i = 0; i < 17; i++) { const x = x0 + 3 + i, y = flip ? 11 + Math.round(i * 4 / 16) : 15 - Math.round(i * 4 / 16); b.dot(x, y, W[4]); b.dot(x, y + 1, W[1]); }
    b.box(flip ? x0 + 19 : x0 + 1, 10, 3, 1, STONE[4]); b.box(flip ? x0 + 19 : x0 + 1, 17, 3, 1, STONE[4]);
  }
  b.box(22, 12, 4, 2, STONE[5]); b.box(22, 14, 4, 1, STONE[1]);
  return over(s => { shadeBox(s, 2, foot, 46, 3); }, outline(b));
}
function gateOpen() {
  const h = 42, b = canvas(48, h), foot = h - 4, len = 11;
  for (const [hx, dir, lit] of [[0, 1, 1], [47, -1, 0]]) {
    const at = i => ({ x: hx + dir * i, y: foot - i * 2 });
    for (let i = 0; i < len; i++) {
      const { x, y } = at(i);
      for (const off of [13, 6]) { b.dot(x, y - off, W[5]); b.dot(x, y - off + 1, W[lit ? 4 : 3]); b.dot(x, y - off + 2, W[lit ? 3 : 2]); b.dot(x, y - off + 3, W[1]); }
    }
    for (const i of [0, len - 2]) {
      for (let k = 0; k < 2; k++) {
        const { x, y } = at(i + k);
        b.box(x, y - 15, 1, 14, W[k === (lit ? 0 : 1) ? 4 : 2]); b.dot(x, y - 16, W[5]);
      }
    }
    b.box(Math.min(hx, hx + dir * 2), foot - 12, 3, 1, STONE[4]); b.box(Math.min(hx, hx + dir * 2), foot - 5, 3, 1, STONE[4]);
  }
  return over(s => {
    for (let i = 0; i < len; i++) for (const [hx, dir] of [[0, 1], [47, -1]]) shadeBox(s, hx + dir * i + 1, foot - i * 2 - 1, 2, 3);
  }, outline(b));
}

/* ---------- đồ trong chuồng ---------- */
function strawMound(b, cx, base, rx, ry, seed) {
  const inside = (x, y) => y <= base && ((x - cx) / rx) ** 2 + ((y - base) / ry) ** 2 <= 1;
  const tone = (x, y) => {
    const u = (x - cx) / rx, v = (base - y) / ry;
    let t = 3.1 - u * 1.2 + (v - 0.35) * 1.5;
    if (base - y < 3) t -= 1;
    return Math.max(1, Math.min(5, Math.round(t)));
  };
  for (let y = base - ry; y <= base; y++) for (let x = cx - rx; x <= cx + rx; x++) if (inside(x, y)) b.dot(x, y, STRAW[tone(x, y)]);
  const rnd = P.rng(seed * 97 + 5);
  for (let n = 0; n < rx * ry / 3; n++) {
    let x = cx - rx + (rnd() * (rx * 2 + 1) | 0), y = base - ry + (rnd() * (ry + 1) | 0);
    const lean = (x - cx) / rx, len = 3 + (rnd() * 3 | 0), d = rnd() < 0.55 ? -1 : 1;
    for (let i = 0; i < len; i++) {
      const px = Math.round(x + lean * i * 0.8), py = y + i;
      if (inside(px, py)) b.dot(px, py, STRAW[Math.max(1, Math.min(5, tone(px, py) + d))]);
    }
  }
}
function haystack() {
  const b = canvas(32, 30);
  strawMound(b, 16, 26, 14, 22, 3);
  for (const x of [-12, -8, -3, 6, 11]) b.dot(16 + x, 27 - (x & 1), STRAW[3]);
  b.box(6, 17, 21, 1, ROOF.red[2]); b.box(7, 16, 8, 1, ROOF.red[4]);
  b.box(15, 1, 1, 4, WOOD.walnut[2]); b.box(14, 1, 1, 2, WOOD.walnut[4]);
  return over(s => shadeEll(s, 18, 27, 13, 2), outline(b, STRAW[0]));
}
function bale() {
  const b = canvas(24, 17), rnd = P.rng(31);
  b.box(3, 2, 18, 1, STRAW[5]); b.box(2, 3, 20, 3, STRAW[4]); b.box(2, 6, 20, 7, STRAW[3]); b.box(3, 13, 18, 1, STRAW[1]);
  for (let n = 0; n < 34; n++) {
    const x = 2 + (rnd() * 18 | 0), y = 4 + (rnd() * 8 | 0), len = 2 + (rnd() * 3 | 0), t = y < 6 ? (rnd() < 0.5 ? 5 : 3) : (rnd() < 0.5 ? 4 : 2);
    b.box(x, y, Math.min(len, 22 - x), 1, STRAW[t]);
  }
  for (const x of [7, 16]) { b.box(x, 2, 1, 11, WOOD.walnut[3]); b.box(x, 2, 1, 2, WOOD.walnut[5]); }
  for (const [x, y] of [[1, 5], [1, 10], [22, 7], [22, 11], [5, 1], [12, 1], [19, 14]]) b.dot(x, y, STRAW[4]);
  return over(s => shadeBox(s, 4, 14, 19, 2), outline(b, STRAW[0]));
}
// máng cỏ: full thì chất đầy rơm, không thì chỉ còn lòng máng
function hayrack(full) {
  const b = canvas(36, 24);
  if (full) {
    strawMound(b, 18, 12, 15, 8, 7);
    for (const [x, y] of [[4, 8], [9, 3], [20, 2], [27, 4], [31, 9], [15, 4]]) { b.dot(x, y, STRAW[5]); b.dot(x + 1, y - 1, STRAW[4]); }
  } else { b.box(4, 9, 28, 2, WOOD.walnut[1]); b.box(4, 9, 28, 1, WOOD.walnut[0]); }
  b.box(2, 11, 32, 3, W[4]); b.box(2, 11, 32, 1, W[5]); b.box(2, 13, 32, 1, W[1]);
  for (let x = 4; x < 32; x += 4) { b.box(x, 14, 2, 5, W[3]); b.box(x, 14, 1, 5, W[4]); b.box(x + 2, 14, 2, 5, full ? STRAW[2] : WOOD.walnut[1]); }
  b.box(2, 18, 32, 2, W[2]); b.box(2, 18, 32, 1, W[4]);
  for (const x of [1, 32]) { b.box(x, 9, 3, 13, W[2]); b.box(x, 9, 1, 13, W[4]); b.box(x, 9, 3, 1, W[5]); }
  return over(s => shadeBox(s, 4, 20, 31, 3), outline(b));
}
// máng thóc: full thì thóc vàng đầy miệng máng, không thì thấy lòng máng tối
function feeder(full) {
  const b = canvas(26, 12);
  b.box(2, 2, 21, 3, full ? STRAW[3] : WOOD.walnut[1]);
  if (full) for (let x = 2; x < 23; x++) b.dot(x, 2 + Math.floor(K.hash(x, 1) * 3), STRAW[K.hash(x, 2) > 0.5 ? 5 : 1]);
  else b.box(2, 4, 21, 1, WOOD.walnut[2]);
  b.box(1, 5, 23, 4, W[3]); b.box(1, 5, 23, 1, W[5]); b.box(1, 8, 23, 1, W[1]);
  for (const x of [1, 22]) { b.box(x, 3, 2, 7, W[2]); b.box(x, 3, 2, 1, W[5]); }
  return over(s => shadeBox(s, 3, 9, 23, 2), outline(b));
}
function waterer() {
  const b = canvas(14, 16);
  for (let y = 0; y < 8; y++) { const half = y < 3 ? 2 + y : 4; for (let x = -half; x <= half; x++) b.dot(6 + x, 1 + y, STONE[x < -1 ? 5 : x < 2 ? 4 : 2]); }
  b.box(3, 3, 2, 2, [255, 248, 224]); b.box(5, 1, 3, 1, ROOF.red[4]);
  b.box(1, 9, 11, 2, ROOF.red[3]); b.box(1, 9, 11, 1, ROOF.red[5]); b.box(2, 11, 9, 2, ROOF.red[1]);
  b.box(3, 9, 7, 1, WATER[3]);
  return over(s => shadeEll(s, 8, 13, 6, 2), outline(b, STONE[0]));
}
function bucket() {
  const b = canvas(14, 16), w = WOOD.walnut;
  for (let y = 4; y < 13; y++) { const half = y > 10 ? 4 : 5; for (let x = -half; x <= half; x++) b.dot(6 + x, y, w[x < -2 ? 4 : x < 1 ? 3 : x < 4 ? 2 : 1]); }
  b.box(1, 6, 11, 1, STONE[4]); b.box(1, 11, 11, 1, STONE[2]);
  b.box(1, 3, 11, 2, w[5]); b.box(2, 3, 9, 2, WATER[2]); b.box(3, 3, 4, 1, WATER[4]);
  b.box(2, 1, 1, 2, STONE[3]); b.box(3, 0, 7, 1, STONE[4]); b.box(10, 1, 1, 2, STONE[2]);
  return over(s => shadeEll(s, 8, 13, 6, 2), outline(b, w[0]));
}
function egg(b, x, y) {
  b.box(x + 1, y, 2, 1, [255, 246, 220]); b.box(x, y + 1, 4, 3, [255, 246, 220]); b.box(x + 1, y + 4, 2, 1, WOOD.birch[4]);
  b.box(x + 3, y + 2, 1, 2, WOOD.birch[4]); b.dot(x + 1, y + 1, [255, 255, 244]);
}
function nest() {
  const b = canvas(20, 12);
  strawMound(b, 9, 9, 8, 6, 11);
  b.box(4, 4, 11, 3, STRAW[1]);
  for (let x = 2; x < 18; x += 2) b.dot(x, 8 + (x & 2 ? 0 : 1), STRAW[x % 6 ? 4 : 5]);
  return over(s => shadeEll(s, 10, 9, 9, 2), outline(b, STRAW[0]));
}
// một quả trứng rời, game đặt vào ổ theo số gà đã đẻ
function eggSprite() {
  const b = canvas(6, 7);
  egg(b, 1, 1);
  return outline(b, STRAW[0]);
}
// bong bóng nhắc việc nổi trên máng hoặc trên con vật; hình bên trong vẽ trong ô 7x7 từ (3, 2)
function bubble(glyph) {
  const b = canvas(13, 15), paper = [255, 248, 224];
  b.box(2, 1, 9, 11, paper); b.box(1, 2, 11, 9, paper); b.box(5, 12, 3, 1, paper); b.dot(6, 13, paper);
  glyph(b);
  return outline(b);
}
const feedGlyph = b => { b.box(5, 2, 3, 6, ROOF.red[3]); b.box(5, 2, 1, 6, ROOF.red[5]); b.box(5, 9, 3, 2, ROOF.red[2]); };
const milkGlyph = b => {
  b.box(5, 2, 3, 1, ROOF.blue[2]); b.box(5, 3, 3, 1, ROOF.blue[4]); b.box(4, 4, 5, 7, ROOF.blue[4]);
  b.box(5, 5, 3, 5, [255, 255, 255]); b.box(5, 7, 3, 2, ROOF.blue[5]);
};
const woolGlyph = b => {
  b.box(4, 3, 5, 7, ROOF.rose[3]); b.box(3, 4, 7, 5, ROOF.rose[3]); b.box(4, 3, 3, 2, ROOF.rose[5]);
  for (const [x, y] of [[4, 8], [5, 7], [6, 6], [7, 5], [8, 4], [6, 9], [7, 8], [8, 7]]) b.dot(x, y, ROOF.rose[1]);
  b.box(9, 9, 2, 1, ROOF.rose[2]);
};

// vạt rơm rải, nằm sát đất (không viền, không bóng)
function straw(seed) {
  const b = canvas(32, 16), rnd = P.rng(seed);
  for (let n = 0; n < 46; n++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd());
    const x = 16 + Math.cos(a) * r * 13, y = 8 + Math.sin(a) * r * 6, dx = rnd() < 0.5 ? 1 : -1, len = 2 + (rnd() * 3 | 0), t = 2 + (rnd() * 4 | 0);
    for (let i = 0; i < len; i++) b.dot(x + i * dx, y + (i >> 1), STRAW[t]);
    b.dot(x, y + 1, STRAW[1]);
  }
  return b;
}
// nền đất nện trong sân: dải phẳng, mép lởm chởm, chỉ dither ở ranh giữa hai dải
function ground(w, h, seed) {
  const b = canvas(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const n = P.fbm(x / 13 + seed, y / 11 + seed * 3, 3);
    const edge = Math.max(Math.abs((x - w / 2) / (w / 2)) ** 4, Math.abs((y - h / 2) / (h / 2)) ** 4) + (n - 0.5) * 0.9;
    if (edge > 0.82) continue;
    const bay = ((x + y * 2) % 4) / 4 - 0.375;
    let t = Math.round(1.2 + P.fbm(x / 17 + 9, y / 13 + seed, 3) * 3.4 + bay * 0.35);
    if (edge > 0.68) t = Math.max(1, t - 1);
    b.dot(x, y, DIRT[Math.max(1, Math.min(4, t))]);
  }
  const rnd = P.rng(seed * 7 + 1);
  for (let i = 0; i < w * h / 150; i++) {
    const x = 4 + (rnd() * (w - 8) | 0), y = 4 + (rnd() * (h - 8) | 0);
    if (!(b.px[y * w + x] >>> 24)) continue;
    if (i % 3) { b.dot(x, y, STRAW[4]); b.dot(x + 1, y, STRAW[3]); } else { b.dot(x, y, DIRT[4]); b.dot(x, y + 1, DIRT[0]); }
  }
  return b;
}
// bóng tiếp đất của công trình: lệch phải-dưới, mép dither một hàng
function houseShadow(bodyW) {
  const w = bodyW + 14, b = canvas(w, 20), r = 8;
  for (let y = 0; y < 20; y++) for (let x = 0; x < w; x++) {
    const dx = Math.max(r - x, 0, x - (w - 1 - r)), dy = Math.max(r - y, 0, y - (19 - r)), d = Math.hypot(dx, dy);
    if (d <= r - 1.5 || (d <= r + 0.2 && (x + y) & 1)) shade(b, x, y);
  }
  return b;
}

module.exports = () => ({
  ranch_fence_h: fence(['w', 'e']), ranch_fence_v: fence(['n', 's']),
  ranch_fence_tn: fence(['w', 'e', 's']), ranch_fence_ts: fence(['n', 'w', 'e']),
  ranch_fence_nw: fence(['e', 's']), ranch_fence_ne: fence(['w', 's']), ranch_fence_sw: fence(['n', 'e']), ranch_fence_se: fence(['n', 'w']),
  ranch_fence_post_l: fence(['w'], 6, 12), ranch_fence_post_r: fence(['e'], 6, 0),
  ranch_gate_closed: gateClosed(), ranch_gate_open: gateOpen(),
  ranch_haystack: haystack(), ranch_bale: bale(), ranch_hayrack: hayrack(false), ranch_hayrack_full: hayrack(true), ranch_feeder: feeder(false), ranch_feeder_full: feeder(true),
  ranch_egg: eggSprite(), ranch_icon_feed: bubble(feedGlyph), ranch_icon_milk: bubble(milkGlyph), ranch_icon_wool: bubble(woolGlyph), ranch_waterer: waterer(), ranch_bucket: bucket(), ranch_nest: nest(),
  ranch_straw_0: straw(3), ranch_straw_1: straw(19), ranch_straw_2: straw(41),
  ranch_ground_barn: ground(176, 92, 2), ranch_ground_coop: ground(112, 92, 5), ranch_ground_pen: ground(80, 124, 9),
  ranch_shadow_barn: houseShadow(100), ranch_shadow_coop: houseShadow(70), ranch_shadow_greenhouse: houseShadow(86),
  ranch_shadow_carpenter: houseShadow(94), ranch_shadow_mainplus: houseShadow(142), ranch_shadow_storage: houseShadow(61),
});
