// Màn chơi "Phố cổ Nhật Bản" 1152x720. Năm layer tách rời: ground, buildings, props, trees, fx.
// Mỗi vật là một sprite riêng {layer, z (điểm chân), x, y, shadow}; vẽ theo z nên che khuất đúng.
// Ánh sáng từ trên-trái, bóng đổ xuống phải. Hoạt ảnh lặp kín sau LOOP giây.
(function (root) {
  function make(P, H, PAL, makeMachiya) {
    const { K } = H;
    const M = makeMachiya(P, H, PAL);
    const { WOOD, KAWARA, TORII, MOSS, MOMIJI, LAMP, STONE, GRAVEL, DIRT, PLASTER, BAMBOO, INDIGO, PAPER, WATER, CREAM, DRY } = PAL;
    // làng 512×384 nằm giữa thế giới 1152×720; mọi toạ độ vẽ là toạ độ làng (âm = ra ngoài làng), create() dời sang toạ độ thế giới
    const VW = 512, VH = 384, OX = 320, OY = 168, W = 1152, Hh = 720, FPS = 12, LOOP = 12, TAU = Math.PI * 2;
    const hash = K.hash;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const cv = (w, h) => K.canvas(P, w, h);
    const INK = WOOD[0];
    const EMIT = new Set([...PAPER.slice(2), ...LAMP.slice(2)].map(c => P.col(c)));

    /* ---------- hỗ trợ ---------- */
    function comp(dst, src, x, y) {
      for (let j = 0; j < src.h; j++) for (let i = 0; i < src.w; i++) {
        const s = src.px[j * src.w + i], a = s >>> 24;
        if (!a) continue;
        const X = x + i, Y = y + j;
        if (X < 0 || Y < 0 || X >= dst.w || Y >= dst.h) continue;
        if (a === 255) dst.px[Y * dst.w + X] = s;
        else dst.dot(X, Y, [s & 255, (s >>> 8) & 255, (s >>> 16) & 255], a / 255);
      }
    }
    const lineTo = (b, x0, y0, x1, y1, c, t = 1) => {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
        for (let i = 0; i < t; i++) for (let j = 0; j < t; j++) b.dot(x + i, y + j, c);
      }
    };
    const ellipse = (b, cx, cy, rx, ry, col) => {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / (rx + 0.25), dy = (y - cy) / (ry + 0.25);
        if (dx * dx + dy * dy <= 1) { const c = typeof col === 'function' ? col(x, y, dx, dy) : col; if (c) b.dot(x, y, c); }
      }
    };
    // viền một màu lấy từ chính vật liệu; phía đón sáng dùng nấc sáng hơn
    const sel = (b, ramp) => P.selout(b, ramp[1], ramp[0]);
    const spr = (layer, x, y, z, buf, extra) => ({ layer, x: Math.round(x), y: Math.round(y), z, buf, ...extra });
    // vật vẽ trong khung w×h, điểm chân (giữa đáy) đặt tại (fx, fy), có viền
    function prop(layer, fx, fy, w, h, ramp, draw, extra = {}) {
      const c = cv(w, h);
      draw(c, w, h);
      const out = ramp ? sel(c, ramp) : c, pad = ramp ? 1 : 0;
      const { z = fy, ...rest } = extra;
      return spr(layer, fx - Math.floor(w / 2) - pad, fy - h + 1 - pad, z, out, { foot: [fx, fy], ...rest });
    }

    /* ---------- hình học đường ---------- */
    const ROAD = [[106, 260, 24], [128, 260, 27], [160, 250, 30], [200, 244, 33], [240, 262, 36], [280, 276, 34], [320, 262, 33], [360, 244, 35], [388, 236, 36], [424, 246, 34], [462, 262, 33], [504, 258, 32], [556, 250, 32]];
    function road(y) {
      let i = 0;
      while (i < ROAD.length - 2 && y > ROAD[i + 1][0]) i++;
      const p0 = ROAD[Math.max(0, i - 1)], p1 = ROAD[i], p2 = ROAD[i + 1], p3 = ROAD[Math.min(ROAD.length - 1, i + 2)];
      const t = clamp((y - p1[0]) / (p2[0] - p1[0]), 0, 1), t2 = t * t, t3 = t2 * t;
      const cr = k => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
      return [cr(1), cr(2)];
    }
    const TERRACE = 108, WALL_BOT = 128, DRAIN = 8, STAIR = [228, 292];
    const STEPS = [178, 306, 446];
    // suối phía tây, hồ cá phía đông, ruộng lúa chín
    const stream = y => -150 + Math.round(20 * Math.sin(y / 74) + 6 * Math.sin(y / 23)), SHW = 21;
    const BRIDGE = 258;
    const POND = { x: 668, y: 262, rx: 88, ry: 54 };
    const PADDIES = [[-304, 150, 108, 70], [-304, 232, 108, 74], [-304, 318, 108, 78], [-304, 408, 108, 72], [-108, 424, 92, 66], [-2, 436, 160, 76], [540, 444, 120, 72], [672, 444, 118, 72]];

    /* ---------- NƯỚC: cùng bảng màu và cách tô theo độ sâu như sông trại (codixel_terrain_rebuild/render.cjs) ---------- */
    const FARM = H.SEASONS || { spring: { water: ['#1f6c8e', '#2f93b8', '#43abca', '#a5e4ec'], grass: ['#76bd2c', '#45973c'] } };
    function waterLayer(season) {
      const pal = FARM[season] || FARM.spring, WA = pal.water.map(K.hex), DARK = K.hex(pal.grass[1]);
      const b = cv(W, Hh);
      const depth = (wx, wy) => {
        const x = wx - OX, y = wy - OY, wob = (P.noise(wx / 15, wy / 15, 63) - 0.5);
        const q = Math.hypot((x - POND.x) / POND.rx, (y - POND.y) / POND.ry) + wob * 0.22;
        return Math.max((1 - q) * Math.min(POND.rx, POND.ry), SHW - Math.abs(x - stream(y)) + (P.noise(wx / 7, wy / 7, 9) - 0.5) * 3);
      };
      for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
        const d = depth(x, y), chk = (x + y) & 1;
        if (d <= 0) { if (d > -5) b.dot(x, y, d > -2 ? [92, 92, 74] : DARK, d > -2 ? 0.9 : 0.65); continue; }
        const c = d <= 1.5 ? (P.noise(x / 6, y / 6, 3) > 0.55 ? WA[3] : WA[2]) : d <= 2 ? WA[3] : d <= 6 || (d <= 7 && chk) ? (d > 3 ? WA[1] : WA[2]) : d <= 15 || (d <= 16 && chk) ? WA[1] : WA[0];
        b.dot(x, y, c);
        if (P.noise(x / 9, y * 4 / 9, 5) > 0.8) b.dot(x, y, WA[3], 0.3);
      }
      const g = { dot: (x, y, c, a) => b.dot(x + OX, y + OY, c, a), box: (x, y, w, h, c) => b.box(x + OX, y + OY, w, h, c) };
      // sen và cá koi của hồ (mùa đông ẩn, như hồ trại)
      if (season !== 'winter') {
        for (const [x, y, rr] of [[622, 240, 7], [636, 246, 5], [712, 282, 8], [700, 290, 5], [690, 232, 6], [640, 292, 6]]) {
          ellipse(g, x, y, rr, rr * 0.6, (px, py, dx, dy) => (dx > 0.1 && Math.abs(dy) < 0.22) ? null : MOSS[dy < -0.3 ? 5 : dy > 0.3 ? 2 : 4]);
          if (rr > 6 && season !== 'autumn') { g.box(x - 3, y - 3, 3, 2, PAPER[4]); g.dot(x - 2, y - 4, PAPER[5]); }
        }
        for (const [x, y, dir, base, spot] of [[656, 258, 1, CREAM[4], TORII[4]], [690, 246, -1, TORII[4], TORII[5]], [646, 282, 1, LAMP[4], CREAM[4]], [700, 268, -1, CREAM[4], INK], [624, 264, 1, TORII[4], CREAM[4]]]) {
          [0, 1, 1, 2, 2, 2, 2, 1, 1].forEach((half, i) => { for (let j = -half; j <= half; j++) g.dot(x + (dir > 0 ? i : 12 - i), y + j, (i + j * 2) % 7 < 3 ? spot : base); });
          for (const [i, j] of [[-1, -2], [-1, 2], [-2, -2], [-2, 2], [5, -3], [5, 3]]) g.dot(x + (dir > 0 ? i : 12 - i), y + j, base);
          g.box(dir > 0 ? x + 9 : x + 2, y - 1, 2, 3, base);
        }
      }
      return b;
    }

    /* ---------- LAYER 0: GROUND ---------- */
    function ground() {
      const full = cv(W, Hh);
      // vẽ theo toạ độ làng, ghi vào ảnh thế giới
      const g = { dot: (x, y, c, al) => full.dot(x + OX, y + OY, c, al), box: (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) full.dot(x + i + OX, y + j + OY, c); } };
      // đất hai bên và nền sỏi sân miếu
      for (let y = -OY; y < Hh - OY; y++) for (let x = -OX; x < W - OX; x++) {
        const n = P.fbm(x / 23, y / 17, 3, 11), m = P.fbm(x / 19, y / 15, 3, 41);
        const deep = y + (P.fbm(x / 13, y / 29, 2, 5) - 0.5) * 22 < 66;
        if (y < TERRACE + 8) {
          g.dot(x, y, deep ? MOSS[P.band(clamp((n - 0.35) * 2.2, 0, 1), 2, x, y, 0.16) + 1] : GRAVEL[P.band(clamp((n - 0.35) * 2, 0, 1), 2, x, y, 0.16) + 2]);
          if (!deep && m > 0.62) g.dot(x, y, MOSS[P.band(clamp((n - 0.35) * 2.2, 0, 1), 2, x, y, 0.16) + 2]);
        } else {
          g.dot(x, y, DIRT[P.band(clamp((n - 0.35) * 2, 0, 1), 2, x, y, 0.16) + 2]);
          const [c, hw] = road(y), edge = Math.abs(x - c) - hw - DRAIN;
          const mm = m + (edge < 10 ? 0.07 : 0);
          if (mm > 0.57) g.dot(x, y, MOSS[P.band(clamp((n - 0.35) * 2, 0, 1), 2, x, y, 0.16) + 2]);
        }
      }
      // sỏi và túm cỏ rêu (cụm >= 2px)
      const r = P.rng(5);
      for (let k = 0; k < 2700; k++) {
        const x = Math.floor(r() * W) - OX, y = Math.floor(r() * Hh) - OY;
        if (y < 74 && r() < 0.6) continue;
        if (y < TERRACE + 8) {
          g.box(x, y, 2, 1, GRAVEL[4]); g.box(x, y + 1, 2, 1, GRAVEL[1]);
        } else if (r() < 0.45) {
          g.box(x, y, 2, 1, DIRT[4]); g.box(x, y + 1, 2, 1, DIRT[1]);
        } else {
          g.box(x, y, 1, 3, MOSS[3]); g.box(x + 2, y + 1, 1, 2, MOSS[3]); g.dot(x + 1, y + 1, MOSS[4]); g.dot(x, y - 1, MOSS[5]); g.box(x, y + 3, 3, 1, MOSS[1]);
        }
      }
      // đá bước: từ cổng torii sang miếu, từ đường vào cửa từng nhà
      const path = (x0, y0, x1, y1) => {
        const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 12));
        for (let k = 0; k <= n; k++) ellipse(g, Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n + (k % 2)), 5, 2.6, (px, py, dx, dy) => STONE[dy < -0.35 ? 5 : dy > 0.4 ? 2 : dx > 0.45 ? 3 : 4]);
      };
      for (let y = -OY; y < TERRACE + 4; y++) {
        const c = y < 6 ? 282 - Math.sin((6 - y) / 46) * 44 : y < 40 ? 258 + (40 - y) / 34 * 24 : 258 + (y - 40) / 60 * 2;
        const hw = 9 + Math.round((P.noise(y / 6, 3, 9) - 0.5) * 4);
        for (let x = Math.round(c - hw); x <= Math.round(c + hw); x++) g.dot(x, y, DIRT[Math.abs(x - c) > hw - 2 ? 2 : 3]);
      }
      path(260, 100, 258, 40); path(258, 40, 282, 6);
      path(294, 103, 338, 103);
      path(94, 248, 214, 254);
      path(400, 248, 306, 258);
      path(81, 378, 196, 374);
      path(373, 377, 290, 378);
      path(453, 360, 414, 377); path(414, 377, 384, 378);
      path(36, 262, -120, BRIDGE); path(-182, BRIDGE, -196, 228); path(-196, 228, -196, 140);
      path(486, 262, 574, 262); path(574, 262, 590, 330); path(590, 330, 740, 332); path(740, 332, 790, 270);
      path(224, 430, 110, 428); path(282, 436, 420, 426); path(420, 426, 530, 420);

      // ruộng lúa chín: bờ đất, nước rìa, khóm lúa vàng theo hàng
      for (const [px, py, pw, ph] of PADDIES) {
        for (let y = -3; y < ph + 3; y++) for (let x = -3; x < pw + 3; x++) {
          const edge = x < 0 || y < 0 || x >= pw || y >= ph;
          g.dot(px + x, py + y, edge ? DIRT[y < 0 || x < 0 ? 4 : y >= ph ? 2 : 3] : y < 3 ? WATER[1] : DIRT[1]);
        }
        for (let y = 8; y < ph - 1; y += 9) {
          for (let x = 3; x < pw - 2; x++) { g.dot(px + x, py + y, DIRT[0]); g.dot(px + x, py + y + 1, DIRT[1]); }
          for (let x = 4 + (y % 2) * 2; x < pw - 4; x += 4) {
            const t = hash(px + x, py + y) > 0.68 ? 1 : 0, lift = hash(x, py + y) > 0.6 ? 1 : 0, yy = py + y - lift;
            for (const [dx, h, c] of [[-2, 4, 3], [-1, 5, 4], [0, 6, 4 + t], [1, 5, 3], [2, 4, 2]]) for (let j = 0; j < h; j++) g.dot(px + x + dx, yy - j, DRY[j === 0 ? c - 1 : c]);
            for (const [dx, dy, c] of [[-2, -5, 5], [-1, -6, 6], [0, -7, 5], [1, -6, 5 + t], [2, -5, 4]]) { g.dot(px + x + dx, yy + dy, DRY[Math.min(6, c)]); g.dot(px + x + dx, yy + dy + 1, DRY[Math.min(6, c - 1)]); }
          }
        }
      }
      comp(full, waterLayer('spring'), 0, 0);

      // mặt đường lát đá cổ
      for (let y = WALL_BOT; y < Hh - OY; y++) {
        const [c, hw] = road(y);
        for (let x = Math.round(c - hw); x <= Math.round(c + hw); x++) g.dot(x, y, hash(x >> 1, y >> 1) > 0.82 ? MOSS[2] : STONE[1]);
      }
      let y = WALL_BOT, row = 0;
      while (y < Hh - OY) {
        const rh = 6 + Math.floor(hash(row, 71) * 4);
        let u = -40 + hash(row, 9) * 8, k = 0;
        while (u < 40) {
          const sw = 8 + Math.floor(hash(row, k + 20) * 9);
          const id = row * 31 + k, base = 3 + (hash(id, 2) > 0.66 ? 1 : 0) - (hash(id, 3) > 0.74 ? 1 : 0);
          for (let j = 0; j < rh - 1; j++) {
            const yy = y + j;
            if (yy >= Hh - OY) break;
            const [c, hw] = road(yy);
            const left = Math.round(c + u * hw / 34), right = Math.round(c + (u + sw - 1.4) * hw / 34);
            for (let x = Math.max(left, Math.round(c - hw)); x <= Math.min(right, Math.round(c + hw)); x++) {
              if ((j === 0 || j === rh - 2) && (x === left || x === right)) continue;   // bo góc đá
              let t = base;
              if (j === 0 || x === left) t += 1;
              else if (j === rh - 2 || x === right) t -= 1;
              g.dot(x, yy, STONE[clamp(t, 1, 5)]);
            }
          }
          if (hash(id, 6) > 0.8) { const [c, hw] = road(y + rh - 1), x = Math.round(c + (u + 2) * hw / 34); g.box(x, y + rh - 2, 3, 2, MOSS[3]); g.dot(x + 1, y + rh - 3, MOSS[4]); }
          u += sw; k++;
        }
        y += rh; row++;
      }
      // thềm đá tự nhiên: mặt trên sáng, mặt đứng tối, bóng đổ dưới
      for (const sy of STEPS) {
        let x = -1, k = 0;
        const [c, hw] = road(sy);
        x = Math.round(c - hw);
        while (x < c + hw) {
          const sw = Math.min(14 + Math.floor(hash(sy, k) * 10), Math.round(c + hw) - x + 1);
          const dy = Math.round((hash(sy, k + 5) - 0.5) * 2);
          for (let i = 0; i < sw; i++) {
            const e = i === 0 || i === sw - 1, xx = x + i;
            g.dot(xx, sy - 5 + dy + (e ? 1 : 0), STONE[6]);
            for (let j = -4; j < 0; j++) g.dot(xx, sy + j + dy, STONE[i === 0 ? 6 : i === sw - 1 ? 3 : hash(xx >> 2, j + sy) > 0.7 ? 4 : 5]);
            g.dot(xx, sy + dy, STONE[4]);
            for (let j = 1; j <= 3; j++) g.dot(xx, sy + j + dy, STONE[e ? 0 : j === 1 ? 2 : 1]);
            g.dot(xx, sy + 4 + dy, STONE[0], 0.55);
            if (P.bt(xx, sy + 5 + dy) < 0.5) g.dot(xx, sy + 5 + dy, STONE[0], 0.45);
          }
          if (hash(sy, k + 9) > 0.45) { g.box(x + 1, sy + 1 + dy, 4, 2, MOSS[2]); g.box(x + 2, sy + dy, 2, 1, MOSS[4]); }
          x += sw; k++;
        }
      }
      // rãnh thoát nước: hai hàng đá cuội tròn kẹp một lòng nước tối, rêu bám
      for (const side of [-1, 1]) {
        for (let y = WALL_BOT; y < Hh - OY; y++) {
          const [c, hw] = road(y), e = Math.round(c + side * (hw + 1));
          const at = (off, col) => g.dot(e + side * off, y, col);
          const cobble = (off, seed) => {
            const ph = (y + seed) % 5, id = (y + seed) / 5 | 0, tone = hash(id, seed + side) > 0.6 ? 3 : 4;
            for (let i = 0; i < 3; i++) {
              const lx = side > 0 ? i : 2 - i;                     // 0 = mép trái trên màn hình
              let t = ph === 0 ? 1 : lx === 0 ? tone + 1 : lx === 2 ? tone - 2 : tone;
              if (ph === 1 && lx < 2) t = tone + 2;
              if (ph === 4) t = lx === 1 ? tone - 1 : 1;
              at(off + i, STONE[clamp(t, 0, 6)]);
            }
          };
          cobble(0, 1); cobble(5, 3);
          const inner = side > 0 ? [0, 1] : [1, 0];
          at(3, WATER[inner[0]]); at(4, WATER[inner[1]]);
          if (hash(y >> 2, side + 30) > 0.84) at(side > 0 ? 4 : 3, WATER[3]);
          const n = P.noise(y / 5, side * 9, 3);
          if (n > 0.6) { at(8, MOSS[3]); at(7, MOSS[n > 0.72 ? 4 : 2]); if (n > 0.7) at(6, MOSS[3]); }
          if (n < 0.3) { at(0, MOSS[3]); at(-1, MOSS[2]); }
        }
      }
      return full;
    }

    /* ---------- LAYER 1: ARCHITECTURE ---------- */
    function terraceWall() {
      const w = cv(W, WALL_BOT - TERRACE + 4);
      let x = 0, rowY = [2, 8, 14];
      rowY.forEach((y0, row) => {
        let x = -Math.floor(hash(row, 4) * 8), k = 0;
        while (x < W) {
          const sw = 9 + Math.floor(hash(row, k) * 9), tone = 3 + (hash(k, row + 2) > 0.62 ? 1 : 0) - (hash(k, row + 8) > 0.7 ? 1 : 0);
          for (let j = 0; j < 6; j++) for (let i = 0; i < sw; i++) {
            const gap = i === sw - 1 || j === 5, corner = (i === 0 || i === sw - 2) && (j === 0 || j === 4);
            let t = gap || corner ? 1 : tone + (j === 0 || i === 0 ? 1 : j === 4 || i === sw - 2 ? -1 : 0);
            if (row === 2 && !gap && j > 2 && P.bt(x + i, y0 + j) < 0.45) t -= 1;   // dải tối chân tường
            w.dot(x + i, y0 + j, STONE[clamp(t, 0, 6)]);
          }
          if (hash(k, row + 20) > 0.72) { w.box(x + 2, y0 + 4, 4, 2, MOSS[2]); w.box(x + 3, y0 + 3, 2, 1, MOSS[4]); }
          x += sw; k++;
        }
      });
      // đá mũ trên mép nền, đón sáng
      for (let x = 0; x < W; x++) {
        const s = x % 13 === 0;
        w.dot(x, 0, STONE[s ? 3 : 6]); w.dot(x, 1, STONE[s ? 2 : 5]); w.dot(x, 2, STONE[1]);
        if (hash(x >> 2, 77) > 0.6) { w.dot(x, 0, MOSS[4]); w.dot(x, 1, MOSS[3]); if (hash(x, 78) > 0.6) w.dot(x, 2, MOSS[2]); if (hash(x, 79) > 0.85) w.box(x, 3, 1, 3, MOSS[2]); }
        w.dot(x, WALL_BOT - TERRACE, STONE[0], 0.6); w.dot(x, WALL_BOT - TERRACE + 1, STONE[0], 0.35);
      }
      for (let y = 0; y < w.h; y++) for (let x = STAIR[0] - 3 + OX; x < STAIR[1] + 3 + OX; x++) w.px[y * w.w + x] = 0;
      return spr('buildings', -OX, TERRACE, 0, w, { fixed: true });
    }
    function stairs() {
      const x0 = STAIR[0] - 4, x1 = STAIR[1] + 4, top = TERRACE - 2, b = cv(x1 - x0, WALL_BOT - top + 4);
      const n = 5, sh = (WALL_BOT - top) / n;
      for (let k = 0; k < n; k++) {
        const y = Math.round(k * sh), h = Math.round((k + 1) * sh) - y, inset = 4;
        for (let x = inset; x < b.w - inset; x++) {
          const joint = (x + k * 7) % 17 === 0;
          b.dot(x, y, STONE[joint ? 4 : 6]);
          b.dot(x, y + 1, STONE[joint ? 3 : x < b.w / 2 ? 5 : 4]);
          for (let j = 2; j < h; j++) b.dot(x, y + j, STONE[joint ? 1 : j === h - 1 ? 1 : 2]);
        }
        if (hash(k, 12) > 0.3) b.box(inset + 1 + Math.floor(hash(k, 13) * 6), y + h - 2, 4, 2, MOSS[3]);
        if (hash(k, 14) > 0.4) b.box(b.w - inset - 8 - Math.floor(hash(k, 15) * 5), y + h - 2, 3, 2, MOSS[2]);
      }
      // hai má thang bằng đá
      for (const sx of [0, b.w - 5]) for (let y = 0; y < WALL_BOT - top + 2; y++) for (let i = 0; i < 5; i++)
        b.dot(sx + i, y, STONE[i === 0 ? 6 : i === 4 ? 1 : y % 7 === 6 ? 2 : y % 7 === 0 ? 5 : i < 3 ? 4 : 3]);
      return spr('buildings', x0, top, 1, sel(b, STONE), { fixed: true });
    }

    function torii() {
      const b = cv(82, 76), cx = 41, base = 72;
      const pillar = (x, lean) => {
        for (let y = 14; y <= base; y++) {
          const off = Math.round(lean * (base - y) / 58);
          [2, 4, 5, 4, 3, 3, 2, 1].forEach((t, i) => b.dot(x + off + i, y, TORII[t]));
        }
        // chân cột bọc đen + đá tảng
        for (let y = base - 7; y <= base - 2; y++) for (let i = -1; i < 9; i++) b.dot(x + i, y, WOOD[y === base - 7 ? 5 : i < 2 ? 3 : i < 6 ? 2 : 1]);
        for (let i = -3; i < 11; i++) { b.dot(x + i, base - 1, STONE[6]); b.dot(x + i, base, STONE[5]); b.dot(x + i, base + 1, STONE[3]); b.dot(x + i, base + 2, STONE[2]); }
      };
      pillar(15, 2); pillar(59, -2);
      // nuki: xà ngang dưới, hai nêm gỗ
      for (let x = 8; x <= 73; x++) [5, 4, 3, 3, 3, 2, 1].forEach((t, j) => b.dot(x, 31 + j, TORII[t]));
      for (const x of [13, 66]) for (let j = 0; j < 4; j++) { b.dot(x, 28 + j, WOOD[5]); b.dot(x + 1, 28 + j, WOOD[4]); b.dot(x + 2, 28 + j, WOOD[1]); }
      // gakuzuka + biển chữ 社
      for (let y = 17; y < 31; y++) for (let i = 0; i < 13; i++) b.dot(cx - 6 + i, y, WOOD[i === 0 ? 5 : i === 12 || y === 30 ? 1 : 2]);
      ['..#.....#..', '........#..', '####....#..', '...#..#####', '..#.....#..', '.###....#..', '#.#.#...#..', '..#.....#..', '..#...#####'].forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') b.dot(cx - 5 + i, 20 + j, LAMP[4]); }));
      // kasagi: xà trên cong hếch hai đầu, nắp gỗ đen
      for (let x = 1; x <= 80; x++) {
        const d = Math.abs(x - 40.5) / 40, y = 11 - Math.round(Math.pow(d, 3) * 7);
        b.dot(x, y - 4, WOOD[6]); b.dot(x, y - 3, WOOD[4]); b.dot(x, y - 2, WOOD[3]); b.dot(x, y - 1, WOOD[1]);
        [6, 5, 4, 3, 3, 3, 2, 1].forEach((t, j) => b.dot(x, y + j, TORII[t]));
      }
      return spr('buildings', 260 - cx - 1, 106 - base - 1, 106, sel(b, TORII), { cast: { foot: 106, k: 0.3, v: 0.1, max: 56 } });
    }

    // miếu nhỏ: bệ đá, hộp gỗ cửa song, mái đầu hồi ngói xanh rêu, dây shimenawa
    function hokora(fx, fy) {
      return prop('buildings', fx, fy, 34, 42, WOOD, b => {
        const cx = 17;
        for (let y = 33; y < 42; y++) for (let x = 3; x < 31; x++) {
          const seam = (x + (y < 37 ? 0 : 5)) % 10 === 0 || y === 37;
          b.dot(x, y, STONE[seam ? 2 : y === 33 || y === 38 ? 6 : x < 20 ? 4 : 3]);
        }
        b.box(4, 40, 6, 2, MOSS[2]); b.box(5, 39, 3, 1, MOSS[4]); b.box(24, 41, 6, 1, MOSS[3]);
        for (let y = 18; y < 33; y++) for (let x = 7; x < 27; x++) b.dot(x, y, WOOD[x === 7 || y === 32 ? 5 : x % 4 === 3 ? 1 : x < 17 ? 4 : 3]);
        for (let y = 21; y < 32; y++) for (let x = 12; x < 22; x++) b.dot(x, y, x === 12 || x === 21 || y === 21 ? TORII[2] : x % 2 ? WOOD[2] : x === 16 ? WOOD[0] : LAMP[1]);
        // mái đầu hồi lùi vào trong như nhà chính
        for (let x = 0; x < 34; x++) {
          const d = Math.abs(x - 16.5) / 17, yf = Math.round(9 + d * 11);
          for (let u = 0; u < 10; u++) {
            const c = ((u % 4) + 4) % 4;
            b.dot(x, yf - u, u === 9 ? MOSS[x < 17 ? 6 : 4] : KAWARA[clamp([1, 5, 4, 3][c] - (x < 17 ? 0 : 1), 0, 6)]);
          }
          if (x > 3 && x < 30) for (let y = yf + 1; y <= 19; y++) b.dot(x, y, PLASTER[x < 17 ? 4 : 3]);
          b.dot(x, yf + 1, TORII[x < 17 ? 4 : 3]); b.dot(x, yf + 2, TORII[1]);
          if ((x > 6 && x < 12) || (x > 24 && x < 29)) { b.dot(x, yf - 4, MOSS[4]); b.dot(x, yf - 3, MOSS[2]); }
        }
        for (let u = 0; u < 11; u++) { b.dot(16, 9 - u, KAWARA[6]); b.dot(17, 9 - u, KAWARA[2]); }
        // shimenawa + shide
        for (let x = 6; x < 28; x++) { const y = 19 + Math.round(Math.sin((x - 6) / 21 * Math.PI) * 2); b.dot(x, y, x % 3 === 0 ? LAMP[2] : LAMP[4]); b.dot(x, y + 1, LAMP[1]); }
        for (const x of [10, 16, 22]) [[0, 0], [0, 1], [1, 2], [1, 3], [0, 4], [0, 5]].forEach(([i, j]) => { b.dot(x + i, 22 + j, CREAM[4]); b.dot(x + i + 1, 22 + j, CREAM[2]); });
      }, { z: 103, cast: { foot: fy, k: 0.35, v: 0.12, max: 26 } });
    }

    // tường đất trát bùn lẫn đá, ngói che đầu tường
    function dobei(x, base, w, h) {
      const b = cv(w, h);
      for (let y = 8; y < h; y++) for (let i = 1; i < w - 1; i++) {
        const sh = clamp(1 - (y - 8) / 5, 0, 1);
        let t = 4 - P.band(sh, 3, i, y, 0.3);
        if (P.fbm(i / 6, y / 4, 3, 7) > 0.63) t -= 1;
        if (y >= h - 5) continue;
        b.dot(i, y, PLASTER[clamp(t + 1, 1, 5)]);
      }
      // chân tường đá cuội nhỏ, tông đất
      for (let y = h - 5; y < h; y++) for (let i = 1; i < w - 1; i++) {
        const c = (i + (y > h - 3 ? 3 : 0)) % 6;
        b.dot(i, y, y === h - 1 ? DIRT[1] : DIRT[c === 0 ? 1 : y === h - 5 || y === h - 2 ? 5 : c < 3 ? 4 : 3]);
      }
      // hàng ngói cũ chìm trong lớp trát, vài viên đá lộ và vết nứt
      const yt = 8 + Math.round((h - 13) * 0.55);
      for (let i = 1; i < w - 1; i++) if (i % 7 !== 0) { b.dot(i, yt, KAWARA[i % 7 < 3 ? 4 : 3]); b.dot(i, yt + 1, PLASTER[1]); }
      for (let k = 0; k < Math.round(w / 16); k++) {
        const i = 5 + Math.round(k * 16 + hash(k, 41) * 8), y = 9 + Math.round((h - 19) * hash(k, 42));
        if (i > w - 6) continue;
        b.box(i, y, 3, 1, STONE[5]); b.box(i, y + 1, 3, 1, STONE[3]); b.box(i, y + 2, 3, 1, PLASTER[1]);
      }
      lineTo(b, w * 0.64, 9, w * 0.64 - 2, 12, PLASTER[1]); lineTo(b, w * 0.64 - 2, 12, w * 0.64, 15, PLASTER[1]);
      // trụ gỗ đỡ tường
      for (let px = 1; px < w - 3; px += 49) for (let y = 8; y < h - 2; y++) for (let i = 0; i < 4; i++) b.dot(px + i, y, WOOD[[5, 4, 3, 1][i]]);
      for (let y = 8; y < h - 2; y++) for (let i = 0; i < 4; i++) b.dot(w - 5 + i, y, WOOD[[5, 4, 3, 1][i]]);
      // mái ngói che đầu tường
      for (let i = 0; i < w; i++) {
        const k = i % 5;
        b.dot(i, 0, KAWARA[6]); b.dot(i, 1, KAWARA[4]); b.dot(i, 2, KAWARA[2]);
        for (let y = 3; y < 6; y++) b.dot(i, y, KAWARA[[1, 5, 4, 3, 2][k]]);
        b.dot(i, 6, KAWARA[[1, 6, 5, 4, 1][k]]); b.dot(i, 7, KAWARA[[1, 3, 2, 1, 1][k]]);
        b.dot(i, 8, WOOD[1]);
        if (hash(i >> 2, 33) > 0.68) { b.dot(i, 0, MOSS[5]); b.dot(i, 1, MOSS[3]); if (hash(i, 34) > 0.5) b.dot(i, 2, MOSS[2]); }
      }
      return spr('buildings', x - 1, base - h, base, sel(b, PLASTER), { cast: { foot: base, k: 0.4, v: 0.14, max: 16 } });
    }

    function takegaki(x, base, w, h) {
      const b = cv(w, h);
      for (let i = 0; i < w; i += 4) {
        const top = (i / 4) % 2 ? 2 : 0;
        for (let y = top; y < h; y++) { b.dot(i, y, DRY[5]); b.dot(i + 1, y, DRY[4]); b.dot(i + 2, y, DRY[2]); }
        b.dot(i, top, DRY[6]); b.dot(i + 1, top, DRY[6]);
      }
      for (const y of [4, h - 5]) for (let i = 0; i < w; i++) {
        b.dot(i, y, DRY[6]); b.dot(i, y + 1, DRY[3]); b.dot(i, y + 2, DRY[1]);
        if (i % 8 === 1) { b.dot(i, y, WOOD[1]); b.dot(i, y + 1, WOOD[1]); b.dot(i + 1, y + 2, WOOD[1]); }
      }
      return spr('buildings', x - 1, base - h, base, sel(b, DRY), { cast: { foot: base, k: 0.4, v: 0.14, max: 14 } });
    }

    // chữ viết tay dạng bitmap
    const GLYPH = {
      cha: ['...#...#...', '###########', '...#...#...', '.....#.....', '....#.#....', '..##...##..', '##.#####.##', '.....#.....', '..#..#..#..', '.#...#...#.', '#....#....#'],
      yado: ['.....#.....', '###########', '#.........#', '..#.#######', '.#.....#...', '##...#####.', '.#...#...#.', '.#...#####.', '.#...#...#.', '.#...#...#.', '.#...#####.'],
      so: ['.#######.', '.....#...', '...##....', '..#......', '#########', '.....#...', '....#....', '....#....', '.....###.'],
      ba: ['.#...#.#.', '.#...#..#', '.#.#####.', '.#...#...', '.#...#...', '.#...#...', '.#.###...', '.##..##..', '..###..#.'],
    };
    const glyph = (b, g, x, y, c) => GLYPH[g].forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') b.dot(x + i, y + j, c); }));

    /* ---------- nhà ---------- */
    const HOUSES = {
      // quán mì: nhà ngang rộng, cửa bán hàng mở bên phải, ống khói bếp
      soba: { x: 44, base: 236, w: 100, wall: 36, d: 24, rise: 26, door: [38, 24], lattice: [[7, 22]], counter: [70, 22], vent: [14, 60] },
      // trà quán: gian mở hết mặt tiền, sàn engawa, đầu hồi cửa sổ tròn
      tea: { x: 356, base: 230, w: 88, wall: 38, d: 22, rise: 20, room: [8, 72], window: 'round' },
      // nhà trọ: hai tầng, lan can gỗ
      inn: { x: 38, base: 370, w: 86, wall: 64, d: 22, rise: 22, door: [31, 24], lattice: [[7, 17], [62, 17]], floors: 2, window: 'twin' },
      // tiệm tạp hoá: tủ hàng mở, cửa hẹp
      shop: { x: 322, base: 366, w: 68, wall: 36, d: 16, rise: 15, shelves: [6, 36], door: [49, 14] },
      // nhà kho: vách trát trắng, chân namako, cửa sắt
      kura: { x: 424, base: 352, w: 58, wall: 46, d: 20, rise: 22, door: [19, 20], kind: 'kura' },
    };
    function houses() {
      return Object.entries(HOUSES).map(([id, o]) => {
        const h = M.machiya(o);
        const solid = [o.room ? [o.x - 4, o.base - 28, o.w + 8, 34] : [o.x, o.base - 28, o.w, 28]];
        const at = o.door || o.counter || o.room;
        return spr('buildings', h.x, h.y, o.base, h.buf, { id, key: 'house_' + id, solid, door: [o.x + at[0], o.base, at[1]], house: h, foot: [o.x + o.w / 2, o.base], rect: { x0: o.x - 2, x1: o.x + o.w + 2, y0: o.base - 34, y1: o.base + (o.room ? 5 : 1), dx: 28, dy: 12 } });
      });
    }
    // chỗ ánh đèn hắt ra từ cửa và cửa sổ
    const WINDOWS = Object.values(HOUSES).flatMap(o => [
      ...(o.door && !o.kind ? [[o.x + o.door[0] + o.door[1] / 2, o.base - 14, 20]] : []),
      ...(o.lattice || []).map(([x, w]) => [o.x + x + w / 2, o.base - (o.floors === 2 ? 13 : 14), 18]),
      ...(o.counter ? [[o.x + o.counter[0] + o.counter[1] / 2, o.base - 14, 24]] : []),
      ...(o.shelves ? [[o.x + o.shelves[0] + o.shelves[1] / 2, o.base - 14, 26]] : []),
      ...(o.room ? [[o.x + o.room[0] + 14, o.base - 18, 26], [o.x + o.room[0] + o.room[1] - 14, o.base - 18, 26]] : []),
      ...(o.floors === 2 ? [[o.x + o.w / 2, o.base - 46, 30]] : []),
    ]);

    /* ---------- LAYER 2: PROPS ---------- */
    function toro(fx, fy) {
      return prop('props', fx, fy, 17, 28, STONE, b => {
        const cx = 8, S = (x, y, w, h, top = 5, mid = 3) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) b.dot(x + i, y + j, STONE[j === 0 ? Math.min(6, top + (i < w / 2 ? 1 : 0)) : i < 2 ? 5 : i < w / 2 ? 4 : i > w - 3 ? 2 : mid]); };
        S(2, 24, 13, 4); S(4, 22, 9, 2);
        S(6, 15, 5, 7);
        S(3, 13, 11, 2, 6);
        S(4, 7, 9, 6);
        b.box(6, 8, 5, 4, LAMP[3]); b.box(7, 9, 3, 2, LAMP[5]); b.box(8, 8, 1, 4, STONE[1]);
        for (let j = 0; j < 4; j++) for (let i = -(3 + j * 2); i <= 3 + j * 2; i++) if (Math.abs(i) <= 8) b.dot(cx + i, 3 + j, STONE[j === 3 ? 2 : j === 0 ? 6 : i < -1 ? 5 : i < 3 ? 4 : 3]);
        b.box(0, 5, 2, 1, STONE[5]); b.box(15, 5, 2, 1, STONE[3]);
        S(7, 0, 3, 3, 6);
        b.box(3, 4, 4, 2, MOSS[3]); b.box(4, 3, 2, 1, MOSS[5]); b.box(11, 6, 4, 1, MOSS[2]); b.box(2, 24, 4, 2, MOSS[2]); b.box(3, 23, 2, 1, MOSS[4]); b.box(10, 13, 3, 1, MOSS[3]);
      }, { cast: { foot: fy, k: 0.45, v: 0.18, max: 26 }, glow: [fx, fy - 17, 17, 0.9] });
    }

    // chōchin treo dọc: một dây hai quả đèn giấy đỏ; đung đưa bằng cách lệch các hàng dưới
    function chochin(x, y, z, phase) {
      const h = 23;
      const frame = s => {
        const c = cv(13, h);
        const put = (i, j, col) => c.dot(2 + i + Math.round(s * j / h * 1.4), j, col);
        const lantern = y0 => {
          for (let i = 2; i <= 6; i++) { put(i, y0, WOOD[4]); put(i, y0 + 1, WOOD[0]); put(i, y0 + 8, WOOD[2]); }
          [3, 4, 4, 4, 4, 3].forEach((hw, j) => {
            for (let i = -hw; i <= hw; i++) {
              let t = i < -2 ? 4 : i < 1 ? 3 : i < 3 ? 2 : 1;
              let col = TORII[j % 2 ? t : t + 1];
              if (i === -1 && j > 0 && j < 5) col = LAMP[j % 2 ? 2 : 3];
              if (i === 0 && j > 0 && j < 5) col = LAMP[j % 2 ? 1 : 2];
              if (i === 2 && (j === 1 || j === 3 || j === 4)) col = WOOD[0];
              put(4 + i, y0 + 2 + j, col);
            }
          });
        };
        put(4, 0, INK);
        lantern(1); put(4, 10, INK); lantern(11);
        put(4, 20, LAMP[3]); put(4, 21, LAMP[2]); put(4, 22, LAMP[1]);
        return sel(c, TORII);
      };
      const cache = { '-1': frame(-1), 0: frame(0), 1: frame(1) };
      return spr('props', x - 7, y - 1, z, cache[0], {
        glow: [x, y + 10, 16, 0.95, phase], period: 3,
        anim: t => cache[Math.round(Math.sin(TAU * t / 3 + phase))],
      });
    }

    // rèm noren chàm, có khe xẻ và mon trắng, phần dưới lay nhẹ
    function noren(x, y, w, z, phase, mon = 'ring', h = 11, panels = 3) {
      const frame = s => {
        const c = cv(w + 4, h + 3);
        for (let i = -1; i <= w; i++) { c.dot(2 + i, 0, WOOD[5]); c.dot(2 + i, 1, WOOD[2]); }
        const panel = w / panels;
        for (let i = 0; i < w; i++) {
          const p = Math.floor(i / panel), li = i - Math.round(p * panel), pw = Math.round((p + 1) * panel) - Math.round(p * panel);
          for (let j = 0; j < h; j++) {
            if (li === pw - 1 && j > 2) continue;
            const off = Math.round(s * (p % 2 ? -1 : 1) * j / h);
            let t = li === 0 ? 4 : li < pw / 2 ? 3 : 2;
            if (j < 2) t += 1;
            if (j === h - 1) t -= 1;
            c.dot(2 + i + off, 2 + j, INDIGO[clamp(t, 0, 5)]);
          }
        }
        const mx = 2 + Math.floor(w / 2), my = 2 + Math.floor(h / 2);
        const rows = mon === 'ring' ? ['.###.', '#...#', '#.#.#', '#...#', '.###.'] : ['..#..', '.###.', '##.##', '.###.', '..#..'];
        rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') c.dot(mx - 2 + i, my - 2 + j, CREAM[4]); }));
        return c;
      };
      const cache = { '-1': frame(-1), 0: frame(0), 1: frame(1) };
      return spr('props', x - 2, y - 2, z, cache[0], { period: 4, anim: t => cache[Math.round(Math.sin(TAU * t / 4 + phase) * 0.8)] });
    }

    // biển gỗ đứng chữ cổ
    function board(fx, fy, chars, legs = 6, z) {
      const w = 17, h = chars.length * 12 + 5;
      return prop('props', fx, fy, w + 2, h + legs, WOOD, b => {
        for (let j = 0; j < legs; j++) { b.box(3, h + j, 2, 1, WOOD[3]); b.box(14, h + j, 2, 1, WOOD[1]); }
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const fr = x === 0 || y === 0 ? 5 : x === w - 1 || y === h - 1 ? 1 : x === 1 || y === 1 ? 2 : null;
          b.dot(x + 1, y + 1, fr !== null ? WOOD[fr] : PLASTER[x > w - 4 ? 4 : 5]);
        }
        for (let x = -1; x < w + 1; x++) { b.dot(x + 1, 0, KAWARA[5]); b.dot(x + 1, 1, KAWARA[2]); }
        chars.forEach((g, i) => { const gw = GLYPH[g][0].length; glyph(b, g, 1 + Math.floor((w - gw) / 2), 3 + i * 12, INK); });
      }, { z, cast: { foot: fy, k: 0.4, v: 0.15, max: 24 } });
    }

    function bench(fx, fy) {
      return prop('props', fx, fy, 36, 20, WOOD, b => {
        for (const x of [3, 30]) { b.box(x, 13, 3, 7, WOOD[3]); b.box(x, 13, 1, 7, WOOD[5]); }
        b.box(6, 16, 24, 1, WOOD[1]);
        for (let y = 6; y < 11; y++) for (let x = 0; x < 36; x++) b.dot(x, y, TORII[y === 6 ? 5 : x % 11 === 10 ? 3 : 4]);
        for (let y = 11; y < 15; y++) for (let x = 0; x < 36; x++) b.dot(x, y, TORII[y === 11 ? 2 : y === 14 ? 1 : x % 9 === 8 ? 2 : 3]);
        // ấm trà, chén, đĩa dango
        ellipse(b, 9, 5, 4, 3, (x, y, dx, dy) => KAWARA[dx + dy < -0.6 ? 5 : dx + dy < 0.3 ? 3 : 2]);
        b.box(8, 1, 3, 1, KAWARA[4]); b.box(13, 3, 2, 1, KAWARA[3]); b.box(14, 2, 1, 1, KAWARA[4]);
        b.box(17, 6, 4, 3, CREAM[3]); b.box(17, 6, 4, 1, MOSS[5]); b.box(17, 9, 4, 1, TORII[2]);
        b.box(24, 8, 9, 2, CREAM[2]); b.box(24, 8, 9, 1, CREAM[4]);
        for (let i = 0; i < 3; i++) { b.box(25 + i * 3, 5, 2, 3, [MOSS[5], CREAM[4], '' || [222, 134, 140]][i]); }
        b.box(33, 7, 2, 1, WOOD[5]);
      }, { cast: { foot: fy, k: 0.5, v: 0.22, max: 14 }, steam: [fx - 8, fy - 20] });
    }

    function stool(fx, fy) {
      return prop('props', fx, fy, 24, 11, WOOD, b => {
        for (let y = 0; y < 5; y++) for (let x = 0; x < 24; x++) b.dot(x, y, WOOD[y === 0 ? 6 : y === 4 ? 2 : x % 8 === 7 ? 3 : 4]);
        for (const x of [2, 19]) { b.box(x, 5, 3, 6, WOOD[3]); b.box(x, 5, 1, 6, WOOD[5]); }
        b.box(5, 8, 14, 1, WOOD[1]);
      }, { cast: { foot: fy, k: 0.5, v: 0.22, max: 9 } });
    }

    // ô giấy dầu đỏ: nón xoè có nan, vòng trắng
    function wagasa(px, footY, topY, z) {
      const R = 21, b = cv(R * 2 + 3, footY - topY + 4), cx = R + 1, apex = 1, rim = 13;
      for (let y = rim; y <= footY - topY; y++) { b.dot(cx, y, WOOD[5]); b.dot(cx + 1, y, WOOD[2]); }
      for (let i = -3; i <= 4; i++) { b.dot(cx + i, footY - topY + 1, STONE[5]); b.dot(cx + i, footY - topY + 2, STONE[3]); }
      // nan dưới vành
      for (let k = -3; k <= 3; k++) lineTo(b, cx, rim + 9, cx + k * 6, rim + 3 - Math.abs(k), WOOD[3]);
      for (let y = apex; y <= rim + 6; y++) for (let x = -R; x <= R; x++) {
        const u = x / R, low = rim + Math.sqrt(Math.max(0, 1 - u * u)) * 5;
        const top = apex + Math.pow(Math.abs(u), 1.35) * (rim - apex);
        if (y < top || y > low) continue;
        const ang = Math.atan2(y - apex + 3, x), seg = Math.floor(ang / Math.PI * 11);
        const rib = Math.abs(ang / Math.PI * 11 - Math.round(ang / Math.PI * 11)) < 0.1;
        const depth = (y - top) / Math.max(1, low - top);
        let t = u < -0.45 ? 4 : u < 0.2 ? 3 : u < 0.65 ? 2 : 1;
        if (seg % 2 === 0) t += 1;
        if (rib) t -= 1;
        let col = TORII[clamp(t + 0, 0, 6)];
        if (depth > 0.52 && depth < 0.74) col = CREAM[u < 0.2 ? 4 : u < 0.6 ? 3 : 2];
        if (y > low - 1) col = TORII[u < 0 ? 2 : 1];
        if (y === Math.ceil(top) && u < 0.3) col = TORII[6];
        b.dot(cx + x, y, col);
      }
      b.box(cx - 2, 0, 5, 3, WOOD[2]); b.box(cx - 1, 0, 2, 1, WOOD[5]);
      return spr('props', px - cx - 1, topY - 1, z, sel(b, TORII), { rect: { x0: px - 16, x1: px + 14, y0: footY - 12, y1: footY - 2, dx: 12, dy: 6, round: true } });
    }

    function vending(fx, fy) {
      return prop('props', fx, fy, 18, 34, CREAM, b => {
        for (let y = 0; y < 34; y++) for (let x = 0; x < 18; x++) {
          let c = CREAM[y < 3 ? (x < 12 ? 4 : 3) : x === 0 ? 4 : x > 14 ? 2 : 3];
          if (y === 3) c = CREAM[1];
          if (y > 31) c = KAWARA[1];
          b.dot(x, y, c);
        }
        b.box(1, 4, 16, 3, TORII[3]); b.box(1, 4, 16, 1, TORII[5]); for (let x = 3; x < 15; x += 2) b.dot(x, 5, CREAM[4]);
        b.box(2, 8, 14, 14, INDIGO[1]);
        const cans = [TORII[4], INDIGO[5], MOSS[5], LAMP[3], CREAM[4], TORII[3]];
        for (let row = 0; row < 3; row++) {
          for (let i = 0; i < 4; i++) { const c = cans[(row * 2 + i) % 6], x = 3 + i * 3; b.box(x, 9 + row * 4, 2, 3, c); b.dot(x, 9 + row * 4, CREAM[4]); }
          b.box(2, 12 + row * 4, 14, 1, INDIGO[5]);
          for (let i = 0; i < 4; i++) b.dot(3 + i * 3, 12 + row * 4, i === 1 && row === 2 ? TORII[5] : LAMP[5]);
        }
        b.box(2, 23, 9, 2, CREAM[1]); b.box(12, 23, 4, 5, KAWARA[3]); b.box(13, 24, 2, 1, LAMP[4]); b.box(13, 26, 1, 1, CREAM[4]);
        b.box(3, 27, 8, 3, KAWARA[1]); b.box(3, 27, 8, 1, KAWARA[4]);
      }, { cast: { foot: fy, k: 0.45, v: 0.18, max: 30 }, glow: [fx, fy - 18, 16, 0.45] });
    }

    function bicycle(fx, fy) {
      return prop('props', fx, fy, 31, 21, KAWARA, b => {
        const wheel = cx => {
          for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) {
            const d = Math.hypot(x, y);
            if (d >= 5.6 && d < 6.7) b.dot(cx + x, 14 + y, KAWARA[x + y < -2 ? 3 : 1]);
            else if (d >= 4.7 && d < 5.6) b.dot(cx + x, 14 + y, KAWARA[x + y < -2 ? 6 : 5]);
          }
          for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) for (let k = 1; k < 5; k++) b.dot(cx + dx * k, 14 + dy * k, KAWARA[4]);
          b.box(cx - 1, 13, 2, 2, CREAM[3]);
        };
        wheel(7); wheel(23);
        const F = (x0, y0, x1, y1) => { lineTo(b, x0, y0, x1, y1, TORII[3]); lineTo(b, x0, y0 - 1, x1, y1 - 1, TORII[5]); };
        F(7, 14, 14, 15); F(14, 15, 12, 7); F(12, 8, 21, 7); F(14, 15, 21, 8); F(7, 14, 12, 8);
        lineTo(b, 23, 14, 20, 5, CREAM[2]); lineTo(b, 20, 5, 23, 3, CREAM[3]); b.box(22, 2, 3, 2, WOOD[1]);
        b.box(9, 5, 6, 2, WOOD[2]); b.box(9, 5, 6, 1, WOOD[4]);
        for (let y = 5; y < 10; y++) for (let x = 23; x < 30; x++) b.dot(x, y, WOOD[y === 5 ? 6 : (x + y) % 2 ? 5 : 3]);
        b.box(13, 15, 3, 2, KAWARA[1]); b.box(2, 9, 6, 1, CREAM[2]);
      }, { cast: { foot: fy, k: 0.6, v: 0.25, max: 18 } });
    }

    function crate(fx, fy) {
      return prop('props', fx, fy, 14, 14, WOOD, b => {
        for (let y = 0; y < 5; y++) for (let x = 0; x < 14; x++) b.dot(x, y, WOOD[y === 0 || x === 0 ? 6 : x % 4 === 3 ? 3 : 5]);
        for (let y = 5; y < 14; y++) for (let x = 0; x < 14; x++) b.dot(x, y, WOOD[y === 5 ? 2 : y === 9 ? 1 : x < 2 || x > 11 ? (x === 0 ? 5 : 2) : y === 10 ? 5 : 4]);
        lineTo(b, 3, 8, 10, 6, WOOD[2]); lineTo(b, 3, 13, 10, 11, WOOD[2]);
      }, { cast: { foot: fy, k: 0.45, v: 0.2, max: 12 } });
    }
    function sake(fx, fy) {
      return prop('props', fx, fy, 16, 19, PLASTER, b => {
        for (let y = 3; y < 19; y++) {
          const hw = y < 5 || y > 16 ? 7 : 8;
          for (let x = 8 - hw; x < 8 + hw; x++) {
            const u = (x - 8) / hw;
            let t = u < -0.5 ? 5 : u < 0.2 ? 4 : u < 0.65 ? 3 : 2;
            if (y === 5 || y === 15) t = 1; else if (y % 2 === 0) t -= 1;
            b.dot(x, y, PLASTER[clamp(t, 0, 6)]);
          }
        }
        ellipse(b, 7.5, 3, 7, 2.6, (x, y, dx, dy) => PLASTER[dy < -0.5 ? 6 : dx < 0 ? 5 : 4]);
        ellipse(b, 7.5, 9.5, 4.6, 4.4, (x, y, dx, dy) => CREAM[dx < 0.3 ? 4 : 3]);
        [[6, 7], [7, 7], [8, 7], [9, 7], [5, 8], [10, 8], [5, 9], [10, 9], [5, 10], [10, 10], [5, 11], [10, 11], [6, 12], [7, 12], [8, 12], [9, 12]].forEach(([x, y]) => b.dot(x, y, TORII[3]));
        b.box(7, 9, 2, 2, TORII[3]);
      }, { cast: { foot: fy, k: 0.45, v: 0.2, max: 16 } });
    }

    // bồn đá rửa tay có ống tre dẫn nước
    function tsukubai(fx, fy) {
      const s = prop('props', fx, fy, 26, 28, STONE, b => {
        // ống tre đứng + ống dẫn
        for (let y = 3; y < 22; y++) { b.dot(3, y, BAMBOO[5]); b.dot(4, y, BAMBOO[4]); b.dot(5, y, BAMBOO[2]); if (y % 7 === 3) { b.dot(3, y, BAMBOO[6]); b.dot(4, y, BAMBOO[1]); b.dot(5, y, BAMBOO[1]); } }
        for (let x = 3; x < 14; x++) { b.dot(x, 6, BAMBOO[6]); b.dot(x, 7, BAMBOO[4]); b.dot(x, 8, BAMBOO[2]); }
        b.dot(13, 7, BAMBOO[1]); b.dot(9, 6, BAMBOO[1]); b.dot(9, 7, BAMBOO[1]);
        for (let y = 17; y < 28; y++) {
          const hw = y > 25 ? 9 : 11;
          for (let x = 13 - hw; x < 13 + hw; x++) { const u = (x - 13) / hw; b.dot(x, y, STONE[u < -0.55 ? 5 : u < 0.1 ? 4 : u < 0.6 ? 3 : 2]); }
        }
        ellipse(b, 12.5, 17, 11, 5, (x, y, dx, dy) => STONE[dy < -0.4 ? 6 : dx + dy < 0 ? 5 : 4]);
        ellipse(b, 12.5, 17, 7, 3, (x, y, dx, dy) => WATER[dy < -0.3 ? 1 : dy < 0.4 ? 2 : 3]);
        b.box(9, 17, 4, 1, WATER[5]);
        b.box(3, 24, 5, 2, MOSS[3]); b.box(4, 23, 3, 1, MOSS[5]); b.box(17, 26, 5, 2, MOSS[2]); b.box(19, 20, 3, 1, MOSS[4]);
      }, { cast: { foot: fy, k: 0.45, v: 0.18, max: 14 } });
      // giọt nước rơi và gợn sóng
      const base = s.buf, frames = Array.from({ length: 6 }, (_, f) => {
        const c = cv(base.w, base.h);
        c.px.set(base.px);
        const x = 14;
        if (f < 4) { c.dot(x, 10 + f * 2, WATER[5]); c.dot(x, 11 + f * 2, WATER[4]); }
        else { const r = f === 4 ? 2 : 4; for (const d of [-r, r]) { c.dot(x + d, 18, WATER[5]); c.dot(x + d + (d < 0 ? 1 : -1), 19, WATER[4]); } }
        return c;
      });
      s.period = 0.75;
      s.anim = t => frames[Math.floor(t * 8) % 6];
      return s;
    }

    // shishi-odoshi: nước đầy thì ống tre chúc xuống, đổ, bật lại gõ "cốc"
    const SHISHI_T = 6;
    function shishiAngle(t) {
      const u = t % SHISHI_T, rest = -0.5, pour = 0.42;
      if (u < 4.2) return rest + Math.max(0, u - 3.4) * 0.12;
      if (u < 4.5) return P.lerp(rest + 0.096, pour, P.ease.in ? P.ease.in((u - 4.2) / 0.3) : ((u - 4.2) / 0.3) ** 2);
      if (u < 4.9) return pour;
      if (u < 5.15) return P.lerp(pour, rest, (u - 4.9) / 0.25);
      return rest;
    }
    function shishi(fx, fy) {
      const make = t => {
        const b = cv(31, 25), px = 15, py = 13, a = shishiAngle(t), ca = Math.cos(a), sa = Math.sin(a);
        ellipse(b, 17, 22, 12, 2.4, (x, y) => STONE[hash(x >> 1, y) > 0.6 ? 4 : hash(x >> 1, y + 9) > 0.5 ? 3 : 2]);
        // đá kê đuôi ống
        ellipse(b, 6, 20, 5, 3, (x, y, dx, dy) => STONE[dx + dy < -0.5 ? 6 : dx + dy < 0.4 ? 4 : 2]);
        for (const x of [12, 18]) { for (let y = 10; y < 22; y++) { b.dot(x, y, WOOD[5]); b.dot(x + 1, y, WOOD[2]); } }
        // cọc và máng tre rót nước vào miệng ống
        for (let y = 1; y < 22; y++) { b.dot(28, y, BAMBOO[4]); b.dot(29, y, BAMBOO[2]); if (y % 7 === 2) { b.dot(28, y, BAMBOO[6]); b.dot(29, y, BAMBOO[1]); } }
        for (let x = 23; x < 29; x++) { b.dot(x, 1, BAMBOO[6]); b.dot(x, 2, BAMBOO[4]); b.dot(x, 3, BAMBOO[1]); }
        if (t % SHISHI_T < 4.2) for (let y = 3; y < 6; y++) b.dot(23, y, WATER[(y + Math.floor(t * 8)) % 2 ? 5 : 4]);
        // ống: miệng ở bên phải, đuôi bên trái
        for (let k = -10; k <= 11; k += 0.5) {
          const x = px + ca * k, y = py + sa * k;
          b.dot(x, y - 2, BAMBOO[6]); b.dot(x, y - 1, BAMBOO[5]); b.dot(x, y, BAMBOO[4]); b.dot(x, y + 1, BAMBOO[2]);
          if (Math.abs(k + 3) < 0.6 || Math.abs(k - 5) < 0.6) for (let j = -2; j <= 1; j++) b.dot(x, y + j, BAMBOO[j === -2 ? 6 : 1]);
        }
        b.dot(px + ca * 11.5, py + sa * 11.5 - 1, BAMBOO[0]); b.dot(px + ca * 11.5, py + sa * 11.5, BAMBOO[0]);
        b.box(px - 1, py - 1, 3, 2, WOOD[1]);
        const u = t % SHISHI_T;
        if (u > 4.4 && u < 4.95) { const ex = px + ca * 12, ey = py + sa * 12; for (let k = 0; k < 6; k++) { const d = (k + u * 30) % 7; b.dot(ex + d * 0.25, ey + d, WATER[5]); } }
        return sel(b, BAMBOO);
      };
      const n = SHISHI_T * FPS, frames = Array.from({ length: n }, (_, f) => make(f / FPS));
      return spr('props', fx - 16, fy - 23, fy, frames[0], { period: SHISHI_T, anim: t => frames[Math.floor(t * FPS) % n], rect: { x0: fx - 10, x1: fx + 8, y0: fy - 4, y1: fy, dx: 8, dy: 3, round: true }, clack: [fx - 9, fy - 6] });
    }

    function andon(fx, fy, phase) {
      return prop('props', fx, fy, 11, 20, WOOD, b => {
        b.box(1, 0, 9, 2, WOOD[4]); b.box(1, 0, 9, 1, WOOD[6]);
        for (let y = 2; y < 15; y++) for (let x = 1; x < 10; x++) b.dot(x, y, x === 1 || x === 9 ? WOOD[x === 1 ? 4 : 2] : y === 8 ? WOOD[3] : LAMP[x < 4 ? 4 : x < 7 ? 5 : 4]);
        [[5, 4], [4, 5], [5, 5], [6, 5], [5, 6], [3, 10], [4, 11], [5, 10], [6, 11], [7, 10], [5, 12]].forEach(([x, y]) => b.dot(x, y, INK));
        b.box(0, 15, 11, 2, WOOD[3]); b.box(0, 15, 11, 1, WOOD[5]); b.box(1, 17, 2, 3, WOOD[3]); b.box(8, 17, 2, 3, WOOD[1]);
      }, { cast: { foot: fy, k: 0.45, v: 0.18, max: 18 }, glow: [fx, fy - 12, 18, 1, phase] });
    }

    /* ---------- LAYER 3: FLORA ---------- */
    function momiji(x, base, o) {
      const size = 150, b = cv(size, size), cx = size / 2, by = size - 4;
      P.branchTree(b, { x: cx, base: by, trunk: o.trunk, width: o.width, depth: o.depth, spread: 0.9, decay: 0.8, up: 0.06, lean: o.lean || 0, clumpR: o.clumpR, tipClumps: 3, midLeaves: 1, cell: 2.4, edge: 0.62, ambient: 0.34, gain: 1.12, cols: [MOMIJI[1], MOMIJI[2], MOMIJI[3], MOMIJI[4], MOMIJI[5]], bark: [WOOD[1], WOOD[2], WOOD[3], WOOD[4]], seed: o.seed });
      // lá phong hình sao ở mép tán, nấc sáng hơn phía trên-trái
      const src = b.px.slice(), leafSet = new Set([MOMIJI[1], MOMIJI[2], MOMIJI[3], MOMIJI[4], MOMIJI[5]].map(c => P.col(c))), r = P.rng(o.seed * 7);
      for (let y = 3; y < size - 3; y++) for (let x2 = 3; x2 < size - 3; x2++) {
        const i = y * size + x2;
        if (!leafSet.has(src[i])) continue;
        const up = !src[i - size], left = !src[i - 1], down = !src[i + size], right = !src[i + 1];
        if ((up || left || down || right) && r() < 0.09) {
          const lit = up || left, col = MOMIJI[lit ? 5 : 3];
          const ox = x2 + (left ? -1 : right ? 1 : 0), oy = y + (up ? -1 : down ? 1 : 0);
          for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [-1, 1], [1, 1]]) b.dot(ox + dx, oy + dy, col);
          if (lit) b.dot(ox, oy - 1, MOMIJI[6]);
        }
      }
      // viền sáng tán lá phía đón nắng
      const lit = P.rimLight(b, [MOMIJI[1], MOMIJI[2], MOMIJI[3], MOMIJI[4], MOMIJI[5], MOMIJI[6]]);
      const out = P.selout(lit, MOMIJI[1], MOMIJI[0]);
      return spr('trees', x - cx - 1, base - by - 1, base, out, { cast: { foot: base, k: 0.3, v: 0.1, max: 30 } });
    }

    function bamboo(fx, fy, n, h, seed, far = false) {
      const bw = 46, b = cv(bw, h + 8), r = P.rng(seed), BB = far ? BAMBOO.map(c => P.mix(c, [34, 42, 74], 0.42).map(Math.round)) : BAMBOO;
      const leaf = (x, y, dir, len, t) => {
        for (let k = 0; k < len; k++) {
          const xx = x + dir * k, yy = y + Math.round(k * k / (len * 1.6) + k * 0.25);
          b.dot(xx, yy, BB[t]);
          if (k > 0 && k < len - 2) b.dot(xx, yy + 1, BB[t - 2]);
        }
      };
      for (let s = 0; s < n; s++) {
        const x0 = 10 + Math.floor((s + r() * 0.6) * (bw - 22) / n), top = Math.floor(r() * 16), lean = (r() - 0.5) * 7, seg = 9 + Math.floor(r() * 4);
        for (let y = top; y < h + 6; y++) {
          const x = Math.round(x0 + lean * (1 - y / h)), node = (y + s * 4) % seg;
          if (node === 0) { b.dot(x - 1, y, BB[6]); b.dot(x, y, BB[6]); b.dot(x + 1, y, BB[5]); b.dot(x + 2, y, BB[3]); }
          else if (node === 1) { b.dot(x, y, BB[1]); b.dot(x + 1, y, BB[1]); b.dot(x + 2, y, BB[1]); }
          else { b.dot(x, y, BB[5]); b.dot(x + 1, y, BB[4]); b.dot(x + 2, y, BB[2]); }
        }
        for (let y = top; y < h * 0.66; y += seg) {
          const x = Math.round(x0 + lean * (1 - y / h)) + 1;
          for (let k = 0; k < 4; k++) leaf(x + (r() - 0.5) * 5, y + Math.floor(r() * 6) - 3, r() < 0.5 ? -1 : 1, 5 + Math.floor(r() * 4), 3 + Math.floor(r() * 3));
        }
        for (let k = 0; k < 5; k++) leaf(Math.round(x0 + lean) + (r() - 0.5) * 8, top + Math.floor(r() * 7), r() < 0.5 ? -1 : 1, 6 + Math.floor(r() * 3), 4 + Math.floor(r() * 2));
      }
      return spr('trees', fx - bw / 2 - 1, fy - h - 6 - 1, fy, P.selout(b, BB[1], BB[0]), { cast: { foot: fy, k: 0.3, v: 0.1, max: 30 } });
    }

    function bonsai(fx, fy, kind, seed) {
      return prop('trees', fx, fy, 19, 20, MOSS, b => {
        const r = P.rng(seed);
        // chậu gốm
        for (let y = 13; y < 19; y++) for (let x = 3 + (y > 16 ? 1 : 0); x < 16 - (y > 16 ? 1 : 0); x++) b.dot(x, y, (kind === 1 ? TORII : INDIGO)[y === 13 ? 5 : x < 7 ? 4 : x < 12 ? 3 : 2]);
        b.box(3, 14, 13, 1, (kind === 1 ? TORII : INDIGO)[1]); b.box(5, 19, 2, 1, WOOD[1]); b.box(12, 19, 2, 1, WOOD[1]);
        b.box(4, 12, 11, 1, DIRT[1]);
        lineTo(b, 10, 12, 8, 9, WOOD[3], 2); lineTo(b, 8, 9, 11, 6, WOOD[3]);
        const R = kind === 1 ? MOMIJI : MOSS;
        for (const [cx, cy, rx, ry] of [[6, 7, 5, 3], [13, 8, 5, 2.6], [10, 4, 5, 3]]) ellipse(b, cx, cy, rx, ry, (x, y, dx, dy) => (hash(x, y + seed) > 0.86 && dx * dx + dy * dy > 0.5) ? null : R[clamp((dx + dy * 1.6 < -0.7 ? 5 : dx + dy * 1.6 < 0.3 ? 4 : 2) - (hash(x + seed, y) > 0.75 ? 1 : 0), 1, 5)]);
      }, { cast: { foot: fy, k: 0.45, v: 0.2, max: 14 } });
    }

    function shrub(fx, fy, rx, ry, ramp, seed) {
      return prop('trees', fx, fy, rx * 2 + 3, ry * 2 + 2, ramp, b => {
        const cl = [[rx * 0.6, ry * 1.25, rx * 0.62], [rx * 1.45, ry * 1.3, rx * 0.6], [rx, ry * 0.85, rx * 0.7]];
        for (const [cx, cy, rr] of cl) ellipse(b, cx + 1, cy, rr, Math.min(cy, rr * 0.82), (x, y, dx, dy) => {
          const lit = -(dx + dy * 1.5) + (hash(x + seed, y) - 0.5) * 0.9;
          return ramp[lit > 0.9 ? 5 : lit > 0.2 ? 4 : lit > -0.7 ? 3 : 2];
        });
      }, { cast: { foot: fy, k: 0.5, v: 0.25, max: 9 } });
    }

    // lá rụng nằm sẵn và rêu rải ven đường: một lớp phẳng ngay trên nền
    function litter() {
      const full = cv(W, Hh), r = P.rng(21);
      const b = { dot: (x, y, c, al) => full.dot(x + OX, y + OY, c, al) };
      const leafAt = (x, y, t) => { for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, -1], [1, 1]]) b.dot(x + dx, y + dy, MOMIJI[t]); b.dot(x, y - 1, MOMIJI[Math.min(6, t + 1)]); b.dot(x + 1, y + 2, INK, 0.35); };
      const spots = [[386, 104, 30, 8, 26], [108, 106, 26, 8, 10], [196, 150, 18, 10, 6], [262, 230, 34, 60, 14], [330, 192, 24, 24, 8], [172, 262, 36, 10, 8], [30, 318, 24, 24, 10], [480, 300, 26, 30, 8], [262, 118, 22, 5, 5], [250, 344, 30, 30, 8], [262, -40, 40, 50, 22], [120, -80, 60, 40, 16], [420, -60, 70, 40, 18], [-70, 262, 50, 40, 12], [560, 180, 50, 30, 14], [760, 380, 50, 40, 14], [262, 500, 40, 40, 12], [-80, 120, 60, 30, 12]];
      for (const [x, y, w, h, n] of spots) for (let k = 0; k < n; k++) leafAt(Math.round(x + (r() - 0.5) * w * 2), Math.round(y + (r() - 0.5) * h * 2), 2 + Math.floor(r() * 3));
      for (let k = 0; k < 420; k++) {
        const x = Math.floor(r() * W) - OX, y = 134 + Math.floor(r() * 410), [c, hw] = road(y);
        if (Math.abs(x - c) < hw + DRAIN + 3 || Math.abs(x - stream(y)) < SHW + 6 || Math.hypot((x - POND.x) / POND.rx, (y - POND.y) / POND.ry) < 1.2 || PADDIES.some(([px, py, pw, ph]) => x > px - 4 && x < px + pw + 4 && y > py - 4 && y < py + ph + 4)) continue;
        ellipse(b, x, y, 3 + r() * 2, 1.6, (px, py, dx, dy) => MOSS[dy < -0.2 ? 4 : dx > 0.4 ? 2 : 3]);
        b.dot(x - 1, y - 2, MOSS[5]); b.dot(x + 2, y - 2, MOSS[4]);
      }
      return spr('trees', -OX, -OY, 0.5, full, { flat: true, fixed: true });
    }

    /* ---------- cảnh ngoài làng ---------- */
    function bridge(x0, x1, y) {
      const w = x1 - x0, b = cv(w, 40);
      const arch = i => Math.round(Math.sin(Math.PI * (i + 0.5) / w) * 6);
      for (let i = 0; i < w; i++) {
        const a = arch(i), top = 16 - a;
        for (let j = 0; j < 18; j++) b.dot(i, top + j, WOOD[i % 6 === 5 ? 2 : j < 2 ? 5 : 4]);
        for (let j = 18; j < 22; j++) b.dot(i, top + j, WOOD[j === 18 ? 2 : 1]);
        for (const off of [-9, 9]) { b.dot(i, top + off, TORII[5]); b.dot(i, top + off + 1, TORII[3]); b.dot(i, top + off + 2, TORII[1]); }
      }
      for (let i = 1; i < w - 2; i += 13) for (const off of [-11, 7]) for (let j = 0; j < 12; j++) { const t = 16 - arch(i) + off + j; b.dot(i, t, TORII[j < 2 ? 6 : 4]); b.dot(i + 1, t, TORII[j < 2 ? 5 : 3]); b.dot(i + 2, t, TORII[1]); }
      return spr('props', x0, y - 24, y - 20, sel(b, WOOD), { });
    }
    function kakashi(fx, fy) {
      return prop('props', fx, fy, 21, 30, DRY, b => {
        b.box(10, 8, 2, 22, WOOD[3]); b.box(2, 13, 18, 2, WOOD[4]); b.box(3, 12, 15, 4, INDIGO[3]); b.box(3, 12, 15, 1, INDIGO[5]); b.box(1, 12, 2, 5, DRY[5]); b.box(18, 12, 2, 5, DRY[4]);
        for (let y = 12; y < 22; y++) for (let x = 6; x < 16; x++) b.dot(x, y, INDIGO[x < 9 ? 4 : x < 13 ? 3 : 2]);
        ellipse(b, 11, 8, 4, 4, (x, y, dx) => PAPER[dx < 0 ? 4 : 3]); b.dot(9, 8, INK); b.dot(12, 8, INK);
        for (let x = 3; x < 19; x++) b.dot(x, 4 + (x < 5 || x > 16 ? 1 : 0), DRY[5]);
        ellipse(b, 11, 3, 4, 2, (x, y, dx, dy) => DRY[dy < 0 ? 6 : 4]);
        for (const x of [2, 4, 18, 20]) b.box(x, 15, 1, 3, DRY[5]);
      }, { cast: { foot: fy, k: 0.45, v: 0.2, max: 24 } });
    }
    function sheaf(fx, fy) {
      return prop('props', fx, fy, 17, 19, DRY, b => {
        for (let y = 2; y < 18; y++) { const hw = y < 7 ? 2 + (y - 2) * 0.5 : y < 9 ? 4 : 4 + (y - 9) * 0.45;
          for (let x = Math.round(8 - hw); x <= Math.round(8 + hw); x++) b.dot(x, y, y === 7 || y === 8 ? WOOD[4] : DRY[(x + (y >> 2)) % 3 === 0 ? 3 : x < 8 ? 6 : 4]); }
        for (const x of [5, 8, 11]) b.box(x, 0, 1, 3, DRY[5]);
      }, { cast: { foot: fy, k: 0.45, v: 0.2, max: 16 } });
    }

    function outer(add, foot) {
      // mỗi dáng cây chỉ vẽ vài bản rồi dùng lại: cảnh rộng mà không tốn thêm ảnh
      const copy = (o, x0, y0, x, y) => ({ ...o, x: o.x + x - x0, y: o.y + y - y0, z: y, ...(o.cast ? { cast: { ...o.cast, foot: y } } : {}), ...(o.foot ? { foot: [x, y] } : {}) });
      const BB = [[4, 84, 3], [3, 66, 4], [2, 72, 12], [3, 82, 8]].map(([n, h, seed]) => bamboo(0, 0, n, h, seed));
      const BF = [[4, 56, 21], [4, 52, 22], [4, 48, 41]].map(([n, h, seed]) => bamboo(0, 0, n, h, seed, true));
      const MJ = [{ trunk: 22, width: 4.5, depth: 4, clumpR: [5, 9], seed: 4, lean: -0.25 }, { trunk: 16, width: 3, depth: 3, clumpR: [4.5, 8], seed: 9, lean: 0.2 }, { trunk: 14, width: 3, depth: 3, clumpR: [4, 7], seed: 31, lean: -0.2 }].map(o => momiji(0, 0, o));
      const SB = [[12, 8, MOSS, 2], [9, 6, MOSS, 5], [7, 5, BAMBOO, 8]].map(([rx, ry, ramp, seed]) => [shrub(0, 0, rx, ry, ramp, seed), rx]);
      const tea = shrub(0, 0, 11, 8, MOSS, 71);
      const r = P.rng(303);
      const inVillage = (x, y) => x > -6 && x < VW + 6 && y > -6 && y < VH + 6;
      const wet = (x, y) => Math.abs(x - stream(y)) < SHW + 14 || Math.hypot((x - POND.x) / POND.rx, (y - POND.y) / POND.ry) < 1.3 || PADDIES.some(([px, py, pw, ph]) => x > px - 16 && x < px + pw + 16 && y > py - 8 && y < py + ph + 26);
      const onPath = (x, y) => Math.abs(x - road(Math.max(y, WALL_BOT))[0]) < 56 && y > TERRACE || (y < TERRACE && x > 190 && x < 340);
      const tree = (x, y, far) => {
        x = Math.round(x); y = Math.round(y);
        if (wet(x, y) || onPath(x, y)) return;
        if (r() < 0.2 && !far) add('momiji', copy(MJ[r() * 3 | 0], 0, 0, x, y), foot(x, y, 10, 6));
        else add(far ? 'bamboo_far' : 'bamboo', copy(far ? BF[r() * 3 | 0] : BB[r() * 4 | 0], 0, 0, x, y), foot(x, y, 24, 8));
      };
      // rừng phía bắc: hàng xa mờ rồi hàng gần
      for (const [row, far] of [[-108, 1], [-66, 1], [-22, 1], [18, 1], [-40, 0], [6, 0], [58, 0], [96, 0]])
        for (let x = -OX + 14; x < W - OX - 8; x += 44 + r() * 22) if (!(row > -10 && x > -20 && x < VW + 20)) tree(x + r() * 8, row + r() * 14, far);
      for (const [x, y] of [[40, -30], [140, -66], [396, -84], [470, -24], [560, 40], [-60, 34], [-250, 52], [700, 60], [790, 24], [110, 4], [420, 8]]) if (!wet(x, y)) add('momiji', copy(MJ[r() * 3 | 0], 0, 0, x, y), foot(x, y, 10, 6));
      // rìa tây và đông, rìa nam
      for (let y = 140; y < Hh - OY; y += 30 + r() * 14) { tree(-OX + 10 + r() * 6, y, 0); tree(W - OX - 14 - r() * 8, y + 12, 0); if (r() < 0.6) tree(W - OX - 52 - r() * 14, y + 26, 0); }
      for (let x = -OX + 30; x < W - OX - 20; x += 40 + r() * 30) tree(x, 536 + r() * 14, 0);
      // cụm phong giữa làng và cảnh ngoài
      for (const [x, y] of [[-70, 172], [-46, 214], [-86, 334], [-40, 372], [562, 156], [604, 182], [790, 160], [548, 372], [766, 410], [96, 408], [430, 412], [-176, 428], [520, 108], [-230, 132]]) if (!wet(x, y)) add('momiji', copy(MJ[r() * 3 | 0], 0, 0, x, y), foot(x, y, 10, 6));
      // bụi thấp
      for (let k = 0; k < 190; k++) {
        const x = Math.round(r() * W - OX), y = Math.round(134 + r() * 410);
        if (inVillage(x, y) || wet(x, y) || onPath(x, y)) continue;
        const [sb, rx] = SB[r() * 3 | 0];
        add('shrub', copy(sb, 0, 0, x, y), foot(x, y, rx * 2, 6));
      }
      // vườn trà thành luống ở đông nam
      for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { const x = 586 + i * 21 + row * 4, y = 366 + row * 24; add('tea', copy(tea, 0, 0, x, y), foot(x, y, 22, 6)); }
      // cổng torii nối nhau theo đường mòn lên rừng
      const gate = torii();
      for (const [x, base] of [[276, 22], [246, -58]]) {
        add('torii', { ...gate, x: gate.x + x - 260, y: gate.y + base - 106, z: base }, [x - 29, base - 4, 14, 6], [x + 15, base - 4, 14, 6]);
      }
      // cầu, thác, đèn đá, hàng rào, người rơm, bó lúa
      add('bridge', bridge(stream(BRIDGE) - 34, stream(BRIDGE) + 34, BRIDGE));
      for (const [x, y] of [[-112, 238], [-192, 280], [560, 248], [582, 306], [786, 250], [216, 430], [306, 478], [236, -12], [292, -100]]) add('toro', toro(x, y), foot(x, y, 13, 6));
      for (const [x, y, w] of [[-106, 410, 88], [2, 424, 150], [540, 432, 120], [676, 432, 112], [-300, 140, 100]]) add('fence', takegaki(x, y, w, 16), [x, y - 6, w, 7]);
      for (const [x, y] of [[-250, 250], [80, 492], [724, 486]]) add('kakashi', kakashi(x, y), foot(x, y, 4, 4));
      for (const [x, y] of [[-190, 168], [-188, 180], [-190, 332], [-24, 452], [-20, 468], [170, 458], [178, 474], [798, 466], [526, 462]]) add('sheaf', sheaf(x, y), foot(x, y, 14, 6));
    }

    // vật vẽ theo toạ độ làng → toạ độ thế giới
    function shift(o) {
      o.x += OX; o.y += OY;
      if (!o.fixed) o.z += OY;
      const at = p => (p ? [p[0] + OX, p[1] + OY, ...p.slice(2)] : p);
      for (const k of ['foot', 'glow', 'door', 'steam', 'clack']) if (o[k]) o[k] = at(o[k]);
      if (o.cast) o.cast = { ...o.cast, foot: o.cast.foot + OY };
      if (o.rect) o.rect = { ...o.rect, x0: o.rect.x0 + OX, x1: o.rect.x1 + OX, y0: o.rect.y0 + OY, y1: o.rect.y1 + OY };
      if (o.house) o.house = { ...o.house, x: o.house.x + OX, y: o.house.y + OY, vent: at(o.house.vent) };
      o.solid = o.solid.map(at);
    }

    /* ---------- dựng cảnh ---------- */
    function create() {
      const G = ground();
      const obj = [], h = HOUSES;
      // add(tên asset, vật, hộp va chạm [x, y, w, h] theo toạ độ màn) — tên và va chạm dùng cho bộ xuất asset
      const add = (key, o, ...solid) => { obj.push(Object.assign(o, { key, solid })); return o; };
      const foot = (x, y, w, d) => [Math.round(x - w / 2), y - d + 1, w, d];

      // kiến trúc: tường đất dài bên trái, hàng rào tre bên phải và lối giữa
      add('wall_terrace', terraceWall(), [-OX, TERRACE, STAIR[0] + OX, WALL_BOT - TERRACE], [STAIR[1], TERRACE, W - OX - STAIR[1], WALL_BOT - TERRACE]);
      add('stairs', stairs(), [STAIR[0] - 4, TERRACE - 2, 5, WALL_BOT - TERRACE + 2], [STAIR[1] - 1, TERRACE - 2, 5, WALL_BOT - TERRACE + 2]);
      add('torii', torii(), [231, 102, 14, 6], [275, 102, 14, 6]);
      add('hokora', hokora(342, 101), foot(342, 101, 28, 10));
      add('wall_dobei', { ...dobei(48, 106, 158, 30), id: 'dobei' }, [48, 98, 158, 9]);
      for (const [x, y, w, hh] of [[376, 106, 100, 18], [0, 272, 32, 17]]) add('fence', takegaki(x, y, w, hh), [x, y - 6, w, 7]);
      for (const o of houses()) obj.push(o);

      // tre nền (tối, lẫn vào không khí) rồi tre trước
      for (const [x, y, n, hh, seed, far] of [[30, 66, 4, 56, 21, 1], [78, 60, 4, 52, 22, 1], [126, 58, 4, 50, 23, 1], [172, 56, 4, 48, 41, 1], [216, 54, 4, 46, 31, 1], [304, 54, 4, 46, 25, 1], [350, 58, 4, 50, 26, 1], [446, 62, 4, 54, 24, 1], [492, 66, 4, 58, 27, 1],
        [14, 98, 4, 84, 3], [52, 80, 2, 68, 9], [160, 74, 3, 66, 4], [214, 82, 2, 72, 12], [306, 78, 2, 70, 15], [470, 96, 3, 82, 8], [506, 104, 2, 88, 10], [12, 214, 2, 64, 33], [500, 212, 3, 70, 34]])
        add(far ? 'bamboo_far' : 'bamboo', bamboo(x, y, n, hh, seed, !!far), foot(x, y, 24, 8));
      for (const [x, y, o] of [[406, 90, { trunk: 24, width: 5, depth: 4, clumpR: [5, 9], seed: 4, lean: -0.3 }], [108, 82, { trunk: 18, width: 3.5, depth: 3, clumpR: [4.5, 8], seed: 11, lean: 0.1 }],
        [492, 104, { trunk: 14, width: 3, depth: 3, clumpR: [4, 7], seed: 23, lean: -0.2 }], [14, 324, { trunk: 16, width: 3, depth: 3, clumpR: [4, 7], seed: 9, lean: 0.25 }], [502, 302, { trunk: 14, width: 3, depth: 3, clumpR: [4, 7], seed: 31, lean: -0.25 }]])
        add('momiji', momiji(x, y, o), foot(x, y, 10, 6));
      add('litter', litter());
      for (const [x, y, rx, ry, ramp, seed] of [[12, 108, 11, 8, MOSS, 2], [36, 108, 8, 5, MOSS, 5], [218, 105, 7, 5, BAMBOO, 8], [308, 104, 6, 4, MOSS, 6], [368, 106, 9, 6, MOSS, 13], [492, 142, 12, 8, MOSS, 17],
        [36, 152, 9, 7, MOSS, 19], [482, 174, 10, 7, MOSS, 29], [466, 146, 8, 6, MOSS, 35], [506, 266, 9, 7, MOSS, 37], [8, 248, 8, 6, MOSS, 39], [10, 376, 10, 7, MOSS, 43], [160, 142, 7, 5, BAMBOO, 47], [346, 142, 8, 5, MOSS, 51], [506, 378, 9, 6, MOSS, 53], [154, 330, 8, 5, MOSS, 57], [332, 162, 6, 4, BAMBOO, 59]])
        add('shrub', shrub(x, y, rx, ry, ramp, seed), foot(x, y, rx * 2, 6));
      for (const [x, y, kind, seed] of [[184, 156, 0, 3], [406, 272, 1, 9], [152, 378, 1, 8], [470, 376, 0, 14], [188, 270, 0, 5]])
        add('bonsai', bonsai(x, y, kind, seed), foot(x, y, 12, 6));

      // đạo cụ
      for (const [x, y] of [[204, 152], [311, 152], [340, 273], [196, 330]]) add('toro', toro(x, y), foot(x, y, 13, 6));
      add('tsukubai', tsukubai(170, 208), foot(170, 208, 22, 10));
      add('shishi', shishi(190, 238), foot(190, 238, 22, 6));
      add('noren_soba', noren(h.soba.x + 34, h.soba.base - 27, 32, h.soba.base + 0.1, 0, 'ring'));
      add('noren_tea', noren(h.tea.x + 9, h.tea.base - 30, 70, h.tea.base + 0.1, 1.7, 'diamond', 8, 5));
      add('noren_inn', noren(h.inn.x + 30, h.inn.base - 27, 26, h.inn.base + 0.1, 3.1, 'ring'));
      add('noren_shop', noren(h.shop.x + 7, h.shop.base - 29, 34, h.shop.base + 0.1, 4.4, 'diamond', 8, 4));
      for (const [id, dx, ph, up] of [['soba', 0, 0], ['soba', h.soba.w, 1.4], ['tea', 0, 2.2], ['tea', h.tea.w, 3.0], ['inn', 0, 4.1, 25], ['inn', h.inn.w, 5.0, 25], ['shop', 0, 0.8]])
        add('chochin', chochin(h[id].x + dx, h[id].base - (up || h[id].wall - 9), h[id].base + 0.2, ph));
      for (const [key, x, y, chars, legs] of [['board_soba', 160, 252, ['so', 'ba'], 6], ['board_cha', 468, 242, ['cha'], 10], ['board_yado', 142, 374, ['yado'], 10]])
        add(key, board(x, y, chars, legs), foot(x, y, 17, 4));
      add('wagasa', wagasa(312, 242, 188, 236), foot(312, 243, 6, 5));
      add('bench', bench(332, 246), foot(332, 246, 36, 8));
      for (const x of [66, 128]) add('stool', stool(x, 252), foot(x, 252, 24, 6));
      for (const [x, y] of [[22, 230], [38, 240], [492, 228], [494, 244], [498, 356]]) add('sake', sake(x, y), foot(x, y, 14, 8));
      for (const [x, y] of [[22, 248], [494, 372], [306, 368], [307, 357]]) add('crate', crate(x, y), foot(x, y, 14, 9));
      add('andon', andon(196, 352, 2.5), foot(196, 352, 11, 5));
      add('andon', andon(338, 178, 0.7), foot(338, 178, 11, 5));
      add('vending', vending(406, 366), foot(406, 366, 18, 10));
      add('bicycle', bicycle(354, 378), foot(354, 378, 30, 6));
      outer(add, foot);
      // nước chắn đường: suối theo từng khúc (chừa mặt cầu), hồ theo từng dải
      const water = [];
      for (let y = WALL_BOT; y < Hh - OY; y += 8) if (y + 8 <= BRIDGE - 10 || y >= BRIDGE + 8) water.push([stream(y + 4) - SHW, y, SHW * 2, y + 8 > BRIDGE - 10 && y < BRIDGE - 10 ? BRIDGE - 10 - y : 8]);
      for (let y = -OY; y < TERRACE; y += 8) water.push([stream(y + 4) - SHW, y, SHW * 2, 8]);
      for (let y = POND.y - POND.ry; y < POND.y + POND.ry; y += 9) { const k = Math.sqrt(Math.max(0, 1 - ((y + 4.5 - POND.y) / POND.ry) ** 2)); water.push([Math.round(POND.x - POND.rx * k), y, Math.round(POND.rx * 2 * k), 9]); }
      water.push(...PADDIES.map(([x, y, w, h]) => [x, y, w, h]));
      obj.find(o => o.key === 'wall_terrace').solid.push(...water);
      obj.forEach(shift);
      return new Scene(G, obj);
    }

    /* ---------- ghép khung ---------- */
    const SHADOW = [18, 12, 46];
    function paintShadow(mask, o) {
      const set = (x, y, v) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < Hh && mask[y * W + x] < v) mask[y * W + x] = v; };
      if (o.rect) {
        const s = o.rect;
        for (let k = 0; k <= 1.001; k += 1 / Math.max(s.dx, s.dy)) {
          const ox = s.dx * k, oy = s.dy * k;
          if (s.round) {
            const cx = (s.x0 + s.x1) / 2 + ox, cy = (s.y0 + s.y1) / 2 + oy, rx = (s.x1 - s.x0) / 2, ry = (s.y1 - s.y0) / 2 + 1;
            for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) set(x, y, 1);
          } else for (let y = s.y0 + oy; y <= s.y1 + oy; y++) for (let x = s.x0 + ox; x <= s.x1 + ox; x++) set(x, y, 1);
        }
      }
      if (o.cast) {
        const { foot, max } = o.cast, k = o.cast.k * 1.6, v = o.cast.v * 1.6, b = o.buf;
        for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) {
          if (b.px[j * b.w + i] >>> 24 < 200) continue;
          const wx = o.x + i, h = foot - (o.y + j);
          if (h < 0 || h > max) continue;
          set(wx + h * k, foot + h * v, 1); set(wx + h * k + 1, foot + h * v, 1); set(wx + h * k, foot + h * v + 1, 1);
        }
        for (let i = 0; i < b.w; i++) {        // bóng tiếp đất ngay chân
          const j = foot - o.y;
          if (j >= 0 && j < b.h && b.px[j * b.w + i] >>> 24) { set(o.x + i + 1, foot + 1, 1); set(o.x + i + 2, foot + 1, 1); }
        }
      }
    }

    class Scene {
      constructor(G, obj) {
        this.G = G;
        this.obj = obj.sort((a, b) => a.z - b.z);
        this.smokeVent = new P.Smoke({ height: 34, width: 2, warp: 20, swayAmp: 6, speed: 1.5, dither: 0.25, cols: [[120, 112, 140], [146, 138, 160], [172, 164, 180], [196, 188, 196], [216, 210, 208], [234, 228, 214]] });
        this.smokeTea = new P.Smoke({ height: 15, width: 1.2, warp: 9, swayAmp: 3, speed: 1.2, dither: 0.25, alpha: [0.1, 0.18, 0.28, 0.4, 0.52, 0.62], cols: [[150, 142, 164], [172, 164, 180], [192, 186, 196], [212, 206, 208], [230, 224, 214], [244, 238, 222]] });
        this.cache = {};
        this.leaves = this.makeLeaves();
      }

      makeLeaves() {
        const r = P.rng(77);
        // [x, y] rời tán -> [x, y] đáp đất
        const paths = [[372, 60, 300, 190], [390, 70, 334, 166], [408, 50, 316, 232], [424, 66, 356, 134], [368, 44, 288, 126], [438, 56, 342, 206], [380, 72, 296, 150], [452, 70, 420, 132],
          [112, 50, 150, 134], [128, 60, 192, 172], [96, 44, 134, 122], [136, 54, 224, 162], [24, 292, 62, 374], [20, 286, 32, 382], [494, 274, 452, 382]];
        return paths.map(([x, y, lx, land], i) => {
          const v = 15 + r() * 4, fall = (land - y) / v;
          return { x: x + OX, y: y + OY, land: land + OY, v, drift: (lx - x) / fall, off: (i * 5.3) % LOOP, ph: r() * TAU, sway: 4 + r() * 4, tone: 3 + Math.floor(r() * 3) };
        });
      }

      drawLeaves(f, t) {
        const shapes = [
          [[0, 0], [1, 0], [-1, 0], [0, -1], [-1, 1], [1, 1]],
          [[0, 0], [1, -1], [-1, 1], [0, -1], [1, 0]],
          [[0, 0], [1, 0], [-1, 0], [0, 1]],
        ];
        for (const l of this.leaves) {
          const tt = (t + l.off) % LOOP, fall = (l.land - l.y) / l.v;
          let x, y, s, a = 1;
          if (tt < fall) {
            const sw = Math.sin(TAU * tt / 2.4 + l.ph);
            x = l.x + sw * l.sway + tt * l.drift; y = l.y + tt * l.v - Math.abs(sw) * 2;
            s = shapes[Math.abs(Math.floor(tt * 2.5 + l.ph)) % 3];
            if (tt < 0.4) a = tt / 0.4;
          } else {
            x = l.x + Math.sin(TAU * fall / 2.4 + l.ph) * l.sway + fall * l.drift; y = l.land - Math.abs(Math.sin(TAU * fall / 2.4 + l.ph)) * 2;
            s = shapes[2];
            a = 1 - clamp((tt - fall - 0.6) / 0.8, 0, 1);
          }
          if (a <= 0) continue;
          s.forEach(([dx, dy], i) => f.dot(Math.round(x) + dx, Math.round(y) + dy, MOMIJI[i === 0 ? l.tone + 1 : i > 3 ? l.tone - 1 : l.tone], a));
          f.dot(Math.round(x), Math.round(y) + 2, MOMIJI[0], a * 0.8);
        }
      }

      // ngả sang chiều tà: mọi thứ dịu và lạnh đi, riêng giấy sáng đèn và lửa đèn giữ nguyên
      dusk(f) {
        for (let i = 0; i < f.px.length; i++) {
          const c = f.px[i];
          if (!(c >>> 24) || EMIT.has(c)) continue;
          f.px[i] = ((c & 0xff000000) | (Math.round(((c >>> 16) & 255) * 0.94) << 16) | (Math.round(((c >>> 8) & 255) * 0.84) << 8) | Math.round((c & 255) * 0.86)) >>> 0;
        }
      }

      // quầng sáng cộng màu ấm theo dải phẳng (không dither lên gỗ và ngói)
      drawGlow(f, x, y, R, str, t, ph) {
        const flick = 1 + 0.1 * Math.sin(TAU * t / 1.5 + ph) + 0.06 * Math.sin(TAU * t / 0.5 + ph * 3);
        const al = [0, 0.08, 0.17, 0.28, 0.42];
        x = Math.round(x); y = Math.round(y);
        const rad = R * (0.96 + 0.04 * flick), ri = Math.ceil(rad);
        for (let j = -ri; j <= ri; j++) for (let i = -ri; i <= ri; i++) {
          const d = Math.hypot(i, j * 1.15) / rad, X = x + i, Y = y + j;
          if (d >= 1 || X < 0 || Y < 0 || X >= W || Y >= Hh) continue;
          const a = al[Math.min(4, Math.floor((1 - d) * 5))] * str * flick;
          if (!a) continue;
          const c = f.px[Y * W + X];
          if (c >>> 24 < 200) { f.dot(X, Y, LAMP[3], a * 0.7); continue; }
          const lift = (v, k) => Math.min(255, Math.round(v + (255 - v) * a * k));
          f.px[Y * W + X] = (0xff000000 | (lift((c >>> 16) & 255, 0.12) << 16) | (lift((c >>> 8) & 255, 0.55) << 8) | lift(c & 255, 0.95)) >>> 0;
        }
      }

      drawFx(f, t) {
        this.drawLeaves(f, t);
        this.dusk(f);
        for (const o of this.obj) if (o.glow) { const [x, y, R, s, ph] = o.glow; this.drawGlow(f, x, y, R * 1.4, s, t, ph || x); }
        WINDOWS.forEach(([x, y, R], i) => this.drawGlow(f, x + OX, y + OY, R, 0.55, t, i * 1.7));
        const v = this.obj.find(o => o.id === 'soba').house.vent;
        this.smokeVent.draw(f, v[0], v[1], t * 0.55);
        const tea = this.obj.find(o => o.steam).steam;
        this.smokeTea.draw(f, tea[0], tea[1] + 4, t * 0.5 + 3);
        // tiếng "cốc" của shishi-odoshi
        const u = t % SHISHI_T, c = this.obj.find(o => o.clack).clack;
        if (u > 5.12 && u < 5.55) {
          const k = (u - 5.12) / 0.43, d = 3 + Math.round(k * 4), a = 1 - k;
          for (const [dx, dy] of [[-1, -1], [-1.4, 0.1], [-0.3, -1.4]]) for (let s = 0; s < 3; s++) f.dot(c[0] + dx * (d + s), c[1] + dy * (d + s), CREAM[4], a);
        }
      }

      shadowMask(vis) {
        const mask = new Float32Array(W * Hh);
        for (const o of this.obj) if (vis[o.layer]) paintShadow(mask, o);
        // mép bóng: một dải nhạt hơn bao quanh
        const core = mask.slice();
        for (let y = 1; y < Hh - 1; y++) for (let x = 1; x < W - 1; x++) {
          const i = y * W + x;
          if (!core[i] && (core[i - 1] || core[i + 1] || core[i - W] || core[i + W])) mask[i] = 0.5;
        }
        return mask;
      }

      /** vis: { ground, buildings, props, trees, fx } ; t: giây */
      frame(vis, t) {
        const key = ['ground', 'buildings', 'props', 'trees'].map(k => +!!vis[k]).join('');
        let back = this.cache[key];
        if (!back) {
          back = cv(W, Hh);
          if (vis.ground) back.px.set(this.G.px);
          const mask = this.shadowMask(vis);
          for (let i = 0; i < mask.length; i++) if (mask[i]) {
            const x = i % W, y = (i / W) | 0;
            back.dot(x, y, SHADOW, (vis.ground ? 0.66 : 0.38) * mask[i]);
          }
          this.cache[key] = back;
        }
        const f = cv(W, Hh);
        f.px.set(back.px);
        for (const o of this.obj) if (vis[o.layer]) comp(f, o.anim ? o.anim(t) : o.buf, o.x, o.y);
        if (vis.fx) this.drawFx(f, t);
        return f;
      }
    }

    // thác và dòng sông cho bộ xuất: dùng chung hiệu ứng với sông trại
    const fall = { x: stream(TERRACE + 10) + OX, y: TERRACE + OY - 5, len: 34 };
    const riverRows = Array.from({ length: Hh / 8 }, (_, i) => { const y = i * 8 - OY + 4, c = stream(y) + OX; return [c - SHW, c + SHW]; });
    const riverCuts = [[BRIDGE - 30 + OY, BRIDGE + 22 + OY], [TERRACE - 12 + OY, TERRACE + 56 + OY]];
    return { waterLayer, fall, riverRows, riverCuts, W, H: Hh, OX, OY, FPS, LOOP, create, WINDOWS: WINDOWS.map(([x, y, r]) => [x + OX, y + OY, r]), SHADOW, SHISHI_T, MOMIJI, CREAM };
  }
  if (typeof module !== 'undefined') module.exports = make;
  else root.JP_SCENE = make;
})(typeof globalThis !== 'undefined' ? globalThis : this);
