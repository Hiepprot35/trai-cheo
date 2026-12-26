// 26 NPC ghép từ bộ phận, đủ 4 hướng, cùng khung đi với npcs.cjs. id = tên sheet NPC của game để build đè thẳng.
'use strict';
const Npcs = require('./npcs.cjs');
const P = require(require('path').join(require('os').homedir(), '.claude/skills/codixel/core/pixel.js'));
const { N, sym, span, put, dots, over, shade, limb, eye, EYE, GLINT, BLUSH, LIP, frame, boots, legs, hang, oval, rect, poly, line, crease } = Npcs.kit;

const FRAME = [190, 142, 62];

/* ---------- màu ---------- */
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const turn = (h, to, max) => { const d = ((to - h + 540) % 360) - 180; return (h + Math.sign(d) * Math.min(Math.abs(d), max) + 360) % 360; };
function ramp(hex, skin) {
  const [h, s, l] = P.toHsl(rgb(hex));
  if (skin) return [P.hsl(354, 0.36, 0.3), P.hsl(h - 7, s * 0.72, l * 0.84), rgb(hex), P.hsl(h + 8, s, l + (1 - l) * 0.32), P.hsl(h + 10, s, l + (1 - l) * 0.55)];
  if (l > 0.8) return [P.hsl(262, 0.2, 0.4), P.hsl(250, 0.22, l - 0.16), rgb(hex), P.hsl(48, 0.6, Math.min(0.98, l + 0.07)), [255, 255, 255]];
  return [
    P.hsl(turn(h, 262, 42), Math.min(0.66, s * 0.82 + 0.08), Math.max(0.08, l * 0.4)),
    P.hsl(turn(h, 250, 18), Math.min(1, s * 0.96), l * 0.74),
    rgb(hex),
    P.hsl(turn(h, 52, 13), Math.min(1, s * 0.96), l + (1 - l) * 0.22),
    P.hsl(turn(h, 52, 24), Math.min(1, s), l + (1 - l) * 0.46),
  ];
}

/* ---------- tóc ---------- */
const locks = (L, x0, top, depth) => depth.forEach((d, i) => { for (let y = top; y <= d; y++) put(L, x0 + i, y, 'hair'); });
const hairShade = L => shade(L, 'hair', { left: 2, right: 2, top: true });
const tail = (x, pts) => x.up(L => { for (let i = 0; i + 1 < pts.length; i++) limb(L, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], pts[i + 1][2], 'hair'); hairShade(L); });
const bun = (x, cx, cy) => x.up(L => { oval(L, cx, cy, 4.2, 3.6, 'hair'); hairShade(L); crease(L, cx - 2, cy - 1, cx + 1, cy - 2, 'hair', 4); });

