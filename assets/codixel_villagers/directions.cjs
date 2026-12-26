// Nữ nhân vật chính đủ 4 hướng: đứng, đi, cuốc, chặt cây. Cùng số khung và fps với hero.json của game.
// Chạy được cả Node lẫn trình duyệt. Ô 64x64; toạ độ vẽ là toạ độ 48x48 của heroine.cjs, chừa lề cho dụng cụ.
(function (root) {
  'use strict';
  const node = typeof require === 'function' && typeof module !== 'undefined';
  const P = node ? require(require('path').join(require('os').homedir(), '.claude/skills/codixel/core/pixel.js')) : root.P;
  const H = node ? require('./heroine.cjs') : root.Heroine;
  const { N, layer, put, has, span, sym, dots, over, shade, limb, paint, eye, EYE, BLUSH, LIP } = H.kit;

  const CELL = 64, OX = 8, OY = 12;
  const ROWS = { idle: { count: 2, fps: 2 }, walk: { count: 4, fps: 8 }, hoe: { count: 6, fps: 14 }, chop: { count: 6, fps: 14 },
    // thế đánh tay không: vũ khí do game ghép vào theo GRIPS, xem src/features/combat/weaponSprite.js
    slash: { count: 6, fps: 14 }, smash: { count: 6, fps: 14 }, thrust: { count: 6, fps: 14 } };
  const DIRS = ['down', 'left', 'right', 'up'];
  const newBuf = () => { const b = new P.Buf(CELL, CELL); b.ox = -OX; b.oy = -OY; return b; };
  const shift = (L, dx, dy) => {
    if (!dx && !dy) return L;
    const o = layer();
    L.forEach((c, i) => { if (c) put(o, (i % N) + dx, Math.floor(i / N) + dy, c[0], c[1]); });
    return o;
  };

  /* ---------- tay với tới một điểm ---------- */
  function armTo(buf, sx, sy, hx, hy, near = true) {
    const L = layer(), t = near ? 2 : 1;
    const ex = (sx + hx) / 2 + (sx < 24 ? -1.2 : 1.2), ey = (sy + hy) / 2 + 2;
    limb(L, sx, sy, ex, ey, 2.5, 2.1, 'cream', t);
    if (near) shade(L, 'cream', { left: 1, right: 1 });
    limb(L, ex, ey, hx, hy, 1.7, 1.5, 'skin', t);
    limb(L, hx, hy, hx + 0.6, hy, 2, 2, 'skin', t);
    if (near) shade(L, 'skin', { left: 1, right: 1 });
    paint(buf, L);
  }

  /* ---------- cuốc và rìu ---------- */
  const WOOD = [[58, 30, 30], [126, 78, 46], [164, 110, 62], [208, 156, 92]];
  const IRON = [[42, 36, 66], [104, 112, 142], [164, 176, 198], [226, 236, 244]];
  const HEADS = {
    hoe: [[[-1, -1.5], [1.6, -1.5], [1.6, 8.5], [-3, 8.5], [-3, 6], [-1, 3]]],
    axe: [[[-4, 0], [1, 0], [2, 3], [3.5, 6.5], [1, 8.5], [-3, 9], [-7, 7.5], [-4.5, 4]], [[-4, 0], [0.5, 0], [0.5, -2.5], [-4, -2.5]]],
  };
  function tool(buf, type, [hx, hy], [tx, ty], side = 1) {
    const len = Math.hypot(tx - hx, ty - hy), ux = (tx - hx) / len, uy = (ty - hy) / len, vx = -uy * side, vy = ux * side;
    const px = new Map(), key = (x, y) => x + ',' + y;
    const add = (x, y, m, t) => px.set(key(Math.round(x), Math.round(y)), [Math.round(x), Math.round(y), m, t]);
    for (let a = -6; a <= len; a += 0.4) { add(hx + ux * a + vx, hy + uy * a + vy, WOOD, 1); add(hx + ux * a, hy + uy * a, WOOD, 2); }
    for (const poly of HEADS[type]) {
      const pts = poly.map(([a, b]) => [tx + ux * a + vx * b, ty + uy * a + vy * b]);
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++)
        for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++)
          if (P.inPoly(x, y, pts)) add(x, y, IRON, (x - tx) * vx + (y - ty) * vy > 6.5 ? 4 : 2);    // 4 = mép lưỡi đã mài
    }
    px.forEach(([x, y, m]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { if (!px.has(key(x + a, y + b))) buf.pset(x + a, y + b, P.col(m[0])); }));
    px.forEach(([x, y, m, t]) => {
      let tone = t;
      if (m === IRON) tone = t === 4 ? 3 : !px.has(key(x - 1, y)) || !px.has(key(x, y - 1)) ? 3 : !px.has(key(x + 1, y)) || !px.has(key(x, y + 1)) ? 1 : 2;
      else if (t === 2 && !px.has(key(x, y - 1))) tone = 3;
      buf.pset(x, y, P.col(m[tone]));
    });
  }

  /* =================== nhìn từ sau =================== */
  function back(buf, { b = 0, sway = 0, tipx = 0, lift = [0, 0], swing = [0, 0], noArms = false } = {}) {
    const legs = layer();
    [[17, 22], [25, 30]].forEach(([a, c], i) => { for (let y = 36; y <= 41 - lift[i]; y++) span(legs, y, a, c, 'denim'); });
    shade(legs, 'denim', { left: 1, right: 2 });
    paint(buf, legs);
    const boots = layer();
    [16, 25].forEach((x, i) => {
      const u = lift[i];
      span(boots, 43 - u, x + 1, x + 6, 'boot'); span(boots, 44 - u, x, x + 6, 'boot'); span(boots, 45 - u, x, x + 6, 'boot', 1);
      span(boots, 43 - u, x + 2, x + 4, 'boot', 3); put(boots, x + 3, 44 - u, 'boot', 1);
    });
    paint(buf, boots);
    const torso = layer();
    sym(torso, 28 + b, [5, 7, 7, 7, 7, 7], 'cream'); shade(torso, 'cream', { left: 2, right: 2 });
    sym(torso, 34, [7, 7, 8], 'denim'); shade(torso, 'denim', { left: 1, right: 2 });
    paint(buf, torso);
    if (!noArms) [-1, 1].forEach(s => {
      const arm = layer(), X = x => (s < 0 ? x : 47 - x), d = swing[s < 0 ? 0 : 1];
      [[14, 16], [12, 16], [12, 15], [12, 15]].forEach(([a, c], j) => span(arm, 29 + j + b, Math.min(X(a), X(c)), Math.max(X(a), X(c)), 'cream'));
      shade(arm, 'cream', { left: 1, right: 1 });
      for (let y = 33; y <= 37 + d; y++) span(arm, y + b, Math.min(X(12), X(14)), Math.max(X(12), X(14)), 'skin');
      shade(arm, 'skin', { left: 1, right: 1 });
      paint(buf, arm);
    });
    // suối tóc che lưng
    const hair = layer();
    [6, 9, 10, 11, 11, 12, 12, 12, 12, 12, 12, 12, 11, 11, 10, 10, 9, 9, 8, 8, 9, 9, 10, 10, 9].forEach((h, j) => {
      const d = j > 17 ? sway : 0;
      span(hair, 9 + j + b, 24 - h + d, 23 + h + d, 'hair');
    });
    [[14, 17, 3], [19, 22, 5], [24, 27, 4], [29, 33, 3]].forEach(([a, c, n]) => {
      for (let j = 0; j < n; j++) span(hair, 34 + j + b, a + sway + (j >> 1), c + sway - (j >> 1), 'hair');
    });
    shade(hair, 'hair', { left: 2, right: 3 });
    for (let y = 14; y < 38; y++) {
      const w = Math.round(Math.sin(y * 0.3)) + (y > 28 ? sway : 0);
      over(hair, [[16 + w, y + b], [28 + w, y + b]], 'hair', 3);
      over(hair, [[20 + w, y + b], [31 + w, y + b]], 'hair', 1);
      if (y > 20) over(hair, [[23 + w, y + b]], 'hair', 1);
      if (y > 18 && y < 27) over(hair, [[13 + w, y + b], [25 + w, y + b]], 'hair', y === 22 || y === 23 ? 4 : 3);
    }
    over(hair, [[16, 17], [17, 16], [18, 16], [19, 15], [20, 15], [27, 15], [28, 15], [29, 16], [30, 16], [31, 17]].map(([x, y]) => [x, y + b]), 'hair', 4);
    paint(buf, hair);
    // đuôi khăn đỏ ló bên vai (bên kia so với nhìn thẳng)
    const tail = layer();
    span(tail, 29 + b, 15, 18, 'red', 3); span(tail, 30 + b, 13 - (tipx >> 1), 16, 'red'); span(tail, 31 + b, 12 - tipx, 13, 'red'); span(tail, 32 + b, 11 - tipx, 12 - tipx, 'red', 1);
    paint(buf, tail);
    hat(buf, b, 0);
    const bow = layer();
    dots(bow, BOW.map(([x, y]) => [47 - x, y + b]), 'red', 2);
    dots(bow, [[35, 5], [34, 5], [35, 6]].map(([x, y]) => [x, y + b]), 'red', 3);
    dots(bow, [[34, 7], [33, 7]].map(([x, y]) => [x, y + b]), 'red', 1);
    paint(buf, bow);
  }
  const BOW = [[12, 5], [13, 5], [12, 6], [13, 6], [14, 6], [13, 7], [14, 7], [12, 8], [13, 8], [14, 8], [12, 9], [13, 9]];
  // mũ rơm giống hệt nhìn thẳng, dx dời ngang theo đầu
  function hat(buf, b, dx) {
    const crown = layer();
    sym(crown, 1 + b, [5, 7, 8, 9, 9, 10, 10, 10], 'straw', 2, dx);
    shade(crown, 'straw', { left: 3, right: 3, top: true });
    for (let y = 2; y <= 5; y++) for (let x = 15; x <= 32; x++) if ((x + y * 2) % 4 === 0) over(crown, [[x + dx, y + b]], 'straw', 1);
    over(crown, [[18, 2], [19, 2], [20, 2], [17, 3], [18, 3]].map(([x, y]) => [x + dx, y + b]), 'straw', 4);
    span(crown, 6 + b, 14 + dx, 33 + dx, 'red', 3); span(crown, 7 + b, 14 + dx, 33 + dx, 'red'); span(crown, 8 + b, 14 + dx, 33 + dx, 'red', 1);
    paint(buf, crown);
    const brim = layer();
    sym(brim, 9 + b, [13, 16, 17, 14], 'straw', 2, dx);
    shade(brim, 'straw', { left: 4, right: 4 });
    span(brim, 9 + b, 14 + dx, 33 + dx, 'straw', 1);
    for (let x = 8; x <= 39; x++) { if (x % 3 === 0) over(brim, [[x + dx, 10 + b], [x + 1 + dx, 11 + b]], 'straw', 1); if (x % 3 === 1) over(brim, [[x + dx, 10 + b]], 'straw', 4); }
    span(brim, 12 + b, 12 + dx, 35 + dx, 'straw', 1);
    paint(buf, brim);
  }

  /* =================== nhìn ngang, hướng phải =================== */
  function sideLeg(buf, hx, hy, [fx, lift], near) {
    const L = layer(), ax = hx + fx, ay = 43 - lift;
    const [kx, ky] = P.ik(hx, hy, ax, ay, 4.4, 4.4, 1);
    limb(L, hx, hy, kx, ky, 2.9, 2.4, 'denim', near ? 2 : 1);
    limb(L, kx, ky, ax, ay - 1, 2.4, 2.1, 'denim', near ? 2 : 1);
    if (near) shade(L, 'denim', { left: 1, right: 1 });
    const x = Math.round(ax), y = Math.round(ay);
    span(L, y, x - 2, x + 2, 'boot', near ? 3 : 1); span(L, y + 1, x - 3, x + 3, 'boot', near ? 2 : 1); span(L, y + 2, x - 3, x + 3, 'boot', near ? 1 : 0);
    if (near) dots(L, [[x, y + 1], [x + 2, y + 1]], 'straw', 3);
    paint(buf, L);
  }
  function side(buf, { b = 0, lean = 0, sway = 0, tipx = 0, blink = false, near = [1, 0], far = [-2, 0], hand = 0, noArms = false, behind = null } = {}) {
    const put2 = L => paint(buf, shift(L, lean, b));
    if (!noArms) armTo(buf, 27 + lean, 31 + b, 28 + lean - hand, 37 + b - Math.abs(hand) / 3, false);
    sideLeg(buf, 27, 36, far, false);
    if (behind) behind();

    const hair = layer();      // tóc buông sau lưng
    [[17, 27], [16, 27], [15, 27], [14, 26], [14, 26], [13, 26], [13, 26], [13, 26], [13, 25], [13, 25], [13, 25], [13, 24], [13, 24], [12, 24], [12, 23], [12, 23], [12, 23], [12, 22], [12, 22], [13, 21], [13, 21]]
      .forEach(([a, c], j) => { const y = 16 + j, d = j > 12 ? sway : 0; span(hair, y, a + d, c + d, 'hair'); });
    [[12, 15, 4], [17, 20, 5]].forEach(([a, c, n]) => { for (let j = 0; j < n; j++) span(hair, 37 + j, a + sway + (j >> 1), c + sway - (j >> 1), 'hair'); });
    shade(hair, 'hair', { left: 2, right: 2 });
    for (let y = 20; y < 40; y++) {
      const w = Math.round(Math.sin(y * 0.35)) + (y > 28 ? sway : 0);
      over(hair, [[16 + w, y]], 'hair', 3); over(hair, [[19 + w, y], [23 + w, y]], 'hair', 1);
    }
    put2(hair);

    const torso = layer();
    [[22, 27], [21, 28], [20, 29], [20, 29], [20, 29], [20, 29]].forEach(([a, c], j) => span(torso, 28 + j, a, c, 'cream'));
    for (let y = 34; y <= 37; y++) span(torso, y, 20, 29, 'denim');
    for (let y = 31; y <= 33; y++) span(torso, y, 26, 29, 'denim');
    dots(torso, [[22, 29], [23, 30], [24, 31], [25, 31]], 'denim', 2);
    shade(torso, 'cream', { left: 1, right: 1 }); shade(torso, 'denim', { left: 1, right: 2 });
    dots(torso, [[27, 31], [28, 31]], 'straw', 4);
    over(torso, [[22, 35], [23, 35], [24, 35], [22, 36]], 'denim', 0);
    put2(torso);
    sideLeg(buf, 25, 36, near, true);

    const face = layer();
    [[19, 31], [18, 32], [18, 32], [18, 32], [18, 32], [18, 32], [18, 32], [18, 32], [18, 32], [18, 33], [18, 33], [18, 32], [19, 31], [20, 30], [22, 28]]
      .forEach(([a, c], j) => span(face, 13 + j, a, c, 'skin'));
    span(face, 27, 22, 28, 'skin', 1);
    eye(face, 28, 20, blink);
    if (!blink) put(face, 31, 20, '=', EYE);
    dots(face, [[27, 24], [28, 24]], '=', BLUSH);
    dots(face, [[31, 25], [32, 25]], '=', LIP);
    put2(face);

    const cap = layer();
    [[19, 29], [17, 31], [16, 32], [15, 33], [15, 33], [15, 33], [15, 32], [15, 30], [15, 28], [15, 27], [15, 26], [15, 26], [15, 25], [15, 25], [15, 25], [16, 25], [16, 25], [17, 25], [18, 25], [20, 24]]
      .forEach(([a, c], j) => span(cap, 9 + j, a, c, 'hair'));
    [[30, 18], [31, 17], [32, 18], [33, 17], [27, 18], [29, 17]].forEach(([x, d]) => { for (let y = 13; y <= d; y++) put(cap, x, y, 'hair'); });
    shade(cap, 'hair', { left: 2, right: 0 });
    over(cap, [[19, 14], [20, 13], [21, 13], [22, 13]], 'hair', 4);
    over(cap, [[24, 18], [24, 19], [24, 20], [24, 21], [23, 22], [23, 23], [23, 24], [24, 25]], 'hair', 3);
    over(cap, [[20, 18], [19, 19], [19, 20], [19, 21], [19, 22], [20, 23], [20, 24]], 'hair', 1);
    put2(cap);

    const scarf = layer();
    span(scarf, 28, 20, 30, 'red', 3); span(scarf, 29, 21, 30, 'red'); span(scarf, 30, 25, 28, 'red', 1);
    put2(scarf);
    const tail = layer();
    span(tail, 29, 17, 20, 'red', 3); span(tail, 30, 14 - tipx, 18, 'red'); span(tail, 31, 13 - tipx, 15 - (tipx >> 1), 'red', 1);
    put2(tail);

    hat(buf, b, 1 + lean);
    const bow = layer();
    dots(bow, [[17, 5], [18, 5], [17, 6], [18, 6], [19, 6], [18, 7], [19, 7], [17, 8], [18, 8], [19, 8], [17, 9], [18, 9]], 'red', 2);
    dots(bow, [[17, 5], [18, 5], [17, 6]], 'red', 3);
    dots(bow, [[18, 7], [19, 7]], 'red', 1);
    put2(bow);
    if (!noArms) armTo(buf, 24 + lean, 31 + b, 24 + lean + hand, 37 + b - Math.abs(hand) / 3);
  }

  /* =================== đứng, đi =================== */
  const WALK = [
    { b: 0, lift: [0, 2], swing: [-2, 1], sway: 0, tipx: 0, near: [5, 0], far: [-5, 1], hand: -5 },
    { b: -1, lift: [0, 0], swing: [0, 0], sway: 1, tipx: 1, near: [1, 0], far: [0, 3], hand: -1 },
    { b: 0, lift: [2, 0], swing: [1, -2], sway: 0, tipx: 2, near: [-5, 1], far: [5, 0], hand: 5 },
    { b: -1, lift: [0, 0], swing: [0, 0], sway: -1, tipx: 1, near: [0, 3], far: [1, 0], hand: 1 },
  ];

  /* =================== cuốc, chặt: mỗi khung [tay, đầu dụng cụ, lớp, nhún, chúi] =================== */
  const F = 'front', B = 'back';
  const ACT = {
    hoe: {
      down: [[[31, 33], [44, 21], F, 0], [[32, 30], [42, 8], B, 0], [[31, 27], [36, -5], B, -1], [[28, 32], [41, 29], F, 0], [[25, 37], [26, 45], F, 1], [[25, 37], [26, 45], F, 1]],
      right: [[[31, 33], [43, 23], F, 0, 0], [[29, 26], [37, 8], F, -1, 0], [[23, 27], [6, 21], B, -1, -1], [[30, 27], [42, 12], F, 0, 0], [[33, 35], [46, 41], F, 1, 2], [[33, 35], [46, 41], F, 1, 2]],
      up: [[[33, 32], [45, 22], B, 0], [[35, 29], [45, 9], B, 0], [[33, 27], [36, -6], B, -1], [[34, 30], [45, 13], B, 0], [[35, 33], [46, 38], B, 1], [[35, 33], [46, 38], B, 1]],
    },
    chop: {
      down: [[[31, 33], [44, 22], F, 0], [[33, 30], [46, 13], B, 0], [[33, 29], [42, 2], B, -1], [[29, 33], [44, 32], F, 0], [[21, 36], [6, 40], F, 1], [[21, 36], [6, 40], F, 1]],
      right: [[[30, 33], [41, 23], F, 0, 0], [[23, 29], [7, 19], B, 0, -1], [[21, 31], [5, 26], B, 0, -1], [[29, 29], [38, 14], F, 0, 0], [[32, 33], [46, 30], F, 1, 1], [[32, 33], [46, 30], F, 1, 1]],
      up: [[[35, 33], [47, 30], B, 0], [[35, 30], [49, 16], B, 0], [[33, 27], [43, 1], B, -1], [[34, 31], [46, 18], B, 0], [[14, 31], [4, 18], B, 1], [[14, 31], [4, 18], B, 1]],
    },
  };
  // thế đánh: cùng dạng khung, "tip" chỉ để lấy hướng vũ khí
  const POSES = {
    slash: {
      down: [[[19, 33], [8, 27], F, 0], [[18, 32], [6, 24], B, 0], [[17, 33], [3, 32], B, 0], [[24, 37], [27, 50], F, 1], [[31, 34], [45, 34], F, 1], [[31, 33], [44, 26], F, 0]],
      right: [[[27, 34], [38, 28], F, 0, 0], [[22, 32], [10, 26], B, 0, -1], [[20, 33], [7, 31], B, 0, -1], [[33, 33], [47, 31], F, 0, 1], [[32, 35], [40, 45], F, 1, 2], [[31, 35], [33, 46], F, 0, 1]],
      up: [[[31, 33], [44, 30], B, 0], [[32, 33], [46, 34], F, 0], [[31, 34], [43, 41], F, 0], [[25, 30], [23, 14], B, -1], [[17, 31], [4, 26], B, 0], [[17, 34], [5, 36], B, 0]],
    },
    smash: ACT.chop,
    thrust: {
      down: [[[22, 34], [22, 48], F, 0], [[21, 31], [22, 45], F, 0], [[21, 30], [22, 44], F, -1], [[23, 39], [24, 53], F, 1], [[23, 40], [24, 54], F, 1], [[22, 36], [22, 50], F, 0]],
      right: [[[27, 35], [41, 33], F, 0, 0], [[22, 35], [36, 34], F, 0, -1], [[20, 35], [34, 34], F, 0, -1], [[34, 34], [48, 34], F, 1, 2], [[35, 34], [49, 34], F, 1, 2], [[30, 35], [44, 34], F, 0, 1]],
      up: [[[31, 33], [31, 19], B, 0], [[32, 36], [32, 22], B, 0], [[32, 37], [32, 23], B, 0], [[29, 28], [28, 14], B, -1], [[29, 27], [28, 13], B, -1], [[30, 32], [30, 18], B, 0]],
    },
  };
  // tay thứ hai nắm sau tay chính 4px theo cán
  function gripOf(hand, tip) {
    const len = Math.hypot(tip[0] - hand[0], tip[1] - hand[1]);
    return [hand[0] - (tip[0] - hand[0]) * 4 / len, hand[1] - (tip[1] - hand[1]) * 4 / len];
  }
  // toạ độ trong ô 64x64: [tay x, y, mũi x, y, vũ khí nằm trước thân, tay phụ x, y]
  const GRIPS = Object.fromEntries(Object.entries(POSES).map(([pose, dirs]) => [pose, Object.fromEntries(
    Object.entries(dirs).map(([dir, frames]) => [dir, frames.map(([hand, tip, z]) => {
      const g = gripOf(hand, tip);
      return [hand[0] + OX, hand[1] + OY, tip[0] + OX, tip[1] + OY, z === F ? 1 : 0, Math.round(g[0]) + OX, Math.round(g[1]) + OY];
    })]))]));

  // lưỡi quay về phía nào của cán
  const BLADE = { hoe: { down: 1, right: 1, up: -1 }, chop: { down: -1, right: 1, up: -1 } };
  const IMPACT = { hoe: { down: [21, 45], right: [46, 45], up: [47, 40] }, chop: { down: [6, 41], right: [46, 31], up: [5, 19] } };

  function action(buf, type, dir, f) {
    const bare = type in POSES;
    const [hand, tip, z, b, lean = 0] = (bare ? POSES : ACT)[type][dir][f];
    const grip = gripOf(hand, tip);
    const draw = () => { if (!bare) tool(buf, type === 'hoe' ? 'hoe' : 'axe', hand, tip, BLADE[type][dir]); };
    // hai bàn tay cùng nắm cán: vai bên nào với bàn tay gần bên đó
    const [l, r] = hand[0] <= grip[0] ? [hand, grip] : [grip, hand];
    const both = () => { armTo(buf, 15, 31 + b, l[0], l[1]); armTo(buf, 32, 31 + b, r[0], r[1]); };
    if (dir === 'right') {
      side(buf, { b, lean, near: [3, 0], far: [-4, 0], noArms: true, behind: z === B ? draw : null });
      armTo(buf, 27 + lean, 31 + b, grip[0], grip[1], false);
      if (z === F) draw();
      armTo(buf, 24 + lean, 31 + b, hand[0], hand[1]);
    } else if (dir === 'down') {
      if (z === B) draw();
      H.front(buf, { b, noArms: true, tipx: 1 });
      if (z === F) draw();
      both();
    } else {
      if (z === B) draw();
      both();
      back(buf, { b, noArms: true, tipx: 1 });
      if (z === F) draw();
    }
    if (!bare && f >= 4) {
      const [ix, iy] = IMPACT[type][dir], u = f - 3;
      const cols = type === 'hoe' ? [[176, 128, 84], [214, 176, 122], [240, 214, 160]] : [[146, 92, 52], [204, 150, 90], [242, 208, 146]];
      [[-4, -1], [4, -2], [-2, -4], [3, 1], [6, -5]].slice(0, type === 'hoe' ? 4 : 5).forEach(([dx, dy], i) => {
        const x = Math.min(ix + dx * u, 53), y = iy + dy * u, c = P.col(cols[i % 3]);
        buf.pset(x, y, c); buf.pset(x + 1, y, c);
        if (u === 1) { buf.pset(x, y + 1, c); buf.pset(x + 1, y + 1, P.col(cols[0])); }
      });
    }
  }

  const flip = buf => {
    const o = newBuf();
    for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) o.px[y * CELL + x] = buf.px[y * CELL + (CELL - 1 - x)];
    return o;
  };

  function draw(dir, act, f) {
    if (dir === 'left') return flip(draw('right', act, f));
    const k = ((f % ROWS[act].count) + ROWS[act].count) % ROWS[act].count;
    const buf = newBuf();
    if (act in ACT || act in POSES) action(buf, act, dir, k);
    else {
      const pose = act === 'walk' ? WALK[k] : { b: k, near: [2, 0], far: [-2, 0], hand: 1 };
      if (dir === 'down') H.front(buf, pose);
      else if (dir === 'up') back(buf, pose);
      else side(buf, pose);
    }
    return buf;
  }

  const api = { CELL, OX, OY, ROWS, DIRS, GRIPS, draw };
  if (node) module.exports = api;
  else root.Moves = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
