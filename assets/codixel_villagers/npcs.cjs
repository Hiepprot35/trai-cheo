// 10 NPC 48x48 của làng Trại Chẻo, cùng nét với nữ nhân vật chính. Chạy được cả Node lẫn trình duyệt.
(function (root) {
  'use strict';
  const node = typeof require === 'function' && typeof module !== 'undefined';
  const P = node ? require(require('path').join(require('os').homedir(), '.claude/skills/codixel/core/pixel.js')) : root.P;
  const { kit } = node ? require('./heroine.cjs') : root.Heroine;
  const { N, layer, put, has, span, sym, dots, over, shade, limb, eye, EYE, IRIS, GLINT, BLUSH, LIP } = kit;

  /* ---------- màu: [viền, tối ngả lạnh, giữa, sáng ngả ấm, ánh] ---------- */
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const turn = (h, to, max) => { const d = ((to - h + 540) % 360) - 180; return (h + Math.sign(d) * Math.min(Math.abs(d), max) + 360) % 360; };
  function ramp(hex, skin) {
    const [h, s, l] = P.toHsl(rgb(hex));
    if (skin) return [P.hsl(354, 0.36, 0.34), P.hsl(h - 7, s * 0.72, l * 0.84), rgb(hex), P.hsl(h + 8, s, l + (1 - l) * 0.32), P.hsl(h + 10, s, l + (1 - l) * 0.55)];
    if (l > 0.8) return [P.hsl(262, 0.2, 0.4), P.hsl(250, 0.22, l - 0.16), rgb(hex), P.hsl(48, 0.6, Math.min(0.98, l + 0.07)), [255, 255, 255]];
    return [
      P.hsl(turn(h, 262, 42), Math.min(0.66, s * 0.82 + 0.08), Math.max(0.08, l * 0.4)),
      P.hsl(turn(h, 250, 18), Math.min(1, s * 0.96), l * 0.74),
      rgb(hex),
      P.hsl(turn(h, 52, 13), Math.min(1, s * 0.96), l + (1 - l) * 0.22),
      P.hsl(turn(h, 52, 24), Math.min(1, s), l + (1 - l) * 0.46),
    ];
  }
  const mats = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, ramp(v, k === 'skin')]));

  /* ---------- hình cơ bản ---------- */
  const oval = (L, cx, cy, rx, ry, m, t = 2) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(L, x, y, m, t);
  };
  const rect = (L, x0, y0, x1, y1, m, t = 2) => { for (let y = y0; y <= y1; y++) span(L, y, x0, x1, m, t); };
  const poly = (L, pts, m, t = 2) => {
    for (let y = 0; y < N; y++) {
      const xs = [], sy = y + 0.01;
      pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) xs.push(a[0] + ((sy - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); });
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) span(L, y, Math.ceil(xs[i] - 0.3), Math.floor(xs[i + 1] + 0.3), m, t);
    }
  };
  const cells = (x0, y0, x1, y1) => { const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0)); return Array.from({ length: n + 1 }, (_, i) => [Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n)]); };
  const line = (L, x0, y0, x1, y1, m, t = 2) => dots(L, cells(x0, y0, x1, y1), m, t);
  const crease = (L, x0, y0, x1, y1, m, t = 1) => over(L, cells(x0, y0, x1, y1), m, t);
  const down = (L, b) => { if (!b) return L; const o = layer(); for (let i = 0; i < N * N; i++) { const j = i + N * b; if (L[i] && j >= 0 && j < N * N) o[j] = L[i]; } return o; };   // b âm = nhấc lên

  const blend = (buf, x, y, col, a) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const under = buf.get(x, y);
    if (!(under >>> 24)) { buf.pset(x, y, ((((a * 255) | 0) << 24) | (P.col(col) & 0xffffff)) >>> 0); return; }
    buf.pset(x, y, P.col(P.mix(P.unpack(under), col, a)));
  };
  const glow = (buf, cx, cy, r, col, a) => {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= r) blend(buf, x, y, col, d <= r * 0.55 ? a : a * 0.5);
    }
  };
  const steam = (buf, x, y, f) => {
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 8) % 16) / 16;
      for (let j = 0; j < 5; j++) {
        const v = u + j * 0.05, yy = y - v * 9, xx = x + Math.sin(v * 9 + k * 2) * 1.6;
        if (v < 1) { blend(buf, xx, yy, [240, 244, 255], 0.8 * (1 - v)); blend(buf, xx + 1, yy, [240, 244, 255], 0.4 * (1 - v)); }
      }
    }
  };

  /* ---------- bộ phận dùng chung ---------- */
  // ctx: một khung hình. up() vẽ phần thân trên (nhún theo nhịp thở), base() vẽ phần đứng yên
  // khung đi: đứng - bước - đứng - bước (game lấy khung 0 và 2 làm dáng đứng). lift/swing: [trái, phải] trên màn hình
  const STAND = { b: 0, lift: [0, 0], swing: [0, 0], sway: 0, near: [2, 0], far: [-2, 0], hand: 0 };
  const WALK = [
    STAND,
    { b: -1, lift: [0, 2], swing: [-2, 1], sway: 1, near: [5, 0], far: [-5, 1], hand: -4 },
    STAND,
    { b: -1, lift: [2, 0], swing: [1, -2], sway: -1, near: [-5, 1], far: [5, 0], hand: 4 },
  ];
  // pose = một khung đi (không chớp mắt, nhún theo bước); không có pose thì là nhịp thở lúc đứng
  function frame(C, f, pose = null) {
    const k = ((f % 32) + 32) % 32, b = pose ? pose.b : k % 16 >= 8 ? 1 : 0;
    const buf = new P.Buf(N, N);
    const x = {
      buf, k, b, pose,
      lift: i => (pose ? pose.lift[i] : 0),
      swing: i => (pose ? pose.swing[i] : 0),
      sway: pose ? pose.sway : [0, 0, 1, 1, 1, 0, 0, -1][(k >> 2) % 8],
      blink: !pose && (k === 21 || k === 22),
      base(draw, outline = true) { const L = layer(); draw(L); kit.paint(buf, L, outline, C.ramps); },
      up(draw, outline = true) { const L = layer(); draw(L); kit.paint(buf, down(L, b), outline, C.ramps); },
    };
    return x;
  }
  const boots = (x, m, { at = [16, 25], w = 7, top = 43, lace = null } = {}) => x.base(L => {
    at.forEach((px, i) => {
      const u = x.lift(i);
      rect(L, px + 1, top - u, px + w - 1, 43 - u, m);
      span(L, 44 - u, px, px + w - 1, m); span(L, 45 - u, px, px + w - 1, m, 1);
      span(L, top - u, px + 1, px + w - 1, m, 3);
      for (let y = top + 1; y <= 44; y++) put(L, px + 1, y - u, m, 3);
      if (lace) dots(L, [[px + 3, 44 - u], [px + 5, 44 - u]], lace, 3);
    });
  });
  const legs = (x, m, cols = [[17, 22], [25, 30]], y0 = 36, y1 = 42) => x.base(L => {
    cols.forEach(([a, c], i) => rect(L, a, y0, c, y1 - x.lift(i), m));
    shade(L, m, { left: 1, right: 2 });
  });
  // tay buông: vai xuống cổ tay; trả về không gì, vẽ luôn bàn tay
  const hang = (x, side, sleeve, { sx = 15, hx = 13, hy = 36, r = 2.6, bare = false, cuff = null } = {}) => x.up(L => {
    const X = v => (side < 0 ? v : 47 - v), y = hy + x.swing(side < 0 ? 0 : 1);
    const ex = (sx + hx) / 2 - 0.6, ey = (30 + y) / 2;
    limb(L, X(sx), 30.5, X(ex), ey, r, r - 0.3, sleeve);
    if (bare) limb(L, X(ex), ey, X(hx), y, r - 0.5, r - 0.9, 'skin');
    else limb(L, X(ex), ey, X(hx), y, r - 0.3, r - 0.6, sleeve);
    shade(L, sleeve, { left: 1, right: 1 });
    if (cuff) over(L, [0, 1, 2, 3, 4, 5].map(i => [X(hx) - 3 + i, Math.round(y) - 1]), sleeve, 2, cuff);
    oval(L, X(hx), y + 1.6, 2, 2, 'skin');
    shade(L, 'skin', { left: 1, right: 1 });
  });
  const FACE = [8, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 8, 7, 5];
  function face(x, { dx = 0, dy = 0, eyes = 'big', blush = true, mouth = 'small', brows = null, extra = null } = {}) {
    x.up(L => {
      sym(L, 13 + dy, FACE, 'skin', 2, dx);
      shade(L, 'skin', { left: 0, right: 2 });
      span(L, 27 + dy, 20 + dx, 27 + dx, 'skin', 1);
      const Y = 20 + dy, A = 18 + dx, B = 27 + dx;
      if (eyes === 'big') { eye(L, A, Y, x.blink); eye(L, B, Y, x.blink); }
      else if (eyes === 'small') [A, B].forEach(e => {
        if (x.blink) span(L, Y + 2, e, e + 1, '=', 0), dots(L, [[e, Y + 2], [e + 1, Y + 2]], '=', EYE);
        else { [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]].forEach(([i, j]) => put(L, e + i, Y + j + 1, '=', EYE)); put(L, e, Y + 1, '=', GLINT); put(L, e + 1, Y + 3, '=', IRIS); }
      });
      if (brows) [[A - 1, 1], [B - 1, -1]].forEach(([bx]) => span(L, Y - 1, bx, bx + 3, brows[0], brows[1]));
      if (blush) dots(L, [[16, 24], [17, 24], [18, 24], [29, 24], [30, 24], [31, 24]].map(([a, c]) => [a + dx, c + dy]), '=', BLUSH);
      if (mouth === 'small') dots(L, [[23 + dx, 25 + dy], [24 + dx, 25 + dy]], '=', LIP);
      if (mouth === 'smile') dots(L, [[21, 24], [22, 25], [23, 25], [24, 25], [25, 25], [26, 24]].map(([a, c]) => [a + dx, c + dy]), '=', LIP);
      if (mouth === 'open') { dots(L, [[22, 24], [23, 24], [24, 24], [25, 24], [22, 25], [25, 25]].map(([a, c]) => [a + dx, c + dy]), '=', EYE); dots(L, [[23, 25], [24, 25], [23, 26], [24, 26]].map(([a, c]) => [a + dx, c + dy]), '=', LIP); }
      if (extra) extra(L);
    });
  }
  // mái tóc: depth[i] là đáy lọn ở cột x0+i
  const fringe = (L, x0, top, depth, m = 'hair') => depth.forEach((d, i) => { for (let y = top; y <= d; y++) put(L, x0 + i, y, m); });

  const CAST = [];
  const add = (id, name, role, phase, colors, draw, sh = 14) => {
    const C = { id, name, role, phase, size: N, ramps: mats(Object.assign({ skin: '#fac69e' }, colors)) };
    C.idle = f => { const x = frame(C, f); draw(x); x.buf.shadow = sh; return x.buf; };
    C.walk = f => { const i = ((f % 4) + 4) % 4, x = frame(C, i, WALK[i]); draw(x); x.buf.shadow = sh; return x.buf; };
    C.sh = sh;
    CAST.push(C);
  };

  /* =============================== 1. Cô Mơ — chủ quán cà phê =============================== */
  add('barista', 'Cô Mơ', 'Chủ quán cà phê', 3, {
    hair: '#8c3f2e', cream: '#efe6d2', apron: '#5f7f45', white: '#eeeef4', coffee: '#6a3a22', trouser: '#4d3748', boot: '#5a3a34', metal: '#a9b3c6', red: '#d2544a',
  }, x => {
    const s = x.sway;
    x.up(L => {                                                     // đuôi ngựa buộc cao
      limb(L, 31, 7, 39, 7, 3.2, 3.8, 'hair'); limb(L, 39, 7, 43, 13 + 0, 3.8, 3.4, 'hair'); limb(L, 43, 13, 42 + s, 20, 3.4, 2.4, 'hair'); limb(L, 42 + s, 20, 39 + s * 2, 25, 2.4, 0.8, 'hair');
      shade(L, 'hair', { left: 1, right: 2, top: true });
      crease(L, 34, 6, 41, 9, 'hair', 4); crease(L, 41, 9, 43 + s, 18, 'hair', 3); crease(L, 39, 11, 40 + s, 21, 'hair', 1);
    });
    legs(x, 'trouser');
    boots(x, 'boot');
    x.up(L => {
      sym(L, 28, [5, 7, 7, 7, 7, 7, 7, 7], 'cream'); shade(L, 'cream', { left: 2, right: 2 });
      dots(L, [[21, 28], [22, 29], [26, 28], [25, 29]], 'cream', 1);                 // cổ áo
      line(L, 19, 28, 20, 31, 'apron', 1); line(L, 28, 28, 27, 31, 'apron', 1);       // dây tạp dề
      rect(L, 19, 31, 28, 35, 'apron'); rect(L, 16, 36, 31, 40, 'apron'); span(L, 39, 17, 30, 'apron'); span(L, 35, 16, 31, 'apron', 1);
      shade(L, 'apron', { left: 2, right: 2 });
      span(L, 31, 19, 28, 'apron', 3);
      crease(L, 20, 37, 26, 37, 'apron', 0); crease(L, 20, 37, 20, 39, 'apron', 0); crease(L, 26, 37, 26, 39, 'apron', 0);
      crease(L, 29, 36, 30, 40, 'apron', 1); crease(L, 17, 37, 17, 40, 'apron', 1);
      dots(L, [[17, 35], [18, 34], [18, 36], [19, 35], [17, 37], [19, 37]], 'red', 2);  // nơ thắt eo
      dots(L, [[22, 33], [25, 33]], 'cream', 3);
    });
    hang(x, -1, 'cream');
    face(x, { mouth: 'smile' });
    x.up(L => {
      sym(L, 8, [6, 8, 9, 10, 10, 10, 10], 'hair');
      fringe(L, 13, 12, [24, 22, 20, 19, 19, 18, 18, 17, 16, 15, 14, 15, 16, 16, 17, 17, 18, 18, 20, 22, 23, 21]);
      shade(L, 'hair', { left: 1, right: 2, top: true });
      crease(L, 17, 12, 22, 9, 'hair', 4); crease(L, 24, 10, 30, 13, 'hair', 3); crease(L, 24, 9, 22, 14, 'hair', 1); crease(L, 18, 14, 16, 18, 'hair', 3);
    });
    x.up(L => {                                                     // nơ buộc tóc
      poly(L, [[33, 8], [28, 4], [28, 9]], 'red'); poly(L, [[33, 8], [37, 3], [38, 8]], 'red'); rect(L, 32, 6, 34, 9, 'red');
      shade(L, 'red', { left: 1, right: 1, top: true }); put(L, 33, 7, 'red', 4);
    });
    x.up(L => {                                                     // tay bưng khay
      limb(L, 33, 30, 35, 34, 2.6, 2.3, 'cream'); shade(L, 'cream', { left: 1, right: 1 });
      limb(L, 35, 35, 39, 36, 1.8, 1.6, 'skin');
    });
    x.up(L => {
      rect(L, 36, 27, 43, 33, 'white'); span(L, 34, 37, 42, 'white', 1); shade(L, 'white', { left: 2, right: 2 });
      span(L, 27, 36, 43, 'white', 3); span(L, 28, 37, 42, 'coffee'); put(L, 38, 28, 'coffee', 4);
      dots(L, [[44, 29], [45, 29], [45, 30], [45, 31], [44, 32]], 'white', 2);       // quai ly
      dots(L, [[39, 30], [40, 31], [39, 31]], 'red', 2);                               // hình tim
      dots(L, [[40, 30]], 'red', 3);
      rect(L, 32, 35, 46, 36, 'metal'); span(L, 35, 32, 46, 'metal', 3); span(L, 36, 34, 44, 'metal', 1);
    });
    x.up(L => oval(L, 39, 37.5, 2, 1.6, 'skin'));
    steam(x.buf, 39, 25 + x.b, x.k);
  }, 15);

  /* =============================== 2. Anh Sắt — thợ rèn =============================== */
  add('smith', 'Anh Sắt', 'Thợ rèn', 7, {
    skin: '#da9660', hair: '#3b3446', red: '#9c3b2e', leather: '#7d4c2c', shirt: '#5a5a6c', steel: '#9aa6ba', wood: '#96623a', boot: '#453648', gold: '#d9a84a',
  }, x => {
    const k = x.k, up = k >= 20 && k < 26 ? 2 : 0, s = x.sway;
    legs(x, 'shirt', [[15, 22], [25, 32]]);
    boots(x, 'boot', { at: [13, 26], w: 9, top: 41, lace: 'steel' });
    x.up(L => {
      sym(L, 28, [8, 11, 12, 12, 11, 10, 10, 10, 10], 'shirt'); shade(L, 'shirt', { left: 2, right: 2 });
      line(L, 18, 28, 19, 31, 'leather', 1); line(L, 19, 28, 20, 31, 'leather'); line(L, 29, 28, 28, 31, 'leather'); line(L, 28, 28, 27, 31, 'leather', 3);
      rect(L, 17, 31, 30, 36, 'leather'); rect(L, 15, 37, 32, 40, 'leather'); span(L, 40, 16, 31, 'leather', 1);
      shade(L, 'leather', { left: 2, right: 3 });
      span(L, 31, 17, 30, 'leather', 3); span(L, 36, 15, 32, 'leather', 0); span(L, 37, 15, 32, 'leather', 1);
      dots(L, [[18, 32], [29, 32], [16, 38], [31, 38]], 'steel', 4);                 // đinh tán
      rect(L, 23, 35, 24, 37, 'gold'); put(L, 23, 35, 'gold', 4);
      crease(L, 19, 39, 24, 39, 'leather', 0); crease(L, 19, 39, 19, 40, 'leather', 0); crease(L, 26, 33, 28, 35, 'leather', 1); crease(L, 20, 33, 21, 34, 'leather', 4);
    });
    x.up(L => {                                                     // tay trái vạm vỡ
      oval(L, 12.5, 31, 4.2, 3.8, 'skin'); limb(L, 11, 32, 9.5, 36, 3.6, 2.8, 'skin'); limb(L, 9.5, 36, 11, 39, 2.8, 2.2, 'skin');
      shade(L, 'skin', { left: 2, right: 2, top: true });
      crease(L, 10, 33, 13, 35, 'skin', 1);
      over(L, [8, 9, 10, 11, 12, 13].map(i => [i, 37]), 'skin', 2, 'leather'); over(L, [8, 9, 10, 11, 12, 13].map(i => [i, 38]), 'skin', 1, 'leather');
      oval(L, 11.5, 41, 2.8, 2.6, 'skin'); shade(L, 'skin', { left: 1, right: 1 });
    });
    face(x, {
      eyes: 'small', mouth: null, blush: false,
      extra: L => { span(L, 19, 17, 21, 'hair', 1); span(L, 19, 26, 30, 'hair', 1); put(L, 21, 20, 'hair', 1); put(L, 26, 20, 'hair', 1); dots(L, [[23, 23], [24, 23]], 'skin', 1); },
    });
    x.up(L => {                                                     // râu quai nón
      sym(L, 24, [3, 5, 9, 9, 8, 7, 5, 3], 'hair');
      rect(L, 15, 19, 16, 27, 'hair'); rect(L, 31, 19, 32, 27, 'hair');
      shade(L, 'hair', { left: 2, right: 2 });
      crease(L, 19, 25, 23, 24, 'hair', 3); crease(L, 28, 25, 24, 24, 'hair', 3); crease(L, 20, 28, 21, 30, 'hair', 3); crease(L, 26, 28, 27, 30, 'hair', 1); crease(L, 23, 29, 23, 31, 'hair', 1);
      span(L, 26, 22, 25, 'skin', 1);
    });
    x.up(L => {                                                     // khăn buộc đầu
      sym(L, 8, [6, 8, 9, 10, 10, 11, 11, 11], 'red'); span(L, 16, 13, 34, 'red', 1);
      shade(L, 'red', { left: 3, right: 3, top: true });
      crease(L, 14, 14, 33, 14, 'red', 1);
      dots(L, [[18, 11], [23, 10], [28, 11], [21, 13], [26, 13], [31, 12], [16, 13]], 'red', 4);
    });
    x.up(L => { oval(L, 36, 13, 2.5, 2.5, 'red'); limb(L, 36, 14, 39 + s, 19, 1.6, 1, 'red'); limb(L, 36, 14, 34 + s, 22, 1.4, 0.8, 'red'); shade(L, 'red', { left: 1, right: 1, top: true }); });
    x.up(L => {                                                     // búa và tay phải
      rect(L, 41, 18 - up, 42, 42 - up, 'wood'); line(L, 41, 18 - up, 41, 42 - up, 'wood', 3);
      dots(L, [[41, 38 - up], [42, 39 - up], [41, 40 - up], [42, 41 - up]], 'leather', 1);
      rect(L, 35, 11 - up, 46, 19 - up, 'steel'); shade(L, 'steel', { left: 2, right: 2, top: true });
      span(L, 11 - up, 36, 45, 'steel', 4); span(L, 19 - up, 35, 46, 'steel', 1);
      rect(L, 39, 12 - up, 40, 18 - up, 'steel', 1); put(L, 37, 12 - up, 'steel', 4); put(L, 37, 13 - up, 'steel', 4);
    });
    x.up(L => {
      oval(L, 35.5, 31, 4.2, 3.8, 'skin'); limb(L, 37, 32, 39, 35, 3.6, 2.8, 'skin'); limb(L, 39, 35, 40, 35 - up, 2.8, 2.4, 'skin');
      shade(L, 'skin', { left: 2, right: 2, top: true });
      oval(L, 41, 34.5 - up, 3, 2.6, 'skin'); shade(L, 'skin', { left: 1, right: 1 });
      crease(L, 39, 34 - up, 43, 34 - up, 'skin', 1);
      over(L, [35, 36, 37, 38, 39, 40].map(i => [i, 36]), 'skin', 2, 'leather'); over(L, [35, 36, 37, 38, 39, 40].map(i => [i, 37]), 'skin', 1, 'leather');
    });
    const t = k - 26;
    if (t >= 0 && t < 5) [[-1, -1], [1, -1.3], [-1.6, 0.2], [0.6, -1.8], [1.7, -0.2]].forEach(([dx, dy], i) => {
      const px = (i % 2 ? 45 : 37) + dx * t * 1.3, py = 11 + x.b + dy * t * 1.3 + t * t * 0.15;
      blend(x.buf, px, py, t < 2 ? [255, 240, 160] : [250, 150, 40], 1 - t * 0.12);
    });
  }, 18);

  /* =============================== 3. Dì Thóc — bán hạt giống =============================== */
  add('seeds', 'Dì Thóc', 'Bán hạt giống', 11, {
    skin: '#f0b488', hood: '#e07b28', tunic: '#dcae42', bag: '#a4713f', leaf: '#6da83a', hair: '#5f382a', boot: '#62402f', gold: '#f2cc62',
  }, x => {
    const s = x.sway;
    x.up(L => {                                                     // áo choàng xoè
      poly(L, [[17, 9], [30, 9], [37, 18], [38, 30], [42 + s, 42], [30, 40], [18, 40], [6 - s, 42], [10, 30], [11, 18]], 'hood');
      shade(L, 'hood', { left: 3, right: 4 });
      crease(L, 13, 30, 10, 40, 'hood', 1); crease(L, 16, 32, 15, 39, 'hood', 1); crease(L, 34, 30, 37, 40, 'hood', 1); crease(L, 12, 28, 9, 38, 'hood', 3);
      for (let i = 8; i <= 40; i += 3) over(L, [[i, 40], [i + 1, 40]], 'hood', 3, 'gold');
    });
    boots(x, 'boot');
    x.up(L => {
      sym(L, 28, [5, 7, 7, 7, 7, 6, 6, 7, 7, 8, 8, 8, 9, 9], 'tunic'); shade(L, 'tunic', { left: 2, right: 2 });
      span(L, 34, 18, 29, 'bag', 1); span(L, 35, 18, 29, 'bag');
      span(L, 40, 16, 31, 'gold', 1); for (let i = 16; i <= 31; i += 3) put(L, i, 40, 'hood', 3);
      crease(L, 21, 36, 20, 39, 'tunic', 1); crease(L, 26, 36, 27, 39, 'tunic', 1); crease(L, 22, 28, 23, 33, 'tunic', 1);
    });
    hang(x, -1, 'tunic', { cuff: 'gold' });
    face(x, { mouth: 'smile' });
    x.up(L => {
      fringe(L, 15, 13, [20, 18, 17, 16, 16, 17, 16, 15, 15, 16, 16, 17, 16, 15, 16, 17, 18, 20]);
      shade(L, 'hair', { left: 1, right: 1 }); crease(L, 18, 15, 21, 14, 'hair', 4); crease(L, 27, 14, 30, 15, 'hair', 3);
    });
    x.up(L => {                                                     // hai bím tóc
      [[15, -1], [32, 1]].forEach(([px, d]) => { for (let i = 0; i < 5; i++) oval(L, px + (i > 2 ? d * s * 0.5 : 0) + (i % 2 ? 0.5 : -0.5), 23 + i * 3, 2.1, 1.9, 'hair'); });
      shade(L, 'hair', { left: 1, right: 1, top: true });
      [[15, 36], [32, 36]].forEach(([px, py]) => { span(L, py, px - 1, px + 1, 'gold'); span(L, py + 1, px - 1, px + 1, 'hair'); });
    });
    x.up(L => {                                                     // khăn trùm
      poly(L, [[22, 3], [26, 3], [32, 6], [36, 11], [37, 17], [37, 26], [35, 30], [33, 27], [34, 19], [32, 14], [28, 12], [23, 11], [19, 12], [15, 15], [13, 20], [14, 27], [12, 30], [10, 26], [10, 17], [11, 11], [15, 6]], 'hood');
      shade(L, 'hood', { left: 3, right: 3, top: true });
      crease(L, 16, 10, 22, 6, 'hood', 4); crease(L, 25, 5, 33, 11, 'hood', 1); crease(L, 12, 17, 12, 25, 'hood', 3); crease(L, 35, 17, 35, 25, 'hood', 1);
      for (let i = 15; i <= 32; i += 3) over(L, [[i, i < 20 ? 12 : i > 28 ? 13 : 11]], 'hood', 4, 'gold');
    });
    x.up(L => { line(L, 17, 29, 33, 37, 'bag', 1); line(L, 17, 28, 33, 36, 'bag', 3); });
    x.up(L => {                                                     // mầm cây thò khỏi túi
      [[31, 0], [35, -3], [39, 0]].forEach(([px, h], i) => {
        const t = px + (i === 1 ? s : -s * (i - 1)), top = 29 + h;
        line(L, px, 34, t, top, 'leaf', 1);
        oval(L, t - 2, top, 2.2, 1.5, 'leaf', 3); oval(L, t + 2, top - 1, 2.2, 1.5, 'leaf'); put(L, t, top - 1, 'leaf', 4);
      });
    });
    x.up(L => {                                                     // túi đeo chéo lớn
      poly(L, [[29, 33], [42, 33], [44, 36], [43, 42], [40, 44], [31, 44], [28, 42], [28, 36]], 'bag');
      shade(L, 'bag', { left: 2, right: 2 });
      poly(L, [[29, 33], [42, 33], [43, 37], [36, 40], [29, 37]], 'bag', 3);
      crease(L, 29, 37, 36, 40, 'bag', 0); crease(L, 36, 40, 43, 37, 'bag', 0);
      for (let i = 31; i <= 40; i += 2) over(L, [[i, 34]], 'bag', 1);
      for (let i = 31; i <= 40; i += 2) over(L, [[i, 42]], 'bag', 4);
      rect(L, 35, 38, 37, 41, 'gold'); put(L, 35, 38, 'gold', 4); put(L, 36, 39, 'gold', 1);
    });
    x.up(L => oval(L, 34, 31, 1.8, 1.8, 'skin'));
  }, 18);

  /* =============================== 4. Chú Lưới — ngư dân =============================== */
  add('fisher', 'Chú Lưới', 'Ngư dân', 5, {
    skin: '#e6a678', coat: '#f0c52e', navy: '#2f5390', hair: '#8a5a3a', bamboo: '#b59a4a', red: '#d8423a', white: '#eef0f4', metal: '#a9b3c6',
  }, x => {
    const s = x.sway, bend = s > 0 ? 1 : 0;
    boots(x, 'navy', { at: [15, 25], w: 8, top: 39 });
    x.base(L => { span(L, 39 - x.lift(0), 16, 22, 'navy', 4); span(L, 39 - x.lift(1), 26, 32, 'navy', 4); }, false);
    x.up(L => {                                                     // áo mưa dài
      sym(L, 28, [6, 8, 9, 9, 9, 9, 9, 10, 10, 10, 11, 11], 'coat'); shade(L, 'coat', { left: 3, right: 3 });
      crease(L, 23, 30, 23, 39, 'coat', 0); crease(L, 24, 30, 24, 39, 'coat', 3);
      [32, 35, 38].forEach(y => { span(L, y, 22, 25, 'navy'); put(L, 22, y, 'navy', 3); });   // khuy gài
      [[16, 20], [27, 31]].forEach(([a, c]) => { span(L, 35, a, c, 'coat', 1); span(L, 36, a, c, 'coat', 3); });
      poly(L, [[18, 27], [23, 28], [21, 32], [17, 29]], 'coat', 3); poly(L, [[29, 27], [24, 28], [26, 32], [30, 29]], 'coat', 2);
      crease(L, 17, 30, 21, 32, 'coat', 1); crease(L, 30, 30, 26, 32, 'coat', 1);
      span(L, 39, 13, 34, 'coat', 1);
    });
    hang(x, -1, 'coat', { r: 2.9, cuff: 'navy' });
    face(x, {
      eyes: 'small', mouth: 'small', blush: true,
      extra: L => { dots(L, [[18, 26], [20, 26], [22, 27], [25, 27], [27, 26], [29, 26], [21, 25], [26, 25], [19, 27], [24, 27], [28, 27], [23, 26]], 'skin', 1); span(L, 19, 17, 20, 'hair', 1); span(L, 19, 27, 30, 'hair', 1); },
    });
    x.up(L => {
      rect(L, 14, 16, 16, 24, 'hair'); rect(L, 31, 16, 33, 24, 'hair'); dots(L, [[17, 17], [18, 17], [29, 17], [30, 17], [17, 24], [30, 24]], 'hair', 2);
      shade(L, 'hair', { left: 1, right: 1 }); crease(L, 15, 18, 15, 22, 'hair', 3);
    });
    x.up(L => {                                                     // mũ len
      sym(L, 7, [5, 8, 9, 10, 10, 10, 11], 'navy'); shade(L, 'navy', { left: 3, right: 3, top: true });
      rect(L, 13, 13, 34, 17, 'navy');
      for (let i = 13; i <= 34; i++) for (let y = 13; y <= 17; y++) put(L, i, y, 'navy', i % 3 === 0 ? 1 : i % 3 === 1 ? 3 : 2);
      span(L, 13, 13, 34, 'navy', 4);
      for (let i = 17; i <= 31; i += 4) crease(L, i, 9, i - (i < 24 ? 1 : -1), 12, 'navy', 1);
    });
    x.up(L => { oval(L, 24, 5, 3.6, 3.4, 'white'); shade(L, 'white', { left: 1, right: 2, top: true }); dots(L, [[23, 4], [25, 6], [22, 6]], 'white', 1); });
    const tx = 45, ty = 4 + bend;
    x.up(L => {                                                     // cần câu tre
      line(L, 37, 43, 41, 22, 'bamboo'); line(L, 38, 43, 42, 22, 'bamboo', 1); line(L, 41, 22, tx, ty, 'bamboo', 3);
      [[38, 39], [39, 32], [41, 25], [43, 15]].forEach(([px, py]) => span(L, py, px - 1, px + 2, 'hair', 2));
      [36, 38, 40].forEach(py => span(L, py, 37, 39, 'navy', 2));   // quấn tay cầm
    });
    x.up(L => {
      limb(L, 32, 30.5, 36, 33, 2.9, 2.5, 'coat'); limb(L, 36, 33, 38, 33, 2.5, 2.2, 'coat'); shade(L, 'coat', { left: 1, right: 1 });
      oval(L, 39.5, 33, 2.2, 2.2, 'skin'); shade(L, 'skin', { left: 1, right: 1 });
    });
    const sw = [0, 0, -1, -1, 0, 0, 1, 1][(x.k >> 1) % 8];
    for (let y = ty + x.b; y < 24; y++) blend(x.buf, tx + (sw * (y - ty)) / 24, y, [228, 238, 255], 0.7);
    const bx = tx + Math.round(sw * 0.8), by = 24 + (sw === 0 ? 0 : 1);
    [[0, 0, [216, 66, 58]], [-1, 1, [216, 66, 58]], [0, 1, [248, 120, 100]], [1, 1, [160, 34, 58]], [-1, 2, [246, 240, 226]], [0, 2, [255, 255, 255]], [1, 2, [196, 184, 200]], [0, 3, [196, 184, 200]]]
      .forEach(([dx, dy, c]) => x.buf.pset(bx + dx, by + dy, P.col(c)));
  }, 16);

  /* =============================== 5. Bác Mộc — thợ mộc =============================== */
  add('carpenter', 'Bác Mộc', 'Thợ mộc', 13, {
    skin: '#e8a87a', cap: '#8c6438', shirt: '#b5533a', trouser: '#51687d', belt: '#6e4628', gold: '#dab56c', grey: '#bfc1cb', steel: '#a8b2c2', wood: '#a46e3a', boot: '#5e3c2a',
  }, x => {
    legs(x, 'trouser');
    x.base(L => { crease(L, 19, 38, 20, 42, 'trouser', 1); crease(L, 28, 38, 27, 42, 'trouser', 1); }, false);
    boots(x, 'boot', { lace: 'gold' });
    x.up(L => {
      sym(L, 28, [7, 9, 9, 9, 9, 8, 8, 8], 'shirt'); shade(L, 'shirt', { left: 2, right: 2 });
      for (let y = 28; y <= 35; y++) for (let i = 15; i <= 32; i++) if (i % 5 === 1 || y % 4 === 1) over(L, [[i, y]], 'shirt', i % 5 === 1 && y % 4 === 1 ? 0 : 1);
      poly(L, [[19, 27], [23, 28], [21, 31]], 'shirt', 3); poly(L, [[28, 27], [24, 28], [26, 31]], 'shirt', 3);
      line(L, 18, 29, 19, 35, 'belt'); line(L, 19, 29, 20, 35, 'belt', 1); line(L, 29, 29, 28, 35, 'belt', 1); line(L, 28, 29, 27, 35, 'belt', 3);
      rect(L, 15, 35, 32, 37, 'belt'); span(L, 35, 15, 32, 'belt', 3); span(L, 37, 15, 32, 'belt', 1);
      rect(L, 22, 35, 25, 37, 'gold'); rect(L, 23, 36, 24, 36, 'belt', 0);
      [[15, 20], [26, 30]].forEach(([a, c]) => { rect(L, a, 37, c, 41, 'belt'); span(L, 38, a, c, 'belt', 3); span(L, 41, a + 1, c - 1, 'belt', 1); put(L, (a + c) >> 1, 39, 'gold', 4); });
    });
    x.up(L => {                                                     // đục và thước gỗ
      rect(L, 16, 33, 17, 36, 'wood'); put(L, 16, 33, 'wood', 4); rect(L, 19, 34, 19, 36, 'steel'); put(L, 19, 34, 'steel', 4);
      rect(L, 31, 34, 33, 43, 'gold'); shade(L, 'gold', { left: 1, right: 1 }); for (let y = 35; y <= 42; y += 2) put(L, 31, y, 'belt', 0);
    });
    x.up(L => {
      limb(L, 33, 30.5, 36, 33, 2.8, 2.6, 'shirt'); shade(L, 'shirt', { left: 1, right: 1 });
      over(L, [33, 34, 35, 36, 37, 38, 39].map(i => [i, 33]), 'shirt', 3);
      limb(L, 36, 34, 36, 38, 2.2, 1.7, 'skin'); oval(L, 36, 39.5, 2.1, 2.1, 'skin'); shade(L, 'skin', { left: 1, right: 1 });
    });
    face(x, {
      eyes: 'small', mouth: null, blush: true,
      extra: L => { dots(L, [[22, 16], [23, 16], [24, 16], [25, 16]], 'skin', 1); },
    });
    x.up(L => {
      rect(L, 14, 15, 16, 23, 'grey'); rect(L, 31, 15, 33, 23, 'grey'); shade(L, 'grey', { left: 1, right: 1 });
      span(L, 19, 16, 21, 'grey'); span(L, 19, 26, 31, 'grey'); span(L, 18, 17, 20, 'grey', 3); span(L, 18, 27, 30, 'grey', 3);
      rect(L, 16, 15, 31, 16, 'skin', 1);
    });
    x.up(L => {                                                     // ria rậm
      oval(L, 20.5, 25.5, 4, 2.1, 'grey'); oval(L, 27.5, 25.5, 4, 2.1, 'grey'); dots(L, [[16, 27], [31, 27], [23, 25], [24, 25]], 'grey', 2);
      shade(L, 'grey', { left: 2, right: 2, top: true }); crease(L, 19, 26, 22, 25, 'grey', 1); crease(L, 29, 26, 26, 25, 'grey', 1);
    });
    x.up(L => {                                                     // mũ lưỡi trai dẹt
      poly(L, [[18, 7], [28, 6], [34, 9], [36, 14], [12, 15], [13, 10]], 'cap');
      poly(L, [[29, 14], [39, 14], [40, 16], [30, 16]], 'cap', 1);
      shade(L, 'cap', { left: 3, right: 3, top: true });
      crease(L, 13, 13, 34, 12, 'cap', 1); crease(L, 24, 7, 27, 12, 'cap', 1); crease(L, 16, 9, 22, 7, 'cap', 4);
      dots(L, [[25, 6], [26, 6]], 'cap', 4);
    });
    x.up(L => {                                                     // rìu vác vai
      line(L, 9, 43, 9, 8, 'wood', 3); line(L, 10, 43, 10, 8, 'wood'); line(L, 11, 40, 11, 12, 'wood', 1);
      span(L, 42, 8, 11, 'wood', 1); span(L, 43, 8, 11, 'wood');
      poly(L, [[13, 7], [9, 7], [6, 5], [2, 3], [1, 8], [1, 13], [2, 18], [6, 15], [9, 13], [13, 13]], 'steel');
      shade(L, 'steel', { left: 2, right: 1, top: true });
      crease(L, 2, 4, 1, 9, 'steel', 4); crease(L, 1, 9, 2, 17, 'steel', 4); crease(L, 4, 6, 3, 14, 'steel', 1); crease(L, 9, 8, 9, 12, 'steel', 1);
      rect(L, 9, 8, 11, 12, 'steel', 1); put(L, 10, 9, 'steel', 4); put(L, 10, 11, 'steel', 4);
    });
    x.up(L => {                                                     // tay trái giữ cán
      limb(L, 15, 30.5, 13, 36, 2.8, 2.6, 'shirt'); shade(L, 'shirt', { left: 1, right: 1 });
      limb(L, 13, 36, 11, 32, 2.2, 1.9, 'skin'); oval(L, 10, 31.5, 2.4, 2.4, 'skin'); shade(L, 'skin', { left: 1, right: 1 });
      crease(L, 8, 31, 11, 31, 'skin', 1);
    });
    const t = x.k - 2;
    if (t >= 0 && t < 6 && !x.pose) {
      const gy = 5 + t * 2 + x.b, gx = t < 2 ? 3 - t : 1 + Math.max(0, t - 3);
      [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy], i) => blend(x.buf, gx + dx, gy + dy, GLINT, i ? 0.6 : 1));
    }
  }, 17);

  /* =============================== 6. Thầy Lá — thầy thuốc =============================== */
  add('herbalist', 'Thầy Lá', 'Thầy thuốc', 9, {
    skin: '#f7c8a0', frame: '#8a5c34', jade: '#2fa68c', cream: '#f1e7c9', hair: '#322c4a', gold: '#dcae4c', potion: '#e266c8', leaf: '#62a84a', bag: '#a4713f', boot: '#6e4c32', white: '#e8f0f4',
  }, x => {
    const s = x.sway;
    x.up(L => {                                                     // tóc dài thẳng
      sym(L, 10, [8, 10, 11, 11, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 13, 13, 13, 13, 13, 13, 13, 13, 12, 11, 9], 'hair');
      shade(L, 'hair', { left: 2, right: 3 });
      [13, 16, 31, 34].forEach((px, i) => crease(L, px, 18, px + (i < 2 ? -1 : 1), 36, 'hair', i % 2 ? 1 : 3));
    });
    boots(x, 'boot', { at: [17, 24], w: 7 });
    x.base(L => { rect(L, 17, 37, 22, 42 - x.lift(0), 'cream'); rect(L, 25, 37, 30, 42 - x.lift(1), 'cream'); shade(L, 'cream', { left: 1, right: 2 }); });
    x.up(L => {                                                     // áo dài
      sym(L, 28, [5, 7, 7, 7, 6, 6, 6, 7, 7, 7, 8, 8, 8], 'jade'); shade(L, 'jade', { left: 2, right: 2 });
      poly(L, [[20, 29], [27, 29], [25, 33], [22, 33]], 'cream'); rect(L, 22, 33, 25, 40, 'cream'); crease(L, 25, 34, 25, 40, 'cream', 1);
      span(L, 27, 20, 27, 'jade', 3); span(L, 28, 21, 26, 'jade');
      line(L, 24, 29, 29, 33, 'gold', 1); [[24, 29], [26, 31], [28, 33]].forEach(([px, py]) => { put(L, px, py, 'gold', 4); put(L, px + 1, py, 'gold', 2); });
      span(L, 34, 18, 29, 'jade', 0); span(L, 35, 19, 28, 'gold', 1); put(L, 23, 35, 'gold', 4);
      span(L, 40, 16, 31, 'gold', 1); for (let i = 17; i <= 31; i += 3) put(L, i, 40, 'gold', 4);
      crease(L, 19, 36, 18, 39, 'jade', 1); crease(L, 28, 36, 29, 39, 'jade', 1);
    });
    x.up(L => {                                                     // túi thảo dược
      [[32, 31], [35, 29], [38, 32]].forEach(([px, py], i) => { line(L, px, 36, px + (i === 1 ? s : 0), py, 'leaf', 1); oval(L, px - 1 + (i === 1 ? s : 0), py, 1.8, 2.2, 'leaf', 3); oval(L, px + 1, py + 2, 1.6, 1.4, 'leaf'); });
      poly(L, [[30, 34], [39, 34], [40, 41], [37, 43], [31, 43], [29, 40]], 'bag'); shade(L, 'bag', { left: 2, right: 2 });
      span(L, 35, 30, 39, 'bag', 3); span(L, 36, 30, 39, 'bag', 1); rect(L, 33, 36, 35, 38, 'gold'); put(L, 33, 36, 'gold', 4);
      line(L, 30, 34, 27, 29, 'bag', 1);
    });
    hang(x, 1, 'jade', { hx: 14, hy: 36, r: 2.9, cuff: 'cream' });
    face(x, { mouth: null, eyes: 'small', extra: L => dots(L, [[23, 26], [24, 26]], '=', LIP) });
    x.up(L => {                                                     // mái rẽ ngôi và lọn mai
      sym(L, 9, [6, 8, 10, 11, 11], 'hair');
      fringe(L, 14, 12, [25, 23, 21, 19, 18, 17, 16, 15, 14, 13, 14, 15, 16, 17, 18, 19, 21, 23, 25, 24]);
      rect(L, 13, 14, 14, 30, 'hair'); rect(L, 33, 14, 34, 30, 'hair');
      shade(L, 'hair', { left: 1, right: 2, top: true });
      crease(L, 22, 11, 16, 17, 'hair', 4); crease(L, 25, 11, 31, 17, 'hair', 3); crease(L, 24, 9, 24, 12, 'hair', 0);
    });
    x.up(L => { oval(L, 24, 6, 6, 4.6, 'hair'); shade(L, 'hair', { left: 2, right: 2, top: true }); crease(L, 20, 5, 25, 3, 'hair', 4); crease(L, 22, 8, 28, 6, 'hair', 1); });
    x.up(L => { line(L, 15, 4, 33, 9, 'gold'); oval(L, 14.5, 4, 1.8, 1.8, 'jade', 3); put(L, 14, 3, 'jade', 4); dots(L, [[33, 10], [33, 11]], 'gold', 4); });
    x.up(L => {                                                     // kính tròn
      const ring = [[-1, -3], [0, -3], [1, -3], [-2, -2], [2, -2], [-3, -1], [3, -1], [-3, 0], [3, 0], [-3, 1], [3, 1], [-2, 2], [2, 2], [-1, 3], [0, 3], [1, 3]];
      [19, 28].forEach(cx => {
        ring.forEach(([dx, dy]) => put(L, cx + dx, 22 + dy, 'frame', dy < 0 ? 2 : 1));
        put(L, cx - 2, 21, 'white', 4); put(L, cx - 1, 20, 'white', 4);
      });
      span(L, 21, 23, 24, 'frame', 2); span(L, 21, 14, 15, 'frame', 1); span(L, 21, 32, 33, 'frame', 1);
    }, false);
    hang(x, -1, 'jade', { hx: 12, hy: 34, r: 2.9, cuff: 'cream' });
    x.up(L => {                                                     // lọ thuốc phát sáng
      oval(L, 9, 39, 4.6, 4.4, 'potion'); shade(L, 'potion', { left: 2, right: 2 });
      rect(L, 7, 32, 11, 35, 'white'); shade(L, 'white', { left: 1, right: 1 });
      rect(L, 8, 30, 10, 32, 'bag'); put(L, 8, 30, 'bag', 4); span(L, 33, 7, 11, 'white', 3);
      span(L, 36, 6, 12, 'potion', 3); dots(L, [[6, 37], [6, 38], [7, 37]], 'potion', 4); dots(L, [[10, 40], [8, 41]], 'potion', 4);
    });
    x.up(L => { oval(L, 12, 35.5, 2, 1.8, 'skin'); shade(L, 'skin', { left: 1, right: 1 }); });
    glow(x.buf, 9, 39 + x.b, 8, [255, 150, 235], [0.1, 0.14, 0.2, 0.26, 0.3, 0.26, 0.2, 0.14][(x.k >> 1) % 8]);
    for (let i = 0; i < 3; i++) { const u = ((x.k + i * 5) % 16) / 16; blend(x.buf, 9 + Math.sin(u * 8 + i * 2) * 2.5, 29 + x.b - u * 10, [255, 196, 246], 1 - u); }
  }, 16);

  /* =============================== 7. Cụ Đa — trưởng làng =============================== */
  add('elder', 'Cụ Đa', 'Trưởng làng', 2, {
    skin: '#e6ac86', robe: '#6e3f90', gold: '#dca844', white: '#e8e6ee', wood: '#80522f', boot: '#4a3040', gem: '#d0445e',
  }, x => {
    const s = x.sway, tap = x.k % 16 >= 6 && x.k % 16 < 9 ? 1 : 0;
    boots(x, 'boot', { at: [17, 28] });
    x.up(L => {                                                     // lưng gù và áo choàng
      oval(L, 16, 28, 12, 13, 'robe'); poly(L, [[5, 30], [30, 27], [37, 34], [40, 43], [7, 43], [4, 38]], 'robe');
      shade(L, 'robe', { left: 3, right: 3, top: true });
      crease(L, 8, 25, 14, 18, 'robe', 4); crease(L, 10, 32, 8, 41, 'robe', 1); crease(L, 16, 30, 15, 41, 'robe', 1); crease(L, 6, 29, 17, 20, 'robe', 3); crease(L, 19, 17, 23, 30, 'robe', 1);
      crease(L, 33, 33, 36, 41, 'robe', 1);
      span(L, 42, 6, 39, 'gold'); span(L, 43, 7, 38, 'gold', 1); for (let i = 8; i <= 38; i += 4) { put(L, i, 42, 'gold', 4); put(L, i + 1, 42, 'robe', 1); }
    });
    x.up(L => { rect(L, 27, 35, 28, 41, 'gold'); put(L, 27, 35, 'gold', 4); span(L, 34, 20, 36, 'gold', 1); span(L, 35, 22, 35, 'gold'); });
    x.up(L => { oval(L, 28, 19, 8.5, 4.5, 'skin'); shade(L, 'skin', { left: 1, right: 2 }); dots(L, [[24, 16], [25, 16], [23, 17]], 'skin', 4); });
    face(x, {
      dx: 4, dy: 4, eyes: null, mouth: null, blush: true,
      extra: L => {
        span(L, 18, 24, 31, 'skin', 1); span(L, 20, 25, 30, 'skin', 1); dots(L, [[23, 19], [24, 19], [25, 19]], 'skin', 4);   // nếp trán
        [23, 31].forEach(e => dots(L, x.blink ? [[e, 26], [e + 1, 26], [e + 2, 26]] : [[e, 26], [e + 1, 25], [e + 2, 25], [e + 3, 26]], '=', EYE));
      },
    });
    x.up(L => {                                                     // tóc bạc hai bên
      oval(L, 18, 24, 3.6, 5, 'white'); oval(L, 38, 24, 3.4, 5, 'white'); oval(L, 17, 29, 3, 3, 'white'); oval(L, 39, 29, 2.6, 3, 'white');
      shade(L, 'white', { left: 1, right: 2, top: true }); crease(L, 17, 22, 16, 28, 'white', 1); crease(L, 39, 22, 40, 28, 'white', 1);
    });
    x.up(L => { span(L, 22, 23, 26, 'white', 3); span(L, 23, 21, 23, 'white', 3); span(L, 22, 30, 33, 'white', 3); span(L, 23, 33, 35, 'white', 3); });
    x.up(L => {
      limb(L, 33, 34, 39, 37, 3, 2.6, 'robe'); shade(L, 'robe', { left: 1, right: 1, top: true });
      over(L, [32, 33, 34, 35, 36, 37, 38, 39, 40, 41].map(i => [39, i]), 'robe', 2, 'gold');
    });
    x.up(L => {                                                     // râu dài và ria
      poly(L, [[20, 28], [27, 29], [29, 29], [36, 28], [37, 32], [34, 36], [32 + s, 40], [28 + s, 44], [25, 39], [22, 36], [19, 32]], 'white');
      shade(L, 'white', { left: 2, right: 2 });
      crease(L, 24, 33, 27 + s, 41, 'white', 1); crease(L, 29, 33, 29 + s, 39, 'white', 1); crease(L, 33, 32, 31, 37, 'white', 1); crease(L, 21, 31, 24, 36, 'white', 4);
    });
    x.up(L => {
      oval(L, 24.5, 29.5, 4.4, 2, 'white', 3); oval(L, 31.5, 29.5, 4.4, 2, 'white', 3); dots(L, [[19, 31], [37, 31]], 'white', 2);
      crease(L, 22, 30, 26, 29, 'white', 2); crease(L, 34, 30, 30, 29, 'white', 2); span(L, 31, 27, 29, 'white', 1);
    });
    x.up(L => { oval(L, 28, 28, 1.6, 1.3, 'skin'); put(L, 27, 27, 'skin', 4); put(L, 29, 28, 'skin', 1); });
    const cy = -tap;
    x.up(L => {                                                     // gậy gỗ cong đầu
      line(L, 43, 45 + cy, 43, 22 + cy, 'wood', 3); line(L, 44, 45 + cy, 44, 22 + cy, 'wood');
      oval(L, 42, 19 + cy, 4, 4, 'wood'); shade(L, 'wood', { left: 2, right: 2, top: true });
      oval(L, 42, 19 + cy, 1.8, 1.8, 'gem'); put(L, 41, 18 + cy, 'gem', 4);
      dots(L, [[43, 27 + cy], [44, 28 + cy], [43, 40 + cy], [44, 41 + cy]], 'wood', 0);
    });
    x.up(L => { oval(L, 42.5, 36.5, 2.4, 2.2, 'skin'); shade(L, 'skin', { left: 1, right: 1 }); crease(L, 41, 37, 44, 37, 'skin', 1); });   // bàn tay nắm gậy
    const u = x.k / 32, fx = 9 + Math.sin(u * 6.283) * 5, fy = 11 + Math.sin(u * 12.566) * 3;
    glow(x.buf, fx, fy, 3, [255, 232, 130], 0.3 + 0.15 * (x.k % 4 < 2 ? 1 : 0));
    blend(x.buf, fx, fy, [255, 250, 190], 1); blend(x.buf, fx + 1, fy, [255, 236, 130], 1);
  }, 19);

  /* =============================== 8. Bé Nấm — trẻ trong làng =============================== */
  add('kid', 'Bé Nấm', 'Trẻ trong làng', 6, {
    skin: '#f9caa2', hair: '#ba662c', shirt: '#f7cf3c', short: '#46b4d8', shoe: '#e8527a', white: '#f2f0f4', red: '#e65a52', wood: '#a06a3a',
  }, x => {
    const s = x.sway;
    x.base(L => {
      rect(L, 19, 39, 22, 42 - x.lift(0), 'skin'); rect(L, 25, 39, 28, 42 - x.lift(1), 'skin'); shade(L, 'skin', { left: 1, right: 1 });
      span(L, 42 - x.lift(0), 19, 22, 'white'); span(L, 42 - x.lift(1), 25, 28, 'white');
      span(L, 40, 26, 27, 'white'); put(L, 26, 40, 'red', 2);                           // băng gối
    });
    x.base(L => {
      [18, 24].forEach((px, i) => { const u = x.lift(i); span(L, 43 - u, px + 1, px + 5, 'shoe', 3); span(L, 44 - u, px, px + 5, 'shoe'); span(L, 45 - u, px, px + 5, 'white'); dots(L, [[px + 2, 43 - u], [px + 4, 43 - u]], 'white', 4); });
    });
    x.up(L => { rect(L, 18, 37, 29, 38, 'short'); rect(L, 18, 39, 22, 39, 'short'); rect(L, 25, 39, 29, 39, 'short'); shade(L, 'short', { left: 2, right: 2 }); crease(L, 23, 38, 24, 38, 'short', 0); span(L, 37, 18, 29, 'short', 3); });
    x.up(L => {
      sym(L, 31, [4, 6, 6, 6, 6, 6], 'shirt'); shade(L, 'shirt', { left: 2, right: 2 }); span(L, 36, 18, 29, 'shirt', 1);
      dots(L, [[23, 33], [24, 33], [21, 34], [22, 34], [23, 34], [24, 34], [25, 34], [26, 34], [22, 35], [23, 35], [24, 35], [25, 35]], 'white', 3);
    });
    const arm = (side, hx, hy) => x.up(L => {
      const X = v => (side < 0 ? v : 47 - v);
      limb(L, X(18), 33, X(16), 35, 2.3, 2, 'shirt'); limb(L, X(16), 35, X(hx), hy, 1.5, 1.3, 'skin');
      shade(L, 'shirt', { left: 1, right: 1 }); oval(L, X(hx), hy + 0.8, 1.8, 1.8, 'skin'); shade(L, 'skin', { left: 1, right: 1 });
    });
    arm(-1, 14, 38 + x.swing(0));
    face(x, {
      dy: 5, eyes: 'big', mouth: 'open', blush: true,
      extra: L => { dots(L, [[16, 28], [18, 28], [17, 30], [31, 28], [29, 28], [30, 30]], 'skin', 1); },
    });
    x.up(L => {                                                     // tóc rối
      poly(L, [[13, 22], [10, 20], [14, 19], [12, 16], [17, 17], [17, 13], [21, 15], [24, 12], [27, 15], [32, 13], [32, 17], [37, 16], [34, 19], [38, 21], [34, 22], [35, 27], [33, 24], [31, 21], [28, 22], [26, 19], [23, 22], [20, 20], [18, 23], [16, 21], [14, 27]], 'hair');
      shade(L, 'hair', { left: 2, right: 2, top: true });
      crease(L, 17, 17, 21, 15, 'hair', 4); crease(L, 25, 14, 29, 16, 'hair', 4); crease(L, 22, 16, 20, 20, 'hair', 1); crease(L, 28, 17, 27, 20, 'hair', 1); crease(L, 32, 18, 33, 21, 'hair', 1);
    });
    x.up(L => { limb(L, 24, 14, 23 + s, 10, 1.4, 1.1, 'hair'); limb(L, 23 + s, 10, 26 + s * 2, 9, 1.1, 0.6, 'hair'); });
    arm(1, 11, 36);
    const cx = 39, cy = 22 + x.b, a0 = (x.k / 32) * Math.PI * 2 * 2;
    x.up(L => { line(L, 36, 38, 40, 22, 'wood', 3); line(L, 37, 38, 41, 22, 'wood', 1); });
    x.up(L => { oval(L, 36.5, 37, 1.8, 1.8, 'skin'); shade(L, 'skin', { left: 1, right: 1 }); });
    x.base(L => {                                                   // chong chóng quay
      ['red', 'short', 'shirt', 'white'].forEach((m, i) => {
        const a = a0 + i * Math.PI / 2, p = (r, o) => [cx + Math.cos(a + o) * r, cy + Math.sin(a + o) * r];
        poly(L, [[cx, cy], p(7.2, 0), p(6.2, 1.05)], m);
        line(L, cx, cy, ...p(6.6, 0.15).map(Math.round), m, 3);
      });
      oval(L, cx, cy, 1.4, 1.4, 'wood', 3); put(L, cx, cy, 'white', 4);
    });
  }, 13);

  /* =============================== 9. Chị Bột — thợ làm bánh =============================== */
  add('baker', 'Chị Bột', 'Thợ làm bánh', 14, {
    skin: '#f8c6a0', white: '#eef0f6', apron: '#eedaac', hair: '#74412d', bread: '#d28c34', rose: '#b95a6c', boot: '#6e4a38', blue: '#6aa0d0',
  }, x => {
    x.base(L => { rect(L, 19, 39, 22, 42 - x.lift(0), 'skin'); rect(L, 25, 39, 28, 42 - x.lift(1), 'skin'); shade(L, 'skin', { left: 1, right: 1 }); });
    boots(x, 'boot', { at: [17, 24] });
    x.up(L => {
      sym(L, 28, [6, 8, 8, 8, 8, 7, 7, 8, 9, 9, 10, 10, 11], 'rose'); shade(L, 'rose', { left: 2, right: 3 });
      crease(L, 16, 36, 14, 40, 'rose', 1); crease(L, 31, 36, 33, 40, 'rose', 1);
      rect(L, 19, 31, 28, 35, 'apron'); rect(L, 17, 36, 30, 40, 'apron'); span(L, 39, 18, 29, 'apron');
      shade(L, 'apron', { left: 2, right: 2 });
      line(L, 19, 28, 20, 31, 'apron', 1); line(L, 28, 28, 27, 31, 'apron', 1);
      span(L, 35, 16, 31, 'apron', 1); span(L, 31, 19, 28, 'apron', 3);
      rect(L, 20, 37, 26, 39, 'apron', 1); span(L, 37, 20, 26, 'apron', 3); dots(L, [[22, 38], [23, 38], [24, 38]], 'blue', 2);
      for (let i = 18; i <= 30; i += 3) put(L, i, 40, 'rose', 3);
      poly(L, [[19, 27], [23, 29], [20, 30]], 'white', 3); poly(L, [[28, 27], [24, 29], [27, 30]], 'white');
    });
    hang(x, -1, 'rose', { r: 2.9, bare: true, cuff: 'white' });
    x.up(L => {                                                     // tóc ngắn cúp đuôi
      sym(L, 13, [10, 11, 11, 11, 11, 11, 11, 11, 11, 11, 12, 12, 12, 11, 10], 'hair');
      shade(L, 'hair', { left: 2, right: 2 }); crease(L, 13, 20, 13, 25, 'hair', 3); crease(L, 35, 20, 35, 25, 'hair', 1);
    });
    face(x, {
      mouth: 'smile',
      extra: L => { dots(L, [[16, 23], [17, 23], [18, 23], [15, 24], [29, 23], [30, 23], [31, 23], [32, 24]], '=', BLUSH); dots(L, [[29, 26], [30, 25], [30, 26]], 'white', 3); },
    });
    x.up(L => {
      fringe(L, 14, 13, [25, 22, 19, 18, 18, 17, 16, 16, 17, 18, 18, 17, 16, 17, 17, 18, 19, 20, 23, 26]);
      shade(L, 'hair', { left: 1, right: 2 }); crease(L, 18, 16, 22, 14, 'hair', 4); crease(L, 26, 15, 30, 17, 'hair', 3); crease(L, 22, 16, 24, 14, 'hair', 1);
    });
    x.up(L => {                                                     // mũ đầu bếp phồng
      oval(L, 16.5, 8.5, 6, 5, 'white'); oval(L, 24, 6.5, 7, 5, 'white'); oval(L, 31.5, 8.5, 6, 5, 'white'); rect(L, 15, 9, 32, 12, 'white');
      shade(L, 'white', { left: 2, right: 3, top: true });
      crease(L, 19, 5, 20, 10, 'white', 1); crease(L, 28, 5, 27, 10, 'white', 1); crease(L, 13, 9, 15, 11, 'white', 1); crease(L, 24, 3, 24, 8, 'white', 1);
    });
    x.up(L => { rect(L, 14, 12, 33, 15, 'white'); shade(L, 'white', { left: 2, right: 3 }); span(L, 12, 15, 32, 'white', 1); for (let i = 17; i <= 31; i += 3) put(L, i, 14, 'white', 1); });
    x.up(L => {                                                     // bánh mì dài
      limb(L, 31, 42, 43, 22, 3.6, 3.2, 'bread'); shade(L, 'bread', { left: 2, right: 2, top: true });
      [[33, 38], [36, 33], [39, 28], [42, 23]].forEach(([px, py]) => { line(L, px - 2, py - 1, px + 2, py + 1, 'bread', 4); line(L, px - 1, py - 2 + 1, px + 2, py, 'bread', 1); });
    });
    x.up(L => {
      limb(L, 33, 30.5, 37, 34, 2.9, 2.4, 'rose'); shade(L, 'rose', { left: 1, right: 1 });
      over(L, [33, 34, 35, 36, 37, 38, 39].map(i => [i, 34]), 'rose', 3, 'white');
      limb(L, 37, 35, 35, 37, 2, 1.8, 'skin'); oval(L, 34, 37, 2.5, 2.3, 'skin'); shade(L, 'skin', { left: 1, right: 1 });
      crease(L, 33, 37, 36, 36, 'skin', 1);
    });
    steam(x.buf, 43, 19 + x.b, x.k + 4);
  }, 16);

  /* =============================== 10. Cậu Canh — lính gác =============================== */
  add('guard', 'Cậu Canh', 'Lính gác', 4, {
    skin: '#ebb084', steel: '#a8b2c6', navy: '#3c528f', leather: '#7a4c30', amber: '#f5a830', red: '#cc3a40', hair: '#5e3c2c',
  }, x => {
    const s = x.sway, k = x.k;
    x.up(L => {                                                     // áo choàng xoè, gấu viền bạc
      poly(L, [[15, 27], [32, 27], [39, 32], [44 + s, 42], [38, 41], [33, 43], [14, 43], [9, 41], [3 - s, 42], [8, 32]], 'navy');
      shade(L, 'navy', { left: 3, right: 4 });
      crease(L, 10, 33, 6, 40, 'navy', 1); crease(L, 13, 34, 12, 41, 'navy', 3); crease(L, 37, 33, 41, 40, 'navy', 1); crease(L, 34, 34, 35, 41, 'navy', 1);
      [[3 - s, 41, 9, 40], [9, 40, 14, 42], [33, 42, 38, 40], [38, 40, 44 + s, 41]].forEach(([a, b, c, d]) => crease(L, a, b, c, d, 'navy', 2));
      [[4 - s, 41, 9, 40], [9, 40, 14, 42], [33, 42, 38, 40], [38, 40, 43 + s, 41]].forEach(([a, b, c, d]) => over(L, cells(a, b, c, d), 'navy', 3, 'steel'));
    });
    legs(x, 'leather', [[17, 22], [25, 30]]);
    boots(x, 'leather', { at: [16, 25], top: 40 });
    x.base(L => { span(L, 40 - x.lift(0), 17, 22, 'steel'); span(L, 40 - x.lift(1), 26, 31, 'steel'); });
    x.up(L => {                                                     // giáp ngực
      sym(L, 28, [6, 8, 8, 8, 8, 7, 7], 'steel'); shade(L, 'steel', { left: 2, right: 3 });
      crease(L, 23, 29, 23, 33, 'steel', 4); crease(L, 24, 29, 24, 33, 'steel', 1); crease(L, 18, 32, 22, 34, 'steel', 1); crease(L, 29, 32, 25, 34, 'steel', 1);
      dots(L, [[18, 29], [29, 29], [18, 33], [29, 33]], 'steel', 4);
      rect(L, 17, 35, 30, 36, 'leather'); span(L, 35, 17, 30, 'leather', 3); rect(L, 22, 34, 25, 37, 'amber'); rect(L, 23, 35, 24, 36, 'leather', 1); put(L, 22, 34, 'amber', 4);
      [[17, 21], [22, 25], [26, 30]].forEach(([a, c]) => { rect(L, a, 37, c, 39, 'steel'); span(L, 37, a, c, 'steel', 1); span(L, 39, a, c, 'steel', 3); crease(L, c, 37, c, 39, 'steel', 1); });
    });
    face(x, {
      eyes: 'big', mouth: 'small', blush: true,
      extra: L => { span(L, 19, 18, 21, 'hair', 1); span(L, 19, 26, 29, 'hair', 1); },
    });
    x.up(L => { fringe(L, 16, 16, [22, 20, 19, 18, 18, 17]); fringe(L, 26, 16, [17, 18, 18, 19, 20, 22]); shade(L, 'hair', { left: 1, right: 1 }); });
    x.up(L => {                                                     // mũ sắt
      sym(L, 8, [4, 7, 9, 10, 10, 11, 11, 11], 'steel'); rect(L, 12, 16, 35, 17, 'steel');
      shade(L, 'steel', { left: 4, right: 4, top: true });
      span(L, 16, 12, 35, 'steel', 1); span(L, 17, 12, 35, 'steel', 3);
      rect(L, 23, 9, 24, 17, 'steel', 3); crease(L, 24, 9, 24, 15, 'steel', 1);
      crease(L, 15, 13, 19, 10, 'steel', 4); dots(L, [[14, 17], [19, 17], [28, 17], [33, 17]], 'amber', 3);
    });
    x.up(L => {                                                     // che má
      [[12, 15], [32, 35]].forEach(([a, c]) => { rect(L, a, 18, c, 24, 'steel'); span(L, 25, a + 1, c - 1, 'steel'); });
      shade(L, 'steel', { left: 1, right: 2 }); dots(L, [[13, 20], [34, 20]], 'amber', 3);
    });
    x.up(L => {                                                     // chùm lông đỏ
      limb(L, 24, 8, 26, 4, 1.6, 2.2, 'red'); limb(L, 26, 4, 31, 3, 2.2, 1.9, 'red'); limb(L, 31, 3, 35 + s, 6, 1.9, 0.8, 'red');
      shade(L, 'red', { left: 1, right: 1, top: true }); crease(L, 27, 4, 33, 5, 'red', 4);
      rect(L, 22, 7, 26, 8, 'amber'); put(L, 22, 7, 'amber', 4);
    });
    [[-1, 'a'], [1, 'b']].forEach(([side]) => x.up(L => {         // giáp vai
      const cx = side < 0 ? 14.5 : 32.5;
      oval(L, cx, 30, 4.4, 3, 'steel'); shade(L, 'steel', { left: 2, right: 2, top: true }); span(L, 32, cx - 2.5, cx + 2.5, 'steel', 1); put(L, cx, 30, 'amber', 3);
    }));
    x.up(L => {                                                     // kiếm ngắn dựng đứng
      poly(L, [[8, 9], [10, 12], [10, 31], [6, 31], [6, 12]], 'steel'); for (let y = 12; y <= 30; y++) { put(L, 6, y, 'steel', 4); put(L, 8, y, 'steel', 1); put(L, 10, y, 'steel', 1); }
      rect(L, 3, 32, 13, 33, 'amber'); span(L, 32, 3, 13, 'amber', 3); dots(L, [[3, 31], [13, 31]], 'amber', 4);
      rect(L, 7, 34, 9, 39, 'leather'); for (let y = 35; y <= 39; y += 2) span(L, y, 7, 9, 'leather', 1);
      oval(L, 8, 41, 1.8, 1.6, 'amber'); put(L, 7, 40, 'amber', 4); put(L, 8, 33, 'red', 3);
    });
    x.up(L => {
      limb(L, 14, 32, 12, 35, 2.5, 2.3, 'navy'); limb(L, 12, 35, 10, 36, 2.3, 2.3, 'steel'); shade(L, 'navy', { left: 1, right: 1 });
      oval(L, 8.5, 36.5, 2.8, 2.4, 'steel'); shade(L, 'steel', { left: 1, right: 1, top: true }); crease(L, 7, 36, 10, 36, 'steel', 1); crease(L, 7, 38, 10, 38, 'steel', 1);
    });
    x.up(L => {
      limb(L, 32, 32, 33, 34, 2.5, 2.3, 'navy'); limb(L, 33, 34, 33, 34, 2.3, 2.3, 'steel'); shade(L, 'navy', { left: 1, right: 1 });
      oval(L, 33.5, 34, 2.4, 2.2, 'steel'); shade(L, 'steel', { left: 1, right: 1, top: true });
    });
    const fl = [0, 1, 0, 0, 1, 1, 0, 1][(k >> 1) % 8];
    x.up(L => {                                                     // đèn lồng
      dots(L, [[32, 36], [33, 35], [34, 35], [35, 36]], 'leather', 3);
      rect(L, 30, 37, 37, 38, 'leather'); rect(L, 29, 43, 38, 44, 'leather'); rect(L, 30, 39, 37, 42, 'amber');
      [30, 37].forEach(px => rect(L, px, 39, px, 42, 'leather', 1)); rect(L, 33, 39, 34, 42, 'amber', 3);
      span(L, 37, 31, 36, 'leather', 3); span(L, 44, 30, 37, 'leather', 1);
      rect(L, 33, 40 - fl, 34, 41, 'amber', 4);
    });
    glow(x.buf, 33.5, 40 + x.b, 8.5, [255, 196, 90], [0.14, 0.2, 0.15, 0.23, 0.17, 0.12, 0.2, 0.15][(k >> 1) % 8]);
  }, 19);

  const api = { CAST, WALK, kit: { ...kit, frame, boots, legs, hang, oval, rect, poly, cells, line, crease, down, blend, glow, steam } };
  if (node) module.exports = api;
  else root.Npcs = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
