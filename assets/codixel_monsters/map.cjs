"use strict";
// Map phiêu lưu nhìn chếch từ trên (cùng góc nhìn Trại Chẻo): 3 tầng riêng, mỗi tầng 1152x720.
// Tầng 1 nghĩa địa, tầng 2 hầm mộ dưới đất, tầng 3 phế tích tro.
// Chỉ vẽ mặt trên và mặt trước, sáng từ trên-trái, mỗi vật xếp lớp theo điểm chân. Chạy trong Node và trình duyệt.
(function (root) {
  const node = typeof module !== "undefined";
  const P = node ? require(process.env.HOME + "/.claude/skills/codixel/core/pixel.js") : root.P;
  const M = node ? require("./monsters.cjs") : root.Monsters;
  const hex = (s) => P.col(M.internals.hex(s));
  const C = (list) => list.split(" ").map((s) => hex("#" + s));
  const W = 1152, H = 720;

  const R = {
    soil: C("151a26 1c2530 243035 2d3b3a 394a3f"),
    moss: C("17292c 1f3b36 2b4d3d 3f6344 66824e"),
    path: C("241a2a 33252f 473339 5c4642 75594c"),
    flag: C("17152a 24213a 312d48 403b59 56507a"),
    ash: C("332e3b 443f4a 56515a 68636a 837d7c"),
    stone: C("1b1931 302d4a 46425f 605b76 87819a"),
    ruin: C("2a2532 453f48 605859 7b726c a39a8b"),
    bone: C("1b1331 4a4068 75718a ada28c d9ca97"),
    iron: C("141831 303b5a 57688c 8b9eb0 bdccc5"),
    wood: C("1a1025 2e1f2e 45303a 5f4446 7d5c52"),
    pine: C("0f1d2b 152a37 1d3a43 28494a"),
    red: C("1f0c25 46112f 731b35 a22e39 c4503f"),
  };

  const buf = (w, h) => new P.Buf(w, h);
  const hash = (a, b) => P.hash(a, b, 7);
  const mix = (dst, x, y, col, a) => {
    if (x < 0 || y < 0 || x >= dst.w || y >= dst.h) return;
    const i = y * dst.w + x, p = dst.px[i];
    if (a >= 1) { dst.px[i] = col; return; }
    dst.px[i] = P.col(P.mix([p & 255, (p >> 8) & 255, (p >> 16) & 255], [col & 255, (col >> 8) & 255, (col >> 16) & 255], a));
  };
  const ellipse = (b, cx, cy, rx, ry, col, a = 1) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1) mix(b, x, y, col, a);
  };
  const SHADOW = hex("#1e2850");

  // ---------- hỗ trợ nền ----------
  const segDist = (px, py, ax, ay, bx, by) => {
    const dx = bx - ax, dy = by - ay, t = P.clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy));
    return Math.hypot(px - ax - dx * t, py - ay - dy * t);
  };
  const distTo = (paths, x, y) => {
    let d = 1e9;
    for (const p of paths) for (let i = 1; i < p.length; i++) d = Math.min(d, segDist(x, y, p[i - 1][0], p[i - 1][1], p[i][0], p[i][1]));
    return d;
  };
  const wob = (x, y, s) => (P.fbm(x / 26, y / 26, 3, s) - 0.5) * 2;
  // đá lát: ô cw x ch, mạch tối, mép trên-trái sáng
  const flags = (x, y, cw, ch, S) => {
    const row = Math.floor(y / ch), off = (row % 2) * (cw >> 1), col = Math.floor((x + off) / cw), lx = (x + off) % cw, ly = y % ch;
    let i = hash(col, row) < 0.3 ? 1 : 2;
    if (lx === 0 || ly === 0) i = 0;
    else if (ly === 1 || lx === 1) i++;
    return [S[i], i];
  };
  const eachPixel = (fn) => {
    const b = buf(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) b.pset(x, y, fn(x, y));
    return b;
  };
  // sỏi, túm cỏ, xương vụn (cụm >= 2px)
  function litter(b, seed, count, ok, grass, pebble) {
    const rnd = P.rng(seed);
    for (let k = 0; k < count; k++) {
      const x = (rnd() * W) | 0, y = (rnd() * H) | 0, kind = rnd();
      if (!ok(x, y)) continue;
      if (kind < (grass ? 0.3 : 0.985)) {
        const w = 2 + (kind > 0.6);
        b.rect(x, y, x + w, y + 1, pebble[4]);
        b.rect(x, y + 1, x + w, y + 2, pebble[0]);
      } else if (kind < 0.985) {
        b.rect(x, y - 2, x + 1, y + 1, grass[3]);
        b.rect(x + 2, y - 1, x + 3, y + 1, grass[3]);
        b.pset(x + 1, y, grass[4]);
        b.rect(x, y + 1, x + 3, y + 2, grass[0]);
      } else {
        b.line(x, y, x + 4, y + (kind > 0.993 ? 2 : -2), R.bone[2]);
        b.rect(x - 1, y - 1, x + 1, y + 1, R.bone[3]);
      }
    }
  }
  function ritual(b, x, y) {
    for (let a = 0; a < 6.29; a += 0.015)
      for (const [rx, col] of [[46, "#4a4068"], [36, "#2e6c78"]]) b.pset(Math.round(x + Math.cos(a) * rx), Math.round(y + Math.sin(a) * rx * 0.6), hex(col));
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * 6.283 + 0.4;
      b.rect(Math.round(x + Math.cos(a) * 41) - 1, Math.round(y + Math.sin(a) * 25) - 2, Math.round(x + Math.cos(a) * 41) + 1, Math.round(y + Math.sin(a) * 25) + 2, hex("#2fdccb"));
    }
  }
  // cầu thang: xuống = hố tối dần về bắc; lên = bậc sáng dần về nam
  function stairs(b, cx, y, w, down) {
    b.rect(cx - w / 2 - 4, y - 4, cx + w / 2 + 4, y + 34, R.stone[3]);
    b.rect(cx - w / 2 - 4, y - 4, cx + w / 2 + 4, y - 3, R.stone[4]);
    for (let k = 0; k < 5; k++) {
      const sy = y + k * 6, lv = down ? Math.max(0, k - 1) : 4 - Math.floor(k / 2);
      b.rect(cx - w / 2, sy, cx + w / 2, sy + 6, down && k === 0 ? hex("#06050d") : R.stone[Math.min(3, lv)]);
      b.rect(cx - w / 2, sy + 5, cx + w / 2, sy + 6, R.stone[0]);
      if (!down) b.rect(cx - w / 2, sy, cx + w / 2, sy + 1, R.stone[4]);
    }
  }
  // ---------- vật (mỗi vật một ảnh, điểm chân giữa đáy) ----------
  function sprite(w, h, ramp, draw) {
    const c = buf(w, h);
    draw(c, w, h);
    return ramp ? P.selout(c, ramp[1], ramp[0]) : c;
  }
  // khối hộp: mặt trên (sâu d) + mặt trước (cao h)
  function box(c, x, y, w, d, h, S, brick) {
    c.rect(x, y, x + w, y + d, S[3]);
    c.rect(x, y, x + w, y + 1, S[4]);
    c.rect(x, y, x + 1, y + d, S[4]);
    c.rect(x, y + d, x + w, y + d + h, S[2]);
    c.rect(x, y + d, x + w, y + d + 1, S[0]);
    c.rect(x + w - 2, y + d, x + w, y + d + h, S[1]);
    c.rect(x, y + d + h - 2, x + w, y + d + h, S[1]);
    if (brick)
      for (let j = y + d + 8; j < y + d + h; j += 8) {
        c.rect(x, j, x + w, j + 1, S[0]);
        for (let i = x + ((j / 8) % 2 ? 6 : 14); i < x + w; i += 16) c.rect(i, j - 7, i + 1, j, S[0]);
      }
  }
  const skullAt = (c, x, y) =>
    ["..4444.", ".444443", "4400403", "4400403", ".33333.", ".2.2.2."].forEach((row, j) =>
      [...row].forEach((ch, i) => ch !== "." && c.pset(x + i, y + j, R.bone[+ch])));

  const grave = (kind) =>
    sprite(16, 24, R.stone, (c) => {
      const S = R.stone;
      if (kind === 0) {
        ellipse(c, 7.5, 8, 6.5, 6, S[3]);
        c.rect(1, 8, 15, 12, S[3]);
        ellipse(c, 7.5, 10, 6.5, 6, S[2]);
        c.rect(1, 10, 15, 22, S[2]);
        c.rect(4, 12, 12, 13, S[0]);
        c.rect(5, 15, 11, 16, S[0]);
        c.rect(1, 20, 15, 22, S[1]);
      } else if (kind === 1) {
        box(c, 5, 1, 6, 3, 18, S);
        box(c, 1, 6, 14, 3, 4, S);
      } else {
        box(c, 1, 9, 14, 8, 5, S);
        c.rect(7, 10, 9, 16, S[1]);
        c.rect(4, 12, 12, 14, S[1]);
      }
      ellipse(c, 3, 21, 2, 1, R.moss[3]);
    });

  function deadTree(seed, ash) {
    const S = ash ? R.ruin : R.wood, rnd = P.rng(seed);
    return sprite(66, 84, S, (c) => {
      const limb = (x, y, ang, len, w, depth) => {
        const x1 = x + Math.cos(ang) * len, y1 = y + Math.sin(ang) * len;
        c.line(x, y, x1, y1, S[2], w);
        c.line(x, y, x1, y1, S[3]);
        if (depth) {
          limb(x1, y1, ang - 0.5 - rnd() * 0.4, len * 0.7, Math.max(1, w - 1), depth - 1);
          limb(x1, y1, ang + 0.4 + rnd() * 0.5, len * 0.66, Math.max(1, w - 1), depth - 1);
        }
      };
      limb(33, 81, -1.57 + (rnd() - 0.5) * 0.2, 30, 7, 3);
      c.rect(27, 79, 40, 82, S[2]);
      c.line(27, 82, 32, 76, S[2], 3);
      c.line(40, 82, 35, 76, S[1], 3);
    });
  }
  const pine = (h, rx) =>
    sprite(rx * 2 + 12, h + 8, null, (c) => P.conifer(c, { x: rx + 6, base: h + 6, h, rx, cols: R.pine, bark: C("171120 241a2a") }));

  const fenceH = sprite(16, 20, R.iron, (c) => {
    c.rect(0, 7, 16, 8, R.iron[2]);
    c.rect(0, 15, 16, 16, R.iron[1]);
    for (let x = 1; x < 16; x += 5) {
      c.rect(x, 3, x + 1, 19, R.iron[2]);
      c.pset(x, 2, R.iron[3]);
    }
  });
  // rào chạy dọc: nhìn từ trên thấy thanh ngang chạy dọc và các đầu cọc nối nhau
  const fenceV = sprite(8, 36, R.iron, (c) => {
    c.rect(3, 6, 5, 34, R.iron[1]);
    c.rect(3, 6, 4, 34, R.iron[2]);
    for (let y = 2; y < 30; y += 9) {
      c.rect(2, y, 6, y + 3, R.iron[3]);
      c.rect(2, y + 3, 6, y + 8, R.iron[2]);
      c.rect(5, y + 3, 6, y + 8, R.iron[1]);
    }
  });
  const gatePost = sprite(12, 34, R.stone, (c) => {
    box(c, 1, 9, 10, 6, 18, R.stone);
    skullAt(c, 3, 4);
  });
  // tường đổ: hai đoạn cao thấp, mép trên sứt
  const ruinWall = (w, seed) =>
    sprite(w, 36, R.ruin, (c) => {
      const rnd = P.rng(seed);
      for (let x = 0; x < w; x += 9) {
        const h = x < w * 0.45 ? 20 + ((rnd() * 6) | 0) : 7 + ((rnd() * 9) | 0);
        box(c, x, 36 - h - 7, Math.min(9, w - x), 7, h, R.ruin);
        for (let y = 36 - h + 7; y < 36; y += 7) c.rect(x, y, Math.min(w, x + 9), y + 1, R.ruin[0]);
        c.rect(x + (seed % 2 ? 4 : 5), 36 - h, x + (seed % 2 ? 5 : 6), 36 - h + 7, R.ruin[0]);
      }
    });
  const pillar = (h, broken) =>
    sprite(18, h + 10, R.ruin, (c) => {
      const S = R.ruin, base = h + 6;
      ellipse(c, 8.5, base, 8, 3, S[2]);
      c.rect(3, 6, 15, base, S[2]);
      c.rect(3, 6, 6, base, S[3]);
      c.rect(12, 6, 15, base, S[1]);
      for (let y = base - 11; y > 8; y -= 11) c.rect(3, y, 15, y + 1, S[0]);
      if (broken) {
        for (let x = 3; x < 15; x++) {
          const t = (hash(x, h) * 6) | 0;
          for (let y = 3; y < 6 + t; y++) c.px[y * c.w + x] = y < 6 ? 0 : S[x < 6 ? 4 : 3];
        }
      } else {
        ellipse(c, 8.5, 6, 8, 4, S[4]);
        ellipse(c, 9, 7, 5, 2, S[3]);
      }
    });
  const rubble = (seed) =>
    sprite(30, 18, R.ruin, (c) => {
      const rnd = P.rng(seed);
      for (const [x, y, w] of [[2, 6, 12], [13, 3, 11], [9, 9, 10], [19, 10, 9]]) box(c, x, y, w - ((rnd() * 3) | 0), 4, 4, R.ruin);
    });
  const bonePile = (seed) =>
    sprite(30, 20, R.bone, (c) => {
      const rnd = P.rng(seed);
      for (let i = 0; i < 9; i++) {
        const x = 3 + ((rnd() * 20) | 0), y = 9 + ((rnd() * 8) | 0);
        c.line(x, y, x + 6, y + ((rnd() * 5) | 0) - 2, R.bone[2 + (i % 2)]);
        c.rect(x - 1, y - 1, x + 1, y + 1, R.bone[3]);
      }
      skullAt(c, 5, 8); skullAt(c, 15, 11); skullAt(c, 11, 3);
    });
  const wall = (w) => sprite(w, 38, R.stone, (c) => box(c, 0, 0, w, 10, 28, R.stone, true));

  // nhà mộ: mái dốc chữ A nhìn từ trước, tường đá, cửa vòm tối
  const crypt = sprite(124, 108, R.stone, (c) => {
    const S = R.stone;
    box(c, 8, 34, 108, 12, 62, S, true);
    for (let y = 2; y < 46; y++) {
      const half = Math.min(60, 8 + y * 1.6) | 0;
      c.rect(62 - half, y, 62 + half, y + 1, R.flag[y % 6 === 0 ? 1 : 3]);
      c.rect(62, y, 62 + half, y + 1, R.flag[y % 6 === 0 ? 0 : 2]);
      c.rect(62 - half, y, 62 - half + 3, y + 1, R.flag[4]);
    }
    c.rect(2, 46, 122, 50, S[4]);
    c.rect(2, 50, 122, 52, S[0]);
    c.rect(60, 2, 64, 46, S[3]);
    ellipse(c, 62, 30, 11, 10, S[2]);
    skullAt(c, 59, 27);
    ellipse(c, 62, 70, 17, 15, S[4]);
    c.rect(45, 70, 80, 96, S[4]);
    ellipse(c, 62, 71, 13, 12, hex("#0b0a17"));
    c.rect(49, 71, 76, 96, hex("#0b0a17"));
    ellipse(c, 57, 77, 1, 1, hex("#2fdccb"));
    ellipse(c, 67, 77, 1, 1, hex("#2fdccb"));
    for (const x of [16, 98]) {
      box(c, x, 52, 10, 4, 40, S);
      skullAt(c, x + 2, 60);
    }
    ellipse(c, 14, 94, 8, 3, R.moss[2]);
    ellipse(c, 108, 95, 6, 2, R.moss[3]);
  });

  // torii: hai cột chắn đường, người đi lọt ở giữa
  const torii = sprite(96, 92, R.red, (c) => {
    const S = R.red;
    for (const x of [14, 74]) {
      c.rect(x, 14, x + 8, 90, S[2]);
      c.rect(x, 14, x + 2, 90, S[3]);
      c.rect(x + 6, 14, x + 8, 90, S[1]);
      box(c, x - 2, 82, 12, 3, 5, R.stone);
    }
    box(c, 2, 4, 92, 5, 7, S);
    c.rect(0, 2, 6, 6, S[3]);
    c.rect(90, 2, 96, 6, S[3]);
    box(c, 8, 24, 80, 3, 5, S);
    c.rect(45, 15, 52, 24, S[1]);
    for (const [x, len] of [[30, 15], [44, 9], [62, 19]])
      for (let j = 0; j < len; j++) c.rect(x + Math.round(Math.sin(j / 4)), 32 + j, x + 3 + Math.round(Math.sin(j / 4)), 33 + j, R.bone[j < len - 3 ? 3 : 2]);
  });

  const brazier = sprite(14, 24, R.stone, (c) => {
    box(c, 4, 10, 6, 2, 10, R.stone);
    box(c, 2, 20, 10, 2, 2, R.stone);
    box(c, 1, 5, 12, 4, 4, R.stone);
    ellipse(c, 6.5, 6, 4, 1.5, hex("#0b3a44"));
  });

  const rock = (seed, w, h) =>
    sprite(w + 2, h + 8, R.ash, (c) => {
      const rnd = P.rng(seed), S = R.ash;
      const top = 3 + ((rnd() * 4) | 0);
      ellipse(c, w / 2, h - 2, w / 2 - 1, 7, S[1]);
      c.poly([[1, h - 2], [3 + rnd() * 4, top + 6], [w * (0.25 + rnd() * 0.2), top], [w * (0.7 + rnd() * 0.15), top + 3], [w - 2, h - 4]], S[2]);
      c.poly([[3, top + 10], [w * 0.32, top], [w * 0.75, top + 3], [w * 0.55, top + 12]], S[3]);
      c.line(w * 0.32, top, w * 0.75, top + 3, S[4]);
      c.line(w * 0.55, top + 12, w * 0.62, h, S[0]);
    });
  const coffin = (open) =>
    sprite(22, 38, R.stone, (c) => {
      box(c, 1, 1, 20, 26, 10, R.stone);
      if (open) {
        c.rect(4, 4, 18, 24, hex("#0b0a17"));
        skullAt(c, 7, 6);
        for (let y = 14; y < 22; y += 3) c.rect(6, y, 16, y + 1, R.bone[2]);
      } else {
        c.rect(10, 5, 12, 22, R.stone[1]);
        c.rect(6, 9, 16, 11, R.stone[1]);
      }
    });
  const wallTorchNiche = (b, x, y) => {
    b.rect(x - 7, y + 2, x + 7, y + 18, R.stone[0]);
    ellipse(b, x, y + 3, 7, 5, R.stone[0]);
    skullAt(b, x - 3, y + 11);
  };

  // ---------- khung chung cho một tầng ----------
  function maker() {
    const props = [], hits = [], torches = [];
    const put = (img, x, y, hit, sh) => {
      const p = { img, x: x - (img.w >> 1), y: y - img.h + 1, z: y };
      props.push(p);
      if (hit) hits.push([x - hit[0] / 2, y - hit[1], hit[0], hit[1]]);
      if (sh !== 0) p.shadow = [x, y - 1, sh || (hit ? hit[0] * 0.6 : img.w * 0.4)];
    };
    const torch = (x, y) => { put(brazier, x, y, [10, 6]); torches.push([x, y - 17]); };
    return { props, hits, torches, put, torch };
  }

  // ========== TẦNG 1: nghĩa địa hoang ==========
  function level1() {
    const PATHS = [
      [[576, 730], [566, 620], [590, 520], [574, 420], [578, 330], [576, 240]],
      [[584, 500], [492, 470], [420, 420], [330, 414]],
      [[576, 372], [668, 348], [736, 300], [830, 296]],
    ];
    const g = eachPixel((x, y) => {
      const n = P.clamp((P.fbm(x / 34, y / 26, 3, 11) - 0.34) * 2.6);
      const pd = distTo(PATHS, x, y) + wob(x, y, 2) * 9;
      if (Math.abs(x - 576) + wob(x, y, 3) * 20 < 108 && y > 196 && y + wob(x, y, 4) * 16 < 286) {
        const [c, i] = flags(x, y, 18, 12, R.flag);
        return P.fbm(x / 9, y / 9, 2, 21) > 0.62 ? R.moss[i ? 2 : 1] : c;
      }
      if (pd < 18) return R.path[pd > 15 ? 0 : P.band(n, 3, x, y, 0.14) + 1];
      if (pd < 22) return R.soil[0];
      if (P.fbm(x / 58, y / 44, 3, 41) > 0.55) return R.moss[P.band(n, 2, x, y, 0.14) + 1];
      return R.soil[P.band(n, 3, x, y, 0.14) + 1];
    });
    litter(g, 5, 2600, (x, y) => distTo(PATHS, x, y) > 22, R.moss, R.path);

    const L = maker(), { put, torch } = L, rnd = P.rng(12);
    // nhà mộ: cửa xuống tầng 2
    put(crypt, 576, 214, [110, 22], 62);
    put(wall(72), 480, 210, [72, 12], 0);
    put(wall(72), 672, 210, [72, 12], 0);
    torch(532, 248); torch(620, 248);
    // hàng rào sắt quây khu mộ tây, chừa cổng phía đông
    for (let x = 112; x < 368; x += 16) { put(fenceH, x + 8, 236, [16, 5], 0); put(fenceH, x + 8, 560, [16, 5], 0); }
    for (let y = 263; y <= 560; y += 27) { put(fenceV, 112, y, [4, 27], 0); if (y < 366 || y > 486) put(fenceV, 368, y, [4, 27], 0); }
    put(gatePost, 368, 388, [10, 6]); put(gatePost, 368, 462, [10, 6]);
    // bia mộ xô lệch, mỗi cụm một kiểu, chừa lối đi giữa
    const plot = (x0, y0, cols, rows, dx, dy, skip) => {
      for (let r = 0; r < rows; r++)
        for (let k = 0; k < cols; k++) {
          if (rnd() < skip) continue;
          const kind = (rnd() * 3) | 0;
          put(grave(kind), x0 + k * dx + ((rnd() * 20 - 10) | 0), y0 + r * dy + ((rnd() * 16 - 8) | 0), [14, kind === 2 ? 12 : 7]);
        }
    };
    plot(142, 282, 5, 2, 46, 44, 0.2);
    plot(146, 486, 5, 2, 46, 42, 0.25);
    plot(812, 388, 5, 4, 48, 48, 0.3);
    plot(690, 560, 4, 2, 44, 46, 0.3);
    put(deadTree(3), 168, 420, [14, 7]);
    put(deadTree(8), 318, 270, [14, 7]);
    put(deadTree(14), 430, 590, [14, 7]);
    put(deadTree(6), 920, 300, [14, 7]);
    put(deadTree(17), 752, 448, [14, 7]);
    put(deadTree(29), 404, 250, [14, 7]);
    put(bonePile(2), 290, 450, [22, 8]);
    put(bonePile(7), 872, 596, [22, 8]);
    put(bonePile(9), 704, 402, [22, 8]);
    for (const [x, y] of [[150, 390], [848, 294], [736, 340], [538, 640], [614, 640]]) torch(x, y);
    // rừng thông: mọc cụm lệch nhau, không thành hàng
    const pines = [pine(58, 17), pine(72, 20), pine(46, 14), pine(86, 22)], spots = [];
    const depth = (x, y) => Math.min(x - 40 - wob(x, y, 14) * 60, W - 40 - x - wob(x, y, 15) * 60, y - 96 - wob(x, y, 16) * 58, H - 34 - y - wob(x, y, 17) * 52);
    for (let k = 0; k < 9000; k++) {
      const x = (rnd() * W) | 0, y = 34 + ((rnd() * (H - 14)) | 0);
      if (depth(x, y) > 0 || distTo(PATHS, x, y) < 46 || spots.some(([a, b]) => Math.hypot(x - a, (y - b) * 1.4) < 27)) continue;
      spots.push([x, y]);
      put(pines[(rnd() * 4) | 0], x, y, [16, 9], 13);
    }
    return {
      name: "Tầng 1 · Nghĩa địa hoang", ground: g, ...L,
      walk: (x, y) => x > 8 && x < W - 8 && y > 40 && y < H - 2,
      spawn: { x: 576, y: 668, dir: "up" },
      exits: [{ rect: [558, 214, 36, 14], to: 1, at: { x: 576, y: 604, dir: "up" }, label: "Cửa hầm mộ" }],
      foes: [
        ["skeleton", 180, 374, 318, 376], ["skeleton", 300, 424, 300, 424], ["ghoul", 176, 456, 262, 450],
        ["ghoul", 780, 356, 880, 362], ["skeleton", 1048, 452, 1048, 452], ["hound", 660, 470, 770, 520],
      ],
    };
  }

  // ========== TẦNG 2: hầm mộ dưới đất ==========
  // sàn theo ô 16px: [cột, hàng, rộng, cao]
  const ROOMS = [
    [29, 34, 14, 8], [33, 29, 6, 5],            // sảnh cầu thang lên + hành lang
    [23, 18, 26, 11],                           // đại sảnh
    [15, 22, 8, 3], [3, 17, 12, 18],            // hành lang tây + hầm cốt
    [49, 22, 8, 3], [57, 14, 12, 16],           // hành lang đông + phòng quan tài
    [33, 13, 6, 5], [24, 3, 24, 10],            // hành lang bắc + điện thầy tế
  ];
  const onFloor = (x, y) => ROOMS.some(([c, r, w, h]) => x >= c * 16 && x < (c + w) * 16 && y >= r * 16 && y < (r + h) * 16);
  function level2() {
    const VOID = hex("#0a0912"), face = 32, rim = 7;
    const g = eachPixel((x, y) => {
      if (onFloor(x, y)) {
        const [c, i] = flags(x, y, 16, 16, R.flag);
        let out = P.fbm(x / 14, y / 14, 3, 21) > 0.67 ? R.stone[Math.max(0, i - 1)] : c;
        if (!onFloor(x, y - 5)) out = R.flag[0];
        return out;
      }
      // mặt trước tường: ngay phía bắc sàn
      for (let h = 1; h <= face; h++)
        if (onFloor(x, y + h)) {
          const up = face - h, row = Math.floor(up / 8), lx = (x + (row % 2) * 9) % 18;
          if (up < 2) return R.stone[4];
          if (h <= 2) return R.stone[0];
          if (up % 8 === 7 || lx === 0) return R.stone[0];
          return R.stone[up % 8 === 0 || lx === 1 ? 3 : hash((x / 18) | 0, row) < 0.35 ? 1 : 2];
        }
      // mặt trên tường quanh sàn (không vẽ hông)
      let near = 99;
      for (let d = 1; d <= rim; d++) {
        if (onFloor(x + d, y) || onFloor(x - d, y) || onFloor(x, y - d) || onFloor(x + d, y + face) || onFloor(x - d, y + face) || onFloor(x, y + face + d)) { near = d; break; }
      }
      if (near <= rim) return R.stone[near === 1 ? 4 : near === rim ? 1 : 3];
      return P.fbm(x / 22, y / 18, 3, 8) > 0.6 ? hex("#12101f") : VOID;
    });
    litter(g, 9, 2200, (x, y) => onFloor(x, y) && onFloor(x, y - 6) && onFloor(x, y + 3), null, R.flag);
    for (const x of [420, 470, 682, 732]) wallTorchNiche(g, x, 18 * 16 - 26);
    for (const x of [80, 128, 176]) wallTorchNiche(g, x, 17 * 16 - 26);
    for (const x of [440, 500, 652, 712]) wallTorchNiche(g, x, 3 * 16 - 26);
    ritual(g, 576, 132);
    stairs(g, 576, 41 * 16 - 34, 48, false); // lên tầng 1
    stairs(g, 576, 3 * 16 + 2, 48, true);    // xuống tầng 3

    const L = maker(), { put, torch } = L;
    for (const [x, y] of [[488, 560], [664, 560], [388, 320], [764, 320], [388, 454], [764, 454], [410, 80], [742, 80], [520, 70], [632, 70], [70, 300], [218, 540], [930, 260], [1086, 470]]) torch(x, y);
    for (const x of [448, 512, 640, 704]) { put(pillar(48), x, 352, [14, 7]); put(pillar(48, x === 640), x, 434, [14, 7]); }
    // hầm cốt phía tây
    for (const [x, y, s] of [[82, 320, 1], [110, 326, 2], [200, 318, 3], [72, 420, 4], [96, 530, 5], [124, 540, 6], [190, 520, 8], [208, 440, 10], [150, 410, 11]]) put(bonePile(s), x, y, [22, 8]);
    // phòng quan tài phía đông
    for (let r = 0; r < 3; r++) for (const [k, x] of [950, 1004, 1058].entries()) put(coffin((r * 3 + k) % 4 === 1), x, 300 + r * 70, [20, 22]);
    for (const [x, y] of [[430, 190], [722, 190]]) { put(pillar(44), x, y, [14, 7]); put(bonePile(x), x + (x < 576 ? 34 : -34), y + 4, [22, 8]); }
    put(rubble(3), 420, 300, [28, 10]);
    put(rubble(5), 498, 662, [28, 10]);
    return {
      name: "Tầng 2 · Hầm mộ", ground: g, ...L,
      walk: (x, y) => onFloor(x - 5, y - 6) && onFloor(x + 5, y - 6) && onFloor(x - 5, y) && onFloor(x + 5, y),
      spawn: { x: 576, y: 604, dir: "up" },
      exits: [
        { rect: [552, 638, 48, 18], to: 0, at: { x: 576, y: 250, dir: "down" }, label: "Lên nghĩa địa" },
        { rect: [552, 48, 48, 30], to: 2, at: { x: 576, y: 628, dir: "up" }, label: "Xuống phế tích" },
      ],
      foes: [
        ["skeleton", 420, 392, 540, 392], ["skeleton", 730, 396, 620, 400], ["ghoul", 90, 370, 190, 376],
        ["ghoul", 110, 480, 200, 486], ["hound", 940, 474, 1070, 474], ["shaman", 576, 144, 576, 144],
      ],
    };
  }

  // ========== TẦNG 3: phế tích đất tro ==========
  function level3() {
    const PATHS = [[[576, 700], [570, 580], [588, 470], [576, 380], [576, 260]]];
    const g = eachPixel((x, y) => {
      const n = P.clamp((P.fbm(x / 34, y / 26, 3, 61) - 0.34) * 2.6);
      const court = ((x - 576) / 200) ** 2 + ((y - 250) / 118) ** 2 + wob(x, y, 9) * 0.18;
      if (court < 1) {
        const [c, i] = flags(x, y, 22, 14, R.ruin);
        return P.fbm(x / 12, y / 12, 3, 22) > 0.63 ? R.ash[i ? 2 : 1] : c;
      }
      const pd = distTo(PATHS, x, y) + wob(x, y, 2) * 9;
      if (pd < 24) { const [c, i] = flags(x, y, 16, 12, R.ruin); return P.fbm(x / 9, y / 9, 2, 71) > 0.52 ? R.ash[1] : c; }
      if (Math.abs(P.noise(x / 17, y / 13, 33) - 0.5) < 0.012 && P.noise(x / 60, y / 60, 2) > 0.45) return R.ash[0];
      return R.ash[P.band(n, 3, x, y, 0.14) + 1];
    });
    litter(g, 15, 2400, () => true, null, R.ash);
    ritual(g, 576, 262);
    stairs(g, 576, 652, 48, false);

    const L = maker(), { put, torch, hits, props } = L, rnd = P.rng(31);
    put(torii, 576, 150, null, 0);
    hits.push([576 - 34, 142, 16, 8], [576 + 26, 142, 16, 8]);
    for (const x of [546, 606]) props.push({ img: buf(1, 1), x: 0, y: 0, z: 0, shadow: [x, 149, 9] });
    torch(512, 176); torch(640, 176);
    for (const [i, y] of [388, 456, 524, 592].entries()) { put(pillar(48, i === 2), 508, y, [14, 7]); put(pillar(48, i % 2 === 1), 644, y, [14, 7]); }
    for (const [x, y] of [[384, 214], [768, 214], [372, 312], [780, 312]]) put(pillar(56, y > 300), x, y, [14, 7]);
    torch(430, 340); torch(722, 340); torch(530, 642); torch(622, 642);
    for (const [x, y, w, s] of [[250, 250, 54, 3], [304, 250, 36, 4], [880, 240, 63, 7], [200, 450, 45, 8], [960, 420, 54, 9], [850, 560, 45, 11], [300, 590, 63, 12]]) put(ruinWall(w, s), x, y, [w, 10], w * 0.55);
    for (const [x, y, s] of [[350, 400, 1], [800, 420, 2], [240, 340, 3], [920, 340, 4], [420, 620, 6], [720, 580, 8]]) put(rubble(s), x, y, [28, 10]);
    put(deadTree(21, true), 170, 300, [14, 7]);
    put(deadTree(25, true), 990, 300, [14, 7]);
    put(deadTree(30, true), 180, 560, [14, 7]);
    put(deadTree(33, true), 940, 560, [14, 7]);
    put(deadTree(37, true), 340, 180, [14, 7]);
    put(deadTree(41, true), 820, 170, [14, 7]);
    put(bonePile(13), 660, 240, [22, 8]);
    put(bonePile(14), 486, 250, [22, 8]);
    put(bonePile(15), 260, 520, [22, 8]);
    put(bonePile(16), 890, 480, [22, 8]);
    // vách đá quanh rìa
    const rocks = [rock(1, 46, 40), rock(2, 62, 52), rock(3, 34, 30), rock(4, 54, 62)], spots = [];
    const depth = (x, y) => Math.min(x - 70 - wob(x, y, 24) * 70, W - 70 - x - wob(x, y, 25) * 70, y - 100 - wob(x, y, 26) * 60, H - 40 - y - wob(x, y, 27) * 50);
    for (let k = 0; k < 9000; k++) {
      const x = (rnd() * W) | 0, y = 30 + ((rnd() * (H - 16)) | 0);
      if (depth(x, y) > 0 || distTo(PATHS, x, y) < 60 || spots.some(([a, b]) => Math.hypot(x - a, (y - b) * 1.3) < 30)) continue;
      spots.push([x, y]);
      put(rocks[(rnd() * 4) | 0], x, y, [34, 16], 22);
    }
    return {
      name: "Tầng 3 · Phế tích đất tro", ground: g, ...L,
      walk: (x, y) => x > 8 && x < W - 8 && y > 40 && y < H - 2,
      spawn: { x: 576, y: 628, dir: "up" },
      exits: [{ rect: [552, 656, 48, 24], to: 1, at: { x: 576, y: 96, dir: "down" }, label: "Lên hầm mộ" }],
      foes: [
        ["hound", 340, 468, 452, 476], ["hound", 710, 500, 830, 492], ["skeleton", 290, 330, 360, 350],
        ["skeleton", 800, 350, 880, 340], ["ronin", 576, 224, 576, 224],
      ],
    };
  }

  // ---------- dựng tầng khi cần ----------
  const MAKE = [level1, level2, level3], cache = [];
  let mobs;
  function build(id) {
    if (!mobs) {
      mobs = {};
      for (const m of M.LIST) mobs[m.id] = { m, idle: M.frames(m, "idle"), walk: M.frames(m, "walk") };
    }
    if (cache[id]) return cache[id];
    const d = MAKE[id]();
    d.props.sort((a, b) => a.z - b.z);
    for (const p of d.props) if (p.shadow) ellipse(d.ground, p.shadow[0], p.shadow[1], p.shadow[2], p.shadow[2] * 0.36, SHADOW, 0.34);
    d.mobs = mobs;
    return (cache[id] = d);
  }

  function paste(dst, src, x0, y0, flip) {
    for (let y = Math.max(0, -y0); y < Math.min(src.h, dst.h - y0); y++)
      for (let x = Math.max(0, -x0); x < Math.min(src.w, dst.w - x0); x++) {
        const s = src.px[y * src.w + (flip ? src.w - 1 - x : x)], a = s >>> 24;
        if (a) mix(dst, x0 + x, y0 + y, (s | 0xff000000) >>> 0, a / 255);
      }
  }
  const frameAt = (set, t) => {
    let left = t % set.ms.reduce((a, c) => a + c, 0);
    for (let i = 0; i < set.ms.length; i++) if ((left -= set.ms[i]) < 0) return i;
    return 0;
  };
  function foePos([, x1, y1, x2, y2], t, k) {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    if (!dist) return { x: x1, y: y1, walk: false };
    const dur = (dist / 13) * 1000, p = (t + k * 1700) % (dur * 2), u = p < dur ? p / dur : 2 - p / dur;
    return { x: Math.round(x1 + (x2 - x1) * u), y: Math.round(y1 + (y2 - y1) * u), walk: true, flip: (x2 - x1) * (p < dur ? 1 : -1) < 0 };
  }
  function drawFoe(view, data, f, k, cx, cy, t, hero) {
    const { m, idle, walk } = data.mobs[f[0]], p = foePos(f, t, k);
    const x = p.x - cx, y = p.y - cy;
    if (x < -40 || x > view.w + 40 || y < -10 || y > view.h + 50) return;
    const set = p.walk ? walk : idle;
    ellipse(view, x, y - 1, m.shadow[1], 3, SHADOW, 0.34);
    paste(view, set.bufs[frameAt(set, t + k * 230)], x - 16, y - m.h + 1, p.walk ? p.flip : hero && hero.x < p.x);
  }

  // nhân vật chính của game (sheet hero.png: 4 hướng x 6 ô mỗi hàng, ô 64, chân ở 32,58, vẽ tỉ lệ 0.85)
  const DIRS = ["down", "left", "right", "up"];
  function drawHero(view, sheet, hero, cx, cy, t) {
    const x = hero.x - cx, y = hero.y - cy, S = 0.85;
    ellipse(view, Math.round(x), Math.round(y) - 1, 8, 3, SHADOW, 0.34);
    if (!sheet) return;
    const row = hero.moving ? 1 : 0, f = hero.moving ? Math.floor(t / 125) % 4 : Math.floor(t / 500) % 2;
    const sx = (DIRS.indexOf(hero.dir) * 6 + f) * 64, sy = row * 64;
    const x0 = Math.round(x - 32 * S), y0 = Math.round(y - 58 * S), size = Math.round(64 * S);
    for (let j = 0; j < size; j++)
      for (let i = 0; i < size; i++) {
        const s = sheet.px[(sy + ((j / S) | 0)) * sheet.w + sx + ((i / S) | 0)];
        if (s >>> 24 > 127) mix(view, x0 + i, y0 + j, (s | 0xff000000) >>> 0, 1);
      }
  }

  function flame(view, x, y, t, k) {
    const f = Math.floor(t / 110) + k * 3;
    for (let dy = -20; dy <= 20; dy++)
      for (let dx = -22; dx <= 22; dx++) {
        const d = Math.hypot(dx / 22, (dy - 4) / 17);
        if (d < 1) mix(view, x + dx, y + dy, hex("#2fdccb"), d < 0.45 ? 0.14 : 0.07);
      }
    for (let j = 0; j < 10; j++) {
      const sway = Math.round(Math.sin(f * 1.7 - j * 0.9) * (j / 9) * 1.6);
      const half = Math.round((1 - j / 10) * 3 + (j === 0 ? -1 : 0));
      for (let dx = -half; dx <= half; dx++) {
        const e = Math.abs(dx) / (half + 0.5) + j / 14;
        mix(view, x + dx + sway, y - j, hex(e < 0.4 ? "#bdffe3" : e < 0.85 ? "#2fdccb" : "#14878f"), 1);
      }
    }
    mix(view, x + ((f * 3) % 7) - 3, y - 11 - (f % 6), hex("#9458e6"), 1);
  }

  // vẽ khung nhìn tầng id có góc trên-trái (cx, cy); hero = {x, y, dir, moving} hoặc null
  function render(id, view, cx, cy, t, hero, sheet) {
    const data = build(id);
    cx = Math.round(cx); cy = Math.round(cy);
    for (let y = 0; y < view.h; y++) {
      const row = (y + cy) * W + cx;
      view.px.set(data.ground.px.subarray(row, row + view.w), y * view.w);
    }
    const list = [];
    for (const p of data.props)
      if (p.x < cx + view.w && p.x + p.img.w > cx && p.y < cy + view.h && p.y + p.img.h > cy) list.push([p.z, () => paste(view, p.img, p.x - cx, p.y - cy)]);
    data.foes.forEach((f, k) => list.push([foePos(f, t, k).y, () => drawFoe(view, data, f, k, cx, cy, t, hero)]));
    if (hero) list.push([hero.y, () => drawHero(view, sheet, hero, cx, cy, t)]);
    list.sort((a, b) => a[0] - b[0]).forEach((e) => e[1]());
    data.torches.forEach(([x, y], k) => x > cx - 24 && x < cx + view.w + 24 && y > cy - 24 && y < cy + view.h + 24 && flame(view, x - cx, y - cy, t, k));
  }

  // ô chân nhân vật 10x6
  const blocked = (id, x, y) => {
    const d = build(id);
    return !d.walk(x, y) || d.hits.some(([a, b, w, h]) => x + 5 > a && x - 5 < a + w && y > b && y - 6 < b + h);
  };
  const exitAt = (id, x, y) => build(id).exits.find((e) => x >= e.rect[0] && x < e.rect[0] + e.rect[2] && y >= e.rect[1] && y < e.rect[1] + e.rect[3]);

  const api = { W, H, COUNT: MAKE.length, render, blocked, exitAt, build, flame, ROOMS };
  if (node) module.exports = api;
  else root.Level = api;
})(typeof window !== "undefined" ? window : globalThis);
