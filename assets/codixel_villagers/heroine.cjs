// Nữ nhân vật chính 48x48: tóc đen dài, mũ rơm, khăn đỏ, quần yếm denim. Chạy được cả Node lẫn trình duyệt.
(function (root) {
  'use strict';
  const P = typeof require === 'function' && typeof module !== 'undefined' ? require(require('path').join(require('os').homedir(), '.claude/skills/codixel/core/pixel.js')) : root.P;
  const N = 48;
  const IDLE = 32;   // hai nhịp thở + một lần chớp mắt
  const RUN = 8;

  /* [viền, tối ngả lạnh, giữa, sáng ngả ấm, ánh] */
  const M = {
    hair:  [[14, 10, 26], [30, 24, 48], [47, 39, 70], [78, 68, 112], [126, 114, 168]],
    skin:  [[128, 62, 66], [230, 160, 132], [250, 204, 168], [255, 230, 198]],
    straw: [[104, 54, 42], [196, 128, 52], [232, 182, 72], [252, 222, 118], [255, 242, 170]],
    red:   [[82, 16, 50], [160, 32, 60], [214, 54, 56], [244, 112, 82]],
    denim: [[24, 28, 66], [42, 66, 126], [64, 108, 176], [108, 158, 212]],
    cream: [[112, 88, 112], [198, 182, 200], [240, 230, 212], [255, 250, 238]],
    boot:  [[46, 20, 34], [94, 48, 44], [138, 84, 52], [182, 124, 74]],
  };
  const EYE = [38, 22, 46], IRIS = [132, 72, 58], GLINT = [255, 252, 240], BLUSH = [244, 150, 140], LIP = [184, 78, 82];

  /* ---------- lớp vẽ 48x48 ---------- */
  const layer = () => new Array(N * N).fill(null);
  const put = (L, x, y, m, t = 2) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < N && y < N) L[y * N + x] = [m, t]; };
  const has = (L, x, y) => x >= 0 && y >= 0 && x < N && y < N && L[y * N + x];
  const span = (L, y, x0, x1, m, t = 2) => { for (let x = x0; x <= x1; x++) put(L, x, y, m, t); };
  const sym = (L, y0, hws, m, t = 2, dx = 0) => hws.forEach((h, j) => span(L, y0 + j, 24 - h + dx, 23 + h + dx, m, t));
  const dots = (L, list, m, t) => list.forEach(([x, y]) => put(L, x, y, m, t));
  // chỉ tô lên chỗ đã có vật liệu m (nếp áo, vân mũ, lọn tóc)
  const over = (L, list, m, t, to = m) => list.forEach(([x, y]) => { const c = has(L, Math.round(x), Math.round(y)); if (c && c[0] === m) put(L, x, y, to, t); });
  // khối: mép trái/trên đón sáng, mép phải khuất
  function shade(L, m, { left = 1, right = 2, top = false } = {}) {
    const src = L.slice();
    const is = (x, y) => x >= 0 && y >= 0 && x < N && y < N && src[y * N + x] && src[y * N + x][0] === m;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (!is(x, y) || src[y * N + x][1] !== 2) continue;
      let t = 2;
      for (let k = 1; k <= right; k++) if (!is(x + k, y)) t = 1;
      for (let k = 1; k <= left; k++) if (!is(x - k, y)) t = 3;
      if (top && !is(x, y - 1)) t = 3;
      put(L, x, y, m, t);
    }
  }
  function paint(buf, L, outline = true, mats = M) {
    const col = c => (c[0] === '=' ? c[1] : mats[c[0]][c[1]]);
    if (outline) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (has(L, x, y)) continue;
      const near = [has(L, x, y + 1), has(L, x - 1, y), has(L, x + 1, y), has(L, x, y - 1)].find(c => c && c[0] !== '=');
      if (near) buf.pset(x, y, P.col(mats[near[0]][0]));
    }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const c = has(L, x, y); if (c) buf.pset(x, y, P.col(col(c))); }
  }
  // đoạn tròn đầu (tay, chân): bán kính đổi dần từ r0 đến r1
  function limb(L, x0, y0, x1, y1, r0, r1, m, t = 2) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= n; i++) {
      const u = i / n, cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u, r = r0 + (r1 - r0) * u;
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) put(L, x, y, m, t);
    }
  }

  /* =================== đứng nhìn thẳng =================== */
  function eye(L, x, y, closed) {
    if (closed) { dots(L, [[x, y + 2], [x + 1, y + 3], [x + 2, y + 2]], '=', EYE); return; }
    for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) put(L, x + i, y + j, '=', EYE);
    put(L, x + 1, y + 1, '=', GLINT);
    put(L, x + 1, y + 3, '=', IRIS); put(L, x + 2, y + 3, '=', IRIS); put(L, x + 2, y + 2, '=', IRIS);
  }

  function idle(f) {
    const k = ((f % IDLE) + IDLE) % IDLE;
    const b = k % 16 >= 8 ? 1 : 0;                 // nhún khi thở
    const sway = [0, 0, 1, 1, 1, 0, 0, -1][Math.floor(k / 4) % 8];
    const blink = k === 21 || k === 22;
    const buf = new P.Buf(N, N);
    front(buf, { b, sway, blink, tipx: [0, 1, 2, 1][Math.floor(k / 4) % 4] });
    return buf;
  }

  // dáng nhìn thẳng: b nhún, lift nhấc chân [trái, phải], swing đưa tay [trái, phải], noArms để tự vẽ tay
  function front(buf, { b = 0, sway = 0, blink = false, tipx = 0, lift = [0, 0], swing = [0, 0], noArms = false } = {}) {
    // 1. suối tóc sau lưng
    const back = layer();
    const hw = [9, 10, 11, 12, 12, 13, 13, 13, 13, 12, 12, 12, 13, 13, 14, 14, 15, 15, 15, 14, 14, 13, 14, 14, 13, 11];
    hw.forEach((h, j) => { const d = j > 17 ? sway : 0; span(back, 12 + j + b, 24 - h + d, 23 + h + d, 'hair'); });
    // đuôi tóc tách lọn
    [[10, 4], [14, 3], [31, 3], [35, 4]].forEach(([x, len], i) => { for (let j = 0; j < len; j++) span(back, 38 + j + b, x + sway + (i < 2 ? j >> 1 : 0), x + sway + 3 - (i < 2 ? 0 : j >> 1) - (j >> 1), 'hair'); });
    shade(back, 'hair', { left: 1, right: 2 });
    for (let y = 18; y < 40; y++) {
      const w = Math.round(Math.sin(y * 0.35) * 1) + (y > 30 ? sway : 0);
      over(back, [[12 + w, y + b], [34 + w, y + b]], 'hair', 3);
      over(back, [[15 + w, y + b], [32 + w, y + b], [37 + w, y + b]], 'hair', 1);
    }
    paint(buf, back);

    // 2. chân và ủng
    const legs = layer();
    [[17, 22], [25, 30]].forEach(([a, c], i) => { for (let y = 36; y <= 41 - lift[i]; y++) span(legs, y, a, c, 'denim'); });
    shade(legs, 'denim', { left: 1, right: 2 });
    span(legs, 41 - lift[0], 17, 22, 'denim', 3); span(legs, 41 - lift[1], 25, 30, 'denim', 3);   // gấu xắn
    paint(buf, legs);
    const boots = layer();
    [16, 25].forEach((x, i) => {
      const u = lift[i];
      span(boots, 43 - u, x + 1, x + 6, 'boot'); span(boots, 44 - u, x, x + 6, 'boot'); span(boots, 45 - u, x, x + 6, 'boot', 1);
      dots(boots, [[x + 2, 43 - u], [x + 3, 43 - u]], 'boot', 3);
      dots(boots, [[x + 3, 44 - u], [x + 5, 44 - u]], 'straw', 3);             // dây buộc
      put(boots, x + 1, 44 - u, 'boot', 3);
    });
    paint(buf, boots);

    // 3. thân: áo kem + quần yếm
    const torso = layer();
    sym(torso, 28 + b, [5, 7, 7, 7, 7, 7], 'cream');
    shade(torso, 'cream', { left: 2, right: 2 });
    sym(torso, 34, [7, 7, 8], 'denim');
    for (let y = 31; y <= 34; y++) span(torso, y + b, 19, 28, 'denim');
    shade(torso, 'denim', { left: 1, right: 2 });
    for (let y = 28; y <= 30; y++) { span(torso, y + b, 19, 20, 'denim'); span(torso, y + b, 27, 28, 'denim', 1); }
    span(torso, 31 + b, 19, 28, 'denim', 3);                                    // mép yếm
    over(torso, [[21, 33], [22, 33], [23, 33], [24, 33], [25, 33], [26, 33], [21, 34], [26, 34]].map(([x, y]) => [x, y + b]), 'denim', 0);   // túi
    dots(torso, [[19, 31 + b], [20, 31 + b], [27, 31 + b], [28, 31 + b]], 'straw', 4);
    dots(torso, [[20, 32 + b], [28, 32 + b]], 'straw', 1);                        // khuy đồng
    span(torso, 35, 17, 30, 'denim', 1);                                          // cạp
    over(torso, [[24, 36], [23, 36]], 'denim', 0);
    paint(buf, torso);

    // 4. mặt
    const face = layer();
    sym(face, 13 + b, [8, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 8, 7, 5], 'skin');
    shade(face, 'skin', { left: 0, right: 2 });
    span(face, 27 + b, 20, 27, 'skin', 1);
    eye(face, 18, 20 + b, blink);
    eye(face, 27, 20 + b, blink);
    if (!blink) dots(face, [[17, 20 + b], [30, 20 + b]], '=', EYE);                // đuôi mi
    dots(face, [[17, 24 + b], [18, 24 + b], [29, 24 + b], [30, 24 + b]], '=', BLUSH);
    dots(face, [[23, 25 + b], [24, 25 + b]], '=', LIP);
    paint(buf, face);

    // 5. tóc mái và hai lọn trước vai
    const bangs = layer();
    const depth = [23, 22, 20, 18, 17, 18, 17, 16, 17, 18, 18, 17, 16, 17, 18, 18, 17, 18, 20, 22]; // cột 14..33
    depth.forEach((d, i) => { for (let y = 11; y <= d; y++) put(bangs, 14 + i, y + b, 'hair'); });
    shade(bangs, 'hair', { left: 1, right: 1 });
    over(bangs, [[17, 15], [18, 14], [19, 14], [22, 14], [23, 13], [28, 14], [29, 15]].map(([x, y]) => [x, y + b]), 'hair', 4);
    over(bangs, [[16, 15], [21, 14], [30, 15]].map(([x, y]) => [x, y + b]), 'hair', 3);
    over(bangs, [[19, 16], [23, 15], [26, 15], [27, 16]].map(([x, y]) => [x, y + b]), 'hair', 1);
    paint(buf, bangs);
    const locks = layer();
    const lock = [[13, 15], [12, 15], [12, 15], [12, 14], [12, 14], [11, 14], [11, 14], [12, 14], [12, 15], [12, 15], [13, 16], [13, 16], [13, 16], [13, 15], [12, 15], [12, 14], [13, 14]];
    lock.forEach(([a, c], j) => {
      const d = j > 10 ? sway : 0, y = 15 + j + b;
      span(locks, y, a + d, c + d, 'hair'); span(locks, y, 47 - c + d, 47 - a + d, 'hair');
    });
    shade(locks, 'hair', { left: 1, right: 1 });
    for (let j = 2; j < 13; j++) { const d = j > 10 ? sway : 0; over(locks, [[13 + d, 15 + j + b], [33 + d, 15 + j + b]], 'hair', j === 4 || j === 5 ? 4 : 3); }
    paint(buf, locks);

    // 6. tay: tay phồng, cẳng tay, bàn tay (nằm trước tóc)
    if (!noArms) [-1, 1].forEach(s => {
      const arm = layer(), X = x => (s < 0 ? x : 47 - x), d = swing[s < 0 ? 0 : 1];
      [[14, 16], [12, 16], [12, 15], [12, 15]].forEach(([a, c], j) => span(arm, 29 + j + b, Math.min(X(a), X(c)), Math.max(X(a), X(c)), 'cream'));
      shade(arm, 'cream', { left: 1, right: 1 });
      over(arm, [[X(13), 32 + b], [X(14), 32 + b], [X(15), 32 + b]], 'cream', 1);
      for (let y = 33; y <= 37 + d; y++) span(arm, y + b, Math.min(X(12), X(14)), Math.max(X(12), X(14)), 'skin');
      shade(arm, 'skin', { left: 1, right: 1 });
      dots(arm, [[X(15), 36 + b + d]], 'skin', 2);
      paint(buf, arm);
    });

    // 7. khăn quàng: vòng cổ, nút thắt nhỏ, hai đuôi vắt sang vai
    const scarf = layer();
    span(scarf, 28 + b, 19, 28, 'red', 3); span(scarf, 29 + b, 19, 28, 'red'); span(scarf, 30 + b, 22, 25, 'red', 1);
    paint(buf, scarf);
    const knot = layer();
    span(knot, 29 + b, 27, 30, 'red', 3); span(knot, 30 + b, 27, 30, 'red');
    span(knot, 30 + b, 31, 33 + (tipx >> 1), 'red', 3); span(knot, 31 + b, 33, 35 + tipx, 'red'); span(knot, 32 + b, 35 + tipx, 36 + tipx, 'red', 1);
    span(knot, 31 + b, 28, 29, 'red'); span(knot, 32 + b, 28, 29, 'red', 1);
    paint(buf, knot);

    // 8. mũ rơm: chóp đan, ruy băng đỏ thắt nơ, vành rộng
    const hat = layer();
    sym(hat, 1 + b, [5, 7, 8, 9, 9, 10, 10, 10], 'straw');
    shade(hat, 'straw', { left: 3, right: 3, top: true });
    for (let y = 2; y <= 5; y++) for (let x = 15; x <= 32; x++) if ((x + y * 2) % 4 === 0) over(hat, [[x, y + b]], 'straw', 1);
    over(hat, [[18, 2], [19, 2], [20, 2], [17, 3], [18, 3]].map(([x, y]) => [x, y + b]), 'straw', 4);
    span(hat, 6 + b, 14, 33, 'red', 3); span(hat, 7 + b, 14, 33, 'red'); span(hat, 8 + b, 14, 33, 'red', 1);
    paint(buf, hat);
    const brim = layer();
    sym(brim, 9 + b, [13, 16, 17, 14], 'straw');
    shade(brim, 'straw', { left: 4, right: 4 });
    span(brim, 9 + b, 14, 33, 'straw', 1);                                        // bóng chóp đổ lên vành
    for (let x = 8; x <= 39; x++) { if (x % 3 === 0) over(brim, [[x, 10 + b], [x + 1, 11 + b]], 'straw', 1); if (x % 3 === 1) over(brim, [[x, 10 + b]], 'straw', 4); }
    span(brim, 12 + b, 12, 35, 'straw', 1);
    paint(buf, brim);
    const bow = layer();
    dots(bow, [[12, 5], [13, 5], [12, 6], [13, 6], [14, 6], [13, 7], [14, 7], [12, 8], [13, 8], [14, 8], [12, 9], [13, 9]].map(([x, y]) => [x, y + b]), 'red', 2);
    dots(bow, [[12, 5], [13, 5], [12, 6]].map(([x, y]) => [x, y + b]), 'red', 3);
    dots(bow, [[13, 7], [14, 7]].map(([x, y]) => [x, y + b]), 'red', 1);
    paint(buf, bow);
  }

  /* =================== chạy nhìn ngang, hướng phải =================== */
  const FOOT = [[10, 0], [6, 0], [0, 0], [-6, 1], [-10, 5], [-6, 9], [2, 8], [9, 4]];
  const HAND = [[-8, 4], [-6, 6], [-1, 7], [5, 5], [8, 1], [6, 3], [1, 6], [-4, 6]];
  const BOB = [0, 1, 0, -1, 0, 1, 0, -1];

  function leg(k, hx, hy, near) {
    const L = layer(), [fx, lift] = FOOT[k], ax = hx + fx, ay = 42 - lift;
    const [kx, ky] = P.ik(hx, hy, ax, ay, 6, 6, 1);
    limb(L, hx, hy, kx, ky, 2.9, 2.3, 'denim', near ? 2 : 1);
    limb(L, kx, ky, ax, ay - 1, 2.3, 2, 'denim', near ? 2 : 1);
    if (near) shade(L, 'denim', { left: 1, right: 1 });
    const x = Math.round(ax), y = Math.round(ay);
    span(L, y - 1, x - 2, x + 1, 'boot', near ? 3 : 1); span(L, y, x - 2, x + 3, 'boot', near ? 2 : 1);
    span(L, y + 1, x - 2, x + 4, 'boot', near ? 2 : 1); span(L, y + 2, x - 2, x + 4, 'boot', near ? 1 : 0);
    if (near) dots(L, [[x, y], [x + 2, y]], 'straw', 3);
    return L;
  }
  function arm(k, sx, sy, near) {
    const L = layer(), [hx, hy] = HAND[k];
    const ex = sx + hx * 0.45 - 1, ey = sy + 4 + Math.max(0, hy - 4) * 0.3;
    limb(L, sx, sy, ex, ey, 2.6, 2.1, 'cream', near ? 2 : 1);
    if (near) shade(L, 'cream', { left: 1, right: 1 });
    limb(L, ex, ey, sx + hx, sy + hy, 1.5, 1.4, 'skin', near ? 2 : 1);
    limb(L, sx + hx, sy + hy, sx + hx + 0.6, sy + hy, 1.8, 1.8, 'skin', near ? 2 : 1);
    return L;
  }
  // dải bay ngược ra sau: tâm uốn sóng, dày thưa dần, trả về lớp
  function stream(L, x0, y0, len, m, width, wave, phase, drop) {
    for (let i = 0; i <= len; i++) {
      const u = i / len, cy = y0 + drop * u + Math.sin(i * 0.33 - phase) * wave * Math.min(1, u * 1.8), h = width(u);
      for (let y = Math.round(cy - h); y <= Math.round(cy + h); y++) put(L, x0 - i, y, m, 2);
    }
    return (dy, t, from = 0, to = 1) => {
      for (let i = Math.round(len * from); i <= len * to; i++) {
        const u = i / len, cy = y0 + drop * u + Math.sin(i * 0.33 - phase) * wave * Math.min(1, u * 1.8);
        over(L, [[x0 - i, cy + dy * (width(u) / width(0))]], m, t);
      }
    };
  }

  function run(f) {
    const k = ((f % RUN) + RUN) % RUN, far = (k + 4) % RUN, d = BOB[k], ph = k * Math.PI / 4;
    const buf = new P.Buf(N, N);
    paint(buf, arm(far, 29, 27 + d, false));
    paint(buf, leg(far, 24, 33 + d, false));

    // suối tóc bay sau lưng, tách hai lọn
    const hair = layer();
    const low = stream(hair, 24, 26 + d, 17, 'hair', u => 4 - u * 3.2, 2.2, ph - 1.1, 3);
    const main = stream(hair, 25, 19 + d, 22, 'hair', u => 6.5 - u * 5.4, 2.4, ph, 1);
    shade(hair, 'hair', { left: 0, right: 0, top: true });
    main(-3, 3, 0.1, 0.8); main(1, 1, 0.15, 0.95); main(4, 1, 0.05, 0.6); low(0, 3, 0.2, 0.8); main(-4, 4, 0.2, 0.35);
    paint(buf, hair);

    // đuôi khăn bay
    const tail = layer();
    const t = stream(tail, 27, 27 + d, 17, 'red', u => 2.2 - u * 1.6, 1.8, ph + 0.6, -3);
    shade(tail, 'red', { left: 0, right: 0, top: true });
    t(1, 1, 0.1, 1);
    paint(buf, tail);

    // thân chúi trước
    const torso = layer();
    [[24, 31], [23, 32], [22, 32], [22, 32], [21, 31], [21, 31], [20, 30], [20, 29], [20, 28], [20, 28]].forEach(([a, c], j) => span(torso, 25 + j + d, a, c, j < 4 ? 'cream' : 'denim'));
    for (let j = 1; j < 4; j++) span(torso, 25 + j + d, 29 - (j >> 1), 31, 'denim');   // yếm trước ngực
    for (let j = 0; j < 4; j++) put(torso, 26 - (j >> 1), 25 + j + d, 'denim', 2);      // dây yếm
    shade(torso, 'cream', { left: 1, right: 1 }); shade(torso, 'denim', { left: 2, right: 1 });
    dots(torso, [[29, 27 + d], [29, 28 + d]], 'straw', 4);
    over(torso, [[23, 31], [24, 31], [25, 31], [26, 31], [23, 32]].map(([x, y]) => [x, y + d]), 'denim', 0);
    paint(buf, torso);
    paint(buf, leg(k, 22, 33 + d, true));

    // mặt nhìn nghiêng
    const face = layer();
    [[27, 37], [26, 38], [26, 38], [26, 38], [26, 38], [26, 38], [26, 39], [26, 38], [27, 38], [28, 37], [29, 36], [31, 34]]
      .forEach(([a, c], j) => span(face, 13 + j + d, a, c, 'skin'));
    dots(face, [[30, 23 + d], [31, 24 + d], [32, 24 + d]], 'skin', 1);
    [[34, 16], [35, 16], [36, 16], [34, 17], [35, 17], [34, 18], [35, 18], [34, 19], [35, 19]]
      .forEach(([x, y]) => put(face, x, y + d, '=', EYE));
    put(face, 35, 17 + d, '=', GLINT); put(face, 34, 19 + d, '=', IRIS);
    dots(face, [[31, 21 + d], [32, 21 + d], [33, 21 + d]], '=', BLUSH);
    dots(face, [[36, 22 + d], [37, 22 + d]], '=', LIP);
    paint(buf, face);

    // tóc phủ đầu, mái và lọn mai
    const cap = layer();
    [[20, 37], [19, 38], [18, 37], [18, 36], [18, 34], [18, 31], [18, 29], [18, 29], [19, 29], [19, 30], [20, 30], [21, 29], [23, 28]]
      .forEach(([a, c], j) => span(cap, 11 + j + d, a, c, 'hair'));
    dots(cap, [[37, 15 + d], [38, 15 + d], [33, 15 + d], [32, 16 + d], [29, 22 + d], [30, 22 + d], [30, 23 + d]], 'hair', 2);
    shade(cap, 'hair', { left: 1, right: 0, top: true });
    over(cap, [[22, 15], [23, 15], [24, 14], [25, 14], [26, 14]].map(([x, y]) => [x, y + d]), 'hair', 4);
    over(cap, [[27, 17], [27, 18], [27, 19], [27, 20], [28, 21]].map(([x, y]) => [x, y + d]), 'hair', 3);
    over(cap, [[22, 19], [22, 20], [23, 21], [23, 22], [26, 18]].map(([x, y]) => [x, y + d]), 'hair', 1);
    paint(buf, cap);

    // mũ
    const hat = layer();
    [[25, 35], [23, 37], [22, 38], [21, 38], [21, 39], [21, 39], [21, 39], [21, 39]].forEach(([a, c], j) => span(hat, 3 + j + d, a, c, 'straw'));
    shade(hat, 'straw', { left: 3, right: 3, top: true });
    for (let y = 4; y <= 7; y++) for (let x = 22; x <= 38; x++) if ((x + y * 2) % 4 === 0) over(hat, [[x, y + d]], 'straw', 1);
    span(hat, 8 + d, 21, 39, 'red', 3); span(hat, 9 + d, 21, 39, 'red'); span(hat, 10 + d, 21, 39, 'red', 1);
    paint(buf, hat);
    const brim = layer();
    span(brim, 11 + d, 17, 43, 'straw', 1); span(brim, 12 + d, 14, 44, 'straw'); span(brim, 13 + d, 15, 42, 'straw'); span(brim, 14 + d, 19, 36, 'straw', 1);
    shade(brim, 'straw', { left: 4, right: 2 });
    for (let x = 15; x <= 43; x++) { if (x % 3 === 0) over(brim, [[x, 12 + d], [x + 1, 13 + d]], 'straw', 1); if (x % 3 === 1) over(brim, [[x, 12 + d]], 'straw', 4); }
    paint(buf, brim);

    const neck = layer();
    span(neck, 24 + d, 27, 35, 'red', 3); span(neck, 25 + d, 26, 35, 'red'); span(neck, 26 + d, 26, 33, 'red'); span(neck, 27 + d, 27, 30, 'red', 1);
    paint(buf, neck);
    paint(buf, arm(k, 26, 28 + d, true));

    // bụi ở gót khi đạp đất
    if (k % 4 === 3) [[9, 44], [6, 43], [11, 42]].forEach(([x, y], i) => [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([a, c]) => {
      if (!(buf.get(x + a, y + c) >>> 24) && (i < 2 || a + c === 0)) buf.pset(x + a, y + c, P.col([226, 214, 190]));
    }));
    return buf;
  }

  // bộ công cụ 48x48 dùng chung với npcs.cjs
  const kit = { N, layer, put, has, span, sym, dots, over, shade, limb, paint, eye, EYE, IRIS, GLINT, BLUSH, LIP };
  const api = { N, IDLE, RUN, idle, run, front, stream, kit };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Heroine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