// sau lưng (vẽ trước thân)
function hairBehind(x, c, v) {
  const h = c.kid ? 3 : 0, s = x.sway;
  if (c.hair === 'long' && v === 'down') x.up(L => { poly(L, [[15, 12 + h], [33, 12 + h], [37, 26 + h], [36 + s, 34 + h], [31, 33 + h], [17, 33 + h], [12 - s, 34 + h], [11, 26 + h]], 'hair'); hairShade(L); crease(L, 13, 24, 13, 32, 'hair', 3); crease(L, 34, 24, 34, 32, 'hair', 1); });
  if (c.hair === 'pony' && v === 'down') tail(x, [[32, 9 + h, 3], [39, 10 + h, 3.6], [41 + s, 19 + h, 2.8], [38 + s, 25 + h, 0.8]]);
  if (c.hair === 'pony' && v === 'side') tail(x, [[19, 10 + h, 3], [11, 11 + h, 3.6], [9 - s, 20 + h, 2.8], [12 - s, 26 + h, 0.8]]);
  if (c.hair === 'twin' && v === 'down') [[13, -1], [34, 1]].forEach(([px, d]) => tail(x, [[px, 13 + h, 2.5], [px + d * 5, 17 + h, 3.4], [px + d * 4 + s, 26 + h, 1]]));
}
// mái và đỉnh đầu (vẽ sau mặt)
function hairFront(x, c) {
  const h = c.kid ? 3 : 0;
  if (c.hair === 'bald') { x.up(L => { poly(L, [[15, 17 + h], [19, 16 + h], [17, 19 + h], [16, 23 + h], [15, 22 + h]], 'hair'); poly(L, [[33, 17 + h], [29, 16 + h], [31, 19 + h], [32, 23 + h], [33, 22 + h]], 'hair'); shade(L, 'hair', { left: 1, right: 1 }); }); return; }
  if (c.hair === 'bun') bun(x, 24, 7 + h);
  x.up(L => {
    sym(L, 9 + h, [6, 8, 9, 10, 10, 10], 'hair');
    const long = c.hair === 'bob' || c.hair === 'long';
    const d = long ? [26, 25, 23, 20, 18, 17, 17, 16, 15, 15, 14, 15, 16, 16, 16, 17, 17, 18, 20, 23, 25, 26]
      : c.hair === 'short' || c.hair === 'spiky' ? [21, 20, 18, 16, 16, 17, 16, 15, 15, 14, 14, 15, 15, 16, 15, 16, 16, 16, 16, 18, 20, 21]
        : [23, 21, 19, 17, 17, 16, 16, 15, 14, 14, 13, 14, 15, 15, 16, 16, 17, 17, 17, 19, 21, 23];
    locks(L, 13, 13 + h, d.map(v => v + h));
    if (c.hair === 'spiky' && !c.hat) [[14, 9, 17, 4], [19, 8, 25, 3], [26, 8, 32, 4], [31, 10, 37, 8]].forEach(([a, b, tx, ty]) => poly(L, [[a, b + h + 3], [tx, ty + h], [a + 6, b + h + 2]], 'hair'));
    hairShade(L);
    crease(L, 17, 13 + h, 22, 10 + h, 'hair', 4); crease(L, 25, 10 + h, 30, 13 + h, 'hair', 3); crease(L, 24, 10 + h, 22, 14 + h, 'hair', 1);
  });
}
function hairSide(x, c) {
  const h = c.kid ? 3 : 0, s = x.sway;
  if (c.hair === 'bald') { x.up(L => { poly(L, [[18, 18 + h], [25, 17 + h], [22, 20 + h], [21, 24 + h], [18, 22 + h]], 'hair'); shade(L, 'hair', { left: 1, right: 1 }); }); return; }
  if (c.hair === 'bun') bun(x, 18, 9 + h);
  x.up(L => {
    [[21, 28], [19, 30], [18, 31], [17, 32], [17, 33], [17, 33], [17, 31]].forEach(([a, c2], j) => span(L, 9 + h + j, a, c2, 'hair'));
    const end = c.hair === 'long' ? 33 : c.hair === 'bob' ? 27 : 22;
    for (let y = 16; y <= end; y++) span(L, y + h, 17 + (y > end - 2 ? 1 : 0) - (c.hair === 'long' && y > 24 ? s : 0), y > 22 ? 23 : 24, 'hair');
    [[27, 17], [28, 17], [29, 16], [31, 16], [32, 15]].forEach(([px, d]) => { for (let y = 12; y <= d; y++) put(L, px, y + h, 'hair'); });
    if (c.hair === 'spiky' && !c.hat) [[18, 13, 11, 10], [20, 11, 18, 4], [25, 10, 30, 5]].forEach(([a, b, tx, ty]) => poly(L, [[a, b + h + 3], [tx, ty + h], [a + 7, b + h]], 'hair'));
    if (c.hair === 'twin') { limb(L, 20, 14 + h, 16, 20 + h, 2.6, 3.2, 'hair'); limb(L, 16, 20 + h, 17 - s, 28 + h, 3.2, 0.8, 'hair'); }
    hairShade(L); crease(L, 20, 12 + h, 26, 10 + h, 'hair', 4); crease(L, 22, 17 + h, 22, 21 + h, 'hair', 1);
  });
}
function hairBack(x, c) {
  const h = c.kid ? 3 : 0, s = x.sway;
  if (c.hair === 'bald') { x.up(L => { sym(L, 20 + h, [10, 10, 9, 7], 'hair'); shade(L, 'hair', { left: 2, right: 2 }); }); x.up(L => { sym(L, 9 + h, [5, 8, 9, 10, 10, 10, 10, 10, 10, 10, 10], 'skin'); shade(L, 'skin', { left: 2, right: 3, top: true }); }); return; }
  x.up(L => {
    sym(L, 9 + h, [6, 8, 9, 10, 10, 11, 11, 11, 11, 11, 11, 11, 10, 10, 9, 7], 'hair');
    if (c.hair === 'long') poly(L, [[13, 18 + h], [35, 18 + h], [36 + s, 33 + h], [30, 35 + h], [18, 35 + h], [12 + s, 33 + h]], 'hair');
    if (c.hair === 'bob') sym(L, 22 + h, [11, 11, 12, 11, 10], 'hair');
    if (c.hair === 'spiky' && !c.hat) [[14, 10, 17, 4], [21, 9, 26, 3], [29, 11, 36, 7]].forEach(([a, b, tx, ty]) => poly(L, [[a, b + h + 3], [tx, ty + h], [a + 6, b + h + 2]], 'hair'));
    hairShade(L); crease(L, 18, 13 + h, 19, 23 + h, 'hair', 3); crease(L, 29, 13 + h, 28, 23 + h, 'hair', 1); crease(L, 24, 10 + h, 24, 15 + h, 'hair', 4);
  });
  if (c.hair === 'bun') bun(x, 24, 11 + h);
  if (c.hair === 'pony') tail(x, [[24, 10 + h, 3.4], [24, 18 + h, 4.2], [24 + s, 27 + h, 2.8], [23 + s, 32 + h, 0.8]]);
  if (c.hair === 'twin') [[14, -1], [34, 1]].forEach(([px, d]) => tail(x, [[px, 14 + h, 2.5], [px + d * 4, 19 + h, 3.4], [px + d * 3 + s, 28 + h, 1]]));
}

