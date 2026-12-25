// Dựng một nhà theo spec cho một trạng thái {breath, wind, glow[], open, sway, smoke}.
const path = require('path');
const P = require(path.join(require('os').homedir(), '.claude/skills/codixel/core/pixel.js'));
const K = require('./parts.cjs');
const I = require('./iso.cjs');
const E = require('./extras.cjs');

const PADX = 8, HEAD = 32;   // lề hai bên và chỗ trống phía trên cho khói

// lớp vẽ theo toạ độ thân nhà (0..w, 0..h)
function layer(w, h) {
  const c = K.canvas(P, w + PADX * 2, h + HEAD);
  return {
    c,
    dot: (x, y, col, a) => c.dot(Math.round(x) + PADX, Math.round(y) + HEAD, col, a),
    box: (x, y, bw, bh, col, a) => c.box(Math.round(x) + PADX, Math.round(y) + HEAD, Math.round(bw), Math.round(bh), col, a),
  };
}
function outline(c, col) {
  const src = c.px.slice(), w = c.w, full = i => (src[i] >>> 24) > 200;
  for (let y = 0; y < c.h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (full(i)) continue;
    if ((x > 0 && full(i - 1)) || (x < w - 1 && full(i + 1)) || (y > 0 && full(i - w)) || (y < c.h - 1 && full(i + w))) c.dot(x, y, col);
  }
}
function composite(dst, src) {
  for (let i = 0; i < src.px.length; i++) {
    const s = src.px[i], a = (s >>> 24) / 255;
    if (a) dst.dot(i % src.w, (i / src.w) | 0, [s & 255, (s >>> 8) & 255, (s >>> 16) & 255], a);
  }
}

