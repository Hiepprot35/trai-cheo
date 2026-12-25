// 10 NPC đủ 4 hướng đi: down = bản đã duyệt (npcs.cjs), up và right vẽ ở đây, left = lật right.
// 4 khung: đứng, bước, đứng, bước. Chạy được cả Node lẫn trình duyệt.
(function (root) {
  'use strict';
  const node = typeof require === 'function' && typeof module !== 'undefined';
  const P = node ? require(require('path').join(require('os').homedir(), '.claude/skills/codixel/core/pixel.js')) : root.P;
  const Npcs = node ? require('./npcs.cjs') : root.Npcs;
  const { N, layer, put, span, sym, dots, over, shade, limb, eye, EYE, GLINT, BLUSH, LIP,
    frame, boots, legs, hang, oval, rect, poly, cells, line, crease, blend, glow, steam } = Npcs.kit;
  const DIRS = ['down', 'left', 'right', 'up'], FRAMES = 4, FPS = 8;

  /* =============================== khung nhìn ngang, hướng phải =============================== */
  const PROFILE = [[19, 31], [18, 32], [18, 32], [18, 32], [18, 32], [18, 32], [18, 32], [18, 32], [18, 32], [18, 33], [18, 33], [18, 32], [19, 31], [20, 30], [22, 28]];
  function pface(x, { dx = 0, dy = 0, eyes = 'big', mouth = 'small', blush = true, brow = null, extra = null } = {}) {
    x.up(L => {
      PROFILE.forEach(([a, c], j) => span(L, 13 + dy + j, a + dx, c + dx, 'skin'));
      shade(L, 'skin', { left: 0, right: 1 });
      span(L, 27 + dy, 22 + dx, 28 + dx, 'skin', 1);
      const X = 28 + dx, Y = 20 + dy;
      if (eyes === 'big') { eye(L, X, Y, false); put(L, X + 3, Y, '=', EYE); }
      else if (eyes === 'small') { [[0, 1], [1, 1], [0, 2], [1, 2], [0, 3], [1, 3]].forEach(([i, j]) => put(L, X + i, Y + j, '=', EYE)); put(L, X, Y + 1, '=', GLINT); }
      else if (eyes === 'closed') dots(L, [[X, Y + 2], [X + 1, Y + 1], [X + 2, Y + 2]], '=', EYE);
      if (brow) span(L, Y - 1, X - 1, X + 2, brow[0], brow[1]);
      if (blush) dots(L, [[26 + dx, 24 + dy], [27 + dx, 24 + dy], [28 + dx, 24 + dy]], '=', BLUSH);
      if (mouth === 'small') dots(L, [[31 + dx, 25 + dy], [32 + dx, 25 + dy]], '=', LIP);
      if (mouth === 'smile') dots(L, [[30 + dx, 24 + dy], [31 + dx, 25 + dy], [32 + dx, 25 + dy]], '=', LIP);
      if (mouth === 'open') { dots(L, [[30 + dx, 24 + dy], [31 + dx, 24 + dy], [32 + dx, 24 + dy]], '=', EYE); dots(L, [[31 + dx, 25 + dy], [32 + dx, 25 + dy]], '=', LIP); }
      if (extra) extra(L);
    });
  }
  // một chân: near = chân phía người xem; foot = [lệch ngang, nhấc]
  function sleg(x, near, legM, bootM, { r = 2.9, bare = null, hipY = 36 } = {}) {
    const [fx, lift] = near ? x.pose.near : x.pose.far, hx = near ? 25 : 27;
    x.base(L => {
      const ax = hx + fx, ay = 43 - lift, [kx, ky] = P.ik(hx, hipY, ax, ay, 4.4, 4.4, 1), t = near ? 2 : 1;
      limb(L, hx, hipY, kx, ky, r, r - 0.5, legM, t);
      limb(L, kx, ky, ax, ay - 1, r - 0.5, r - 0.8, bare || legM, t);
      if (near) shade(L, legM, { left: 1, right: 1 });
      const X = Math.round(ax), Y = Math.round(ay);
      span(L, Y, X - 2, X + 2, bootM, near ? 3 : 1); span(L, Y + 1, X - 3, X + 3, bootM, near ? 2 : 1); span(L, Y + 2, X - 3, X + 3, bootM, near ? 1 : 0);
    });
  }
  // tay: vai -> bàn tay
  function sarm(x, sx, sy, hx, hy, m, { near = true, r = 2.5, bare = false, cuff = null, hand = 'skin' } = {}) {
    x.up(L => {
      const t = near ? 2 : 1, ex = (sx + hx) / 2 - 1.2, ey = (sy + hy) / 2 + 1.5;
      limb(L, sx, sy, ex, ey, r, r - 0.4, m, t);
      limb(L, ex, ey, hx, hy, r - 0.6, r - 0.8, bare ? 'skin' : m, t);
      if (near) shade(L, m, { left: 1, right: 1 });
      if (cuff) over(L, [-2, -1, 0, 1, 2].map(i => [Math.round(hx) + i, Math.round(hy) - 1]), m, t, cuff);
      oval(L, hx, hy + 1, 2, 2, hand, t);
      if (near) shade(L, hand, { left: 1, right: 1 });
    });
  }
  // tay đung đưa theo bước
  const swingArm = (x, near, m, o = {}) => {
    const s = x.pose.hand * (near ? 1 : -1), sx = near ? 24 : 27;
    sarm(x, sx, 31, sx + s, 37 - Math.abs(s) / 3, m, { near, ...o });
  };
  // thân nhìn ngang: rows = [[x0, x1], ...] từ y0
  const torso = (x, m, rows, y0 = 28, extra = null) => x.up(L => {
    rows.forEach(([a, c], j) => span(L, y0 + j, a, c, m));
    shade(L, m, { left: 1, right: 2 });
    if (extra) extra(L);
  });

  /* =============================== nhìn từ sau =============================== */
  // gáy: hai tai và cổ, tóc vẽ đè sau
  const nape = (x, dy = 0, dx = 0) => x.up(L => {
    sym(L, 14 + dy, [8, 9, 9, 9, 9, 9, 9, 9, 9, 8, 6, 5, 5, 4], 'skin', 2, dx);
    shade(L, 'skin', { left: 1, right: 2 });
    rect(L, 13 + dx, 20 + dy, 15 + dx, 23 + dy, 'skin'); rect(L, 32 + dx, 20 + dy, 34 + dx, 23 + dy, 'skin', 1);
  });
  const uback = (x, m, hw, y0 = 28, extra = null) => x.up(L => {
    sym(L, y0, hw, m); shade(L, m, { left: 2, right: 2 });
    if (extra) extra(L);
  });

  /* =============================== từng người =============================== */
  const VIEW = {};

  VIEW.barista = {
    side(x) {
      const s = x.sway;
      sleg(x, false, 'trouser', 'boot');
      x.up(L => {                                                     // đuôi ngựa hất ra sau
        limb(L, 19, 9, 11, 9, 3, 3.8, 'hair'); limb(L, 11, 9, 8, 15, 3.8, 3.4, 'hair'); limb(L, 8, 15, 9 - s, 22, 3.4, 2.4, 'hair'); limb(L, 9 - s, 22, 12 - s * 2, 26, 2.4, 0.8, 'hair');
        shade(L, 'hair', { left: 2, right: 1, top: true }); crease(L, 10, 10, 8, 18, 'hair', 3); crease(L, 12, 12, 11 - s, 22, 'hair', 1);
      });
      sleg(x, true, 'trouser', 'boot');
      torso(x, 'cream', [[22, 27], [21, 28], [20, 29], [20, 29], [20, 29], [20, 29], [20, 29], [20, 29]]);
      x.up(L => {                                                     // tạp dề phía trước, nơ sau lưng
        rect(L, 27, 31, 30, 35, 'apron'); rect(L, 21, 36, 31, 40, 'apron'); span(L, 35, 20, 30, 'apron', 1);
        shade(L, 'apron', { left: 2, right: 1 });
        line(L, 25, 28, 28, 31, 'apron', 1);
        dots(L, [[18, 34], [19, 35], [18, 36], [17, 35], [20, 37], [19, 38]], 'red', 2);
      });
      pface(x, { mouth: 'smile' });
      x.up(L => {
        [[19, 28], [17, 30], [16, 31], [15, 32], [15, 33], [15, 33], [15, 31], [15, 28], [15, 27], [15, 26], [15, 26], [15, 25], [15, 25], [16, 24], [17, 23], [19, 22]].forEach(([a, c], j) => span(L, 8 + j, a, c, 'hair'));
        [[27, 17], [28, 18], [29, 16], [31, 17], [32, 15], [33, 16]].forEach(([px, d]) => { for (let y = 12; y <= d; y++) put(L, px, y, 'hair'); });
        shade(L, 'hair', { left: 2, right: 1, top: true });
        crease(L, 19, 12, 25, 9, 'hair', 4); crease(L, 24, 17, 24, 22, 'hair', 3); crease(L, 19, 16, 19, 21, 'hair', 1);
      });
      x.up(L => { poly(L, [[18, 8], [13, 4], [14, 9]], 'red'); poly(L, [[18, 8], [22, 3], [23, 8]], 'red'); rect(L, 17, 6, 19, 9, 'red'); shade(L, 'red', { left: 1, right: 1, top: true }); });
      x.up(L => {                                                     // khay và ly trước ngực
        rect(L, 34, 27, 41, 33, 'white'); span(L, 34, 35, 40, 'white', 1); shade(L, 'white', { left: 2, right: 2 });
        span(L, 27, 34, 41, 'white', 3); span(L, 28, 35, 40, 'coffee');
        dots(L, [[42, 29], [43, 29], [43, 30], [43, 31], [42, 32]], 'white', 2);
        rect(L, 30, 35, 44, 36, 'metal'); span(L, 35, 30, 44, 'metal', 3);
      });
      sarm(x, 24, 31, 32, 36.5, 'cream');
      steam(x.buf, 37, 25 + x.b, x.k);
    },
    up(x) {
      const s = x.sway;
      legs(x, 'trouser'); boots(x, 'boot');
      x.up(L => {                                                     // khay ló ra bên trái
        rect(L, 4, 27, 11, 33, 'white'); shade(L, 'white', { left: 2, right: 2 }); span(L, 27, 4, 11, 'white', 3);
        rect(L, 1, 35, 15, 36, 'metal'); span(L, 35, 1, 15, 'metal', 3);
      });
      x.up(L => { limb(L, 14, 30, 12, 34, 2.6, 2.3, 'cream'); limb(L, 12, 35, 9, 36, 1.8, 1.6, 'skin'); shade(L, 'cream', { left: 1, right: 1 }); });
      uback(x, 'cream', [5, 7, 7, 7, 7, 7, 7, 7]);
      x.up(L => {                                                     // dây và eo tạp dề
        line(L, 18, 28, 27, 34, 'apron', 1); line(L, 29, 28, 20, 34, 'apron', 2);
        rect(L, 16, 34, 31, 36, 'apron'); shade(L, 'apron', { left: 2, right: 2 }); span(L, 34, 16, 31, 'apron', 3);
        rect(L, 16, 37, 18, 40, 'apron', 1); rect(L, 29, 37, 31, 40, 'apron', 1);
        dots(L, [[21, 34], [22, 35], [21, 36], [26, 34], [25, 35], [26, 36], [23, 35], [24, 35], [22, 37], [22, 38], [25, 37], [25, 38]], 'red', 2);
      });
      hang(x, 1, 'cream');
      x.up(L => {
        sym(L, 8, [6, 8, 9, 10, 10, 10, 10, 11, 11, 11, 11, 11, 11, 11, 10, 10, 9, 8, 6], 'hair');
        shade(L, 'hair', { left: 2, right: 3, top: true });
        crease(L, 16, 14, 17, 24, 'hair', 3); crease(L, 31, 14, 30, 24, 'hair', 1);
      });
      x.up(L => {                                                     // đuôi ngựa buông giữa lưng
        limb(L, 24, 8, 24, 16, 3.4, 4.4, 'hair'); limb(L, 24, 16, 24 + s, 26, 4.4, 3, 'hair'); limb(L, 24 + s, 26, 23 + s * 2, 31, 3, 0.8, 'hair');
        shade(L, 'hair', { left: 2, right: 2, top: true }); crease(L, 22, 12, 22 + s, 26, 'hair', 3); crease(L, 26, 14, 25 + s, 27, 'hair', 1);
      });
      x.up(L => { poly(L, [[24, 8], [18, 4], [18, 10]], 'red'); poly(L, [[24, 8], [30, 4], [30, 10]], 'red'); rect(L, 22, 6, 25, 9, 'red'); shade(L, 'red', { left: 1, right: 1, top: true }); });
    },
  };

  VIEW.smith = {
    side(x) {
      sleg(x, false, 'shirt', 'boot', { r: 3.4 });
      x.up(L => {                                                     // búa dựng sau lưng
        rect(L, 9, 17, 10, 42, 'wood'); line(L, 9, 17, 9, 42, 'wood', 3); dots(L, [[9, 38], [10, 39], [9, 40], [10, 41]], 'leather', 1);
        rect(L, 3, 9, 16, 17, 'steel'); shade(L, 'steel', { left: 2, right: 2, top: true }); span(L, 9, 4, 15, 'steel', 4); span(L, 17, 3, 16, 'steel', 1);
        rect(L, 9, 10, 10, 16, 'steel', 1);
      });
      x.up(L => { limb(L, 21, 31, 15, 35, 3.2, 2.6, 'skin'); limb(L, 15, 35, 11, 34, 2.6, 2, 'skin'); shade(L, 'skin', { left: 1, right: 2 }); oval(L, 10, 33.5, 2.6, 2.4, 'skin', 1); });
      torso(x, 'shirt', [[20, 29], [18, 31], [17, 32], [17, 32], [18, 31], [19, 31], [19, 31], [19, 31], [19, 31]], 28, L => {
        rect(L, 26, 31, 32, 36, 'leather'); rect(L, 20, 37, 33, 40, 'leather'); span(L, 37, 19, 33, 'leather', 1);
        line(L, 23, 28, 27, 31, 'leather', 1); span(L, 36, 19, 32, 'leather', 0); dots(L, [[28, 32], [31, 38]], 'steel', 4);
      });
      sleg(x, true, 'shirt', 'boot', { r: 3.4 });
      pface(x, { eyes: 'small', mouth: null, blush: false, brow: ['hair', 1] });
      x.up(L => {                                                     // râu quai nón
        poly(L, [[22, 20], [24, 24], [29, 25], [34, 24], [35, 28], [32, 32], [28, 34], [23, 31], [21, 25]], 'hair');
        shade(L, 'hair', { left: 2, right: 2 }); crease(L, 26, 27, 28, 31, 'hair', 3); crease(L, 31, 27, 30, 31, 'hair', 1); span(L, 26, 31, 33, 'skin', 1);
        oval(L, 21, 20, 2, 2.4, 'skin', 1);
      });
      x.up(L => {                                                     // khăn buộc đầu
        [[19, 29], [17, 31], [16, 32], [15, 33], [15, 33], [15, 34], [15, 34], [15, 34]].forEach(([a, c], j) => span(L, 9 + j, a, c, 'red'));
        span(L, 17, 15, 33, 'red', 1); shade(L, 'red', { left: 3, right: 2, top: true }); crease(L, 16, 15, 33, 15, 'red', 1);
        dots(L, [[20, 12], [25, 11], [30, 12], [23, 14], [28, 14]], 'red', 4);
      });
      x.up(L => { oval(L, 14, 15, 2.5, 2.5, 'red'); limb(L, 13, 16, 9 - x.sway, 20, 1.6, 1, 'red'); limb(L, 13, 16, 14 - x.sway, 24, 1.4, 0.8, 'red'); shade(L, 'red', { left: 1, right: 1, top: true }); });
      x.up(L => {
        oval(L, 23, 31, 4.2, 3.8, 'skin'); const hx = 31 + x.pose.hand * 0.4;
        limb(L, 23, 33, 24, 37, 3.4, 2.7, 'skin'); limb(L, 24, 37, hx, 35, 2.7, 2.2, 'skin'); shade(L, 'skin', { left: 2, right: 2, top: true });
        oval(L, hx, 34.5, 2.8, 2.6, 'skin'); shade(L, 'skin', { left: 1, right: 1 });
        over(L, [25, 26, 27, 28].flatMap(i => [[i, 35], [i, 36], [i, 37]]), 'skin', 1, 'leather');
      });
    },
    up(x) {
      legs(x, 'shirt', [[15, 22], [25, 32]]);
      boots(x, 'boot', { at: [13, 26], w: 9, top: 41 });
      uback(x, 'shirt', [8, 11, 12, 12, 11, 10, 10, 10, 10], 28, L => {
        line(L, 17, 28, 30, 36, 'leather', 1); line(L, 18, 28, 31, 36, 'leather'); line(L, 30, 28, 17, 36, 'leather'); line(L, 29, 28, 16, 36, 'leather', 3);
        rect(L, 15, 37, 32, 38, 'leather'); span(L, 37, 15, 32, 'leather', 3);
        rect(L, 15, 39, 19, 40, 'leather', 1); rect(L, 28, 39, 32, 40, 'leather', 1);
      });
      x.up(L => {                                                     // búa dựng bên trái
        rect(L, 5, 18, 6, 42, 'wood'); line(L, 5, 18, 5, 42, 'wood', 3); dots(L, [[5, 38], [6, 39], [5, 40], [6, 41]], 'leather', 1);
        rect(L, 1, 11, 12, 19, 'steel'); shade(L, 'steel', { left: 2, right: 2, top: true }); span(L, 11, 2, 11, 'steel', 4); span(L, 19, 1, 12, 'steel', 1);
        rect(L, 7, 12, 8, 18, 'steel', 1);
      });
      [-1, 1].forEach(side => x.up(L => {                             // hai tay vạm vỡ
        const X = v => (side < 0 ? v : 47 - v), d = x.swing(side < 0 ? 0 : 1), hx = side < 0 ? 8 : 11;
        oval(L, X(12.5), 31, 4.2, 3.8, 'skin'); limb(L, X(11), 32, X(9.5), 36, 3.6, 2.8, 'skin'); limb(L, X(9.5), 36, X(hx), 39 + d, 2.8, 2.2, 'skin');
        shade(L, 'skin', { left: 2, right: 2, top: true });
        over(L, [8, 9, 10, 11, 12, 13].flatMap(i => [[X(i), 37], [X(i), 38]]), 'skin', 1, 'leather');
        oval(L, X(hx), 40 + d, 2.8, 2.6, 'skin'); shade(L, 'skin', { left: 1, right: 1 });
      }));
      nape(x);
      x.up(L => { sym(L, 21, [10, 10, 9, 8, 6], 'hair'); shade(L, 'hair', { left: 2, right: 2 }); crease(L, 20, 22, 20, 25, 'hair', 3); crease(L, 28, 22, 28, 25, 'hair', 1); });
      x.up(L => {
        sym(L, 8, [6, 8, 9, 10, 10, 11, 11, 11, 11, 11, 11, 11], 'red'); span(L, 20, 13, 34, 'red', 1);
        shade(L, 'red', { left: 3, right: 3, top: true }); crease(L, 14, 16, 33, 16, 'red', 1);
        dots(L, [[18, 11], [23, 10], [28, 11], [17, 14], [30, 13], [21, 18], [27, 18]], 'red', 4);
      });
      x.up(L => { oval(L, 24, 17, 3, 2.6, 'red'); limb(L, 23, 18, 21 - x.sway, 23, 1.6, 0.9, 'red'); limb(L, 25, 18, 27 - x.sway, 22, 1.6, 0.9, 'red'); shade(L, 'red', { left: 1, right: 1, top: true }); crease(L, 23, 16, 25, 16, 'red', 4); });
    },
  };

  VIEW.seeds = {
    side(x) {
      const s = x.sway;
      sarm(x, 28, 31, 28 - x.pose.hand, 37, 'tunic', { near: false });
      x.up(L => {                                                     // áo choàng bay ra sau
        poly(L, [[20, 12], [28, 14], [28, 40], [17, 41], [6 - s, 42], [10, 30], [11, 18]], 'hood');
        shade(L, 'hood', { left: 3, right: 3 }); crease(L, 13, 30, 10, 40, 'hood', 1); crease(L, 17, 30, 16, 39, 'hood', 3);
        for (let i = 8; i <= 26; i += 3) over(L, [[i, 40], [i + 1, 40]], 'hood', 3, 'gold');
      });
      sleg(x, false, 'tunic', 'boot'); sleg(x, true, 'tunic', 'boot');
      torso(x, 'tunic', [[22, 27], [21, 28], [20, 29], [20, 29], [20, 29], [21, 29], [21, 29], [20, 30], [20, 30], [19, 30], [19, 31], [19, 31], [18, 32]], 28, L => {
        span(L, 34, 21, 29, 'bag', 1); span(L, 40, 18, 32, 'gold', 1); for (let i = 19; i <= 31; i += 3) put(L, i, 40, 'hood', 3);
        crease(L, 25, 36, 26, 39, 'tunic', 1);
      });
      pface(x, { mouth: 'smile' });
      x.up(L => { fringe(L, 23, 13, [18, 17, 16, 16, 17, 16, 15, 16, 17, 18]); shade(L, 'hair', { left: 1, right: 1 }); crease(L, 26, 15, 29, 14, 'hair', 4); });
      x.up(L => {                                                     // bím tóc trước vai
        for (let i = 0; i < 5; i++) oval(L, 25 + (i > 2 ? s * 0.5 : 0) + (i % 2 ? 0.5 : -0.5), 25 + i * 3, 2.1, 1.9, 'hair');
        shade(L, 'hair', { left: 1, right: 1, top: true }); span(L, 38, 24, 26, 'gold'); span(L, 39, 24, 26, 'hair');
      });
      x.up(L => {                                                     // khăn trùm nhìn ngang
        poly(L, [[24, 3], [28, 4], [33, 8], [35, 13], [33, 16], [30, 12], [26, 11], [23, 13], [21, 18], [22, 27], [20, 31], [15, 29], [12, 21], [13, 12], [17, 6]], 'hood');
        shade(L, 'hood', { left: 3, right: 3, top: true }); crease(L, 17, 10, 23, 6, 'hood', 4); crease(L, 16, 14, 17, 27, 'hood', 1); crease(L, 25, 9, 32, 13, 'hood', 1);
        for (let i = 24; i <= 32; i += 3) over(L, [[i, i > 29 ? 12 : 10]], 'hood', 4, 'gold');
      });
      x.up(L => {                                                     // mầm cây và túi bên hông
        [[13, 0], [17, -3], [21, 0]].forEach(([px, h], i) => { const t = px + (i === 1 ? s : -s * (i - 1)), top = 30 + h; line(L, px, 35, t, top, 'leaf', 1); oval(L, t - 2, top, 2.2, 1.5, 'leaf', 3); oval(L, t + 2, top - 1, 2.2, 1.5, 'leaf'); });
      });
      x.up(L => {
        poly(L, [[11, 34], [23, 34], [25, 37], [24, 42], [21, 44], [13, 44], [10, 42], [10, 37]], 'bag'); shade(L, 'bag', { left: 2, right: 2 });
        poly(L, [[11, 34], [23, 34], [24, 38], [17, 41], [11, 38]], 'bag', 3); crease(L, 11, 38, 17, 41, 'bag', 0); crease(L, 17, 41, 24, 38, 'bag', 0);
        rect(L, 16, 39, 18, 42, 'gold'); line(L, 24, 29, 18, 34, 'bag', 1);
      });
      swingArm(x, true, 'tunic', { cuff: 'gold' });
    },
    up(x) {
      const s = x.sway;
      boots(x, 'boot');
      uback(x, 'tunic', [5, 7, 7, 7, 7, 6, 6, 7, 7, 8, 8, 8, 9, 9]);
      hang(x, -1, 'tunic', { cuff: 'gold' }); hang(x, 1, 'tunic', { cuff: 'gold' });
      x.up(L => {
        poly(L, [[18, 12], [30, 12], [37, 20], [38, 30], [42 + s, 41], [32, 40], [24, 42], [16, 40], [6 - s, 41], [10, 30], [11, 20]], 'hood');
        shade(L, 'hood', { left: 3, right: 4 });
        crease(L, 24, 24, 24, 40, 'hood', 1); crease(L, 17, 26, 14, 39, 'hood', 1); crease(L, 31, 26, 34, 39, 'hood', 1); crease(L, 18, 26, 15, 39, 'hood', 3);
        for (let i = 8; i <= 40; i += 3) over(L, [[i, 39], [i + 1, 39]], 'hood', 3, 'gold');
      });
      x.up(L => {
        poly(L, [[22, 3], [26, 3], [33, 7], [37, 13], [37, 22], [32, 27], [24, 30], [16, 27], [11, 22], [11, 13], [15, 7]], 'hood');
        shade(L, 'hood', { left: 3, right: 3, top: true });
        crease(L, 24, 5, 24, 28, 'hood', 1); crease(L, 16, 10, 22, 6, 'hood', 4);
        [[12, 22, 16, 26], [16, 26, 24, 29], [24, 29, 32, 26], [32, 26, 36, 22]].forEach(([a, b, c, d]) => over(L, cells(a, b, c, d), 'hood', 3, 'gold'));
      });
      x.up(L => {                                                     // túi đeo bên trái
        [[6, 0], [10, -3], [13, 0]].forEach(([px, h]) => { line(L, px, 35, px + s, 30 + h, 'leaf', 1); oval(L, px + s, 30 + h, 2.2, 1.6, 'leaf', 3); });
        poly(L, [[3, 33], [15, 33], [17, 36], [16, 42], [13, 44], [6, 44], [2, 41], [2, 36]], 'bag'); shade(L, 'bag', { left: 2, right: 2 });
        span(L, 37, 3, 15, 'bag', 1); line(L, 15, 34, 20, 28, 'bag', 1);
      });
    },
  };

  VIEW.fisher = {
    side(x) {
      const s = x.sway;
      sarm(x, 27, 31, 27 - x.pose.hand, 37, 'coat', { near: false, r: 2.9 });
      sleg(x, false, 'navy', 'navy', { r: 3.2 }); sleg(x, true, 'navy', 'navy', { r: 3.2 });
      torso(x, 'coat', [[22, 27], [21, 28], [20, 29], [20, 29], [19, 29], [19, 29], [19, 29], [19, 30], [18, 30], [18, 30], [18, 31], [18, 31]], 28, L => {
        crease(L, 27, 30, 28, 39, 'coat', 0); [32, 35, 38].forEach(y => span(L, y, 26, 28, 'navy'));
        span(L, 39, 18, 31, 'coat', 1); poly(L, [[24, 27], [30, 28], [28, 32], [23, 29]], 'coat', 3); span(L, 35, 19, 23, 'coat', 1);
      });
      const hx = 32 + x.pose.hand * 0.3;
      x.up(L => {                                                     // cần câu vác vai
        line(L, hx + 4, 39, 6, 5, 'bamboo'); line(L, hx + 4, 40, 6, 6, 'bamboo', 1);
        [[29, 31], [20, 20], [12, 11]].forEach(([px, py]) => span(L, py, px - 1, px + 1, 'hair', 2));
      });
      const sw = [0, 0, -1, 1][x.k % 4];
      for (let y = 5 + x.b; y < 20; y++) blend(x.buf, 6 + (sw * (y - 5)) / 16, y, [228, 238, 255], 0.7);
      [[0, 0, [216, 66, 58]], [-1, 1, [216, 66, 58]], [0, 1, [248, 120, 100]], [1, 1, [160, 34, 58]], [-1, 2, [246, 240, 226]], [0, 2, [255, 255, 255]], [1, 2, [196, 184, 200]]]
        .forEach(([dx, dy, c]) => x.buf.pset(6 + sw + dx, 20 + dy, P.col(c)));
      pface(x, { eyes: 'small', brow: ['hair', 1], extra: L => dots(L, [[24, 26], [26, 25], [28, 27], [30, 26], [25, 27], [32, 27]], 'skin', 1) });
      x.up(L => {
        rect(L, 16, 16, 21, 25, 'hair'); dots(L, [[22, 17], [23, 17], [22, 18], [17, 26], [19, 26]], 'hair', 2);
        shade(L, 'hair', { left: 1, right: 1 }); oval(L, 22, 21, 2, 2.4, 'skin');
      });
      x.up(L => {                                                     // mũ len
        [[20, 29], [18, 31], [17, 32], [16, 33], [15, 33], [15, 33], [15, 33]].forEach(([a, c], j) => span(L, 7 + j, a, c, 'navy'));
        shade(L, 'navy', { left: 3, right: 3, top: true });
        for (let i = 15; i <= 34; i++) for (let y = 13; y <= 17; y++) put(L, i, y, 'navy', i % 3 === 0 ? 1 : i % 3 === 1 ? 3 : 2);
        span(L, 13, 15, 34, 'navy', 4);
      });
      x.up(L => { oval(L, 23, 5, 3.6, 3.4, 'white'); shade(L, 'white', { left: 1, right: 2, top: true }); dots(L, [[22, 4], [24, 6]], 'white', 1); });
      sarm(x, 24, 31, hx, 34.5, 'coat', { r: 2.9, cuff: 'navy' });
    },
    up(x) {
      boots(x, 'navy', { at: [15, 25], w: 8, top: 39 });
      x.up(L => {                                                     // cần câu dựng bên trái
        line(L, 10, 43, 6, 22, 'bamboo'); line(L, 9, 43, 5, 22, 'bamboo', 1); line(L, 6, 22, 2, 4, 'bamboo', 3);
        [[9, 39], [8, 32], [6, 25], [4, 15]].forEach(([px, py]) => span(L, py, px - 2, px + 1, 'hair', 2));
      });
      const sw = [0, 0, -1, 1][x.k % 4];
      for (let y = 5 + x.b; y < 24; y++) blend(x.buf, 2 + (sw * (y - 5)) / 20, y, [228, 238, 255], 0.7);
      [[0, 0, [216, 66, 58]], [0, 1, [248, 120, 100]], [1, 1, [160, 34, 58]], [0, 2, [255, 255, 255]], [1, 2, [196, 184, 200]]]
        .forEach(([dx, dy, c]) => x.buf.pset(2 + sw + dx, 24 + dy, P.col(c)));
      uback(x, 'coat', [6, 8, 9, 9, 9, 9, 9, 10, 10, 10, 11, 11], 28, L => {
        crease(L, 24, 31, 24, 39, 'coat', 0); crease(L, 25, 31, 25, 39, 'coat', 3); span(L, 39, 13, 34, 'coat', 1);
        sym(L, 28, [7, 8, 7], 'coat', 3); crease(L, 17, 30, 30, 30, 'coat', 1);
      });
      hang(x, -1, 'coat', { r: 2.9, cuff: 'navy' }); hang(x, 1, 'coat', { r: 2.9, cuff: 'navy' });
      nape(x);
      x.up(L => { sym(L, 16, [10, 10, 10, 10, 10, 9, 7, 5], 'hair'); shade(L, 'hair', { left: 2, right: 2 }); crease(L, 18, 19, 19, 24, 'hair', 3); crease(L, 29, 19, 28, 24, 'hair', 1); crease(L, 24, 20, 24, 25, 'hair', 1); });
      x.up(L => {
        sym(L, 7, [5, 8, 9, 10, 10, 10, 11], 'navy'); shade(L, 'navy', { left: 3, right: 3, top: true });
        for (let i = 13; i <= 34; i++) for (let y = 13; y <= 17; y++) put(L, i, y, 'navy', i % 3 === 0 ? 1 : i % 3 === 1 ? 3 : 2);
        span(L, 13, 13, 34, 'navy', 4);
        for (let i = 17; i <= 31; i += 4) crease(L, i, 9, i - (i < 24 ? 1 : -1), 12, 'navy', 1);
      });
      x.up(L => { oval(L, 24, 5, 3.6, 3.4, 'white'); shade(L, 'white', { left: 1, right: 2, top: true }); dots(L, [[23, 4], [25, 6]], 'white', 1); });
    },
  };

  const AXE_UP = L => {                                               // rìu dựng bên phải (mặt sau)
    line(L, 37, 43, 37, 8, 'wood', 3); line(L, 36, 43, 36, 8, 'wood'); line(L, 35, 40, 35, 12, 'wood', 1);
    span(L, 43, 35, 38, 'wood');
    poly(L, [[33, 7], [37, 7], [40, 5], [45, 3], [46, 8], [46, 13], [45, 18], [40, 15], [37, 13], [33, 13]], 'steel');
    shade(L, 'steel', { left: 1, right: 2, top: true });
    crease(L, 44, 4, 45, 9, 'steel', 4); crease(L, 45, 9, 44, 17, 'steel', 4); crease(L, 42, 6, 43, 14, 'steel', 1);
    rect(L, 35, 8, 37, 12, 'steel', 1); put(L, 36, 9, 'steel', 4);
  };
  VIEW.carpenter = {
    side(x) {
      sleg(x, false, 'trouser', 'boot', { r: 3.1 });
      const hx = 32 + x.pose.hand * 0.3;
      x.up(L => {                                                     // rìu dựng sau lưng
        line(L, 9, 43, 9, 8, 'wood', 3); line(L, 10, 43, 10, 8, 'wood'); line(L, 11, 40, 11, 12, 'wood', 1); span(L, 43, 8, 11, 'wood');
        poly(L, [[13, 7], [9, 7], [6, 5], [2, 3], [1, 8], [1, 13], [2, 18], [6, 15], [9, 13], [13, 13]], 'steel');
        shade(L, 'steel', { left: 2, right: 1, top: true }); crease(L, 2, 4, 1, 9, 'steel', 4); crease(L, 1, 9, 2, 17, 'steel', 4); crease(L, 4, 6, 3, 14, 'steel', 1);
        rect(L, 9, 8, 11, 12, 'steel', 1); put(L, 10, 9, 'steel', 4);
      });
      x.up(L => { limb(L, 21, 31, 15, 35, 2.6, 2.2, 'shirt'); limb(L, 15, 35, 11, 33, 2, 1.7, 'skin'); shade(L, 'shirt', { left: 1, right: 1 }); oval(L, 10, 32.5, 2.3, 2.3, 'skin', 1); });
      sleg(x, true, 'trouser', 'boot', { r: 3.1 });
      torso(x, 'shirt', [[21, 28], [20, 29], [19, 30], [19, 30], [19, 30], [20, 30], [20, 30], [20, 30]], 28, L => {
        for (let y = 28; y <= 35; y++) for (let i = 19; i <= 30; i++) if (i % 5 === 1 || y % 4 === 1) over(L, [[i, y]], 'shirt', 1);
        line(L, 25, 29, 26, 35, 'belt'); rect(L, 20, 35, 30, 37, 'belt'); span(L, 35, 20, 30, 'belt', 3); rect(L, 29, 35, 30, 37, 'gold');
        rect(L, 21, 37, 26, 41, 'belt'); span(L, 38, 21, 26, 'belt', 3); put(L, 23, 39, 'gold', 4);
      });
      x.up(L => { rect(L, 23, 34, 24, 37, 'wood'); rect(L, 19, 34, 20, 42, 'gold'); for (let y = 35; y <= 41; y += 2) put(L, 19, y, 'belt', 0); });
      pface(x, { eyes: 'small', mouth: null });
      x.up(L => { oval(L, 33, 22.5, 2, 1.8, 'skin'); put(L, 33, 21, 'skin', 4); });            // mũi to
      x.up(L => {
        rect(L, 17, 15, 21, 25, 'grey'); shade(L, 'grey', { left: 1, right: 1 }); span(L, 19, 27, 31, 'grey'); span(L, 18, 28, 30, 'grey', 3);
        oval(L, 22, 21, 2, 2.4, 'skin');
      });
      x.up(L => { oval(L, 30, 26, 4.6, 2.2, 'grey'); oval(L, 34, 25.5, 2, 1.6, 'grey'); shade(L, 'grey', { left: 2, right: 2, top: true }); crease(L, 28, 27, 33, 26, 'grey', 1); });
      x.up(L => {                                                     // mũ lưỡi trai
        poly(L, [[18, 8], [29, 7], [34, 10], [35, 15], [15, 16], [15, 11]], 'cap'); poly(L, [[31, 14], [40, 14], [41, 16], [31, 16]], 'cap', 1);
        shade(L, 'cap', { left: 3, right: 3, top: true }); crease(L, 16, 14, 34, 13, 'cap', 1); crease(L, 19, 10, 25, 8, 'cap', 4);
      });
      sarm(x, 24, 31, hx, 35, 'shirt', { r: 2.8 });
    },
    up(x) {
      legs(x, 'trouser');
      x.base(L => { crease(L, 19, 38, 20, 42, 'trouser', 1); crease(L, 28, 38, 27, 42, 'trouser', 1); crease(L, 23, 36, 24, 40, 'trouser', 0); }, false);
      boots(x, 'boot');
      x.up(AXE_UP);
      uback(x, 'shirt', [7, 9, 9, 9, 9, 8, 8, 8], 28, L => {
        for (let y = 28; y <= 35; y++) for (let i = 15; i <= 32; i++) if (i % 5 === 1 || y % 4 === 1) over(L, [[i, y]], 'shirt', i % 5 === 1 && y % 4 === 1 ? 0 : 1);
        line(L, 18, 28, 28, 35, 'belt', 1); line(L, 19, 28, 29, 35, 'belt'); line(L, 29, 28, 19, 35, 'belt'); line(L, 28, 28, 18, 35, 'belt', 3);
        rect(L, 15, 35, 32, 37, 'belt'); span(L, 35, 15, 32, 'belt', 3); span(L, 37, 15, 32, 'belt', 1);
        [[15, 20], [27, 32]].forEach(([a, c]) => { rect(L, a, 37, c, 41, 'belt'); span(L, 38, a, c, 'belt', 3); put(L, (a + c) >> 1, 39, 'gold', 4); });
      });
      hang(x, -1, 'shirt', { r: 2.8 });
      x.up(L => { limb(L, 33, 30.5, 36, 34, 2.8, 2.5, 'shirt'); shade(L, 'shirt', { left: 1, right: 1 }); limb(L, 36, 34, 37, 31, 2.2, 1.9, 'skin'); oval(L, 37.5, 31, 2.4, 2.4, 'skin'); shade(L, 'skin', { left: 1, right: 1 }); });
      nape(x);
      x.up(L => { sym(L, 15, [10, 10, 10, 10, 10, 9, 8, 5], 'grey'); shade(L, 'grey', { left: 2, right: 3 }); crease(L, 19, 18, 18, 23, 'grey', 1); crease(L, 24, 19, 24, 24, 'grey', 1); crease(L, 29, 18, 30, 23, 'grey', 1); });
      x.up(L => {
        poly(L, [[19, 7], [29, 7], [34, 10], [35, 16], [13, 16], [14, 10]], 'cap'); shade(L, 'cap', { left: 3, right: 3, top: true });
        crease(L, 14, 14, 34, 14, 'cap', 1); crease(L, 24, 7, 24, 13, 'cap', 1); crease(L, 17, 10, 22, 8, 'cap', 4);
        rect(L, 21, 14, 26, 15, 'cap', 0); dots(L, [[23, 6], [24, 6]], 'cap', 4);
      });
    },
  };

  VIEW.herbalist = {
    side(x) {
      const s = x.sway;
      sarm(x, 28, 31, 28 - x.pose.hand, 37, 'jade', { near: false, r: 2.9, cuff: 'cream' });
      sleg(x, false, 'cream', 'boot'); sleg(x, true, 'cream', 'boot');
      x.up(L => {                                                     // tóc dài buông sau
        poly(L, [[17, 12], [28, 14], [25, 30], [23 + s, 37], [19 + s, 40], [14 + s, 38], [12, 30], [13, 18]], 'hair');
        shade(L, 'hair', { left: 2, right: 2 }); crease(L, 17, 20, 16 + s, 37, 'hair', 3); crease(L, 22, 22, 20 + s, 37, 'hair', 1);
      });
      torso(x, 'jade', [[22, 27], [21, 28], [20, 29], [20, 29], [21, 29], [21, 29], [21, 29], [20, 30], [20, 30], [20, 30], [19, 31], [19, 31], [19, 31]], 28, L => {
        rect(L, 29, 33, 30, 40, 'cream'); span(L, 34, 21, 29, 'jade', 0); span(L, 35, 21, 29, 'gold', 1); span(L, 40, 19, 31, 'gold', 1);
        for (let i = 20; i <= 30; i += 3) put(L, i, 40, 'gold', 4); line(L, 25, 28, 29, 32, 'gold', 1); crease(L, 23, 36, 22, 39, 'jade', 1);
      });
      x.up(L => {                                                     // túi thảo dược sau hông
        [[14, 31], [17, 29], [20, 32]].forEach(([px, py], i) => { line(L, px, 36, px + (i === 1 ? s : 0), py, 'leaf', 1); oval(L, px - 1 + (i === 1 ? s : 0), py, 1.8, 2.2, 'leaf', 3); });
        poly(L, [[12, 34], [21, 34], [22, 41], [19, 43], [13, 43], [11, 40]], 'bag'); shade(L, 'bag', { left: 2, right: 2 }); span(L, 35, 12, 21, 'bag', 3); rect(L, 15, 36, 17, 38, 'gold');
        line(L, 20, 34, 24, 29, 'bag', 1);
      });
      pface(x, { eyes: 'small', mouth: 'small', blush: false });
      x.up(L => {
        [[20, 28], [17, 31], [15, 32], [14, 33], [14, 33], [14, 31], [14, 28], [14, 27], [14, 26], [14, 25], [14, 25], [14, 25], [14, 25], [14, 25], [15, 24], [15, 23]].forEach(([a, c], j) => span(L, 9 + j, a, c, 'hair'));
        rect(L, 24, 14, 25, 30, 'hair'); [[30, 17], [32, 18], [33, 16]].forEach(([px, d]) => { for (let y = 13; y <= d; y++) put(L, px, y, 'hair'); });
        shade(L, 'hair', { left: 2, right: 1, top: true }); crease(L, 18, 13, 25, 11, 'hair', 4); crease(L, 19, 17, 19, 23, 'hair', 1); crease(L, 24, 15, 24, 28, 'hair', 3);
      });
      x.up(L => { oval(L, 22, 6, 5.6, 4.4, 'hair'); shade(L, 'hair', { left: 2, right: 2, top: true }); crease(L, 19, 5, 23, 3, 'hair', 4); });
      x.up(L => { line(L, 14, 4, 30, 9, 'gold'); oval(L, 13.5, 4, 1.8, 1.8, 'jade', 3); put(L, 13, 3, 'jade', 4); });
      x.up(L => {                                                     // kính tròn
        [[-1, -3], [0, -3], [1, -3], [-2, -2], [2, -2], [-3, -1], [3, -1], [-3, 0], [3, 0], [-3, 1], [3, 1], [-2, 2], [2, 2], [-1, 3], [0, 3], [1, 3]]
          .forEach(([dx, dy]) => put(L, 29 + dx, 22 + dy, 'frame', dy < 0 ? 2 : 1));
        put(L, 27, 21, 'white', 4); span(L, 21, 23, 25, 'frame', 1);
      }, false);
      sarm(x, 24, 31, 32, 35, 'jade', { r: 2.9, cuff: 'cream' });
      x.up(L => {                                                     // lọ thuốc phát sáng
        oval(L, 36, 39, 4.6, 4.4, 'potion'); shade(L, 'potion', { left: 2, right: 2 });
        rect(L, 34, 32, 38, 35, 'white'); rect(L, 35, 30, 37, 32, 'bag'); span(L, 36, 33, 39, 'potion', 3); dots(L, [[33, 37], [33, 38], [34, 37]], 'potion', 4);
      });
      x.up(L => { oval(L, 33, 36, 2, 1.8, 'skin'); shade(L, 'skin', { left: 1, right: 1 }); });
      glow(x.buf, 36, 39 + x.b, 8, [255, 150, 235], [0.1, 0.18, 0.28, 0.18][x.k % 4]);
    },
    up(x) {
      const s = x.sway;
      boots(x, 'boot', { at: [17, 24], w: 7 });
      x.base(L => { rect(L, 17, 37, 22, 42 - x.lift(0), 'cream'); rect(L, 25, 37, 30, 42 - x.lift(1), 'cream'); shade(L, 'cream', { left: 1, right: 2 }); });
      x.up(L => { oval(L, 39, 39, 4.6, 4.4, 'potion'); shade(L, 'potion', { left: 2, right: 2 }); rect(L, 37, 32, 41, 35, 'white'); });
      glow(x.buf, 39, 39 + x.b, 8, [255, 150, 235], [0.1, 0.18, 0.28, 0.18][x.k % 4]);
      uback(x, 'jade', [5, 7, 7, 7, 6, 6, 6, 7, 7, 7, 8, 8, 8], 28, L => {
        span(L, 34, 18, 29, 'jade', 0); span(L, 35, 18, 29, 'gold', 1); span(L, 40, 16, 31, 'gold', 1); for (let i = 17; i <= 31; i += 3) put(L, i, 40, 'gold', 4);
        crease(L, 24, 36, 24, 39, 'jade', 0);
      });
      hang(x, -1, 'jade', { r: 2.9, cuff: 'cream' }); hang(x, 1, 'jade', { r: 2.9, cuff: 'cream' });
      x.up(L => {                                                     // suối tóc thẳng
        sym(L, 10, [8, 10, 11, 11, 11, 11, 10, 10, 10, 10, 9, 9, 9, 9, 8, 8, 8, 8, 7, 7, 7, 7, 6, 6, 5], 'hair');
        [[19, 22], [25, 28]].forEach(([a, c]) => { for (let j = 0; j < 3; j++) span(L, 35 + j, a + s + (j >> 1), c + s - (j >> 1), 'hair'); });
        shade(L, 'hair', { left: 2, right: 3 });
        [[17, 19], [21, 22], [27, 26], [31, 29]].forEach(([a, c], i) => crease(L, a, 17, c + s, 33, 'hair', i % 2 ? 1 : 3));
        line(L, 17, 15, 20, 12, 'hair', 4); line(L, 28, 12, 31, 15, 'hair', 4);
      });
      x.up(L => {
        [[7, 31], [10, 29], [13, 32]].forEach(([px, py]) => { line(L, px, 36, px, py, 'leaf', 1); oval(L, px, py, 1.8, 2.2, 'leaf', 3); });
        poly(L, [[5, 34], [15, 34], [16, 41], [13, 43], [6, 43], [4, 40]], 'bag'); shade(L, 'bag', { left: 2, right: 2 }); span(L, 35, 5, 15, 'bag', 3); rect(L, 9, 36, 11, 38, 'gold');
        line(L, 15, 34, 19, 29, 'bag', 1);
      });
      x.up(L => { oval(L, 24, 6, 6, 4.6, 'hair'); shade(L, 'hair', { left: 2, right: 2, top: true }); crease(L, 20, 5, 25, 3, 'hair', 4); span(L, 10, 21, 27, 'jade', 1); });
      x.up(L => { line(L, 15, 4, 33, 9, 'gold'); oval(L, 33.5, 9, 1.8, 1.8, 'jade', 3); put(L, 33, 8, 'jade', 4); dots(L, [[14, 3], [14, 4]], 'gold', 4); });
    },
  };

  const CANE = (L, px, cy) => {                                       // gậy gỗ đầu tròn khảm ngọc
    line(L, px, 45 + cy, px, 22 + cy, 'wood', 3); line(L, px + 1, 45 + cy, px + 1, 22 + cy, 'wood');
    oval(L, px, 19 + cy, 4, 4, 'wood'); shade(L, 'wood', { left: 2, right: 2, top: true });
    oval(L, px, 19 + cy, 1.8, 1.8, 'gem'); put(L, px - 1, 18 + cy, 'gem', 4);
    dots(L, [[px, 27 + cy], [px + 1, 28 + cy], [px, 40 + cy], [px + 1, 41 + cy]], 'wood', 0);
  };
  VIEW.elder = {
    side(x) {
      const s = x.sway, step = x.pose.hand, tap = step ? 1 : 0;
      sleg(x, false, 'robe', 'boot', { hipY: 37 });
      sleg(x, true, 'robe', 'boot', { hipY: 37 });
      x.up(L => {                                                     // lưng gù
        oval(L, 18, 28, 9.5, 11, 'robe'); poly(L, [[9, 29], [28, 28], [33, 34], [32, 43], [13, 43], [8, 38]], 'robe');
        shade(L, 'robe', { left: 3, right: 3, top: true });
        crease(L, 11, 25, 17, 18, 'robe', 4); crease(L, 13, 31, 12, 41, 'robe', 1); crease(L, 20, 32, 21, 41, 'robe', 1); crease(L, 10, 29, 20, 20, 'robe', 3);
        span(L, 42, 10, 32, 'gold'); span(L, 43, 11, 31, 'gold', 1); for (let i = 12; i <= 31; i += 4) { put(L, i, 42, 'gold', 4); put(L, i + 1, 42, 'robe', 1); }
      });
      x.up(L => { rect(L, 28, 35, 29, 41, 'gold'); span(L, 34, 22, 31, 'gold', 1); span(L, 35, 23, 31, 'gold'); });
      pface(x, { dx: 4, dy: 4, eyes: null, mouth: null, extra: L => dots(L, x.blink ? [[31, 26], [32, 26]] : [[31, 26], [32, 25], [33, 25], [34, 26]], '=', EYE) });
      x.up(L => { oval(L, 29, 19, 8, 4.6, 'skin'); shade(L, 'skin', { left: 1, right: 2 }); dots(L, [[26, 16], [27, 16], [25, 17]], 'skin', 4); });
      x.up(L => { oval(L, 22, 24, 3.6, 5, 'white'); oval(L, 22, 29, 3, 3, 'white'); shade(L, 'white', { left: 1, right: 2, top: true }); oval(L, 26, 24, 1.8, 2.2, 'skin'); });
      x.up(L => { span(L, 22, 31, 35, 'white', 3); span(L, 23, 34, 36, 'white', 3); });
      x.up(L => {                                                     // râu dài
        poly(L, [[26, 28], [33, 29], [38, 28], [39, 33], [37 + s, 40], [34 + s, 44], [31, 38], [27, 34]], 'white');
        shade(L, 'white', { left: 2, right: 2 }); crease(L, 30, 33, 33 + s, 40, 'white', 1); crease(L, 35, 32, 34, 37, 'white', 1);
      });
      x.up(L => { oval(L, 35.5, 29.5, 3.6, 1.8, 'white', 3); span(L, 31, 33, 36, 'white', 1); });
      x.up(L => { oval(L, 37, 27.5, 1.6, 1.3, 'skin'); put(L, 36, 27, 'skin', 4); });
      x.up(L => CANE(L, 42, -tap));
      x.up(L => { limb(L, 26, 33, 33, 37, 3, 2.6, 'robe'); limb(L, 33, 37, 40, 36, 2.6, 2.3, 'robe'); shade(L, 'robe', { left: 1, right: 1, top: true }); over(L, [37, 38].flatMap(i => [[i, 34], [i, 35], [i, 36], [i, 37], [i, 38]]), 'robe', 2, 'gold'); });
      x.up(L => { oval(L, 42, 36.5, 2.4, 2.2, 'skin'); shade(L, 'skin', { left: 1, right: 1 }); crease(L, 40, 37, 43, 37, 'skin', 1); });
      const u = x.k / 4, fx = 9 + Math.sin(u * 6.283) * 2, fy = 11 + Math.cos(u * 6.283) * 1.5;
      glow(x.buf, fx, fy, 3, [255, 232, 130], 0.35); blend(x.buf, fx, fy, [255, 250, 190], 1); blend(x.buf, fx + 1, fy, [255, 236, 130], 1);
    },
    up(x) {
      const tap = x.pose.b ? 1 : 0;
      boots(x, 'boot', { at: [13, 24] });
      x.up(L => CANE(L, 5, -tap));
      x.up(L => { oval(L, 24, 18, 8.5, 6, 'skin'); shade(L, 'skin', { left: 2, right: 2 }); dots(L, [[20, 14], [21, 14], [19, 15]], 'skin', 4); });
      x.up(L => { oval(L, 16, 21, 3, 5, 'white'); oval(L, 32, 21, 3, 5, 'white'); sym(L, 20, [8, 8, 8, 7], 'white'); shade(L, 'white', { left: 1, right: 2 }); crease(L, 21, 21, 22, 23, 'white', 1); crease(L, 27, 21, 26, 23, 'white', 1); });
      x.up(L => {                                                     // áo choàng và bướu lưng
        oval(L, 24, 33, 14, 11, 'robe'); poly(L, [[11, 30], [37, 30], [42, 43], [6, 43]], 'robe');
        shade(L, 'robe', { left: 3, right: 3, top: true });
        crease(L, 14, 27, 22, 23, 'robe', 4); crease(L, 24, 28, 24, 41, 'robe', 1); crease(L, 15, 32, 12, 41, 'robe', 1); crease(L, 33, 32, 36, 41, 'robe', 1); crease(L, 16, 28, 31, 28, 'robe', 3);
        span(L, 42, 7, 41, 'gold'); span(L, 43, 8, 40, 'gold', 1); for (let i = 9; i <= 39; i += 4) { put(L, i, 42, 'gold', 4); put(L, i + 1, 42, 'robe', 1); }
      });
      x.up(L => { limb(L, 13, 32, 7, 36, 3, 2.5, 'robe'); shade(L, 'robe', { left: 1, right: 1, top: true }); oval(L, 5.5, 36.5, 2.4, 2.2, 'skin'); shade(L, 'skin', { left: 1, right: 1 }); });
    },
  };

  const PINWHEEL = (x, cx, cy) => x.base(L => {
    const a0 = (x.k / 32) * Math.PI * 4;
    ['red', 'short', 'shirt', 'white'].forEach((m, i) => {
      const a = a0 + i * Math.PI / 2, p = (r, o) => [cx + Math.cos(a + o) * r, cy + Math.sin(a + o) * r];
      poly(L, [[cx, cy], p(7.2, 0), p(6.2, 1.05)], m);
      line(L, cx, cy, ...p(6.6, 0.15).map(Math.round), m, 3);
    });
    oval(L, cx, cy, 1.4, 1.4, 'wood', 3); put(L, cx, cy, 'white', 4);
  });
  VIEW.kid = {
    side(x) {
      const s = x.sway, o = { r: 2, bare: 'skin', hipY: 37 };
      sarm(x, 27, 33, 27 - x.pose.hand * 0.8, 38, 'shirt', { near: false, r: 2.2, bare: true });
      sleg(x, false, 'short', 'shoe', o); sleg(x, true, 'short', 'shoe', o);
      torso(x, 'shirt', [[22, 27], [21, 28], [21, 29], [21, 29], [21, 29], [21, 29]], 31);
      x.up(L => { rect(L, 21, 37, 29, 39, 'short'); shade(L, 'short', { left: 2, right: 2 }); span(L, 37, 21, 29, 'short', 3); });
      pface(x, { dy: 5, mouth: 'open', extra: L => dots(L, [[27, 28], [29, 29], [25, 28]], 'skin', 1) });
      x.up(L => {
        poly(L, [[35, 21], [32, 20], [31, 23], [29, 20], [27, 23], [24, 22], [25, 29], [22, 28], [20, 31], [18, 27], [13, 28], [15, 24], [11, 21], [15, 19], [13, 15], [18, 16], [19, 13], [23, 15], [27, 12], [30, 15], [34, 14], [33, 18]], 'hair');
        shade(L, 'hair', { left: 2, right: 2, top: true }); crease(L, 19, 17, 23, 16, 'hair', 4); crease(L, 27, 15, 31, 17, 'hair', 4); crease(L, 19, 20, 19, 26, 'hair', 1); crease(L, 24, 18, 23, 24, 'hair', 1);
      });
      x.up(L => { limb(L, 25, 14, 23 - s, 10, 1.4, 1.1, 'hair'); limb(L, 23 - s, 10, 26 - s * 2, 9, 1.1, 0.6, 'hair'); });
      x.up(L => { line(L, 33, 39, 39, 24, 'wood', 3); line(L, 34, 39, 40, 24, 'wood', 1); });
      sarm(x, 24, 33, 33, 37, 'shirt', { r: 2.2, bare: true });
      PINWHEEL(x, 39, 22 + x.b);
    },
    up(x) {
      const s = x.sway;
      x.base(L => { rect(L, 19, 39, 22, 42 - x.lift(0), 'skin'); rect(L, 25, 39, 28, 42 - x.lift(1), 'skin'); shade(L, 'skin', { left: 1, right: 1 }); });
      x.base(L => { [18, 24].forEach((px, i) => { const u = x.lift(i); span(L, 43 - u, px + 1, px + 5, 'shoe', 3); span(L, 44 - u, px, px + 5, 'shoe'); span(L, 45 - u, px, px + 5, 'white'); }); });
      x.up(L => { line(L, 12, 38, 8, 22, 'wood', 3); line(L, 11, 38, 7, 22, 'wood', 1); });
      PINWHEEL(x, 9, 22 + x.b);
      x.up(L => { rect(L, 18, 37, 29, 38, 'short'); rect(L, 18, 39, 22, 39, 'short'); rect(L, 25, 39, 29, 39, 'short'); shade(L, 'short', { left: 2, right: 2 }); crease(L, 23, 37, 24, 39, 'short', 0); });
      uback(x, 'shirt', [4, 6, 6, 6, 6, 6], 31, L => { span(L, 36, 18, 29, 'shirt', 1); });
      const arm = (side, d) => x.up(L => {
        const X = v => (side < 0 ? v : 47 - v);
        limb(L, X(18), 33, X(16), 35, 2.3, 2, 'shirt'); limb(L, X(16), 35, X(14), 38 + d, 1.5, 1.3, 'skin');
        shade(L, 'shirt', { left: 1, right: 1 }); oval(L, X(14), 39 + d, 1.8, 1.8, 'skin'); shade(L, 'skin', { left: 1, right: 1 });
      });
      arm(-1, x.swing(0)); arm(1, x.swing(1));
      x.up(L => {
        poly(L, [[13, 24], [10, 21], [13, 19], [11, 16], [16, 17], [17, 13], [21, 15], [24, 12], [27, 15], [32, 13], [32, 17], [37, 16], [35, 20], [38, 22], [34, 24], [35, 28], [31, 29], [30, 33], [26, 30], [23, 33], [21, 30], [16, 31], [17, 28], [12, 28]], 'hair');
        shade(L, 'hair', { left: 2, right: 2, top: true });
        crease(L, 17, 18, 21, 16, 'hair', 4); crease(L, 25, 15, 29, 17, 'hair', 4); crease(L, 20, 20, 18, 27, 'hair', 1); crease(L, 25, 20, 24, 29, 'hair', 1); crease(L, 30, 20, 31, 27, 'hair', 1); crease(L, 22, 19, 21, 26, 'hair', 3);
      });
      x.up(L => { limb(L, 24, 14, 23 + s, 10, 1.4, 1.1, 'hair'); limb(L, 23 + s, 10, 26 + s * 2, 9, 1.1, 0.6, 'hair'); });
    },
  };

  const HAT = (x, dx) => {                                            // mũ đầu bếp phồng
    x.up(L => {
      oval(L, 16.5 + dx, 8.5, 6, 5, 'white'); oval(L, 24 + dx, 6.5, 7, 5, 'white'); oval(L, 31.5 + dx, 8.5, 6, 5, 'white'); rect(L, 15 + dx, 9, 32 + dx, 12, 'white');
      shade(L, 'white', { left: 2, right: 3, top: true });
      crease(L, 19 + dx, 5, 20 + dx, 10, 'white', 1); crease(L, 28 + dx, 5, 27 + dx, 10, 'white', 1); crease(L, 24 + dx, 3, 24 + dx, 8, 'white', 1);
    });
    x.up(L => { rect(L, 14 + dx, 12, 33 + dx, 15, 'white'); shade(L, 'white', { left: 2, right: 3 }); span(L, 12, 15 + dx, 32 + dx, 'white', 1); for (let i = 17; i <= 31; i += 3) put(L, i + dx, 14, 'white', 1); });
  };
  VIEW.baker = {
    side(x) {
      sarm(x, 28, 31, 28 - x.pose.hand, 37, 'rose', { near: false, r: 2.9, bare: true });
      sleg(x, false, 'skin', 'boot', { r: 2.4 }); sleg(x, true, 'skin', 'boot', { r: 2.4 });
      torso(x, 'rose', [[22, 27], [21, 28], [20, 29], [20, 29], [20, 29], [21, 29], [21, 29], [20, 30], [19, 30], [19, 31], [18, 31], [18, 32], [17, 32]], 28, L => {
        crease(L, 20, 36, 18, 40, 'rose', 1); crease(L, 25, 36, 25, 40, 'rose', 1);
      });
      x.up(L => {                                                     // tạp dề trước, nơ sau
        rect(L, 27, 31, 30, 35, 'apron'); rect(L, 25, 36, 32, 40, 'apron'); span(L, 35, 20, 30, 'apron', 1); shade(L, 'apron', { left: 2, right: 1 });
        line(L, 25, 28, 28, 31, 'apron', 1); dots(L, [[19, 34], [18, 35], [19, 36], [17, 34], [17, 36], [19, 37], [19, 38]], 'apron', 2);
        dots(L, [[30, 38], [31, 38]], 'blue', 2);
      });
      pface(x, { mouth: 'smile' });
      x.up(L => {
        [[20, 28], [17, 30], [15, 32], [14, 33], [14, 31], [14, 27], [14, 25], [14, 25], [14, 25], [14, 25], [14, 24], [14, 24], [15, 25], [16, 25], [18, 24]].forEach(([a, c], j) => span(L, 13 + j, a, c, 'hair'));
        [[29, 18], [31, 19], [33, 17]].forEach(([px, d]) => { for (let y = 14; y <= d; y++) put(L, px, y, 'hair'); });
        shade(L, 'hair', { left: 2, right: 1, top: true }); crease(L, 18, 18, 18, 25, 'hair', 3); crease(L, 23, 19, 24, 26, 'hair', 1);
      });
      HAT(x, 0);
      x.up(L => {                                                     // bánh mì kẹp nách
        limb(L, 13, 41, 37, 32, 3, 3.4, 'bread'); shade(L, 'bread', { left: 2, right: 2, top: true });
        [[16, 39], [22, 37], [28, 35], [33, 33]].forEach(([px, py]) => { line(L, px - 1, py - 2, px + 2, py + 2, 'bread', 4); line(L, px, py - 2, px + 3, py + 1, 'bread', 1); });
      });
      sarm(x, 24, 31, 30, 34, 'rose', { r: 2.9, bare: true, cuff: 'white' });
      steam(x.buf, 39, 29 + x.b, x.k + 4);
    },
    up(x) {
      x.base(L => { rect(L, 19, 39, 22, 42 - x.lift(0), 'skin'); rect(L, 25, 39, 28, 42 - x.lift(1), 'skin'); shade(L, 'skin', { left: 1, right: 1 }); });
      boots(x, 'boot', { at: [17, 24] });
      x.up(L => {                                                     // bánh mì ló bên trái
        limb(L, 16, 42, 4, 22, 3.6, 3.2, 'bread'); shade(L, 'bread', { left: 2, right: 2, top: true });
        [[14, 38], [11, 33], [8, 28], [5, 23]].forEach(([px, py]) => { line(L, px - 2, py + 1, px + 2, py - 1, 'bread', 4); line(L, px - 1, py + 2, px + 2, py, 'bread', 1); });
      });
      steam(x.buf, 4, 19 + x.b, x.k + 4);
      uback(x, 'rose', [6, 8, 8, 8, 8, 7, 7, 8, 9, 9, 10, 10, 11], 28, L => {
        crease(L, 16, 36, 14, 40, 'rose', 1); crease(L, 31, 36, 33, 40, 'rose', 1); crease(L, 24, 37, 24, 40, 'rose', 1);
        line(L, 18, 28, 29, 34, 'apron', 1); line(L, 29, 28, 18, 34, 'apron');
        rect(L, 17, 34, 30, 35, 'apron'); span(L, 34, 17, 30, 'apron', 3);
        dots(L, [[21, 34], [20, 35], [21, 36], [22, 35], [26, 34], [27, 35], [26, 36], [25, 35], [23, 35], [24, 35], [22, 36], [22, 37], [22, 38], [25, 36], [25, 37], [25, 38]], 'apron', 3);
      });
      hang(x, -1, 'rose', { r: 2.9, bare: true, cuff: 'white' }); hang(x, 1, 'rose', { r: 2.9, bare: true, cuff: 'white' });
      nape(x);
      x.up(L => {
        sym(L, 13, [10, 11, 11, 11, 11, 11, 11, 11, 11, 11, 12, 12, 12, 11, 9], 'hair');
        shade(L, 'hair', { left: 2, right: 3 }); crease(L, 17, 17, 17, 25, 'hair', 3); crease(L, 24, 18, 24, 26, 'hair', 1); crease(L, 31, 17, 31, 25, 'hair', 1); crease(L, 14, 24, 17, 27, 'hair', 1);
      });
      HAT(x, 0);
    },
  };

  VIEW.guard = {
    side(x) {
      const s = x.sway;
      const fl = [0, 1, 0, 1][x.k % 4];
      sarm(x, 28, 31, 33 - x.pose.hand * 0.4, 35, 'navy', { near: false, hand: 'steel' });
      sleg(x, false, 'leather', 'leather', { r: 3 });
      x.up(L => {                                                     // áo choàng bay sau
        poly(L, [[19, 27], [27, 28], [24, 40], [17, 43], [10, 41], [3 - s, 42], [8, 33], [13, 28]], 'navy');
        shade(L, 'navy', { left: 3, right: 3 }); crease(L, 12, 33, 8, 40, 'navy', 1); crease(L, 17, 32, 15, 41, 'navy', 3);
        [[3 - s, 41, 10, 40], [10, 40, 17, 42]].forEach(([a, b, c, d]) => over(L, cells(a, b, c, d), 'navy', 2, 'steel'));
      });
      sleg(x, true, 'leather', 'leather', { r: 3 });
      torso(x, 'steel', [[22, 27], [20, 29], [19, 30], [19, 30], [20, 30], [20, 29], [20, 29]], 28, L => {
        crease(L, 28, 29, 28, 33, 'steel', 4); dots(L, [[29, 29], [29, 33]], 'steel', 4);
        rect(L, 20, 35, 29, 36, 'leather'); span(L, 35, 20, 29, 'leather', 3); rect(L, 28, 34, 30, 37, 'amber');
      });
      x.up(L => { [[20, 23], [24, 27], [28, 30]].forEach(([a, c]) => { rect(L, a, 37, c, 39, 'steel'); span(L, 37, a, c, 'steel', 1); span(L, 39, a, c, 'steel', 3); }); });
      pface(x, { brow: ['hair', 1] });
      x.up(L => { fringe(L, 27, 16, [17, 18, 18, 18, 19]); shade(L, 'hair', { left: 1, right: 1 }); });
      x.up(L => {                                                     // mũ sắt
        [[20, 29], [17, 31], [15, 33], [14, 34], [14, 34], [13, 35], [13, 35], [13, 35]].forEach(([a, c], j) => span(L, 8 + j, a, c, 'steel'));
        rect(L, 13, 16, 36, 17, 'steel'); rect(L, 14, 18, 24, 25, 'steel'); span(L, 26, 15, 22, 'steel');
        shade(L, 'steel', { left: 4, right: 3, top: true }); span(L, 16, 13, 36, 'steel', 1); span(L, 17, 13, 36, 'steel', 3);
        crease(L, 17, 13, 22, 10, 'steel', 4); crease(L, 24, 9, 24, 24, 'steel', 1); dots(L, [[16, 17], [21, 17], [27, 17], [33, 17], [19, 21]], 'amber', 3);
      });
      x.up(L => {
        limb(L, 24, 8, 21, 5, 1.6, 2.2, 'red'); limb(L, 21, 5, 15, 4, 2.2, 1.9, 'red'); limb(L, 15, 4, 10 - s, 8, 1.9, 0.8, 'red');
        shade(L, 'red', { left: 1, right: 1, top: true }); crease(L, 20, 5, 14, 6, 'red', 4); rect(L, 22, 7, 26, 8, 'amber');
      });
      x.up(L => {                                                     // đèn lồng treo sau hông
        line(L, 16, 34, 10, 36, 'leather', 1); rect(L, 7, 37, 14, 38, 'leather'); rect(L, 7, 39, 14, 42, 'amber'); rect(L, 6, 43, 15, 44, 'leather');
        [7, 14].forEach(px => rect(L, px, 39, px, 42, 'leather', 1)); rect(L, 10, 39, 11, 42, 'amber', 3); rect(L, 10, 40 - fl, 11, 41, 'amber', 4);
      });
      glow(x.buf, 10.5, 40 + x.b, 8, [255, 196, 90], [0.14, 0.22, 0.17, 0.2][x.k % 4]);
      x.up(L => { oval(L, 23, 30, 4.4, 3.2, 'steel'); shade(L, 'steel', { left: 2, right: 2, top: true }); span(L, 32, 20, 26, 'steel', 1); put(L, 23, 30, 'amber', 3); });
      const hx = 27 + x.pose.hand * 0.5;
      x.up(L => {                                                     // kiếm dựng ở tay gần
        const px = Math.round(hx) + 12;
        poly(L, [[px, 9], [px + 2, 12], [px + 2, 31], [px - 2, 31], [px - 2, 12]], 'steel');
        for (let y = 12; y <= 30; y++) { put(L, px - 2, y, 'steel', 4); put(L, px, y, 'steel', 1); put(L, px + 2, y, 'steel', 1); }
        rect(L, px - 4, 32, px + 4, 33, 'amber'); span(L, 32, px - 4, px + 4, 'amber', 3); rect(L, px - 1, 34, px + 1, 38, 'leather'); oval(L, px, 40, 1.8, 1.6, 'amber');
      });
      x.up(L => {
        limb(L, 23, 33, 28, 37, 2.4, 2.2, 'navy'); limb(L, 28, 37, hx + 11, 35.5, 2.2, 2.2, 'steel'); shade(L, 'navy', { left: 1, right: 1 });
        oval(L, hx + 12, 35.5, 2.8, 2.4, 'steel'); shade(L, 'steel', { left: 1, right: 1, top: true });
      });
    },
    up(x) {
      const s = x.sway, fl = [0, 1, 0, 1][x.k % 4];
      legs(x, 'leather', [[17, 22], [25, 30]]);
      boots(x, 'leather', { at: [16, 25], top: 40 });
      x.up(L => {                                                     // đèn lồng bên trái
        rect(L, 2, 37, 9, 38, 'leather'); rect(L, 2, 39, 9, 42, 'amber'); rect(L, 1, 43, 10, 44, 'leather'); [2, 9].forEach(px => rect(L, px, 39, px, 42, 'leather', 1)); rect(L, 5, 40 - fl, 6, 41, 'amber', 4);
      });
      glow(x.buf, 5.5, 40 + x.b, 8, [255, 196, 90], [0.14, 0.22, 0.17, 0.2][x.k % 4]);
      x.up(L => {                                                     // kiếm bên phải
        poly(L, [[40, 9], [42, 12], [42, 31], [38, 31], [38, 12]], 'steel'); for (let y = 12; y <= 30; y++) { put(L, 38, y, 'steel', 4); put(L, 40, y, 'steel', 1); put(L, 42, y, 'steel', 1); }
        rect(L, 35, 32, 45, 33, 'amber'); span(L, 32, 35, 45, 'amber', 3); rect(L, 39, 34, 41, 39, 'leather'); oval(L, 40, 41, 1.8, 1.6, 'amber');
      });
      x.up(L => { limb(L, 33, 32, 37, 35, 2.5, 2.3, 'navy'); limb(L, 37, 35, 39, 36, 2.3, 2.3, 'steel'); shade(L, 'navy', { left: 1, right: 1 }); oval(L, 39.5, 36.5, 2.8, 2.4, 'steel'); shade(L, 'steel', { left: 1, right: 1, top: true }); });
      x.up(L => { limb(L, 15, 32, 11, 35, 2.5, 2.3, 'navy'); limb(L, 11, 35, 9, 35, 2.3, 2.3, 'steel'); oval(L, 8, 35, 2.4, 2.2, 'steel'); shade(L, 'steel', { left: 1, right: 1, top: true }); });
      x.up(L => {                                                     // áo choàng phủ lưng
        poly(L, [[15, 27], [33, 27], [39, 32], [42 + s, 42], [32, 40], [24, 43], [16, 40], [6 - s, 42], [9, 32]], 'navy');
        shade(L, 'navy', { left: 3, right: 4 });
        crease(L, 24, 30, 24, 41, 'navy', 1); crease(L, 16, 31, 12, 40, 'navy', 1); crease(L, 32, 31, 36, 40, 'navy', 1); crease(L, 17, 31, 13, 40, 'navy', 3);
        [[7 - s, 41, 16, 39], [16, 39, 24, 42], [24, 42, 32, 39], [32, 39, 41 + s, 41]].forEach(([a, b, c, d]) => over(L, cells(a, b, c, d), 'navy', 2, 'steel'));
      });
      [14.5, 32.5].forEach(cx => x.up(L => { oval(L, cx, 30, 4.4, 3, 'steel'); shade(L, 'steel', { left: 2, right: 2, top: true }); span(L, 32, cx - 2.5, cx + 2.5, 'steel', 1); put(L, cx, 30, 'amber', 3); }));
      nape(x);
      x.up(L => {
        sym(L, 8, [4, 7, 9, 10, 10, 11, 11, 11], 'steel'); rect(L, 12, 16, 35, 17, 'steel'); sym(L, 18, [11, 11, 11, 11, 10, 10, 9, 8], 'steel');
        shade(L, 'steel', { left: 4, right: 4, top: true }); span(L, 16, 12, 35, 'steel', 1); span(L, 17, 12, 35, 'steel', 3);
        crease(L, 24, 9, 24, 24, 'steel', 1); crease(L, 23, 9, 23, 15, 'steel', 3); crease(L, 15, 13, 19, 10, 'steel', 4); dots(L, [[15, 20], [32, 20], [15, 17], [32, 17]], 'amber', 3);
      });
      x.up(L => {
        limb(L, 24, 8, 24, 4, 1.8, 2.4, 'red'); limb(L, 24, 4, 24 + s, 14, 2.4, 1.2, 'red');
        shade(L, 'red', { left: 1, right: 1, top: true }); crease(L, 23, 4, 23 + s, 12, 'red', 4); rect(L, 22, 7, 26, 8, 'amber');
      });
    },
  };
  // mái tóc: depth[i] là đáy lọn ở cột x0+i
  function fringe(L, x0, top, depth, m = 'hair') { depth.forEach((d, i) => { for (let y = top; y <= d; y++) put(L, x0 + i, y, m); }); }

  const CAST = Npcs.CAST;
  const flip = buf => {
    const o = new P.Buf(N, N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) o.px[y * N + x] = buf.px[y * N + (N - 1 - x)];
    o.shadow = buf.shadow;
    return o;
  };
  function draw(C, dir, f) {
    const i = ((f % FRAMES) + FRAMES) % FRAMES;
    if (dir === 'down') return C.walk(i);
    if (dir === 'left') return flip(draw(C, 'right', i));
    const x = frame(C, i, Npcs.WALK[i]);
    VIEW[C.id][dir === 'up' ? 'up' : 'side'](x);
    x.buf.shadow = C.sh;
    return x.buf;
  }

  const api = { DIRS, FRAMES, FPS, CAST, draw };
  if (node) module.exports = api;
  else root.Npcs4 = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