/* ---------- mũ ---------- */
function hat(x, c, v) {
  if (!c.hat) return;
  const h = c.kid ? 3 : 0, d = v === 'side' ? 1 : 0, cx = 24 + d;
  x.up(L => {
    if (c.hat === 'cap' || c.hat === 'peaked') {
      sym(L, 8 + h, [6, 8, 10, 11, 11], 'hat', 2, d);
      if (v === 'down') rect(L, 14, 13 + h, 33, 14 + h, 'hat', 1);
      if (v === 'side') rect(L, 30, 13 + h, 39, 14 + h, 'hat', 1);
      if (c.hat === 'peaked') rect(L, cx - 11, 12 + h, cx + 10, 12 + h, 'trim');
      if (v !== 'up') rect(L, cx - 2 + d * 5, 9 + h, cx + 1 + d * 5, 10 + h, 'trim', 3);
    }
    if (c.hat === 'beret') { oval(L, cx - 2, 10 + h, 12, 4.4, 'hat'); rect(L, cx - 9, 12 + h, cx + 8, 13 + h, 'hat', 1); rect(L, cx - 2, 4 + h, cx - 1, 6 + h, 'hat'); }
    if (c.hat === 'chef') { [[cx - 6, 8], [cx, 7], [cx + 6, 8]].forEach(([a, b]) => oval(L, a, b + h, 4.6, 4.4, 'white')); rect(L, cx - 8, 7 + h, cx + 7, 13 + h, 'white'); rect(L, cx - 8, 12 + h, cx + 7, 13 + h, 'white', 1); }
    if (c.hat === 'straw' || c.hat === 'cowboy' || c.hat === 'rain') {
      sym(L, 6 + h, [5, 7, 8, 9, 9, 9], 'hat', 2, d);
      rect(L, cx - 9, 10 + h, cx + 8, 11 + h, 'trim');
      sym(L, 12 + h, c.hat === 'rain' ? [13, 14] : [15, 14], 'hat', 2, d);
      if (c.hat === 'cowboy') { rect(L, cx - 16, 10 + h, cx - 13, 12 + h, 'hat'); rect(L, cx + 12, 10 + h, cx + 15, 12 + h, 'hat'); }
    }
    if (c.hat === 'nurse') { sym(L, 7 + h, [6, 7, 7, 8], 'white', 2, d); if (v !== 'up') { const p = cx + d * 4; rect(L, p - 1, 7 + h, p, 10 + h, 'trim'); rect(L, p - 2, 8 + h, p + 1, 9 + h, 'trim'); } }
    if (c.hat === 'hard') { sym(L, 7 + h, [5, 8, 10, 11, 11, 11], 'hat', 2, d); sym(L, 13 + h, [13], 'hat', 1, d); if (v !== 'up') { const p = cx + d * 8; rect(L, p - 2, 8 + h, p + 1, 11 + h, 'trim', 4); } }
    if (c.hat === 'tiara') { rect(L, cx - 7, 10 + h, cx + 6, 11 + h, 'trim'); [[-6, 8], [-1, 6], [4, 8]].forEach(([a, b]) => rect(L, cx + a, b + h, cx + a + 1, 10 + h, 'trim')); }
    if (c.hat === 'eboshi') { poly(L, [[cx - 8, 13 + h], [cx - 6, 5 + h], [cx - 1, 3 + h], [cx + 5, 4 + h], [cx + 8, 13 + h]], 'hat'); rect(L, cx - 9, 12 + h, cx + 8, 13 + h, 'hat', 1); }
    if (c.hat === 'kanzashi') { [[-11, 10], [-12, 13], [-12, 16]].forEach(([a, b], i) => rect(L, cx + a, b + h, cx + a + 1, b + h + 1, i % 2 ? 'white' : 'trim', 3)); oval(L, cx + 8, 9 + h, 2.6, 2.6, 'trim'); put(L, cx + 8, 9 + h, 'hat', 4); }
    if (c.hat === 'laurel') { // vòng nguyệt quế: lá đôi so le quanh trán
      [[-11, 15], [-10, 13], [-8, 12], [-6, 11], [-3, 11], [2, 11], [5, 11], [7, 12], [9, 13], [10, 15]].forEach(([a, b], i) => rect(L, cx + a, b + h - (i % 2), cx + a + 1, b + h - (i % 2) + 1, 'hat', i % 2 ? 3 : 2));
    }
    ['hat', 'white', 'trim'].forEach(m => shade(L, m, { left: 2, right: 2, top: true }));
    if (c.hat === 'straw') dots(L, [[cx - 11, 12 + h], [cx - 5, 8 + h], [cx + 3, 7 + h], [cx + 9, 13 + h]], 'hat', 4);
  });
}

