// Cây pixel nhiều loài: tán ghép từ lá nhỏ, cành toả bên trong, sáng từ trên, 4 mùa. Chạy được cả Node lẫn trình duyệt.
(function (root) {
  'use strict';
  const T = 48, LOOP = T * 2;                                               // khung 100ms: 4.8s một vòng đung đưa
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const hash = (a, b) => { const v = Math.imul(a * 374761393 + b * 668265263 + 19, 1274126177); return (v ^ (v >>> 15)) >>> 0; };
  const curve = pts => u => {
    let i = 0; while (i < pts.length - 2 && u > pts[i + 1][0]) i++;
    const [a, va] = pts[i], [b, vb] = pts[i + 1];
    return va + (vb - va) * (u - a) / (b - a);
  };

  /* ---------- màu: 8 nấc lá, tối ngả lạnh, sáng ngả ấm ---------- */
  const ramp = s => s.split(' ').map(h => hex('#' + h));
  const PAL = {
    springLeaf: ramp('10342a 1b5034 2c6e36 448e34 66ae34 8ecc3e bce64c e8fa76'),
    summerLeaf: ramp('082419 0f3a26 18552a 26712a 3b8f2d 5ab036 86d244 c2f264'),
    autumnLeaf: ramp('2a1022 4c1a28 742a24 9c421e c4621a e28a1e f4b22e fcde5e'),
    snowLeaf: ramp('101c30 1a2e42 284450 3a5a62 547884 86a8bc c0d8ea f6fbff'),
    pine: ramp('061c22 0b2e30 11423a 19583e 247042 368a48 56a854 86c870'),
    pineSpring: ramp('07201f 0d342e 144a36 1f643a 2e803e 469c46 6cba50 a2da68'),
    pineAutumn: ramp('0c1c20 162e2c 234234 33583a 496e3c 66843e 8c9c48 bcb862'),
    pink: ramp('44183c 6c2a54 943c6a bc5482 dc749a f098b0 fcc0cc ffe6ea'),
    red: ramp('2a0a20 4e1026 761828 9e2426 c43824 e05424 f47c2c fcb048'),
    gold: ramp('2c1a1c 52321e 7a5020 a47222 c89626 e4b82c f6d63c fef278'),
    willow: ramp('0e2c28 1a4434 2a5e3a 40783c 5c9440 80b046 aacc54 d8e878'),
    willowSpring: ramp('12342a 205038 346c3c 4e8a3e 70a842 96c448 c0de58 eaf484'),
    cypress: ramp('081a28 0e2a36 153c40 1e5044 2a6648 3c7e4c 589854 82b664'),
  };
  const GROUND = { spring: hex('#8cb652'), summer: hex('#6e9c3e'), autumn: hex('#968c46'), winter: hex('#c2d6e6') };
  const seasons = (spring, summer, autumn, winter) => ({ spring, summer, autumn, winter: winter || PAL.snowLeaf });

  const BARK_OAK = ramp('2a1218 4c201a 6e341c 945024 b87434');
  const BARK_DARK = ramp('24101c 3e1a22 5a2a28 7a3e30 9c5a3e');
  const BARK_GREY = ramp('241a24 3e3034 5c4a42 7e6a56 a28e70');
  const BARK_BIRCH = ramp('2a2230 6c6674 a8a4a8 d6d2cc f6f2e6');

  /* ---------- dáng lá: h đón sáng, m thân lá, d mép khuất ---------- */
  const OAK_LEAVES = [['..h..', '.hhm.', '.hhm.', 'mmhmd', '.mmd.', '..d..'], ['.h...', 'hhm..', 'mhhm.', '.mhmd', '..mmd', '...d.'], ['...h.', '..hhm', '.mhhm', 'mmhd.', 'mmd..', '.d...']];
  const PUFF = [['.hh..', 'hhhm.', 'hhmmm', '.mmmd', '..dd.'], ['..h..', '.hhm.', 'hhmhm', 'mmhmd', '.md..'], ['..hh.', '.hhhm', 'mhmmm', 'mmmd.', '.dd..']];
  const STAR = [['..h..', 'h.hhm', 'mhhmm', '.mmm.', '.d.d.'], ['.h.h.', '.hhm.', 'hhmmm', 'mmmmd', '.d.d.'], ['..h..', 'hhhhm', '.mhm.', 'mmmmd', 'd...d']];
  // kim thông rủ: trái, giữa, phải
  const NEEDLE = [['..hm', '.hhm', 'hhm.', 'mmd.', 'd...'], ['.h.', 'hhm', 'hmm', 'mmd', '.d.'], ['mh..', 'mhh.', '.mhh', '.dmm', '...d']];
  const SMALL = [['.h.', 'hhm', 'mmm', 'mmd', '.d.'], ['.h..', 'hhm.', '.mmd', '..d.']];
  // lá liễu dài, so le trái phải dọc dải
  const DROOP = [['.h.', '.hm', 'hhm', 'hmm', 'mm.', 'd..'], ['.h.', 'mh.', 'mhh', 'mmh', '.mm', '..d']];
  const TUFT = [['..h..', '.hhm.', 'hhmmm', 'mm.md', 'd...d'], ['.hh..', 'hhhm.', '.mmmm', '..mmd', '...d.']];

  /* ---------- dựng một loài ---------- */
  function species(spec) {
    const { W, H, BASE_Y, CX, TOP, BOT } = spec;
    const halfOf = y => {
      const u = (y - TOP) / (BOT - TOP);
      return u < 0 || u > 1 ? -1 : spec.maxHalf * spec.shape(u, y);
    };

    let LEAVES = [];
    if (spec.layout) LEAVES = spec.layout({ halfOf, hash });
    else {
      const { rowStep, colStep, cols } = spec;
      for (let row = 0; row * rowStep + TOP + 1 < BOT; row++) for (let col = -cols; col <= cols; col++) {
        const h = hash(row, col + 20), y = TOP + 1 + row * rowStep + (h % rowStep) - 1;
        const x = CX + col * colStep + (row % 2 ? colStep * 0.42 : -0.4) + ((h >>> 4) % 3) - 1;
        const w = halfOf(y + 2);
        if (w < 0 || Math.abs(x - CX) > w - (row < spec.topRows ? 2.3 : 1.6)) continue;
        LEAVES.push({ x: Math.round(x) - 2, y: y - 1, row, col, rim: Math.abs(x - CX) > w - 5 || row < 2, k: h });
      }
    }
    for (const [x, y, k] of spec.extra || []) LEAVES.push({ x, y, row: y < TOP + 6 ? 0 : 1, col: (x - CX) / 4 | 0, rim: y < TOP + 6, k });
    LEAVES.sort((a, b) => b.row - a.row || a.col - b.col);                  // hàng trên rủ đè lên hàng dưới

    // thân, rễ, cành
    const TRUNK = new Uint8Array(W * H), BRANCH = new Uint8Array(W * H);
    const set = (m, x, y) => { if (x >= 0 && x < W && y >= 0 && y < H) m[y * W + x] = 1; };
    const limb = (m, [ax, ay, bx, by, wa, wb]) => {
      const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 2);
      for (let k = 0; k <= n; k++) {
        const u = k / n, cx = ax + (bx - ax) * u, cy = ay + (by - ay) * u, r = (wa + (wb - wa) * u) / 2;
        for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if (Math.hypot(x - cx, y - cy) <= r + 0.15) set(m, x, y);
      }
    };
    const tk = spec.trunk;
    for (let y = tk.y0; y < BASE_Y; y++) {
      const flare = y > tk.flareY ? ((y - tk.flareY) / (BASE_Y - tk.flareY)) ** 2 * tk.flare : 0, w = tk.half + flare;
      for (let x = Math.ceil(CX - w); x <= Math.floor(CX + w); x++) set(TRUNK, x, y);
    }
    for (const l of tk.roots) limb(TRUNK, l);
    for (const l of spec.branches || []) limb(BRANCH, l);

    function barkTone(mask, x, y) {
      let l = x, r = x;
      while (l > 0 && mask[y * W + l - 1]) l--;
      while (r < W - 1 && mask[y * W + r + 1]) r++;
      const u = r === l ? 0 : (x - l) / (r - l) * 2 - 1;
      let v = u < -0.55 ? 4 : u < -0.05 ? 3 : u < 0.45 ? 2 : 1;
      if ((x === CX - 2 || x === CX + 2) && (y + x) % 9 > 2) v -= 1;        // vân vỏ dọc
      if (x === l || x === r) v = Math.min(v, u < 0 ? 2 : 0);               // viền từ màu gỗ
      if (spec.birch && (hash(x >> 2, y) % 7 === 0)) v = 0;                 // vạch ngang bạch dương
      return Math.max(0, v);
    }

    const bright = spec.bright || ((x, y, k) => 1.08 - (y - TOP) / (BOT - TOP) * 1.12 - (x - CX) / 120 + ((k % 100) / 100 - 0.5) * 0.16);
    const sway = (lf, t) => (lf.rim ? Math.round((lf.amp || 1.15) * Math.sin(t / T * Math.PI * 4 + lf.row * (lf.lag || 0.7) + lf.col)) : 0);

    function canopy(t, snow) {
      const tone = new Int8Array(W * H).fill(-1), wood = new Uint8Array(W * H);
      const put = (x, y, v) => { if (x >= 1 && x < W - 1 && y >= 1 && y < H - 1) { tone[y * W + x] = v; wood[y * W + x] = 0; } };
      // nền tối sau lá
      if (!spec.airy) for (let y = TOP + 6; y < (spec.backTo || BOT - 3); y++) {
        const w = halfOf(y) - (y < spec.capY ? 4 : 2.5);
        for (let x = Math.ceil(CX - w); x <= CX + w; x++) put(x, y, Math.max(0, Math.min(3, Math.round(bright(x, y, 50) * 3.4))));
      }
      const behind = lf => (lf.back !== undefined ? lf.back : lf.y > spec.behindY && lf.k % 3 !== 0);
      const draw = list => {
        for (const lf of list) {
          const shape = spec.leaves[lf.s !== undefined ? lf.s : lf.k % 5 < 3 ? 0 : (lf.k % 5 - 2) % spec.leaves.length];
          const ox = lf.x + sway(lf, t), b = lf.b !== undefined ? lf.b : bright(lf.x + 2, lf.y + 3, lf.k);
          const level = Math.max(1, Math.min(6, Math.round(1 + b * 5)));
          const each = fn => shape.forEach((line, j) => { for (let i = 0; i < line.length; i++) if (line[i] !== '.') fn(i, j, line[i]); });
          each((i, j) => {                                                  // bóng 1px dưới lá để tách lá
            const under = (lf.y + j + 1) * W + ox + i;
            if (under < W * H && tone[under] >= 0) { tone[under] = Math.max(0, level - 3); wood[under] = 0; }
          });
          each((i, j, c) => {
            if (!spec.layout && Math.abs(ox + i - CX) > Math.max(halfOf(lf.y + j), 6) + 0.8) return;
            let v = c === 'h' ? level + 1 : c === 'd' ? level - 1 : level;
            if (snow && b > 0.42 && (c === 'h' || (j < 2 && b > 0.6))) v = b > 0.66 ? 7 : 6;
            put(ox + i, lf.y + j, Math.max(0, Math.min(7, v)));
          });
        }
      };
      draw(LEAVES.filter(behind));
      if (spec.branches) for (let y = spec.branchY; y < BOT + 2; y++) for (let x = 0; x < W; x++) if (BRANCH[y * W + x] && (y > spec.branchY + 4 || (x + y) % 5 > 1)) wood[y * W + x] = 1;
      draw(LEAVES.filter(lf => !behind(lf)));
      return { tone, wood };
    }

    const sh = spec.shadow, FALL = spec.fall, MORE = spec.moreFall, FALLEN = spec.fallen;
    const SNOW = Array.from({ length: 22 }, (_, i) => [(i * 29 + 5) % (W - 2) + 1, (i * 47 + 11) % H]);

    /** Một khung hình. opt.season, opt.bg = [r,g,b] | 'season' | null; opt.leaves/fallen/noShadow để tắt bớt. */
    function frame(P, t, opt = {}) {
      const name = opt.season || 'summer', winter = name === 'winter', pal = spec.seasons[name], BARK = spec.bark;
      const b = new P.Buf(W, H), bg = opt.bg === 'season' ? GROUND[name] : opt.bg || null;
      const put = (x, y, c) => b.pset(x, y, c);
      if (bg) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put(x, y, bg);
      if (!opt.noShadow) for (let y = Math.floor(sh.y - sh.ry - 1); y < H; y++) for (let x = 0; x < W; x++) {
        const d = ((x - sh.x) / sh.rx) ** 2 + ((y - sh.y) / sh.ry) ** 2;
        if (d <= 0.97) put(x, y, bg ? P.mix(bg, [20, 36, 46], d < 0.5 ? (winter ? 0.26 : 0.42) : (winter ? 0.14 : 0.26)) : [20, 36, 46]);
      }
      const { tone, wood } = canopy(t, winter);
      const [cl, cr] = spec.clean;
      for (let y = BOT - 6; y < H; y++) for (let x = CX - cl; x <= CX + cr; x++) if (TRUNK[y * W + x]) {
        wood[y * W + x] = 0;
        if (y >= BOT - 3) tone[y * W + x] = -1;
      }
      const lf = (x, y) => x >= 0 && x < W && y >= 0 && y < H && tone[y * W + x] >= 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (TRUNK[i] && tone[i] < 0 && !wood[i]) {
          let v = barkTone(TRUNK, x, y);
          for (let k = 1; k <= 4; k++) if (lf(x, y - k)) { v = Math.max(0, v - 1); break; }
          put(x, y, winter && y > tk.flareY && !TRUNK[i - W] ? pal[7] : BARK[v]);
        } else if (wood[i]) {
          put(x, y, BARK[Math.max(1, Math.min(spec.birch ? 3 : 2, barkTone(BRANCH, x, y)))]);
        } else if (tone[i] >= 0) {
          const edge = !(lf(x - 1, y) || wood[i - 1]) || !(lf(x + 1, y) || wood[i + 1]) || !(lf(x, y - 1) || wood[i - W]) || !(lf(x, y + 1) || wood[i + W] || TRUNK[i + W]);
          put(x, y, pal[edge ? Math.max(0, tone[i] - (spec.edgeDrop || (y < spec.rimY && x < CX ? 2 : 3))) : tone[i]]);
        }
      }
      // quả / hoa đính trên tán
      const fr = spec.fruit && spec.fruit[name];
      if (fr) for (const [x, y] of spec.fruitAt) if (lf(x, y)) fr.sprite.forEach((line, j) => { for (let i = 0; i < line.length; i++) if (line[i] !== '.') put(x + i - 1, y + j - 1, fr.cols[line[i]]); });
      if (opt.leaves !== false) {
        if (winter) for (const [x0, y0] of SNOW) {
          const k = t % LOOP, y = Math.floor(y0 + k * H / LOOP) % H, x = x0 + Math.round(Math.sin(k / LOOP * Math.PI * 6 + y0) * 2);
          put(x, y, pal[7]); if (y0 % 3 === 0) put(x + 1, y, pal[6]);
        } else {
          const list = name === 'autumn' ? FALL.concat(MORE) : name === 'spring' ? (spec.springFall ? FALL.concat(MORE) : FALL.slice(0, 2)) : FALL;
          for (const [x0, y0, gy, phase, col] of list) {
            const k = (t + phase) % T, fall = Math.min(gy - y0, k * 0.72), landed = fall >= gy - y0;
            if (landed && k * 0.72 - (gy - y0) > 6) continue;
            const x = x0 + Math.round(Math.sin((landed ? gy - y0 : fall) / 4.5 + phase) * 3), y = Math.round(y0 + fall);
            const d = !landed && (k >> 2) & 1 ? -1 : 1;
            put(x, y, pal[col]); put(x + 1, y, pal[Math.min(7, col + 1)]); put(x + 1, y - d, pal[col]); put(x, y + 1, pal[1]);
          }
        }
      }
      if (opt.fallen !== false && (name === 'autumn' || (name === 'spring' && spec.springFall))) for (const [x, y, c] of FALLEN) { put(x, y, pal[c]); put(x + 1, y, pal[c]); put(x + 1, y - 1, pal[Math.min(7, c + 1)]); put(x, y + 1, pal[1]); }
      return b;
    }

    /** Ảnh tĩnh cho game: nền trong suốt, bóng trong mờ, cắt sát để gốc nằm ở đáy ảnh. */
    function sprite(P, season) {
      const b = frame(P, 0, { season, leaves: false, fallen: false, noShadow: true });
      const shade = ((season === 'winter' ? 46 : 80) << 24 | 46 << 16 | 36 << 8 | 20) >>> 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (((x - sh.x) / sh.rx) ** 2 + ((y - sh.y) / sh.ry) ** 2 <= 0.97 && !b.px[y * W + x]) b.px[y * W + x] = shade;
      const side = Math.min(CX, W - CX, Math.ceil(spec.maxHalf) + 3);
      return P.crop(b, CX - side, TOP - 2, side * 2, BASE_Y + 3 - (TOP - 2));
    }

    return { id: spec.id, name: spec.name, W, H, T, LOOP, frame, sprite, canopy };
  }

  /* ---------- các loài ---------- */
  const eggShape = curve([[0, 0.16], [0.07, 0.56], [0.18, 0.83], [0.34, 0.97], [0.5, 1], [0.66, 0.95], [0.78, 0.8], [0.89, 0.55], [1, 0.2]]);
  const domeShape = curve([[0, 0.3], [0.1, 0.62], [0.28, 0.88], [0.5, 1], [0.72, 0.96], [0.88, 0.76], [1, 0.36]]);
  const fallsFor = (CX, BASE_Y, half) => ({
    fall: [[-0.8, -32, 0, 0, 4], [0.8, -30, -2, 13, 5], [0.45, -22, 3, 27, 4], [-0.5, -24, 4, 38, 5]].map(([x, y, g, p, c]) => [Math.round(CX + x * half), BASE_Y + y, BASE_Y + g, p, c]),
    moreFall: [[-0.35, -20, 3, 41, 4], [0.65, -24, 1, 19, 3], [-0.95, -40, -3, 33, 5], [0.95, -38, -1, 45, 4], [0.2, -18, 2, 10, 3], [-0.1, -26, 4, 7, 6]].map(([x, y, g, p, c]) => [Math.round(CX + x * half), BASE_Y + y, BASE_Y + g, p, c]),
    fallen: [[-21, -1, 4], [-15, 3, 5], [-11, -2, 6], [12, 4, 4], [16, 0, 5], [22, -3, 6], [-24, 2, 5], [7, -1, 5], [20, 3, 4], [-4, 4, 6], [-17, -5, 5]].map(([x, y, c]) => [CX + Math.round(x * half / 23.5), BASE_Y + y, c]),
  });

  // cây sồi (bản đã duyệt); s < 1 cho cây sồi nhỏ
  function oakSpec(id, name, s) {
    const W = 2 * Math.round(32 * s), H = Math.round(80 * s) + (s < 1 ? 2 : 0), CX = W / 2, BASE_Y = Math.round(74 * s);
    const X = x => (s === 1 ? x : CX + (x - 32) * s), Y = y => (s === 1 ? y : BASE_Y - (74 - y) * s), I = v => Math.round(v);
    const limbs = list => list.map(([ax, ay, bx, by, wa, wb]) => [X(ax), Y(ay), X(bx), Y(by), wa * s, wb * s]);
    const TOP = 4, BOT = I(Y(63));
    const big = {
      fall: [[13, 42, 74, 0, 4], [51, 44, 72, 13, 5], [43, 52, 77, 27, 4], [20, 50, 78, 38, 5]],
      moreFall: [[24, 54, 77, 41, 4], [47, 50, 75, 19, 3], [10, 34, 71, 33, 5], [54, 36, 73, 45, 4], [36, 56, 76, 10, 3], [30, 48, 78, 7, 6]],
      fallen: [[11, 73, 4], [17, 77, 5], [21, 72, 6], [44, 78, 4], [48, 74, 5], [54, 71, 6], [8, 76, 5], [39, 73, 5], [52, 77, 4], [28, 78, 6], [15, 69, 5]],
    };
    return {
      id, name, W, H, CX, BASE_Y, TOP, BOT, maxHalf: 23.5 * s, shape: eggShape, leaves: OAK_LEAVES,
      rowStep: 4, colStep: 4.3, cols: s === 1 ? 6 : 5, topRows: s === 1 ? 8 : 6,
      extra: [[30, TOP - 1, 5], [26, TOP + 1, 1], [34, TOP + 1, 2], [22, TOP + 4, 3], [38, TOP + 4, 0], [30, TOP + 3, 7], [27, TOP + 8, 11], [35, TOP + 9, 6]].map(([x, y, k]) => [I(CX + (x - 32) * s), y, k]),
      capY: I(18 * s), behindY: I(Y(34)), branchY: I(Y(36)), rimY: I(24 * s), clean: [I(7 * s), I(7 * s)],
      bark: BARK_OAK, seasons: seasons(PAL.springLeaf, PAL.summerLeaf, PAL.autumnLeaf),
      trunk: { y0: I(Y(56)), half: 4.5 * s, flareY: I(Y(66)), flare: 4 * s, roots: limbs([[29, 71, 23, 74, 4, 2], [35, 71, 41, 74, 4, 2], [32, 71, 33, 75, 4, 3]]) },
      branches: limbs([[30, 61, 23, 50, 4.5, 3], [23, 50, 15, 42, 3, 1.5], [24, 51, 26, 38, 2.5, 1.5], [34, 61, 41, 50, 4.5, 3], [41, 50, 49, 42, 3, 1.5], [40, 51, 37, 38, 2.5, 1.5], [32, 58, 32, 44, 3, 1.5]]),
      shadow: { x: I(X(33)), y: BASE_Y, rx: 18 * s, ry: 4.6 * s },
      ...(s === 1 ? big : fallsFor(CX, BASE_Y, 23.5 * s)),
    };
  }

  const stdTrunk = (CX, BASE_Y, y0, half, flare) => ({ y0, half, flareY: BASE_Y - 8, flare, roots: [[CX - 3, BASE_Y - 3, CX - half - 5, BASE_Y, 4, 2], [CX + 3, BASE_Y - 3, CX + half + 5, BASE_Y, 4, 2], [CX, BASE_Y - 3, CX + 1, BASE_Y + 1, 4, 3]] });
  const forks = (CX, y, dx, rise) => [[CX - 2, y, CX - dx * 0.55, y - rise * 0.55, 4.5, 3], [CX - dx * 0.55, y - rise * 0.55, CX - dx, y - rise, 3, 1.5], [CX + 2, y, CX + dx * 0.55, y - rise * 0.55, 4.5, 3], [CX + dx * 0.55, y - rise * 0.55, CX + dx, y - rise, 3, 1.5], [CX, y - 2, CX, y - rise - 4, 3, 1.5]];
  const tree = o => species({ capY: 0, behindY: 999, branchY: 0, rimY: 26, clean: [7, 7], topRows: 6, shadow: { x: o.CX + 1, y: o.BASE_Y, rx: o.maxHalf * 0.77, ry: 4.6 }, ...fallsFor(o.CX, o.BASE_Y, o.maxHalf), ...o });

  // thông: các tầng váy xếp chồng, gấu rủ ở hai bên; tầng trên che và đổ bóng lên tầng dưới
  function makePine(id, name, s) {
    const W = 2 * Math.round(28 * s), H = s === 1 ? 80 : Math.round(80 * s) + 2, CX = W / 2, BASE_Y = Math.round(75 * s);
    const Y = y => Math.round(BASE_Y - (75 - y) * s), TOP = Y(3), BOT = Y(68);
    const TIERS = [[3, 18, 9], [11, 30, 14], [22, 43, 18], [34, 55, 22], [46, 66, 25]].map(([a, b, w]) => [Y(a), Y(b), w * s]);    // [đỉnh, gấu, nửa bề rộng]
    const halfAt = (y, [y0, y1, w]) => (y < y0 || y > y1 ? -1 : 1.2 + (w - 1.2) * Math.pow((y - y0) / (y1 - y0), 0.9));
    const envelope = y => Math.max(0, ...TIERS.map(tr => halfAt(y, tr)));
    return tree({
      id, name, W, H, CX, BASE_Y, TOP, BOT, maxHalf: 25 * s,
      shape: (u, y) => envelope(y) / (25 * s),
      leaves: NEEDLE,
      layout: ({ hash }) => {
        const out = [];
        TIERS.forEach((tr, n) => {
          const [y0, y1, w] = tr;
          for (let y = y0, r = 0; y <= y1 - 3; y += 3, r++) {
            const hw = halfAt(y + 3, tr), count = Math.max(1, Math.round(hw * 2 / 3.2));
            for (let c = 0; c < count; c++) {
              const u = count === 1 ? 0 : c / (count - 1) * 2 - 1, h = hash(n * 40 + r, c + 3);
              const x = Math.round(CX + u * Math.max(0, hw - 1.6)) - 1;
              const depth = (y - y0) / (y1 - y0), from = n ? TIERS[n - 1][1] - Math.round(4 * s) : y0;
              const seen = Math.max(0, Math.min(1, (y - from) / (y1 - 3 - from)));   // 0 = ngay dưới gấu tầng trên
              out.push({
                x: x - (u < -0.35 ? 1 : 0) + (Math.abs(u) < 0.45 ? (h >>> 7) % 3 - 1 : 0), y: y + (depth > 0.55 ? Math.round(u * u * 3 - 1) : 0) + h % 2,
                row: n * 12 + r, col: c, k: h, s: u < -0.3 ? 0 : u > 0.3 ? 2 : 1, rim: Math.abs(u) > 0.75 && depth > 0.4, lag: 0.25,
                b: -0.08 + Math.pow(seen, 1.3) * 1.04 - u * 0.2 - n * 0.02 + ((h % 100) / 100 - 0.5) * 0.14,
              });
            }
          }
        });
        out.push({ x: CX - 1, y: TOP - 2, row: 0, col: 0, k: 1, s: 1, b: 0.8 });
        return out;
      },
      bright: (x, y, k) => 0.12 - (x - CX) / 120, backTo: Y(64),
      seasons: seasons(PAL.pineSpring, PAL.pine, PAL.pineAutumn), bark: BARK_DARK,
      trunk: stdTrunk(CX, BASE_Y, Y(60), 3.5 * s, 3 * s), rimY: Y(30), fallen: [], fall: [], moreFall: [],
    });
  }
  const pine = makePine('pine', 'Thông', 1), pineSmall = makePine('pineSmall', 'Thông nhỏ', 0.8);

  // anh đào: tán rộng thấp, chùm hoa tròn; xuân rụng cánh
  const sakura = (() => {
    const CX = 32, TOP = 12, BOT = 58;
    return tree({
      id: 'sakura', name: 'Anh đào', W: 64, H: 80, CX, BASE_Y: 74, TOP, BOT, maxHalf: 28, leaves: PUFF,
      shape: (u, y) => domeShape(u) * (1 + 0.07 * Math.sin(y * 0.55)), rowStep: 4, colStep: 4.4, cols: 8,
      seasons: seasons(PAL.pink, PAL.summerLeaf, PAL.red), bark: BARK_DARK, springFall: true,
      trunk: stdTrunk(CX, 74, 52, 4, 4), branches: forks(CX, 58, 19, 22), behindY: 30, branchY: 32, capY: 24, rimY: 28,
      extra: [[27, TOP - 1, 1], [34, TOP, 2], [20, TOP + 3, 3], [41, TOP + 3, 4]],
    });
  })();

  // phong: lá xoè nhọn, viền răng cưa, thu đỏ rực
  const maple = (() => {
    const CX = 32, TOP = 6, BOT = 60;
    return tree({
      id: 'maple', name: 'Phong', W: 64, H: 80, CX, BASE_Y: 74, TOP, BOT, maxHalf: 26, leaves: STAR,
      shape: (u, y) => eggShape(u) * (1 + 0.1 * Math.sin(y * 0.7 + 1)), rowStep: 5, colStep: 5.2, cols: 6,
      seasons: seasons(PAL.springLeaf, PAL.summerLeaf, PAL.red), bark: BARK_GREY,
      trunk: stdTrunk(CX, 74, 54, 4, 4), branches: forks(CX, 60, 18, 22), behindY: 34, branchY: 36, capY: 20,
      extra: [[29, TOP - 1, 1], [23, TOP + 3, 2], [36, TOP + 2, 3], [29, TOP + 4, 4]],
    });
  })();

  // bạch dương: thân trắng vạch đen, tán thon thưa thấy trời
  const birch = (() => {
    const CX = 26, TOP = 4, BOT = 56;
    return tree({
      id: 'birch', name: 'Bạch dương', W: 52, H: 80, CX, BASE_Y: 75, TOP, BOT, maxHalf: 19, leaves: SMALL,
      shape: eggShape, airy: true, birch: true,
      layout: ({ halfOf, hash }) => {
        const out = [];
        for (let row = 0; row * 3 + TOP < BOT - 2; row++) for (let col = -7; col <= 7; col++) {
          const h = hash(row + 5, col + 20), y = TOP + row * 3 + h % 3, x = CX + col * 3 + (row % 2) * 1.5 + ((h >>> 4) % 3) - 1, w = halfOf(y + 2);
          if (w >= 0 && Math.abs(x - CX) <= w - 0.5 && (h >>> 8) % 6) out.push({ x: Math.round(x) - 1, y, row, col, k: h, rim: Math.abs(x - CX) > w - 5 || row < 2, lag: 0.5 });
        }
        return out;
      },
      seasons: seasons(PAL.willowSpring, PAL.springLeaf, PAL.gold), bark: BARK_BIRCH,
      trunk: stdTrunk(CX, 75, 30, 3, 3), behindY: 6, branchY: 14, clean: [4, 4],
      branches: [[CX, 56, CX, 14, 4, 1.5], [CX - 1, 46, CX - 11, 34, 2.5, 1], [CX + 1, 40, CX + 11, 27, 2.5, 1], [CX - 1, 30, CX - 9, 19, 2, 1]],
      extra: [[24, TOP - 1, 1], [20, TOP + 3, 2], [27, TOP + 3, 3]],
    });
  })();

  // liễu: vòm lá tròn, hai lớp dải rủ (lớp sau tối, lớp trước sáng) buông cong ra ngoài
  const willow = (() => {
    const CX = 32, TOP = 6, BOT = 72, HALF = 28;
    const domeTop = x => TOP + Math.round(19 * Math.pow(Math.abs(x - CX) / HALF, 2.2));
    return tree({
      id: 'willow', name: 'Liễu', W: 64, H: 80, CX, BASE_Y: 75, TOP, BOT, maxHalf: HALF, leaves: DROOP.concat(TUFT),
      shape: (u, y) => (y > 30 ? 0.05 : Math.sqrt(Math.max(0, 1 - Math.pow((30 - y) / 25, 2))) * 0.9),
      layout: ({ hash }) => {
        const out = [];
        // dải rủ: [số dải, lớp sau?, lệch ngang]
        for (const [count, back] of [[15, true], [12, false]]) for (let i = 0; i < count; i++) {
          const u = i / (count - 1) * 2 - 1, h = hash(i + (back ? 60 : 90), 5), side = Math.sign(u);
          const x0 = CX + u * (HALF - 4) + (h % 3) - 1, mid = Math.abs(u) < 0.3;
          const top = domeTop(x0) + (back ? 6 : 9) + (h >>> 3) % 5;
          const end = mid ? (back ? 32 : 37) + (h >>> 5) % 7 : (back ? 56 : 62) + (h >>> 5) % 12 - Math.round(Math.abs(u) * 4);
          for (let y = top, r = 0; y < end - 3; y += 3, r++) {
            const p = (y - top) / Math.max(1, end - top);
            out.push({
              x: Math.round(x0 + side * Math.min(3, r * 0.7) * Math.abs(u)) - 1, y, row: (back ? 100 : 20) + r, col: i, k: hash(i, r), s: r % 2,
              back, rim: r > 0, amp: Math.min(2, 0.2 + r * 0.16), lag: 0.28,
              b: (back ? 0.4 : 0.8) - p * (back ? 0.2 : 0.3) - u * 0.14,
            });
          }
        }
        // vòm: các túm lá chồng nhau
        for (let row = 0; row < 8; row++) for (let col = -7; col <= 7; col++) {
          const h = hash(row + 40, col + 11), x = CX + col * 4.2 + (row % 2) * 2 + (h % 3) - 1, y = TOP + row * 3.6 + (h >>> 4) % 3;
          if (y < domeTop(x) - 1 || y > domeTop(x) + 20 || Math.abs(x - CX) > HALF - 3) continue;
          const d = (y - domeTop(x)) / 20;
          out.push({ x: Math.round(x) - 2, y: Math.round(y), row, col, k: h, s: 2 + h % 2, back: false, rim: row < 1, amp: 1, b: 0.98 - d * 0.62 - (x - CX) / 85 + ((h % 100) / 100 - 0.5) * 0.18 });
        }
        return out;
      },
      bright: (x, y, k) => 0.2 - (x - CX) / 110, backTo: 30,
      seasons: seasons(PAL.willowSpring, PAL.willow, PAL.gold), bark: BARK_GREY,
      trunk: stdTrunk(CX, 75, 36, 4, 5), branches: forks(CX, 50, 15, 20), branchY: 26, capY: 20, clean: [0, 0], edgeDrop: 1,
    });
  })();

  // cam: tán tròn sai quả; xuân ra hoa trắng, thu đông quả chín
  const orange = (() => {
    const CX = 30, TOP = 12, BOT = 60;
    const BALL = ['.oo.', 'oLoo', 'oood', '.dd.'], BLOSSOM = ['.w.', 'wyw', '.w.'];
    const ripe = { sprite: BALL, cols: { o: hex('#f08a1c'), L: hex('#ffd25a'), d: hex('#a8461c'), '.': null } };
    return tree({
      id: 'orange', name: 'Cam', W: 60, H: 74, CX, BASE_Y: 68, TOP, BOT, maxHalf: 24, leaves: OAK_LEAVES,
      shape: domeShape, rowStep: 4, colStep: 4.3, cols: 7,
      seasons: seasons(PAL.springLeaf, PAL.summerLeaf, PAL.summerLeaf), bark: BARK_OAK,
      trunk: stdTrunk(CX, 68, 54, 4, 3), behindY: 36, branchY: 40, capY: 24, rimY: 28, branches: forks(CX, 60, 13, 16),
      extra: [[26, TOP - 1, 1], [32, TOP, 2], [19, TOP + 3, 3], [39, TOP + 3, 4]],
      fruitAt: [[20, 26], [37, 21], [45, 33], [15, 39], [29, 35], [38, 46], [23, 50], [48, 45], [28, 20], [11, 31]],
      fruit: { spring: { sprite: BLOSSOM, cols: { w: hex('#fff6f0'), y: hex('#f6c43a') } }, summer: ripe, autumn: ripe, winter: ripe },
      fall: [], moreFall: [], fallen: [],
    });
  })();

  // bách: cột hẹp, lá vảy li ti
  const cypress = (() => {
    const CX = 18, TOP = 3, BOT = 68;
    return tree({
      id: 'cypress', name: 'Bách', W: 36, H: 80, CX, BASE_Y: 75, TOP, BOT, maxHalf: 13, leaves: SMALL,
      shape: curve([[0, 0.12], [0.08, 0.42], [0.25, 0.72], [0.5, 0.94], [0.72, 1], [0.9, 0.82], [1, 0.42]]),
      layout: ({ halfOf, hash }) => {
        const out = [];
        for (let row = 0; row * 3 + TOP < BOT - 3; row++) for (let col = -5; col <= 5; col++) {
          const h = hash(row, col + 20), y = TOP + row * 3 + h % 3, x = CX + col * 2.9 + (row % 2) * 1.4 + ((h >>> 4) % 2), w = halfOf(y + 2);
          if (w >= 0 && Math.abs(x - CX) <= w - 1) out.push({ x: Math.round(x) - 1, y, row, col, k: h, rim: Math.abs(x - CX) > w - 3, lag: 0.3 });
        }
        return out;
      },
      bright: (x, y, k) => 0.96 - (y - TOP) / (BOT - TOP) * 0.62 - (x - CX) / 26 + ((k % 100) / 100 - 0.5) * 0.22,
      seasons: seasons(PAL.cypress, PAL.cypress, PAL.cypress), bark: BARK_DARK,
      trunk: stdTrunk(CX, 75, 64, 2.5, 2), clean: [5, 5], rimY: 30, fall: [], moreFall: [], fallen: [],
    });
  })();

  const oak = species(oakSpec('oak', 'Sồi', 1));
  const oakSmall = species(oakSpec('oakSmall', 'Sồi nhỏ', 0.8));
  const Trees = { LOOP, T, oak, oakSmall, pine, pineSmall, sakura, maple, birch, willow, orange, cypress,
    list: [oak, oakSmall, pine, pineSmall, sakura, maple, birch, willow, orange, cypress] };
  if (typeof module !== 'undefined' && module.exports) module.exports = Trees; else root.Trees = Trees;
})(typeof window !== 'undefined' ? window : globalThis);