function toolkit(s, st, v) {
  const wood = K.WOOD[s.wood], ramp = K.ROOF[s.roof], B = s.h - 5, moss = [];
  let windows = 0, doors = 0, chimney = null, entry = null;
  const lit = () => st.glow[windows++ % 3];
  const t = {
    B, moss, get chimney() { return chimney; }, get entry() { return entry; },
    blk(o) {
      const k = { base: B, tex: 'log', cover: 'shingle', seed: o.x * 7 + o.w, ...o, wood: o.wood ? K.WOOD[o.wood] : wood, ramp: o.ramp ? K.ROOF[o.ramp] : ramp };
      if (!s.flat && k.d) k.w += k.d;                   // spec cũ có mặt bên: dồn bề rộng đó vào mặt tiền
      const one = layer(s.w, s.h);                       // mỗi khối một lớp có viền để các khối tách nhau
      I.block(one, k);
      outline(one.c, k.wood[0]);
      composite(v.c, one.c);
      if (k.moss) moss.push(...k.moss.map(([x, y]) => [Math.round(x), Math.round(y)]));
      return k;
    },
    win(x, y, w, h, o = {}) {
      K.windowPane(v, wood, x, y, w, h, lit(), o);
      if (o.shut !== undefined) K.shutters(v, wood, x, y, w, h);
      if (o.box) K.flowerBox(v, wood, x, y + h + 4, w);
    },
    side(k, u, h0, w, h) { K.windowPane(v, k.wood, k.x + k.w - (k.d || 0) + u, k.base - h0 - h, w, h, lit()); },
    door(x, o = {}) {
      const h = o.h || 25, base = o.base || B, main = o.main || doors === 0;
      doors += 1;
      if (main) entry = { x: x + PADX, y: base - h + HEAD, w: o.w || 15, h };
      K.door(v, wood, x, base - h, o.w || 15, h, main && (o.main || s.name !== 'house_row') ? st.open : 0);
    },
    chim(x, y0, y1, full) { E.stack(v, x, y0, full ? y1 : Math.min(y1, y0 + 19)); chimney = [x + 4, y0 - 2]; },
    dormer(cx, y, w) { E.dormer(v, wood, ramp, cx, y, lit(), w); },
    round(cx, cy, r) { E.roundWindow(v, wood, cx, cy, r, lit()); },
    porch(x0, x1, gap) { E.porch(v, wood, ramp, x0, x1, B, gap); },
    balcony(x0, x1, y) { E.balcony(v, wood, x0, x1, y); },
    turret(cx, r, wall, rise) { E.turret(v, wood, ramp, cx, B, r, wall, rise, lit()); },
    stairs(x, base, n) { E.stairs(v, wood, x, base, n); },
    barn(x, w, h, main) { if (!main && s.name === 'house_furniture') entry = { x: x + PADX, y: B - h + HEAD, w, h }; E.barnDoor(v, wood, x, B - h, w, h, main ? st.open : st.open && s.name === 'house_furniture' ? st.open : 0); },
    ivy(x, y, h) { E.ivy(v, x, y, h, x); },
    logs(x, y, n) { E.logPile(v, wood, x, y, n); },
    fence(x0, x1) { E.fence(v, wood, x0, x1, B + 3); },
    flag(x, y, cols) { E.flag(v, wood, cols, x, y, st.sway * 2); },
    sign(icon, x, y) { K.sign(v, wood, icon, x, y, st.sway); },
    awn(cols, x0, x1, y) { K.awning(v, cols, x0, x1, y); },
    lantern(x, y) { K.lantern(v, x, y); },
    barrel(x, y) { K.barrel(v, x, y === undefined ? B - 9 : y); },
    crate(x, kind, y) { K.crate(v, x, y === undefined ? B - 3 : y, kind); },
    bush(x, r) { K.bush(v, x, B + 4 - r, r); },
    flowers(x0, x1) {
      for (let x = x0; x < x1; x += 7) {
        v.box(x, B + 1, 5, 4, K.ROOF.orange[2]); v.box(x, B + 1, 5, 1, K.ROOF.orange[4]); v.box(x, B - 2, 5, 3, K.MOSS[2]);
        v.box(x + 1 + (x & 1), B - 4, 2, 2, [K.ROOF.rose[4], K.GLOW[4], K.ROOF.red[4], K.GLOW[5]][(x >> 2) & 3]);
      }
    },
    herbs(x0, x1, y) {
      v.box(x0, y - 2, x1 - x0, 5, wood[1]); v.box(x0, y - 2, x1 - x0, 1, wood[4]);
      for (let x = x0 + 2; x < x1 - 2; x += 5) K.bush(v, x + 1, y - 4, 2 + (x & 1));
    },
    deck(x0, x1, y) {
      v.box(x0, y + 1, x1 - x0, 2, wood[5]); v.box(x0, y + 3, x1 - x0, 3, wood[2]);
      for (let x = x0; x < x1; x += 6) v.box(x, y + 1, 1, 5, wood[1]);
      for (let x = x0 + 2; x < x1; x += 14) v.box(x, y + 6, 3, B + 4 - y - 6, wood[1]);
    },
    platform(x0, x1, y) {
      for (let yy = y + 1; yy < B + 5; yy++) for (let x = x0; x <= x1; x++) v.dot(x, yy, I.WALL.stone(K.STONE, x, B + 5 - yy, x, yy, 0, 2));
      v.box(x0 - 1, y, x1 - x0 + 3, 2, K.STONE[5]);
    },
    post(x, y0, y1) { v.box(x, y0, 3, y1 - y0, wood[3]); v.box(x, y0, 1, y1 - y0, wood[5]); v.box(x + 3, y0, 1, y1 - y0, wood[0]); v.box(x - 2, y0, 7, 3, K.ROOF.teal[3]); },
    beam(x0, x1, y) { K.beam(v, wood, x0, y, x1, y, 2); for (let x = x0 + 3; x < x1; x += 12) K.logEnd(v, wood, x, y + 4); },
    counter(x, y, w) {
      v.box(x - 2, y, w + 4, 3, wood[4]); v.box(x - 2, y, w + 4, 1, wood[5]); v.box(x, y + 3, w, 9, wood[2]);
      for (let i = 2; i < w - 4; i += 8) { v.box(x + i, y - 3, 5, 3, K.STONE[4]); v.box(x + i + 1, y - 4, 3, 1, K.ROOF.red[4]); v.box(x + i, y + 4, 1, 7, wood[1]); }
    },
    table(x, y) {
      v.box(x, y - 8, 14, 3, wood[4]); v.box(x, y - 5, 14, 1, wood[1]); v.box(x + 6, y - 5, 2, 7, wood[2]); v.box(x + 3, y + 1, 8, 2, wood[1]);
      v.box(x + 3, y - 11, 3, 3, K.GLOW[5]); v.box(x + 9, y - 10, 2, 2, K.ROOF.rose[4]);
    },
    bench(x, y, w) { v.box(x, y - 6, w, 2, wood[4]); v.box(x, y - 4, w, 1, wood[1]); for (const p of [x + 2, x + w - 4]) v.box(p, y - 4, 2, 6, wood[2]); },
    oven(cx, base) {
      for (let j = -16; j <= 0; j++) for (let i = -11; i <= 11; i++) {
        if ((i / 11) ** 2 + (j / 17) ** 2 > 1) continue;
        v.dot(cx + i, base + j, I.WALL.stone(K.STONE, i + 20, -j, cx + i, base + j, i / 11 - 0.4, 6));
      }
      for (let j = -8; j <= 0; j++) for (let i = -5; i <= 5; i++) if ((i / 5) ** 2 + (j / 8) ** 2 <= 1) v.dot(cx + i, base + j, K.GLOW[Math.min(5, Math.round(1 + (8 + j) / 8 * st.glow[0] * 3))]);
    },
    hay(x, base) { for (let j = 0; j < 11; j++) for (let i = 0; i < 17; i++) v.dot(x + i, base - 10 + j, K.ROOF.orange[(j === 3 || j === 7) ? 2 : (i + j * 3) % 5 === 0 ? 3 : j < 3 ? 5 : 4]); },
    noren(x, y, w, col) {
      const c = K.hex(col), dk = c.map(n => Math.round(n * 0.7));
      v.box(x - 1, y - 1, w + 2, 1, wood[0]);
      for (let i = 0; i < w; i++) { if (i % 7 === 6) continue; const len = 8 + Math.round(Math.sin(st.wind * 6.283 + i / 7) * 0.8); v.box(x + i, y, 1, len, i % 7 < 2 ? dk : c); }
    },
    finial(cx, y) { v.box(cx - 1, y - 14, 3, 15, K.STONE[2]); for (let i = 0; i < 4; i++) v.box(cx - 4 + (i >> 1), y - 3 - i * 3, 9 - (i >> 1) * 2, 2, K.GLOW[i % 2 ? 2 : 3]); v.box(cx - 1, y - 17, 3, 3, K.GLOW[4]); },
    censer(x, y) {
      v.box(x - 5, y - 7, 11, 7, K.STONE[2]); v.box(x - 5, y - 7, 11, 2, K.STONE[4]); v.box(x - 3, y, 2, 3, K.STONE[1]); v.box(x + 2, y, 2, 3, K.STONE[1]); v.box(x - 2, y - 9, 5, 2, K.STONE[3]);
      chimney = [x, y - 9];
    },
  };
  return t;
}

function render(s, st) {
  const house = layer(s.w, s.h);
  const t = toolkit(s, st, house);
  s.draw(t);
  K.moss(house, t.moss.filter(([x, y]) => x > 0 && x < s.w - 8 && y > 1), st.wind);
  outline(house.c, K.WOOD[s.wood][0]);
  // nhịp thở: phần trên nền đá lún 1px
  const w = house.c.w, b = K.canvas(P, w, house.c.h), split = HEAD + t.B - 1;
  for (let y = 0; y < b.h; y++) {
    const from = y <= split ? y - st.breath : y;
    if (from >= 0) b.px.set(house.c.px.subarray(from * w, from * w + w), y * w);
  }
  if (st.smoke !== null && t.chimney) K.smoke(b, t.chimney[0] + PADX, t.chimney[1] + HEAD + st.breath, st.smoke);
  if (s.over) s.over(P, b, PADX, HEAD + st.breath);
  b.door = t.entry;
  return b;
}

module.exports = { P, K, render, PADX, HEAD };