/* ---------- thân ---------- */
const LONG = ['dress', 'robe', 'toga'];
function torso(x, c, v) {
  const h = c.kid ? 3 : 0, y0 = 28 + h, side = v === 'side';
  x.up(L => {
    const rows = side ? [[22, 27], [21, 28], [20, 29], [20, 29], [20, 29], [20, 29], [20, 29], [20, 29]] : [5, 7, 7, 7, 7, 7, 7, 7].map(w => [24 - w, 23 + w]);
    rows.slice(0, 8 - h).forEach(([a, b], j) => span(L, y0 + j, a, b, 'top'));
    shade(L, 'top', { left: 2, right: 2 });
    const m = side ? 26 : 24;
    if (c.top === 'apron') { if (v !== 'up') { rect(L, side ? 26 : 19, y0 + 2, side ? 30 : 28, 40, 'trim'); shade(L, 'trim', { left: 2, right: 2 }); crease(L, side ? 27 : 20, y0 + 6, side ? 29 : 27, y0 + 6, 'trim', 0); } else { line(L, 19, y0, 28, 34, 'trim', 1); line(L, 28, y0, 19, 34, 'trim'); rect(L, 17, 34, 30, 35, 'trim'); } }
    if (c.top === 'vest') { const panels = side ? [[21, 25]] : v === 'up' ? [[17, 30]] : [[17, 20], [27, 30]]; panels.forEach(([a, b]) => rect(L, a, y0 + 1, b, 35, 'trim')); shade(L, 'trim', { left: 1, right: 1 }); }
    if (c.top === 'coat') { rows.length; for (let y = 35; y <= 40; y++) span(L, y, side ? 20 : 16 - (y > 38 ? 1 : 0), side ? 30 : 31 + (y > 38 ? 1 : 0), 'top'); shade(L, 'top', { left: 2, right: 2 }); if (v === 'down') { rect(L, 23, y0, 24, 40, 'trim'); dots(L, [[21, y0 + 1], [26, y0 + 1]], 'top', 0); } dots(L, v === 'down' ? [[21, 34], [21, 37]] : side ? [[28, 34], [28, 37]] : [[23, 36], [23, 37], [23, 38], [23, 39]], v === 'up' ? 'top' : 'trim', 1); }
    if (LONG.includes(c.top)) { poly(L, side ? [[21, 33], [29, 33], [33, 43], [17, 43]] : [[18, 33], [30, 33], [36, 43], [12, 43]], 'top'); shade(L, 'top', { left: 3, right: 3 }); span(L, 41, side ? 18 : 14, side ? 32 : 34, 'trim'); crease(L, side ? 24 : 20, 35, side ? 22 : 17, 40, 'top', 1); rect(L, side ? 20 : 17, 34, side ? 29 : 30, 35, 'trim'); if (c.top === 'robe' && v === 'down') { line(L, 18, y0, 25, 34, 'trim'); line(L, 29, y0, 24, 33, 'trim'); } }
    // áo quấn Hy Lạp: vạt màu vắt chéo từ vai xuống hông, chặn bằng khuy
    if (c.top === 'toga') {
      if (side) { poly(L, [[21, y0], [25, y0], [29, 35], [29, 40], [25, 35]], 'trim'); }
      else if (v === 'down') { poly(L, [[28, y0], [31, y0], [31, y0 + 2], [21, 35], [17, 35], [17, 33]], 'trim'); poly(L, [[28, 35], [31, 35], [34, 42], [29, 42]], 'trim'); put(L, 29, y0 + 1, 'boot', 3); }
      else { poly(L, [[16, y0], [20, y0], [31, 34], [31, 38], [27, 38], [16, y0 + 3]], 'trim'); }
      shade(L, 'trim', { left: 2, right: 2 });
    }
    if (c.top === 'overall') { rect(L, side ? 24 : 19, y0 + 3, side ? 29 : 28, 36, 'bottom'); shade(L, 'bottom', { left: 2, right: 2 }); line(L, side ? 24 : 19, y0, side ? 26 : 20, y0 + 3, 'bottom'); if (!side) line(L, 28, y0, 27, y0 + 3, 'bottom'); if (v === 'down') dots(L, [[20, y0 + 4], [27, y0 + 4]], 'trim', 3); }
    if (c.top === 'sailor') { if (v === 'up') rect(L, 18, y0, 29, y0 + 4, 'trim'); else { poly(L, [[m - 6, y0], [m, y0 + 5], [m + 6, y0]], 'trim'); dots(L, [[m, y0 + 5], [m - 1, y0 + 6], [m + 1, y0 + 6]], 'hat', 2); } }
    if (c.top === 'jacket') { if (v === 'down') { rect(L, 22, y0, 25, 35, 'trim'); line(L, 21, y0, 21, 35, 'top', 0); line(L, 26, y0, 26, 35, 'top', 0); } rect(L, side ? 20 : 17, 35, side ? 29 : 30, 35, 'top', 1); }
    if (c.top === 'suit') { if (v === 'down') { poly(L, [[20, y0], [24, y0 + 6], [28, y0]], 'white'); rect(L, 23, y0 + 1, 24, y0 + 6, 'trim'); } if (side) rect(L, 27, y0, 28, y0 + 4, 'white'); }
    if (c.top === 'shirt') { if (v === 'down') { dots(L, [[21, y0], [22, y0 + 1], [26, y0], [25, y0 + 1]], 'trim', 3); dots(L, [[23, y0 + 3], [23, y0 + 5]], 'top', 0); } rect(L, side ? 20 : 17, 35, side ? 29 : 30, 35, 'trim', 1); }
    if (c.shawl) { poly(L, side ? [[21, y0], [28, y0], [27, y0 + 5], [19, y0 + 7]] : v === 'up' ? [[16, y0], [32, y0], [24, y0 + 9]] : [[16, y0], [32, y0], [27, y0 + 4], [24, y0 + 2], [21, y0 + 4]], 'trim'); shade(L, 'trim', { left: 2, right: 2 }); }
  });
}

/* ---------- mặt ---------- */
const FACE = [8, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 8, 7, 5];
function faceDown(x, c) {
  const h = c.kid ? 3 : 0;
  x.up(L => {
    sym(L, 13 + h, FACE.slice(0, c.kid ? 14 : 15), 'skin'); shade(L, 'skin', { left: 0, right: 2 }); if (!c.kid) span(L, 27, 20, 27, 'skin', 1);
    eye(L, 18, 20 + h, x.blink); eye(L, 27, 20 + h, x.blink);
    if (c.old) { span(L, 19 + h, 17, 20, 'hair'); span(L, 19 + h, 27, 30, 'hair'); }
    dots(L, [[16, 24], [17, 24], [30, 24], [31, 24]].map(([a, b]) => [a, b + h]), '=', BLUSH);
    dots(L, [[23, 25 + h], [24, 25 + h]], '=', LIP);
    if (c.glasses) { [[17, 21], [26, 30]].forEach(([a, b]) => { dots(L, [[a, 21 + h], [a, 22 + h], [a, 23 + h], [b, 21 + h], [b, 22 + h], [b, 23 + h]], '=', FRAME); for (let i = a + 1; i < b; i++) put(L, i, 24 + h, '=', FRAME); }); dots(L, [[22, 21 + h], [23, 21 + h], [24, 21 + h], [25, 21 + h]], '=', FRAME); }
  });
}
const PROFILE = [[19, 31], [18, 32], [18, 32], [18, 32], [18, 32], [18, 32], [18, 32], [18, 32], [18, 32], [18, 33], [18, 33], [18, 32], [19, 31], [20, 30], [22, 28]];
function faceSide(x, c) {
  const h = c.kid ? 3 : 0;
  x.up(L => {
    PROFILE.slice(0, c.kid ? 14 : 15).forEach(([a, b], j) => span(L, 13 + h + j, a, b, 'skin')); shade(L, 'skin', { left: 0, right: 1 }); if (!c.kid) span(L, 27, 22, 28, 'skin', 1);
    if (x.blink) span(L, 22 + h, 28, 30, '=', 0); else eye(L, 28, 20 + h, false);
    if (c.old) span(L, 19 + h, 27, 30, 'hair');
    dots(L, [[26, 24 + h], [27, 24 + h]], '=', BLUSH); dots(L, [[31, 25 + h], [32, 25 + h]], '=', LIP);
    if (c.glasses) { for (let i = 28; i <= 30; i++) put(L, i, 24 + h, '=', FRAME); for (let y = 21; y < 24; y++) { put(L, 27, y + h, '=', FRAME); put(L, 31, y + h, '=', FRAME); } for (let i = 22; i < 27; i++) put(L, i, 21 + h, '=', FRAME); }
  });
}
function beard(x, c, v) {
  if (!c.beard) return;
  const h = c.kid ? 3 : 0;
  x.up(L => {
    if (c.beard === 'full') poly(L, v === 'side' ? [[23, 22], [28, 25], [34, 24], [33, 30], [28, 33], [23, 29]] : [[15, 22], [20, 25], [24, 24], [28, 25], [33, 22], [31, 30], [24, 34], [17, 30]], 'hair');
    else if (v === 'side') rect(L, 30, 24 + h, 32, 24 + h, 'hair', 1); else { dots(L, [[21, 24], [22, 24], [25, 24], [26, 24], [20, 25], [27, 25]], 'hair', 1); }
    shade(L, 'hair', { left: 2, right: 2 });
    if (c.beard === 'full') span(L, 26, v === 'side' ? 30 : 22, v === 'side' ? 32 : 25, 'skin', 1);
  });
}

/* ---------- đồ cầm: (cx, cy) là chỗ bàn tay ---------- */
function item(x, c, cx, cy) {
  if (!c.item) return;
  x.up(L => {
    const pole = (top, bot) => rect(L, cx, top, cx + 1, bot, 'wood');
    if (c.item === 'book') { rect(L, cx - 3, cy - 6, cx + 4, cy + 2, 'trim'); rect(L, cx - 2, cy - 5, cx - 2, cy + 1, 'white'); rect(L, cx, cy - 4, cx + 2, cy - 3, 'white', 3); }
    if (c.item === 'flowers') { poly(L, [[cx - 3, cy - 2], [cx + 4, cy - 2], [cx, cy + 4]], 'white'); [[-3, -5, 'trim'], [1, -7, 'hat'], [4, -4, 'trim'], [0, -3, 'hat']].forEach(([a, b, m]) => { oval(L, cx + a, cy + b, 2.2, 2.2, m); put(L, cx + a, cy + b, m, 4); }); }
    if (c.item === 'brush') { pole(cy - 10, cy + 2); rect(L, cx - 1, cy - 14, cx + 2, cy - 11, 'trim'); }
    if (c.item === 'ladle') { rect(L, cx, cy - 10, cx + 1, cy + 1, 'steel'); oval(L, cx + 0.5, cy - 12, 3, 2.6, 'steel'); }
    if (c.item === 'lute') { oval(L, cx - 1, cy + 1, 4.6, 5, 'wood'); rect(L, cx, cy - 12, cx + 1, cy - 3, 'wood', 1); rect(L, cx - 1, cy - 14, cx + 2, cy - 13, 'trim'); oval(L, cx - 1, cy + 1, 1.4, 1.4, 'trim'); }
    if (c.item === 'hoe') { pole(cy - 18, cy + 6); rect(L, cx - 5, cy - 19, cx + 1, cy - 17, 'steel'); rect(L, cx - 5, cy - 17, cx - 4, cy - 14, 'steel'); }
    if (c.item === 'pick') { pole(cy - 16, cy + 5); poly(L, [[cx - 6, cy - 12], [cx - 1, cy - 18], [cx + 3, cy - 18], [cx + 7, cy - 12], [cx + 1, cy - 15]], 'steel'); }
    if (c.item === 'rod') { line(L, cx - 1, cy + 2, cx + 3, cy - 22, 'wood'); line(L, cx + 3, cy - 22, cx + 3, cy - 10, 'white'); rect(L, cx + 2, cy - 10, cx + 3, cy - 8, 'trim'); }
    if (c.item === 'staff') { pole(cy - 16, cy + 9); oval(L, cx + 0.5, cy - 18, 2.8, 2.8, 'trim'); }
    ['wood', 'steel', 'trim', 'hat', 'white'].forEach(m => shade(L, m, { left: 1, right: 1, top: true }));
  });
}
function bag(x, c, v) {
  if (!c.bag) return;
  x.up(L => {
    if (c.bag === 'pack') {
      if (v === 'up') { rect(L, 17, 29, 30, 39, 'wood'); rect(L, 19, 27, 28, 29, 'trim'); rect(L, 20, 33, 27, 37, 'wood', 1); }
      else if (v === 'side') rect(L, 13, 29, 20, 38, 'wood');
      else { line(L, 18, 28, 19, 35, 'wood'); line(L, 29, 28, 28, 35, 'wood'); }
    } else {
      if (v === 'side') { line(L, 24, 28, 22, 36, 'wood', 1); rect(L, 17, 35, 26, 41, 'wood'); rect(L, 17, 35, 26, 36, 'wood', 1); }
      else { const l = v === 'up'; line(L, l ? 29 : 18, 28, l ? 17 : 30, 37, 'wood', 1); rect(L, l ? 10 : 29, 35, l ? 18 : 37, 41, 'wood'); rect(L, l ? 10 : 29, 35, l ? 18 : 37, 36, 'wood', 1); put(L, l ? 14 : 33, 38, 'trim', 3); }
    }
    shade(L, 'wood', { left: 2, right: 2 });
  });
}

/* ---------- chân ---------- */
function legsFront(x, c) {
  const h = c.kid ? 3 : 0;
  legs(x, c.skirt ? 'skin' : 'bottom', [[17, 22], [25, 30]], 36 + h, 42);
  boots(x, 'boot', c.kid ? { top: 43 } : {});
}
function skirt(x, c, v) {
  if (!c.skirt || LONG.includes(c.top)) return;
  const h = c.kid ? 2 : 0;
  x.up(L => { poly(L, v === 'side' ? [[21, 34 + h], [29, 34 + h], [31, 40], [19, 40]] : [[18, 34 + h], [30, 34 + h], [34, 40], [14, 40]], 'bottom'); shade(L, 'bottom', { left: 2, right: 2 }); (v === 'side' ? [24, 27] : [19, 23, 28]).forEach(px => crease(L, px, 36 + h, px, 39, 'bottom', 1)); });
}
function sleg(x, c, near) {
  const [fx, lift] = near ? x.pose.near : x.pose.far, hx = near ? 25 : 27, hipY = c.kid ? 39 : 36, leg = c.skirt ? 'skin' : 'bottom';
  x.base(L => {
    const ax = hx + fx, ay = 43 - lift, [kx, ky] = P.ik(hx, hipY, ax, ay, c.kid ? 3 : 4.4, c.kid ? 3 : 4.4, 1), t = near ? 2 : 1;
    limb(L, hx, hipY, kx, ky, 2.8, 2.3, leg, t); limb(L, kx, ky, ax, ay - 1, 2.3, 2, leg, t);
    if (near) shade(L, leg, { left: 1, right: 1 });
    const X = Math.round(ax), Y = Math.round(ay);
    span(L, Y, X - 2, X + 2, 'boot', near ? 3 : 1); span(L, Y + 1, X - 3, X + 3, 'boot', near ? 2 : 1); span(L, Y + 2, X - 3, X + 3, 'boot', near ? 1 : 0);
  });
}
function sarm(x, c, sx, hx, hy, near) {
  const h = c.kid ? 3 : 0, sy = 31 + h, m = c.bare ? 'skin' : c.sleeve ? 'trim' : 'top';
  x.up(L => {
    const t = near ? 2 : 1, ex = (sx + hx) / 2 - 1.2, ey = (sy + hy) / 2 + 1.5;
    limb(L, sx, sy, ex, ey, 2.5, 2.1, m, t); limb(L, ex, ey, hx, hy, 1.9, 1.7, m, t);
    if (near) shade(L, m, { left: 1, right: 1 });
    oval(L, hx, hy + 1, 2, 2, 'skin', t); if (near) shade(L, 'skin', { left: 1, right: 1 });
  });
}

/* ---------- ghép ---------- */
const VIEWS = {
  down(x, c) {
    const h = c.kid ? 3 : 0;
    hairBehind(x, c, 'down');
    legsFront(x, c);
    torso(x, c, 'down'); skirt(x, c, 'down'); bag(x, c, 'down');
    const m = c.bare ? 'skin' : c.sleeve ? 'trim' : 'top', o = c.kid ? { sx: 17, hx: 15, hy: 37, r: 2.4 } : {};
    hang(x, -1, m, o); hang(x, 1, m, o);
    faceDown(x, c); hairFront(x, c); beard(x, c, 'down'); hat(x, c, 'down');
    const far = c.item === 'hoe' || c.item === 'pick' ? 2 : 0;
    item(x, c, c.kid ? 33 : 36 + far, 35 + x.swing(1) + (h ? 2 : 0));
    if (c.item) x.up(L => { oval(L, c.kid ? 33 : 35.5 + far, 37 + x.swing(1) + (h ? 1 : 0), 2, 2, 'skin'); shade(L, 'skin', { left: 1, right: 1 }); });
  },
  side(x, c) {
    const s = x.pose.hand, h = c.kid ? 3 : 0;
    sarm(x, c, 27, 27 - s, 37 - Math.abs(s) / 3, false);
    hairBehind(x, c, 'side');
    sleg(x, c, false); sleg(x, c, true);
    torso(x, c, 'side'); skirt(x, c, 'side'); bag(x, c, 'side');
    faceSide(x, c); hairSide(x, c); beard(x, c, 'side'); hat(x, c, 'side');
    const hx = c.item ? (c.item === 'hoe' || c.item === 'pick' ? 38 : 33) : 24 + s, hy = c.item ? 36 : 37 - Math.abs(s) / 3;
    item(x, c, hx + 1, hy - 1 + (h ? 1 : 0));
    sarm(x, c, 24, hx, hy, true);
  },
  up(x, c) {
    const h = c.kid ? 3 : 0;
    item(x, c, c.kid ? 13 : c.item === 'hoe' || c.item === 'pick' ? 8 : 10, 35 + x.swing(0) + (h ? 2 : 0));
    legsFront(x, c);
    torso(x, c, 'up'); skirt(x, c, 'up');
    const m = c.bare ? 'skin' : c.sleeve ? 'trim' : 'top', o = c.kid ? { sx: 17, hx: 15, hy: 37, r: 2.4 } : {};
    hang(x, -1, m, o); hang(x, 1, m, o);
    bag(x, c, 'up');
    x.up(L => { sym(L, 16 + h, [8, 9, 9, 9, 9, 9, 8, 7, 6, 5, 4, 4], 'skin'); shade(L, 'skin', { left: 1, right: 2 }); });
    hairBack(x, c);
    if (c.beard === 'full') x.up(L => { rect(L, 13, 23, 14, 27, 'hair'); rect(L, 33, 23, 34, 27, 'hair', 1); });
    hat(x, c, 'up');
  },
};

// [tên sheet, tên, kiểu tóc, mũ, áo, màu: da tóc áo phụ quần giày mũ, thêm]
const LIST = [
  ['innkeeper', 'Cô Thảo', 'bob', null, 'apron', '#fac69e #5a3428 #d8694f #f0e4cc #5b4a66 #5a3a34 #d8694f', {}],
  ['carpenter', 'Anh Khang', 'short', null, 'jacket', '#f2bd94 #2f2a3a #3f6fb5 #e8e6ee #3a3f55 #4a4652 #3f6fb5', {}],
  ['doctor', 'Bác sĩ An', 'bun', null, 'coat', '#fac69e #3a2a30 #eeeef4 #4fa39a #4a5574 #5a4a50 #4fa39a', { glasses: true }],
  ['baker', 'Chị Vân', 'long', null, 'shirt', '#fbd2ac #d99a3e #e7839a #fff0e0 #7a5a8a #8a4a3a #e7839a', { skirt: true }],
  ['musician', 'Anh Phong', 'bob', 'beret', 'vest', '#fac69e #e0b64e #efe6d2 #8a4a9a #4a3f5c #4a3038 #a8423c', { item: 'lute' }],
  ['librarian', 'Cô Tâm', 'bun', null, 'dress', '#f0b98e #4a2c24 #6b5a9e #e8d9b0 #6b5a9e #4a3038 #6b5a9e', { glasses: true, item: 'book' }],
  ['painter', 'Anh Họa', 'long', 'beret', 'apron', '#fac69e #7a3a2a #4f8a8b #efe9dc #5a4650 #5a3a34 #d2544a', { item: 'brush' }],
  ['sailor', 'Anh Hải', 'short', 'peaked', 'sailor', '#eab088 #2c2430 #eeeef4 #2f5d9e #2f4a78 #2c2a38 #eeeef4', {}],
  ['mayor', 'Chủ tịch', 'bald', null, 'suit', '#f2bd94 #77707f #3b3f5c #b8453f #34364c #2c2a34 #3b3f5c', { beard: 'mustache' }],
  ['nurse', 'Cô Hiền', 'bob', 'nurse', 'dress', '#fbd2ac #3c2a35 #f4b8c4 #d2544a #f4b8c4 #e8e6ee #d2544a', {}],
  ['adventurer', 'Anh Du', 'spiky', 'cap', 'vest', '#e8a87c #6a3f22 #d9d2a8 #6d7f3e #6a5236 #4a3428 #6d7f3e', { bag: 'pack' }],
  ['student', 'Bé Sóc', 'short', null, 'sailor', '#fac69e #33262f #eeeef4 #c4453f #3f4f86 #3a2c38 #c4453f', { kid: true, bag: 'satchel' }],
  ['gardener', 'Bác Điền', 'short', 'straw', 'overall', '#e8a87c #4a3428 #c45a42 #4f7f46 #4f6fa0 #5a3a2a #d9a94e', { item: 'hoe' }],
  ['florist', 'Chị Hoa', 'pony', null, 'apron', '#fac69e #b4532f #f2cf5b #5f9a58 #6a5a70 #6a4436 #e7839a', { item: 'flowers', sleeve: false }],
  ['chef', 'Bếp Hải', 'short', 'chef', 'coat', '#f2bd94 #3a2620 #eeeef4 #c4453f #4a4a5a #35303a #c4453f', { beard: 'mustache', item: 'ladle' }],
  ['grandma', 'Bà Liên', 'bun', null, 'dress', '#f0c0a0 #c9c6d2 #5f7d8c #b0577a #5f7d8c #4a3840 #b0577a', { glasses: true, shawl: true, old: true }],
  ['postman', 'Bưu tá Nam', 'short', 'peaked', 'shirt', '#e8a87c #3a2a28 #4f8f62 #f2d26a #3f4a5c #3a2c30 #3f7a54', { bag: 'satchel' }],
  ['princess', 'Miko Hana', 'long', 'tiara', 'robe', '#fbd2ac #2a2232 #f6f2ea #c4403c #c4403c #8a4a3a #e8b84a', {}],
  ['kid_boy', 'Bé Tí', 'spiky', 'cap', 'shirt', '#f2bd94 #4a2e22 #4f9fd0 #f4d35e #6a5a48 #8a3f3a #d2544a', { kid: true }],
  ['kid_girl', 'Bé Mây', 'twin', null, 'dress', '#fbd2ac #6a3a28 #f08a9c #fff0e0 #f08a9c #a8423c #f08a9c', { kid: true }],
  ['fisherman', 'Chú Bình', 'short', 'rain', 'jacket', '#e0a078 #8a8a94 #3f8a8a #e8d9b0 #4a5060 #3a3438 #d9a94e', { beard: 'full', item: 'rod' }],
  ['guard', 'Anh Vệ', 'short', 'peaked', 'jacket', '#eab088 #2c2430 #5a6a9a #e8b84a #3a4266 #2c2a34 #3a4266', {}],
  ['blacksmith', 'Bác Gốm', 'bald', null, 'apron', '#d89870 #3a2a24 #7a6a5a #b5643f #5a4a44 #3f2e28 #b5643f', { beard: 'full' }],
  ['miner', 'Chú Mỏ', 'short', 'hard', 'overall', '#d89870 #4a2e20 #8a5a44 #f4d35e #5a6478 #3f3430 #e8a83a', { item: 'pick' }],
  // người Kyoto
  ['lang_maiko', 'Maiko Sakura', 'bun', 'kanzashi', 'robe', '#fdeee2 #241c2c #d84a62 #f2c14a #a8324a #5a2a30 #f08a9c', {}],
  ['lang_miko', 'Vu nữ Yuki', 'long', null, 'robe', '#fbd2ac #2a2232 #f6f2ea #c4403c #c4403c #8a4a3a #c4403c', { sleeve: false }],
  ['lang_kannushi', 'Thầy giữ đền', 'short', 'eboshi', 'robe', '#f0c0a0 #4a4650 #eef0f4 #6a5a9e #8fa0c8 #2c2a34 #2c2838', {}],
  ['lang_monk', 'Sư thầy', 'bald', null, 'robe', '#e8a87c #4a3428 #4a4a5e #e0a83a #3a3a4c #5a3a2a #d9a94e', { item: 'staff' }],
  ['lang_boatman', 'Bác lái đò', 'short', 'straw', 'jacket', '#e0a078 #3a2a28 #31548a #e8d9b0 #2c3450 #3a2a24 #d9b060', {}],
  // hai bạn nhậu ở quán bia (gọi thẳng theo tên sheet)
  ['lang_troll', 'Troll', 'short', 'cap', 'overall', '#fac69e #33221c #4a7a52 #e8c14a #2f3a58 #3a2a24 #e8812e', { glasses: true }],
  ['lang_potter', 'Người dân làng gốm Bát Tràng', 'short', null, 'apron', '#eab088 #2c201c #3f74b0 #7a5236 #5a4234 #3a2a22 #7a5236', {}],
  // người Hy Lạp cổ: áo quấn, tay trần, dép buộc
  ['lang_philosopher', 'Cụ Sophos', 'bald', 'laurel', 'toga', '#eab088 #b8b4c4 #eeeef4 #3f6fb5 #eeeef4 #8a5a36 #6f9440', { beard: 'full', bare: true, old: true, item: 'staff' }],
  ['lang_athena', 'Cô Daphne', 'long', 'laurel', 'toga', '#fbd2ac #7a4a28 #f6f2ea #8a4a9a #f6f2ea #a8703c #e8b84a', { bare: true }],
  ['lang_athlete', 'Anh Nikos', 'spiky', 'laurel', 'toga', '#d89870 #3a2620 #f4ead2 #c4453f #f4ead2 #7a4a2a #6f9440', { bare: true }],
  ['lang_priestess', 'Cô Iris', 'bun', null, 'toga', '#f2bd94 #2a2232 #f2dfa8 #3f8a8a #f2dfa8 #a8703c #e8b84a', { bare: true }],
  ['rancher', 'Bác Sáu', 'short', 'cowboy', 'vest', '#e0a078 #5a3424 #c4554a #7a5232 #4f628a #5a3a2a #a8703c', { beard: 'mustache' }],
];

const CAST = LIST.map(([id, name, hair, hatKind, top, colors, extra]) => {
  const [skin, hairC, topC, trim, bottom, boot, hatC] = colors.split(' ');
  const ramps = Object.fromEntries(Object.entries({ skin, hair: hairC, top: topC, trim, bottom, boot, hat: hatC, white: '#eeeef4', wood: '#8a5a36', steel: '#a9b3c6' }).map(([k, v]) => [k, ramp(v, k === 'skin')]));
  return { id, name, hair, hat: hatKind, top, ramps, size: N, sh: extra.kid ? 12 : 14, ...extra };
});

const DIRS = ['down', 'left', 'right', 'up'], FRAMES = 4;
const flip = buf => { const o = new P.Buf(N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) o.px[y * N + x] = buf.px[y * N + (N - 1 - x)]; o.shadow = buf.shadow; return o; };
function draw(C, dir, f) {
  const i = ((f % FRAMES) + FRAMES) % FRAMES;
  if (dir === 'left') return flip(draw(C, 'right', i));
  const x = frame(C, i, Npcs.WALK[i]);
  VIEWS[dir === 'right' ? 'side' : dir](x, C);
  x.buf.shadow = C.sh;
  return x.buf;
}
module.exports = { CAST, DIRS, FRAMES, draw };
