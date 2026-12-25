// Bãi biển 512x320 (16:10, lưới 32x20 ô), nhìn chếch từ phía nam. Chạy được cả trong Node (xem trước) và trình duyệt.
// Ánh sáng từ trên-trái, bóng đổ xuống phải. Không dùng đen tuyền; viền lấy màu tối của chính vật.
(function (root) {
"use strict";

function createBeach(P) {
  // bãi 512x320 nằm giữa thế giới 1152x720: mọi toạ độ vẽ là toạ độ bãi (âm = ra ngoài), buf() dời sang toạ độ thế giới
  const VW = 512, VH = 320, OX = 320, OY = 260, W = 1152, H = 720, T = 96, FPS = 12;
  const PER = 384, wave = (x, n) => (TAU * n * x) / PER;   // bờ và nước lặp ngang để xuất thành ô
  const TAU = Math.PI * 2;
  const hexCache = new Map();
  const hx = (s) => {
    let c = hexCache.get(s);
    if (!c) hexCache.set(s, (c = [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16))));
    return c;
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const frac = (v) => v - Math.floor(v);
  const buf = () => { const b = new P.Buf(W, H); b.dx = OX; b.dy = OY; return b; };
  // nhiễu lặp đúng chu kỳ PER theo phương ngang
  const pnoise = (x, scale, y, seed) => {
    const n = Math.max(1, Math.round(PER / scale)), u = (((x / PER) % 1) + 1) % 1 * n, i = Math.floor(u), f = u - i, s = f * f * (3 - 2 * f);
    return P.noise(i, y, seed) * (1 - s) + P.noise((i + 1) % n, y, seed) * s;
  };

  // ---------- nét vẽ cơ bản ----------
  // đặt 1 điểm, trộn alpha kiểu "đè lên"
  function dot(b, x, y, col, a = 255) {
    x = Math.round(x) + (b.dx || 0); y = Math.round(y) + (b.dy || 0);
    if (x < 0 || y < 0 || x >= b.w || y >= b.h || a <= 0) return;
    const c = typeof col === "string" ? hx(col) : col, i = y * b.w + x;
    if (a >= 255) { b.px[i] = P.rgb(c[0], c[1], c[2]); return; }
    const u = b.px[i], ua = (u >>> 24) / 255, sa = a / 255, oa = sa + ua * (1 - sa);
    const m = (k) => Math.round((c[k] * sa + ((u >>> (8 * k)) & 255) * ua * (1 - sa)) / oa);
    b.px[i] = ((Math.round(oa * 255) << 24) | (m(2) << 16) | (m(1) << 8) | m(0)) >>> 0;
  }
  const rect = (b, x, y, w, h, c, a) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(b, x + i, y + j, c, a);
  };
  const line = (b, x0, y0, x1, y1, c, a) => {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(b, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c, a);
  };
  // chồng ảnh có alpha
  function paste(dst, src, x, y, flip = false) {
    for (let j = 0; j < src.h; j++)
      for (let i = 0; i < src.w; i++) {
        const v = src.px[j * src.w + (flip ? src.w - 1 - i : i)], a = v >>> 24;
        if (a) dot(dst, x + i, y + j, [v & 255, (v >>> 8) & 255, (v >>> 16) & 255], a);
      }
  }
  function art(rows, pal) {
    const w = Math.max(...rows.map((r) => r.length)), s = new P.Buf(w, rows.length);
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) dot(s, x, y, pal[ch]); }));
    return s;
  }
  // bóng đổ: gom mặt nạ rồi tô một lần để không bị chồng alpha
  function shadowMask() {
    const m = new Uint8Array(W * H);
    const set = (x, y) => {
      x = Math.round(x) + OX; y = Math.round(y) + OY;
      if (x >= 0 && y >= 0 && x < W && y < H) m[y * W + x] = 1;
    };
    return {
      set,
      ellipse(cx, cy, rx, ry) {
        for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
          for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
            if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) set(x, y);
      },
      rect(x, y, w, h) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j); },
      paint(b, sand = 88, water = 108) {
        for (let y = -OY; y < H - OY; y++)
          for (let x = -OX; x < W - OX; x++)
            if (m[(y + OY) * W + x + OX]) {
              if (y < grassY(x)) dot(b, x + OX - (b.dx || 0), y + OY - (b.dy || 0), "#1c4a44", sand);
              else if (y < shoreY(x)) dot(b, x + OX - (b.dx || 0), y + OY - (b.dy || 0), "#a8543a", sand);
              else dot(b, x + OX - (b.dx || 0), y + OY - (b.dy || 0), "#0f2352", water);
            }
      },
    };
  }

  // ---------- đường ranh địa hình ----------
  const bulge = (x, c, r, h) => h * Math.max(0, 1 - ((x - c) / r) ** 2);
  const grassY = (x) => 44 + 4 * Math.sin(x / 23) + 2.5 * Math.sin(x / 8 + 1.7) + bulge(x, 0, 120, 78) + bulge(x, 512, 110, 40);
  const dampY = (x) => 170 + 3 * Math.sin(wave(x, 2) + 0.6) + 1.8 * Math.sin(wave(x, 5) + 2);
  const wetY = (x) => 183 + 2.5 * Math.sin(wave(x, 2) + 1) + 1.4 * Math.sin(wave(x, 6));
  const shoreY = (x) => 196 + 3 * Math.sin(wave(x, 2) + 2) + 1.6 * Math.sin(wave(x, 4) + 0.4);
  const band1 = (x) => shoreY(x) + 22 + 3 * Math.sin(wave(x, 2) + 4) + 1.4 * Math.sin(wave(x, 5));
  const band2 = (x) => band1(x) + 28 + 2.5 * Math.sin(wave(x, 2) + 1);
  const band3 = (x) => band2(x) + 32 + 3 * Math.sin(wave(x, 2) + 5);
  // dải dither hẹp ở ranh giới hai tầng màu
  const mixBand = (x, y, edge, strip, a, b) => (clamp((y + 0.5 - edge) / strip + 0.5, 0, 1) > P.bt(x, y) ? b : a);

  const SAND = { dry: "#f4d08a", crest: "#fbe4a6", dip: "#e6b472", under: "#dca260", damp: "#d9a46a", wet: "#ba8359" };
  const SEA = ["#56ccbc", "#2ba3bb", "#2474ae", "#31478f"];
  const SEA_HI = ["#90e6d0", "#56c2c8", "#3f94be", "#4a62a4"];
  const GRASS = { deep: "#2d5f48", dark: "#41834a", mid: "#63ab48", light: "#8cc852", tip: "#bfe06a" };

  // ---------- LỚP 0: nền ----------
  const pathX = (y) => (y < 0 ? 268 + 34 * Math.sin(y / 46) : 268 - y * 0.4) + 3 * Math.sin(y / 8);
  const pathW = (y) => 9 + Math.max(0, y) * 0.1;
  function drawGround() {
    const g = buf();
    for (let x = -OX; x < W - OX; x++) {
      const gy = Math.round(grassY(x)), sy = Math.round(shoreY(x));
      const dp = dampY(x), wt = wetY(x), b1 = band1(x), b2 = band2(x), b3 = band3(x);
      for (let y = -OY; y < H - OY; y++) {
        let c;
        if (y < gy) {
          c = GRASS.mid;
          if (y >= gy - 3) c = GRASS.dark;
          if (y === gy - 1) c = GRASS.deep;
        } else if (y < sy) {
          c = mixBand(x, y, dp, 6, SAND.dry, SAND.damp);
          if (y >= dp + 3) c = mixBand(x, y, wt, 5, SAND.damp, SAND.wet);
          if (y < gy + 3) c = SAND.under;
        } else if (y === sy) c = "#a9e8d4";
        else if (y < b1 - 3) c = SEA[0];
        else if (y < b1 + 3) c = mixBand(x, y, b1, 5, SEA[0], SEA[1]);
        else if (y < b2 - 3) c = SEA[1];
        else if (y < b2 + 3) c = mixBand(x, y, b2, 5, SEA[1], SEA[2]);
        else if (y < b3 - 3) c = SEA[2];
        else c = mixBand(x, y, b3, 5, SEA[2], SEA[3]);
        dot(g, x, y, c);
      }
    }
    // gợn cát do gió: vài nét cong đặt tay, không rắc hạt
    const ripples = [
      [40, 134, 8], [112, 74, 7], [136, 92, 6], [206, 72, 9], [228, 98, 7], [190, 142, 9], [262, 120, 8], [300, 72, 8],
      [330, 108, 10], [362, 82, 7], [396, 130, 9], [420, 96, 7], [282, 150, 8], [170, 164, 7], [352, 152, 6], [444, 144, 8],
      [470, 92, 7], [66, 152, 7], [238, 158, 6], [318, 134, 6], [386, 64, 8], [96, 112, 6], [494, 138, 6], [234, 64, 7],
    ].filter(([x, y, n]) => y > grassY(x) + 4 && y > grassY(x + n) + 4);
    for (const [x, y, n] of ripples)
      for (let i = 0; i < n; i++) {
        const lift = i > 1 && i < n - 2 ? 1 : 0;
        dot(g, x + i, y - lift, SAND.crest);
        if (i > 0 && i < n - 1) dot(g, x + i, y - lift + 1, SAND.dip);
      }
    // cỏ ven bờ: các khóm đặt tay + mép cỏ rủ xuống cát
    for (let x = 3 - OX; x < W - OX; x += 9) {
      const gy = Math.round(grassY(x)), k = (((x * 7) % 5) + 5) % 5;
      dot(g, x, gy, GRASS.deep); dot(g, x + 1, gy, GRASS.dark); dot(g, x + 1, gy + 1, GRASS.deep);
      if (k > 1) { dot(g, x + 3, gy, GRASS.dark); dot(g, x - 1, gy - 1, GRASS.dark); }
    }
    // khóm cỏ: rải theo lưới lệch, cách đều, không phải hạt nhiễu
    const r = P.rng(5);
    for (let cy = 4 - OY; cy < 120; cy += 13)
      for (let cx = 6 - OX; cx < W - OX; cx += 21) {
        const x = Math.round(cx + r() * 9), y = Math.round(cy + r() * 6);
        if (y > grassY(x) - 6) continue;
        dot(g, x, y, GRASS.tip); dot(g, x, y + 1, GRASS.light); dot(g, x + 1, y + 2, GRASS.light);
        dot(g, x + 3, y, GRASS.light); dot(g, x + 2, y + 1, GRASS.light); dot(g, x + 1, y + 3, GRASS.dark); dot(g, x + 2, y + 3, GRASS.dark);
      }
    // lối đất từ bờ cỏ xuống bãi
    for (let y = -OY; y < 66; y++) {
      const cx = pathX(y), hw = pathW(y);
      for (let x = Math.floor(cx - hw) - 1; x <= cx + hw + 1; x++) {
        const d = Math.abs(x - cx) / hw, gy = Math.round(grassY(x));
        if (d > 1.08 || y >= gy + 3) continue;
        if (y >= gy) dot(g, x, y, SAND.dry);
        else dot(g, x, y, d > 0.9 ? "#c38f58" : d > 0.74 ? "#dba869" : "#eabf7d");
      }
    }
    for (const [dx, y, w] of [[-4, 8, 7], [3, 17, 8], [-3, 27, 7], [4, 37, 8]]) {
      const x = Math.round(pathX(y) + dx);
      rect(g, x + 1, y + 3, w, 1, "#b07c4e");
      rect(g, x + 1, y, w - 2, 1, "#f2e6c8"); rect(g, x, y + 1, w, 2, "#cfc0a2"); rect(g, x + w - 2, y + 1, 2, 2, "#a8988a");
    }
    const flowers = [[60, 20, 0], [66, 24, 0], [74, 16, 1], [152, 26, 2], [158, 30, 2], [208, 24, 0], [304, 22, 1], [310, 26, 1], [372, 16, 2], [430, 34, 0], [462, 40, 1], [468, 36, 1], [30, 44, 2], [20, 110, 0], [118, 36, 1], [496, 70, 2], [340, 20, 0]];
    for (const [x, y, k] of flowers) {
      if (y > grassY(x) - 5) continue;
      const c = ["#fff6e6", "#ffd866", "#f6a0b0"][k];
      dot(g, x, y - 1, c); dot(g, x - 1, y, c); dot(g, x + 1, y, c); dot(g, x, y + 1, c);
      dot(g, x, y, k === 1 ? "#e0903c" : "#ffd866"); dot(g, x, y + 2, GRASS.deep); dot(g, x + 1, y + 2, GRASS.dark);
    }
    return g;
  }

  // ---------- LỚP 4: nước động ----------
  const PERIOD = T / 2;
  const swashPhase = (x) => 0.2 * Math.sin(wave(x, 1) + 1.3) + 0.09 * Math.sin(wave(x, 3) + 4);
  const swashAmp = (x) => 14 + 3 * Math.sin(wave(x, 2)) + 1.6 * Math.sin(wave(x, 6) + 2);
  const UP = 0.38;
  // lên nhanh rồi chậm lại (đạn đạo), rút chậm rồi nhanh dần
  const reach = (u) => (u < UP ? 1 - (1 - u / UP) ** 2 : 1 - ((u - UP) / (1 - UP)) ** 2);

  const rnd = P.rng(77);
  const glints = [];
  while (glints.length < 52) {
    const x = 4 + Math.floor(rnd() * (PER - 8)), y = 205 + Math.floor(rnd() * (H - OY - 209));
    if (y < shoreY(x) + 9 || glints.some((q) => Math.abs(q.x - x) < 14 && Math.abs(q.y - y) < 7)) continue;
    glints.push({ x, y, o: Math.floor(rnd() * 32) });
  }
  const swells = [];
  while (swells.length < 56) {
    const x = Math.floor(rnd() * (PER - 14)), y = 220 + Math.floor(rnd() * (H - OY - 224));
    if (y < shoreY(x) + 20 || swells.some((q) => Math.abs(q.x - x) < 24 && Math.abs(q.y - y) < 8)) continue;
    swells.push({ x, y, n: 6 + Math.floor(rnd() * 8), o: rnd() });
  }

  function drawWater(t) {
    const f = buf();
    // gợn sóng ngoài khơi: nét ngắn trôi nhẹ, hiện rồi tan
    for (const s0 of swells) for (let at = -PER; at < W - OX; at += PER) {
      const s = { ...s0, x: s0.x + at };
      const k = Math.sin(TAU * (t / T + s.o));
      if (k < -0.1) continue;
      const dx = Math.round(3 * Math.sin(TAU * (t / T + s.o * 2)));
      for (let i = 0; i < s.n; i++) {
        const x = s.x + i + dx, y = s.y - (i > 1 && i < s.n - 2 ? 1 : 0);
        const lvl = y < band1(x) ? 0 : y < band2(x) ? 1 : y < band3(x) ? 2 : 3;
        dot(f, x, y, SEA_HI[lvl], k > 0.35 ? 235 : 130);
      }
    }
    for (let x = -OX; x < W - OX; x++) {
      const q = t / PERIOD + swashPhase(x), u = frac(q), cyc = ((Math.floor(q) % 2) + 2) % 2;
      const sy = Math.round(shoreY(x)), amp = swashAmp(x), top = Math.round(sy - amp);
      const edge = Math.round(sy - amp * reach(u) + 0.6 * Math.sin(wave(x, 12) + TAU * (t / PERIOD)));
      const back = u < UP ? 0 : (u - UP) / (1 - UP);
      // đường sóng đang tiến vào bờ, tới bờ đúng lúc đợt tràn mới bắt đầu
      const cy = Math.round(sy + 2 + 24 * (1 - u) + 0.8 * Math.sin(wave(x, 7) + 1));
      const ca = clamp((u - 0.3) / 0.3, 0, 1);
      if (ca > 0 && pnoise(x, 13, 3 + cyc * 5, 9) > 0.34) {
        const near = u > 0.82;
        dot(f, x, cy, near ? "#f2fcf2" : "#a4ecd8", Math.round(235 * ca));
        dot(f, x, cy + 1, near ? "#a4ecd8" : "#2fa9b4", Math.round((near ? 190 : 150) * ca));
      }
      // cát vừa rút nước còn sẫm
      const wetA = u < UP ? Math.round(46 * (1 - u / UP)) : Math.round(92 - 46 * back);
      for (let y = top; y < edge; y++) dot(f, x, y, "#7a4a56", wetA);
      // vệt bọt đọng ở mức nước cao nhất, rã dần khi nước rút
      if (u >= UP) {
        const holes = pnoise(x, 3.5, cyc * 7 + 1, 4);
        if (holes > back * 0.85) dot(f, x, top, "#fff8e6", Math.round(235 * (1 - back)));
        if (pnoise(x, 2.5, cyc * 7 + 4, 6) > 0.45 + back * 0.4) dot(f, x, top + 3, "#f6ecd6", Math.round(170 * (1 - back)));
      }
      // lớp nước tràn
      for (let y = edge; y <= sy; y++) {
        const d = y - edge;
        if (sy - y < 2) dot(f, x, y, SEA[0], 255);
        else if (d < 6) dot(f, x, y, "#9ce3c8", 150);
        else if (d < 11) dot(f, x, y, "#74d6c2", 205);
        else dot(f, x, y, SEA[0], 240);
      }
      // mép bọt
      const foam = u < UP ? 1 : 1 - 0.55 * back;
      dot(f, x, edge, "#fdfff4", Math.round(255 * foam));
      if (u < UP || pnoise(x, 4, cyc * 3 + 2, 11) > back) dot(f, x, edge + 1, "#e2f8ea", Math.round(235 * foam));
      if (u < 0.5 && pnoise(x, 3, cyc * 3 + 8, 2) > 0.55) dot(f, x, edge + 2, "#d4f4e6", 200);
      if (pnoise(x, 6, cyc + 20, 13) > 0.62 && edge + 4 < sy - 1) dot(f, x, edge + 4, "#e8fbf0", Math.round(160 * foam));
    }
    // nắng lấp lánh: chấm, rồi ngôi sao 4 cánh, rồi tắt
    for (const g0 of glints) for (let at = -PER; at < W - OX; at += PER) {
      const g = { ...g0, x: g0.x + at };
      const k = (t + g.o) % 32;
      if (k > 9) continue;
      dot(f, g.x, g.y, "#fffbe0", k < 2 || k > 7 ? 170 : 255);
      if (k >= 2 && k <= 7) {
        dot(f, g.x - 1, g.y, "#fff2b8", 210); dot(f, g.x + 1, g.y, "#fff2b8", 210);
        if (k >= 3 && k <= 6) { dot(f, g.x, g.y - 1, "#fff2b8", 210); dot(f, g.x, g.y + 1, "#fff2b8", 210); }
        if (k >= 4 && k <= 5) { dot(f, g.x - 2, g.y, "#ffe9a0", 130); dot(f, g.x + 2, g.y, "#ffe9a0", 130); }
      }
    }
    return f;
  }

  // vành bọt quanh chân cột, đá: nửa dưới rõ hơn nửa trên
  function foamRing(b, cx, cy, rx, t, phase) {
    const k = Math.sin(TAU * (t / PERIOD + phase)), r = rx + (k > 0.3 ? 1 : 0);
    for (let x = -r; x <= r; x++) {
      const edge = Math.abs(x) >= r - 1;
      dot(b, cx + x, cy + (edge ? 0 : 1), "#e4f8ee", edge ? 150 : 225);
    }
    if (k > 0) for (let x = -r + 2; x <= r - 2; x += 3) dot(b, cx + x, cy + 3, "#b8eadc", Math.round(170 * k));
  }

  // ---------- LỚP 1: cầu tàu và thuyền ----------
  const WOOD = ["#3a2230", "#6a3a24", "#8f5430", "#ad7038", "#c99048", "#e6bb70"];
  const PIER = { x0: 298, x1: 326, y0: 156, y1: 262, hx0: 286, hx1: 340, hy1: 284 };
  const SIDE_POSTS = [162, 183, 204, 225, 246];
  const FRONT_POSTS = [3, 18, 33, 47].map((d) => PIER.hx0 + d);

  function post(b, x, top, bottom) {
    for (let y = top; y <= bottom; y++) {
      dot(b, x - 1, y, WOOD[0]); dot(b, x + 4, y, WOOD[0]);
      [WOOD[4], WOOD[3], WOOD[2], WOOD[1]].forEach((c, i) => dot(b, x + i, y, c));
    }
    rect(b, x, top - 1, 4, 1, WOOD[0]);
    rect(b, x, top, 4, 1, WOOD[5]); rect(b, x, top + 1, 3, 1, WOOD[5]); dot(b, x + 3, top + 1, WOOD[4]);
    rect(b, x, top + 3, 3, 1, "#d9b57a"); rect(b, x, top + 4, 4, 1, "#9a7048"); // dây quấn đầu cột
  }
  function rope(b, ax, ay, bx, by, sag, bow = 0) {
    const n = Math.ceil(Math.hypot(bx - ax, by - ay));
    let px = null, py = null;
    for (let i = 0; i <= n; i++) {
      const s = i / n, k = Math.sin(Math.PI * s);
      const x = Math.round(ax + (bx - ax) * s + bow * k), y = Math.round(ay + (by - ay) * s + sag * k);
      if (x === px && y === py) continue;
      dot(b, x, y, "#f4dca8"); dot(b, x + 1, y + 1, "#7c5440");
      px = x; py = y;
    }
  }
  function planks(b, x0, x1, y0, y1, seed) {
    for (let y = y0; y < y1; y++) {
      const k = Math.floor((y - PIER.y0) / 6), r = (((y - PIER.y0) % 6) + 6) % 6, alt = (k * 5 + seed) % 7;
      for (let x = x0; x < x1; x++) {
        let c = alt === 2 ? WOOD[2] : WOOD[3];
        if (r === 0) c = alt === 2 ? WOOD[3] : WOOD[4];
        if (r === 5) c = WOOD[1];
        if (alt === 4 && r > 0 && r < 5) c = WOOD[4];
        dot(b, x, y, c);
      }
      if (r === 2) { dot(b, x0 + 3, y, WOOD[0]); dot(b, x1 - 4, y, WOOD[0]); }
      // mối nối ván so le
      if (r > 0 && r < 5) {
        const j = x0 + 8 + ((k * 11 + seed * 3) % Math.max(1, x1 - x0 - 16));
        if (alt % 2) dot(b, j, y, WOOD[1]);
      }
    }
  }

  function pierShadow(s) {
    const { x0, x1, y0, y1, hx0, hx1, hy1 } = PIER;
    // bóng cầu lệch xuống phải, tối hẳn dưới gầm
    s.rect(x0 + 6, y0 + 8, x1 - x0, y1 - y0);
    s.rect(hx0 + 6, y1 + 8, hx1 - hx0, hy1 - y1);
    s.rect(hx0, hy1 + 4, hx1 - hx0 + 4, 8);
    s.rect(x0 + 6, y0 - 10, x1 - x0, 14);
  }
  function drawPier() {
    const b = buf();
    const { x0, x1, y0, y1, hx0, hx1, hy1 } = PIER;

    // cột chống phía trước, cắm xuống nước
    for (const px of FRONT_POSTS) {
      rect(b, px - 1, hy1 + 3, 6, 9, WOOD[0]);
      rect(b, px, hy1 + 3, 2, 9, WOOD[2]); rect(b, px + 2, hy1 + 3, 2, 9, WOOD[1]);
      rect(b, px, hy1 + 9, 4, 2, "#35563f"); // rêu ở ngấn nước
    }
    // thanh giằng
    line(b, hx0 + 7, hy1 + 5, hx0 + 18, hy1 + 9, WOOD[1]); line(b, hx0 + 37, hy1 + 9, hx0 + 47, hy1 + 5, WOOD[1]);

    // bậc gỗ xuống cát: ván hở, hai thanh đỡ hai bên
    for (const sx of [x0 + 2, x1 - 5]) {
      rect(b, sx - 1, y0 - 15, 5, 16, WOOD[0]); rect(b, sx, y0 - 14, 1, 15, WOOD[3]); rect(b, sx + 1, y0 - 14, 2, 15, WOOD[2]);
    }
    for (let i = 0; i < 3; i++) {
      const y = y0 - 17 + i * 6, a = x0 - 1, w = x1 - x0 + 2;
      rect(b, a - 1, y - 1, w + 2, 5, WOOD[0]);
      rect(b, a, y, w, 1, WOOD[5]);
      rect(b, a, y + 1, w, 2, WOOD[4]);
      rect(b, a, y + 3, w, 1, WOOD[2]);
      dot(b, a + 3, y + 1, WOOD[0]); dot(b, a + w - 4, y + 1, WOOD[0]);
    }
    // cát vùi chân bậc trên cùng
    rect(b, x0 - 4, y0 - 13, 6, 2, "#e6b472"); rect(b, x0 - 2, y0 - 14, 3, 1, "#fbe4a6"); rect(b, x1 - 2, y0 - 13, 6, 2, "#e6b472"); rect(b, x1 - 1, y0 - 14, 3, 1, "#fbe4a6");
    rect(b, x0 - 1, y0 - 1, x1 - x0 + 2, 1, WOOD[0]);

    // viền mặt sàn
    rect(b, x0 - 1, y0, x1 - x0 + 2, y1 - y0, WOOD[0]);
    rect(b, hx0 - 1, y1 - 1, hx1 - hx0 + 2, hy1 - y1 + 1, WOOD[0]);
    planks(b, x0, x1, y0, y1, 1);
    planks(b, hx0, hx1, y1, hy1, 3);
    // dầm mép: trái hứng sáng, phải khuất
    rect(b, x0, y0, 1, y1 - y0, WOOD[5]); rect(b, x0 + 1, y0, 1, y1 - y0, WOOD[2]);
    rect(b, x1 - 2, y0, 1, y1 - y0, WOOD[2]); rect(b, x1 - 1, y0, 1, y1 - y0, WOOD[1]);
    rect(b, hx0, y1, 1, hy1 - y1, WOOD[5]); rect(b, hx1 - 1, y1, 1, hy1 - y1, WOOD[1]);
    rect(b, hx0, y1, x0 - hx0, 1, WOOD[5]); rect(b, x1, y1, hx1 - x1, 1, WOOD[5]);
    // mặt trước đầu cầu
    rect(b, hx0 - 1, hy1, hx1 - hx0 + 2, 5, WOOD[0]);
    rect(b, hx0, hy1, hx1 - hx0, 1, WOOD[5]);
    rect(b, hx0, hy1 + 1, hx1 - hx0, 2, WOOD[2]);
    rect(b, hx0, hy1 + 3, hx1 - hx0, 1, WOOD[1]);
    for (let x = hx0 + 8; x < hx1; x += 9) rect(b, x, hy1 + 1, 1, 3, WOOD[0]);

    // cột hai bên và dây thừng
    for (const y of SIDE_POSTS) {
      post(b, x0 - 4, y - 10, y + 8);
      post(b, x1, y - 10, y + 8);
    }
    for (let i = 0; i + 1 < SIDE_POSTS.length; i++) {
      const a = SIDE_POSTS[i] - 6, c = SIDE_POSTS[i + 1] - 6;
      rope(b, x0 - 2, a, x0 - 2, c, 0, -4);
      rope(b, x1 + 2, a, x1 + 2, c, 0, 4);
    }
    rope(b, x0 - 2, SIDE_POSTS.at(-1) - 6, hx0, y1, 0, -3);
    rope(b, x1 + 2, SIDE_POSTS.at(-1) - 6, hx1 - 1, y1, 0, 3);
    post(b, hx0 - 3, y1 - 2, y1 + 13); post(b, hx1 - 1, y1 - 2, y1 + 13);
    post(b, hx0 - 3, hy1 - 6, hy1 + 10); post(b, hx1 - 1, hy1 - 6, hy1 + 10);
    return b;
  }

  // thuyền đánh cá gỗ, mũi bên trái
  const BOAT = { x: PIER.x0 - 78, y: 232, L: 62 };
  function boatShape(u) {
    const half = u < 0.4 ? 1 + 6 * Math.sin((u / 0.4) * Math.PI / 2) : u < 0.9 ? 7 : 7 - (u - 0.9) * 22;
    const sheer = u < 0.34 ? (0.34 - u) * 11 : u > 0.86 ? (u - 0.86) * 8 : 0;
    const hull = u < 0.3 ? 9 - (0.3 - u) * 17 : u > 0.86 ? 9 - (u - 0.86) * 18 : 9;
    return { half: Math.round(half), mid: -Math.round(sheer), hull: Math.round(hull) };
  }
  function boatSprite(t) {
    const L = BOAT.L, OX = 3, OY = 46, s = new P.Buf(L + 8, OY + 24);
    for (let i = 0; i < L; i++) {
      const u = i / (L - 1), { half, mid, hull } = boatShape(u), x = OX + i;
      const top = OY + mid - half, bot = OY + mid + half;
      // lòng thuyền
      for (let y = top; y <= bot; y++) {
        let c = (y - OY + 40) % 4 === 0 ? "#4c2b28" : "#66392a";
        if (y <= top + 3) c = "#3f2430";
        if (y === top) c = "#f4dfae";
        else if (y === top + 1) c = "#c49258";
        if (y === bot - 1) c = "#c49258";
        if (y === bot) c = "#f4dfae";
        dot(s, x, y, c);
      }
      // mạn trước
      const lit = u < 0.28 ? 1 : u > 0.86 ? -1 : 0;
      for (let r = 1; r <= hull; r++) {
        let c;
        if (r <= 2) c = r === 1 ? ["#1f6a70", "#2f8f8a", "#5cbaa4"][lit + 1] : ["#1c525e", "#257478", "#3f9c90"][lit + 1];
        else if (r > hull - 3) c = r === hull ? "#62233a" : ["#86303a", "#a8423c", "#c35c42"][lit + 1];
        else c = ["#84502f", "#a26c3c", "#c49258"][lit + 1];
        if (r === 5 && hull > 7) c = "#66392a";
        dot(s, x, bot + r, c);
      }
    }
    // ghế ngang, đống lưới, giỏ cá
    for (const u of [0.24, 0.52]) {
      const i = Math.round(u * (L - 1)), { half, mid } = boatShape(u);
      rect(s, OX + i, OY + mid - half + 2, 2, half * 2 - 3, "#c49258"); rect(s, OX + i + 2, OY + mid - half + 3, 1, half * 2 - 4, "#3f2430");
      rect(s, OX + i, OY + mid - half + 2, 1, half * 2 - 3, "#dfbc82");
    }
    for (const [dx, dy, r] of [[8, 0, 4], [12, 2, 3]]) {
      for (let y = -r + 1; y < r; y++)
        for (let x = -r; x <= r; x++)
          if (x * x + y * y * 2.2 <= r * r) dot(s, OX + dx + x, OY + dy + y - 1, (x + y * 2 + 20) % 3 === 0 ? "#3d6a62" : "#77a890");
    }
    // cột buồm, buồm cuộn, cờ
    const mx = OX + 22;
    rect(s, mx, OY - 36, 2, 37, "#a26c3c"); rect(s, mx + 1, OY - 36, 1, 37, "#66392a"); rect(s, mx, OY - 37, 2, 1, "#f4dfae");
    for (let x = mx - 13; x <= mx + 12; x++) {
      const k = Math.abs(x - mx + 0.5) / 13, h = k > 0.85 ? 3 : 5;
      rect(s, x, OY - 17 - (h > 3 ? 1 : 0), 1, 1, "#fff6dc");
      rect(s, x, OY - 16 - (h > 3 ? 1 : 0), 1, h - 2, "#eeddb8");
      rect(s, x, OY - 14 + (h > 3 ? 1 : 0) - 1, 1, 1, "#b99a86");
      if ((x - mx + 39) % 7 === 0) rect(s, x, OY - 18, 1, h, "#9a5a4a");
    }
    rect(s, mx - 14, OY - 15, 1, 2, "#66392a"); rect(s, mx + 13, OY - 15, 1, 2, "#66392a");
    line(s, mx, OY - 34, mx - 19, OY - 6, "#d9c39a");
    const wave = Math.floor(t / 3) % 4;
    for (let i = 0; i < 9; i++) {
      const dy = Math.round(Math.sin((i + wave * 2) * 0.8) * (i / 7)), h = Math.max(1, 5 - Math.floor(i / 2));
      rect(s, mx + 2 + i, OY - 35 + dy + Math.floor(i / 4), 1, h, "#cf5c3a");
      dot(s, mx + 2 + i, OY - 35 + dy + Math.floor(i / 4), "#ea9058");
    }
    // buồng lái
    const cx = OX + 39, cw = 15;
    rect(s, cx, OY - 9, cw, 12, "#e9dcc0"); rect(s, cx + cw - 4, OY - 9, 4, 12, "#c7b39c"); rect(s, cx, OY - 9, 1, 12, "#fff6dc");
    rect(s, cx, OY + 2, cw, 1, "#8a6a60");
    rect(s, cx + 3, OY - 6, 7, 5, "#2c3f66"); rect(s, cx + 3, OY - 6, 7, 1, "#8a6a60"); rect(s, cx + 4, OY - 5, 2, 2, "#9fd6dc"); rect(s, cx + 6, OY - 6, 1, 5, "#c7b39c");
    rect(s, cx - 1, OY - 15, cw + 2, 5, "#c35c42"); rect(s, cx - 1, OY - 15, cw + 2, 1, "#f0a46a"); rect(s, cx, OY - 14, cw, 1, "#dd8a56");
    rect(s, cx - 1, OY - 10, cw + 2, 1, "#86303a");
    // phao cứu sinh treo mạn
    const ring = ["..ooo..", ".orwro.", "owo.owo", "or...ro", "owo.owo", ".orwro.", "..ooo.."];
    paste(s, art(ring, { o: "#5a1f34", r: "#e0574a", w: "#fff6dc" }), OX + 44, OY + 7);
    return P.outline(s, hx("#2c1b2c"));
  }
  const boatBob = (t) => Math.round(1.2 * Math.sin((TAU * t) / PERIOD));

  // thuyền buồm nhỏ ngoài khơi
  const farPos = (t) => ({
    x: 122 + Math.round(8 * Math.sin((TAU * t) / T)),
    y: 298 + Math.round(0.8 * Math.sin((TAU * t) / PERIOD + 2)),
  });
  function farSprite() {
    const s = new P.Buf(28, 28);
    rect(s, 14, 2, 1, 20, "#66392a");
    for (let y = 3; y <= 19; y++) {
      const w = Math.round((y - 2) * 0.62);
      rect(s, 14 - w, y, w, 1, y % 6 === 0 ? "#d8c4a4" : "#f6ead0");
      dot(s, 14 - w, y, "#fffbe8");
      const j = Math.round((y - 2) * 0.4);
      if (y > 5) { rect(s, 15, y, j, 1, "#d9b7a0"); dot(s, 15 + j - 1, y, "#b98c84"); }
    }
    rect(s, 15, 2, 4, 2, "#e0574a");
    for (let r = 0; r < 6; r++) {
      const x0 = 3 + r, x1 = 26 - Math.round(r * 0.6);
      rect(s, x0, 21 + r, x1 - x0, 1, ["#f4dfae", "#a26c3c", "#84502f", "#a8423c", "#86303a", "#62233a"][r]);
    }
    return P.outline(s, hx("#2c1b2c"));
  }
  const FAR = farSprite();

  // ---------- LỚP 2: cây dừa, đạo cụ, đá, vỏ sò ----------
  const LEAF = ["#1d4a4a", "#2a6a45", "#3f8a3a", "#66a93c", "#9ac847", "#d4e66c"];
  function bez(a, c, d, s) {
    const m = 1 - s;
    return [m * m * a[0] + 2 * m * s * c[0] + s * s * d[0], m * m * a[1] + 2 * m * s * c[1] + s * s * d[1]];
  }
  function frond(angle, len, droop, sx, sy, back) {
    const R = 48, s = new P.Buf(R * 2, R * 2), ca = Math.cos(angle), sa = Math.sin(angle);
    const p0 = [R, R], p1 = [R + ca * len * 0.52, R + sa * len * 0.35 - len * 0.3], p2 = [R + ca * len + sx, R + sa * len * 0.5 + droop + sy];
    const drop = back ? 1 : 0;
    const n = Math.ceil(len * 1.6);
    for (let i = 1; i < n; i++) {
      if (i % 4 === 3) continue; // khe giữa các lá chét
      const u = i / n, a = bez(p0, p1, p2, u), c = bez(p0, p1, p2, Math.min(1, u + 0.03));
      let tx = c[0] - a[0], ty = c[1] - a[1];
      const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
      const w = len * 0.24 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.07)), 0.7) + 1;
      for (const side of [-1, 1]) {
        let nx = -ty * side, ny = tx * side;
        const upper = ny < 0;
        let dx = nx + tx * 0.75, dy = ny + ty * 0.75 + 0.45;
        const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
        for (let k = 0; k <= w; k += 0.5) {
          let col = upper ? (k > w * 0.55 ? 4 : 3) : k > w * 0.55 ? 1 : 2;
          col -= drop;
          dot(s, a[0] + dx * k, a[1] + dy * k, LEAF[Math.max(0, col)]);
        }
      }
    }
    for (let i = 0; i <= n * 0.9; i++) {
      const a = bez(p0, p1, p2, i / n);
      dot(s, a[0], a[1], LEAF[back ? 3 : 5]);
    }
    const lit = P.rimLight(s, LEAF.map(hx), { dir: [0, -1] });
    return P.outline(lit, hx("#163840"));
  }

  // xếp từ xa đến gần
  const PALMS = [
    { base: [176, 54], ctrl: [172, 32], top: [186, 20], len: 20, ph: 0.55 },
    { base: [456, 110], ctrl: [458, 70], top: [434, 52], len: 31, ph: 0.37 },
    { base: [62, 126], ctrl: [60, 86], top: [84, 64], len: 31, ph: 0 },
    { base: [490, 168], ctrl: [496, 144], top: [478, 122], len: 22, ph: 0.71 },
    { base: [455, 290], ctrl: [455, 272], top: [466, 260], len: 18, ph: 0.2, islet: true },
    { base: [-147, 352], ctrl: [-147, 334], top: [-136, 322], len: 18, ph: 0.6, islet: true },
    { base: [655, 334], ctrl: [655, 316], top: [644, 304], len: 18, ph: 0.8, islet: true },
    ...[[-262, 40, 1], [-190, 96, -1], [-96, -40, 1], [-40, 118, 1], [-286, 150, 1], [-150, -120, -1], [30, -96, 1], [128, -60, -1], [372, -118, 1], [446, -36, -1],
      [560, 74, 1], [636, -52, -1], [700, 108, 1], [786, 30, -1], [590, 160, -1], [748, -130, 1], [-250, -70, 1], [218, -140, -1], [520, -130, 1], [-200, -200, 1], [90, -210, -1], [400, -205, 1], [680, -190, -1], [-300, -160, 1]]
      .map(([x, y, d], i) => ({ base: [x, y], ctrl: [x - 2 * d, y - 36], top: [x + 20 * d, y - 52], len: 28, ph: (i * 0.37) % 1 })),
  ];
  function trunkSprite(p) {
    const b = buf();
    const n = 90;
    let dist = 0, prev = p.base;
    for (let i = 0; i <= n; i++) {
      const u = i / n, a = bez(p.base, p.ctrl, p.top, u);
      dist += Math.hypot(a[0] - prev[0], a[1] - prev[1]); prev = a;
      const w = Math.round(6 - 2.4 * u + (u < 0.08 ? (0.08 - u) * 40 : 0));
      const r = Math.floor(dist) % 5;
      for (let k = 0; k < w; k++) {
        const side = k / Math.max(1, w - 1);
        let col = side < 0.3 ? "#c59a66" : side < 0.7 ? "#a87750" : "#80543e";
        if (r === 0) col = side < 0.3 ? "#dfbc82" : side < 0.7 ? "#c59a66" : "#a87750";
        if (r === 4) col = side < 0.5 ? "#80543e" : "#5e3a38";
        dot(b, a[0] - w / 2 + k + 0.5, a[1], col);
      }
    }
    return P.outline(b, hx("#40263a")); // lệch 1px: dán ở (-1,-1)
  }
  const COCO = art([".ooo.", "ohhmo", "ohmmo", "ommdo", ".ooo."], { o: "#3a1c2c", h: "#c99048", m: "#8f5430", d: "#6a3a24" });
  const FRONDS = [
    [-2.05, 0.82, 0, true], [-1.05, 0.8, 0, true], [-2.85, 1.02, 5, false], [-0.3, 1.0, 5, false],
    [2.55, 0.9, 6, false], [0.55, 0.92, 7, false], [1.65, 0.55, 5, false],
  ];
  const canopyCache = new Map();
  function canopy(i, t) {
    const key = i * 1000 + (t % PERIOD);
    let c = canopyCache.get(key);
    if (c) return c;
    const p = PALMS[i];
    c = new P.Buf(100, 100); // gốc ảnh = đỉnh thân trừ (49, 49)
    FRONDS.forEach(([ang, k, droop, back], j) => {
      const w = TAU * (t / PERIOD + p.ph + j * 0.13);
      const f = frond(ang, p.len * k, droop * (p.len / 30), 1.3 * Math.sin(w), 0.9 * Math.sin(w + 1.4), back);
      if (j === 4) { // dừa nằm trước lá sau, sau lá trước
        paste(c, COCO, 43, 49);
        paste(c, COCO, 50, 50);
        paste(c, COCO, 47, 52);
      }
      paste(c, f, 0, 0);
    });
    canopyCache.set(key, c);
    return c;
  }
  const TRUNKS = PALMS.map(trunkSprite);

  function palmShadow(s, i, t) {
    const p = PALMS[i], c = canopy(i, t);
    for (let y = 0; y < c.h; y++)
      for (let x = 0; x < c.w; x++)
        if (c.px[y * c.w + x] >>> 24) {
          const sx = p.base[0] + 14 + (x - 49) * 0.92, sy = p.base[1] + 3 + (y - 49) * 0.48;
          s.set(sx, sy); s.set(sx + 1, sy);
        }
    for (let k = 0; k <= 14; k++) s.rect(p.base[0] + k, p.base[1] - 2 + Math.round(k * 0.3), 2, 4);
  }

  function tuft(b, x, y, h, phase, t) {
    const sway = Math.sin(TAU * (t / PERIOD + Math.round(phase * PERIOD) / PERIOD));
    const blades = [[-6, 0.7, 1], [-4, 0.95, 2], [-2, 0.8, 0], [0, 1, 2], [2, 0.85, 1], [4, 0.95, 2], [6, 0.65, 0]];
    rect(b, x - 4, y, 9, 2, "#2f5c42");
    for (const [dx, k, tone] of blades) {
      const len = h * k;
      for (let i = 0; i <= len; i++) {
        const u = i / len;
        const px = x + dx * 0.45 + dx * 0.75 * u * u + sway * u * u, py = y - i + 2.5 * u * u * (Math.abs(dx) / 6);
        const col = u > 0.75 ? ["#8cbf52", "#a6cf5a", "#cde276"][tone] : ["#3f7a46", "#579448", "#74ae4a"][tone];
        dot(b, px, py, col);
      }
    }
  }
  const TUFTS = [[96, 126, 9, 0.1], [42, 132, 8, 0.4], [186, 66, 7, 0.7], [398, 82, 9, 0.2], [502, 104, 8, 0.55], [346, 60, 6, 0.85], [468, 178, 6, 0.3], [72, 154, 7, 0.65], [214, 132, 7, 0.45]];

  function rock(b, cx, cy, rx, ry, seed, moss) {
    const s = new P.Buf(rx * 2 + 6, ry * 2 + 6), mx = rx + 2.5, my = ry + 2.5, big = rx > 9;
    const tones = ["#4b3a52", "#6c5e70", "#90857f", "#b6ac98", "#dad1b0"];
    for (let y = 0; y < s.h; y++)
      for (let x = 0; x < s.w; x++) {
        const dx = (x - mx) / rx, dy = (y - my) / ry, a = Math.atan2(dy, dx);
        const r = 1 + 0.14 * Math.sin(a * 3 + seed) + 0.07 * Math.sin(a * 5 + seed * 2);
        if (Math.hypot(dx, dy) / r > 1) continue;
        // mặt trên sáng, mặt trước chia hai ba mảng
        const ridge = -0.12 + 0.22 * Math.sin(dx * 3 + seed), k = dx + dy * 0.35 + 0.12 * Math.sin(dy * 5 + seed);
        let v = dy < ridge ? (dx + dy * 0.3 < -0.15 ? 4 : 3) : k < -0.35 ? 3 : k < 0.35 ? 2 : 1;
        if (dy > 0.55) v = Math.max(0, v - 1);
        if (big && Math.abs(dy - ridge) < 1.1 / ry && dx < 0.25) v = 4;
        let col = tones[v];
        const cap = -0.46 + 0.5 * (P.noise(x / 3.5, seed, seed) - 0.5) + 0.12 * dx;
        if (moss && dy < cap) col = dy > cap - 1.6 / ry ? "#35682f" : dx < -0.1 ? "#8cb834" : "#5a9030";
        dot(s, x, y, col);
      }
    line(s, mx + rx * 0.15, my - ry * 0.1, mx + rx * 0.35, my + ry * 0.5, tones[1]);
    if (big) {
      line(s, mx - rx * 0.45, my + ry * 0.05, mx - rx * 0.3, my + ry * 0.4, tones[1]);
      line(s, mx - rx * 0.3, my + ry * 0.4, mx - rx * 0.36, my + ry * 0.7, tones[1]);
    }
    paste(b, P.outline(s, hx("#362640")), Math.round(cx - mx) - 1, Math.round(cy - my) - 1);
  }
  // [x, y, bán kính ngang, bán kính dọc, hạt giống, có rêu]
  const ROCKS = [
    // mũi đá bên trái
    [6, 142, 13, 10, 1, true], [28, 158, 11, 8, 4, true], [10, 176, 19, 14, 2, true], [40, 188, 13, 9, 8, false], [8, 204, 22, 16, 5, true],
    [38, 212, 16, 12, 3, false], [18, 232, 20, 15, 6, false], [50, 234, 10, 7, 9, false], [6, 250, 14, 10, 7, false],
    // bờ phải
    [500, 192, 15, 11, 5, true], [481, 205, 10, 7, 3, false], [507, 216, 9, 7, 6, false],
    // đá con trên cát
    [306, 92, 5, 3, 2, false], [248, 142, 4, 3, 7, false], [392, 108, 6, 4, 4, false],
  ];

  function bush(b, x, y, r) {
    const s = new P.Buf(r * 4 + 8, r * 3 + 8), ox = r * 2 + 4, oy = r * 2 + 3, rn = P.rng(x * 131 + y * 17 + 3);
    const deep = rn() < 0.4;
    const tone = deep ? ["#244e46", "#316a44", "#488a42", "#7db24c"] : ["#2d5f48", "#3d7a45", "#579c46", "#9cca52"];
    const blobs = [[-r * 0.9, 0, r * 0.72], [r * 0.9, 0, r * 0.66], [-r * 0.35, -r * 0.65, r * 0.78], [r * 0.45, -r * 0.5, r * 0.64], [0, r * 0.1, r * 0.88]];
    if (rn() < 0.5) blobs.splice(rn() < 0.5 ? 0 : 1, 1);
    for (const q of blobs) {
      const bx = q[0] + (rn() - 0.5) * r * 0.45, by = q[1] + (rn() - 0.5) * r * 0.3, br = q[2] * (0.85 + rn() * 0.3);
      for (let j = -Math.ceil(br); j <= br; j++)
        for (let i = -Math.ceil(br); i <= br; i++) {
          if (i * i + j * j > br * br) continue;
          const k = (-i - j * 1.3) / br;
          dot(s, ox + bx + i, oy + by + j, tone[k > 0.95 ? 3 : k > 0.15 ? 2 : k > -0.8 ? 1 : 0]);
        }
      // hai chiếc lá bắt sáng và một khe tối trên mỗi chùm
      for (const [u, v, t] of [[-0.45, -0.25, 3], [0.1, -0.5, 3], [0.15, 0.25, 0]]) {
        const lx = Math.round(ox + bx + u * br), ly = Math.round(oy + by + v * br);
        dot(s, lx, ly + 1, tone[t]); dot(s, lx + 1, ly, tone[t]); dot(s, lx + 2, ly, tone[t]);
      }
    }
    paste(b, P.outline(s, hx("#1f4238")), x - ox - 1, y - oy - 1);
  }
  const BUSHES = [
    [8, 6, 10], [30, 12, 6], [48, 2, 8], [102, 7, 8], [121, 12, 5], [214, 4, 8], [233, 11, 5], [312, 7, 6], [344, 1, 10], [367, 10, 6],
    [428, 4, 9], [450, 13, 5], [486, 6, 11], [392, 28, 5], [507, 28, 8], [7, 36, 10], [494, 56, 7], [20, 64, 8], [5, 94, 10], [27, 100, 5],
  ];
  // bụi cây ngoài bãi cũ: từng lùm, tránh lối đất, đường ray và thân dừa
  {
    const r = P.rng(41);
    for (let k = 0, n = 0; k < 900 && n < 120; k++) {
      const x = Math.round(-OX + 8 + r() * (W - 16)), y = Math.round(-OY + 8 + r() * (OY + 130)), rad = 5 + Math.floor(r() * 7);
      if (y > grassY(x) - rad - 6 || (x > -8 && x < VW + 8 && y > -8) || Math.abs(x - pathX(y)) < 34 || Math.abs(y - 72) < rad + 16) continue;
      if (BUSHES.some(([u, v, q]) => Math.abs(u - x) < (q + rad) * 2 && Math.abs(v - y) < q + rad)) continue;
      BUSHES.push([x, y, rad]); n++;
    }
  }
  const OUTER_ROCKS = [[-300, 188, 18, 12], [-268, 204, 14, 10], [-204, 176, 8, 6], [-76, 150, 6, 4], [590, 178, 9, 7], [682, 196, 20, 14], [712, 214, 13, 9], [800, 188, 16, 11], [-130, 60, 7, 5], [640, 36, 8, 6],
    [-260, 300, 16, 11], [-240, 312, 9, 7], [-60, 396, 11, 8], [240, 400, 8, 6], [556, 408, 14, 10], [574, 418, 8, 6], [760, 290, 12, 9]];

  function fence(b, x0, x1, y) {
    for (const h of [10, 5]) {
      rect(b, x0, y - h - 1, x1 - x0, 4, WOOD[0]); rect(b, x0, y - h, x1 - x0, 1, WOOD[5]); rect(b, x0, y - h + 1, x1 - x0, 1, WOOD[3]);
    }
    for (let x = x0; x <= x1; x += 14) {
      rect(b, x - 1, y - 14, 5, 16, WOOD[0]);
      rect(b, x, y - 13, 1, 14, WOOD[4]); rect(b, x + 1, y - 13, 1, 14, WOOD[3]); rect(b, x + 2, y - 13, 1, 14, WOOD[1]);
      rect(b, x, y - 13, 3, 1, WOOD[5]);
    }
  }

  function driftwood(b, x, y) {
    rect(b, x + 1, y - 1, 40, 10, "#4a3040");
    ["#dfbc82", "#c59a66", "#c59a66", "#a87750", "#a87750", "#80543e", "#80543e", "#5e3a38"].forEach((c, i) => rect(b, x + 2, y + i, 38, 1, c));
    for (const [dx, dy, n] of [[10, 3, 8], [23, 5, 7], [14, 6, 5], [30, 2, 6]]) rect(b, x + dx, y + dy, n, 1, "#6a4438");
    // nhánh gãy
    rect(b, x + 26, y - 6, 5, 6, "#4a3040"); rect(b, x + 27, y - 5, 2, 6, "#c59a66"); rect(b, x + 29, y - 5, 1, 6, "#80543e"); rect(b, x + 27, y - 5, 3, 1, "#f4dfae");
    // mặt cắt đầu khúc
    for (let j = -4; j <= 4; j++)
      for (let i = -3; i <= 3; i++) {
        const d = Math.hypot(i / 3.2, j / 4.4);
        if (d <= 1) dot(b, x + 2 + i, y + 3 + j, d > 0.8 ? "#4a3040" : d > 0.55 ? "#dfbc82" : d > 0.3 ? "#a87750" : "#f4dfae");
      }
  }

  const ISLET = { x: 452, y: 290, rx: 34, ry: 12 };
  function islet(b) {
    const { x, y, rx, ry } = ISLET;
    const s = new P.Buf(rx * 2 + 10, ry * 2 + 14), mx = rx + 5, my = ry + 3;
    const inside = (dx, dy) => {
      const wob = 1 + 0.08 * Math.sin(Math.atan2(dy / ry, dx / rx) * 4 + 1);
      return Math.hypot(dx / rx, dy / ry) / wob;
    };
    for (let j = 0; j < s.h; j++)
      for (let i = 0; i < s.w; i++) {
        const dx = i - mx, dy = j - my, d = inside(dx, dy);
        if (d <= 1) dot(s, i, j, d > 0.84 && dy > 0 ? "#dca260" : "#f4d08a");
        else if (inside(dx, dy - 5) <= 1 && dy > 0) dot(s, i, j, dy - ry * Math.sqrt(Math.max(0, 1 - (dx / rx) ** 2)) > 2.5 ? "#7c5450" : "#a8724e");
      }
    for (let j = -9; j <= 9; j++)
      for (let i = -20; i <= 20; i++) {
        const d = Math.hypot(i / 20, j / 7.5) - 0.1 * Math.sin(i * 0.7);
        if (d <= 1) dot(s, mx - 6 + i, my - 2 + j, d > 0.82 && j > 0 ? GRASS.dark : j < -3 ? GRASS.light : GRASS.mid);
      }
    paste(b, P.outline(s, hx("#5a3440")), x - mx - 1, y - my - 1);
  }

  const STAR = [
    "....o....", "...oho...", "...oao...", "oooaaaooo", "ohaahaado", ".ooahaoo.", "..oaaao..", ".oaaodao.", ".ooo.ooo.",
  ];
  const STARS = [
    [84, 170, { o: "#8a2e34", h: "#ffc06a", a: "#f08040", d: "#c85430" }],
    [262, 166, { o: "#8a2c4c", h: "#ffb0a0", a: "#ee6e78", d: "#c44a62" }],
    [414, 176, { o: "#8a3a24", h: "#ffd47a", a: "#eea042", d: "#c8702c" }],
  ];
  const SHELL_FAN = ["..ooo..", ".ohdho.", "ohdhdho", "ohdhdho", ".ohdho.", "..ohho.", ".ooooo."];
  const SHELL_SPIRAL = [".....o.", "...ooho", ".ooholo", "ohlohlo", "olhholo", ".ooooo."];
  const SHELLS = [
    [108, 172, SHELL_FAN, "#f6b4a6", "#ffe6d6"], [190, 162, SHELL_SPIRAL, "#e6c49a", "#fff2d8"], [234, 176, SHELL_FAN, "#f0d0b0", "#fff4e2"],
    [356, 170, SHELL_SPIRAL, "#f2b0b4", "#ffe2dc"], [160, 176, SHELL_FAN, "#d8b4d0", "#f8e4ee"], [446, 172, SHELL_FAN, "#f6c08a", "#ffe8c4"],
    [52, 120, SHELL_SPIRAL, "#dcc0a8", "#fbeede"], [216, 78, SHELL_FAN, "#f2bca0", "#ffe8da"], [346, 122, SHELL_FAN, "#f6b4a6", "#ffe6d6"],
    [416, 152, SHELL_SPIRAL, "#e6c49a", "#fff2d8"],
  ];
  const PEBBLE_BIG = art([".ooo.", "ohhmo", "ommdo", ".ooo."], { o: "#54405a", h: "#d2cbac", m: "#a29a92", d: "#7a707a" });
  const PEBBLE = art([".oo.", "ohmo", ".oo."], { o: "#6a4a50", h: "#e0cfb0", m: "#b49a86" });
  const PEBBLES = [
    [70, 178, 1], [75, 181, 0], [146, 168, 0], [150, 171, 1], [270, 170, 0], [264, 173, 0], [370, 98, 1], [366, 102, 0],
    [206, 92, 0], [432, 178, 1], [436, 175, 0], [230, 168, 0], [330, 76, 0], [124, 82, 1],
  ];

  function towel(b) {
    const x = 74, y = 90, w = 30, h = 26;
    const stripes = ["#2f9ea8", "#2f9ea8", "#2f9ea8", "#f6ead0", "#f6ead0", "#e8705a", "#e8705a", "#f6ead0", "#f6ead0"];
    for (let j = 0; j < h; j++) {
      const c = stripes[j % stripes.length];
      rect(b, x, y + j, w, 1, c);
      dot(b, x, y + j, "#fff6dc"); dot(b, x + w - 1, y + j, "#b06a64");
    }
    rect(b, x, y, w, 1, "#8a4650"); rect(b, x, y + h - 1, w, 1, "#8a4650");
    for (let i = 1; i < w; i += 3) { dot(b, x + i, y - 1, "#f6ead0"); dot(b, x + i, y + h, "#f6ead0"); }
    // sách úp và kính râm để quên
    rect(b, x + 6, y + 6, 9, 7, "#5a2c4a"); rect(b, x + 7, y + 7, 7, 4, "#c8567a"); rect(b, x + 10, y + 7, 1, 4, "#8a3458"); rect(b, x + 7, y + 11, 7, 1, "#fff6dc");
    rect(b, x + 18, y + 17, 3, 2, "#2c2a4a"); rect(b, x + 22, y + 17, 3, 2, "#2c2a4a"); dot(b, x + 21, y + 17, "#2c2a4a"); dot(b, x + 18, y + 17, "#8ab4d8"); dot(b, x + 22, y + 17, "#8ab4d8");
  }

  function chair(b) {
    const x = 117, y = 77;
    // khung gỗ và vải bạt sọc
    rect(b, x + 2, y - 1, 22, 24, "#4a2a30");
    for (let i = 0; i < 20; i++) rect(b, x + 3 + i, y, 1, 21, Math.floor(i / 4) % 2 ? "#f6ead0" : "#3f7ec0");
    rect(b, x + 3, y, 20, 1, "#fff6dc"); rect(b, x + 19, y + 1, 4, 20, "#1c2a60", 70);
    rect(b, x + 2, y - 1, 2, 24, "#c99048"); rect(b, x + 22, y - 1, 2, 24, "#8f5430");
    // mặt ghế
    rect(b, x, y + 19, 26, 8, "#4a2a30");
    for (let i = 0; i < 24; i++) rect(b, x + 1 + i, y + 20, 1, 5, Math.floor((i + 2) / 4) % 2 ? "#f6ead0" : "#3f7ec0");
    rect(b, x + 1, y + 20, 24, 1, "#fff6dc"); rect(b, x + 1, y + 25, 24, 1, "#8f5430");
    // chân xếp chéo
    for (const [a, c, col] of [[x + 2, x + 7, "#c99048"], [x + 23, x + 18, "#8f5430"]]) {
      line(b, a, y + 27, c, y + 34, col); line(b, a + 1, y + 27, c + 1, y + 34, "#4a2a30");
    }
    for (const px of [x + 1, x + 23]) { rect(b, px, y + 27, 2, 8, "#8f5430"); rect(b, px, y + 34, 3, 1, "#4a2a30"); }
  }

  function umbrellaPole(b) {
    rect(b, 113, 68, 4, 34, "#5a4660");
    rect(b, 114, 68, 1, 33, "#fff6e6"); rect(b, 115, 68, 1, 33, "#b4a6b4");
    rect(b, 110, 101, 10, 2, "#dca260"); rect(b, 112, 100, 6, 1, "#fbe4a6");
  }
  function umbrellaCanopy() {
    const b = buf(), cx = 115, rimY = 69, rx = 29, apexY = rimY - 19;
    for (let y = apexY - 2; y <= rimY + 9; y++)
      for (let x = cx - rx; x <= cx + rx; x++) {
        const nx = (x - cx) / rx;
        if (Math.abs(nx) > 1) continue;
        const arch = Math.sqrt(1 - nx * nx);
        const theta = Math.atan2(x - cx, Math.max(0.5, (y - apexY + 3) * 1.7));
        const g = ((theta / Math.PI) + 0.5) * 9, gore = Math.floor(g), inGore = g - gore;
        const top = rimY - 19 * arch, bottom = rimY + 3 * arch + 2.6 * Math.sin(Math.PI * inGore);
        if (y < top || y > bottom) continue;
        const red = gore % 2 === 0;
        let tone = nx < -0.45 ? 2 : nx > 0.4 ? 0 : 1;
        if (y >= bottom - 2) tone = Math.max(0, tone - 1);
        if (y < top + 2 && nx < 0.5) tone = 3; // viền sáng đỉnh tán
        const col = red ? ["#a8343c", "#d8494a", "#ee6c56", "#ff9a72"][tone] : ["#cdb3a4", "#efdcc0", "#fdf2d8", "#fffdf0"][tone];
        dot(b, x, y, col);
      }
    rect(b, cx - 1, apexY - 3, 3, 3, "#fff2d0"); dot(b, cx + 1, apexY - 1, "#cdb3a4");
    return P.outline(b, hx("#6a2238"));
  }
  const UMBRELLA = umbrellaCanopy();

  const RED_BUCKET = art([
    "..hhhhhh..", ".h......h.", ".h......h.", "oooooooooo", "orllllllro", "oRrrrrrrro", ".oRrrrrro.", ".oRlrrrro.", ".oRrrrrro.", "..oooooo..",
  ], { o: "#5a1f34", h: "#fff2d0", l: "#ff9a72", r: "#e0574a", R: "#f07a5c" });
  const SPADE = art([
    ".ooo.", "o...o", ".ooo.", "..y..", "..y..", "..y..", ".oYo.", "oyYyo", "oyyyo", ".ooo.",
  ], { o: "#7a4a24", y: "#f0b23c", Y: "#ffd866" });
  const WOOD_BUCKET = art([
    "..kkkkkk..", ".k......k.", "oooooooooo", "oeeeeeeeeo", "oLWWWWWWDo", "ommmmmmmmo", ".oLWWdWDo.", ".oLWWdWDo.", ".ommmmmmo.", "..oooooo..",
  ], { o: "#3a2230", k: "#8a90a0", e: "#2f6f8a", L: "#e6bb70", W: "#c99048", d: "#8f5430", D: "#8f5430", m: "#6b7282" });
  const FISH = art(["..ooooo...o", ".ohhhhhoood", "obewbbbbdbo", ".obbbbbooo.", "..ooooo...."].slice(0, 5), {
    o: "#27325e", h: "#d8f0f0", b: "#8ab8cc", d: "#56809c", e: "#1f1e40", w: "#b8dce4",
  });
  function crate(b, x, y) {
    // thùng cá: miệng nhìn từ trên, mặt trước ván
    rect(b, x - 1, y - 1, 20, 18, WOOD[0]);
    rect(b, x, y, 18, 8, WOOD[1]); rect(b, x, y, 18, 1, WOOD[5]); rect(b, x, y, 1, 8, WOOD[4]); rect(b, x + 17, y, 1, 8, WOOD[2]);
    rect(b, x + 1, y + 1, 16, 6, "#4c2b28");
    rect(b, x + 1, y + 1, 16, 1, "#3a2230");
    paste(b, FISH, x + 1, y);
    paste(b, FISH, x + 6, y + 3, true);
    rect(b, x, y + 8, 18, 1, WOOD[5]);
    rect(b, x, y + 9, 18, 3, WOOD[4]); rect(b, x, y + 12, 18, 1, WOOD[1]); rect(b, x, y + 13, 18, 3, WOOD[3]);
    rect(b, x, y + 9, 2, 7, WOOD[2]); rect(b, x + 16, y + 9, 2, 7, WOOD[2]);
    dot(b, x + 1, y + 10, WOOD[0]); dot(b, x + 16, y + 10, WOOD[0]); dot(b, x + 1, y + 14, WOOD[0]); dot(b, x + 16, y + 14, WOOD[0]);
  }
  // cuộn dây thừng nhìn từ trên: hai vòng dây, lỗ giữa thấy sàn
  function coil(b, cx, cy) {
    const rx = 8, ry = 5.6;
    for (let y = -7; y <= 7; y++)
      for (let x = -9; x <= 9; x++) {
        const d = Math.hypot(x / rx, y / ry);
        if (d > 1.14) continue;
        const twist = ((x + y * 2 + 40) % 4) === 0;
        let c = null;
        if (d > 0.98) c = "#4a2a30";
        else if (d > 0.72) c = y > 2 ? (twist ? "#7c5440" : "#c99a64") : twist ? "#c99a64" : "#f4dca8";
        else if (d > 0.6) c = "#5a3430";
        else if (d > 0.34) c = y > 1 ? (twist ? "#7c5440" : "#b98a5a") : twist ? "#b98a5a" : "#e8c98e";
        else if (d > 0.2) c = "#4a2a30";
        if (c) dot(b, cx + x, cy + y, c);
      }
    for (const [dx, dy] of [[6, 3], [7, 4], [8, 5], [9, 5], [10, 6]]) {
      dot(b, cx + dx, cy + dy, "#f4dca8"); dot(b, cx + dx, cy + dy + 1, "#4a2a30");
    }
  }

  // y lớn nhất để một vật cao h vẫn nằm ngoài vùng sóng tràn
  const dryLimit = (x, h) => {
    let top = H;
    for (let i = 0; i < 9; i++) top = Math.min(top, shoreY(x + i) - swashAmp(x + i));
    return Math.floor(top) - h - 1;
  };
  const CAMP = { x: 20, y: 44 };

  // ---------- LỚP 3: người và mòng biển ----------
  const SKIN = { s: "#ffd0a4", S: "#e99c78", c: "#f4877c", e: "#3a1e36" };
  const FISHER = art([
    "......oooooo.....",
    ".....oyyyaaao....",
    "....oyaaaaaaAo...",
    "....orrrrrrrro...",
    ".oooyyaaaaaaaooo.",
    ".oyyaaaaaaaaaAAo.",
    "..ooAAAAAAAAAoo..",
    "...okhhsssssso...",
    "...okhhssesseo...",
    "...okhSssessec...",
    "...okkSsssssco...",
    "....okSsssssSo...",
    ".....ooSSSSoo....",
    "....oTtttllto....",
    "...oTTtttttllo...",
    "...oTtTttttttoo..",
    "...oTtTTTTtsssso.",
    "...oTtTtttTsssso.",
    "...oossttttoooo..",
    "....opppppppo....",
    "....oPPpppppo....",
    "....oPpoooppo....",
    "....oPpo..oppo...",
    "...obbbo..obbbo..",
    "...ooooo..ooooo..",
  ], { ...SKIN, o: "#46243a", k: "#4a2430", h: "#7a4030", y: "#ffe89a", a: "#f0c458", A: "#c08a3c", r: "#d8494a", t: "#3f86c8", T: "#2c5c9a", l: "#6fb0e0", p: "#8a6448", P: "#66463c", b: "#4a2c34" });

  const SITTER = art([
    ".....oooooo.....",
    "...ookHHhhkoo...",
    "..okhHHhhhhhko..",
    "..khHhhhhhhhhk..",
    ".okhhhhsshhhhko.",
    ".khhhsssssssshk.",
    ".khhssssssssssk.",
    ".khhssessssessk.",
    ".khhssessssessk.",
    ".khhscsssssscsk.",
    ".khhhsssmmsshhk.",
    ".khhhooSSSoohhk.",
    ".khhtttSSSttthk.",
    "..kostttttttsok.",
    "..ossTtttttTsso.",
    "..osoTtttttTsso.",
    "..ossssTTTssiio.",
    "...oppppppppJJo.",
    "...opppPoPppjJo.",
    "...osssSoSssso..",
    "....osso.osso...",
    "....osSo.oSso...",
    "...obbbo.obbbo..",
    "...ooooo.ooooo..",
  ], { ...SKIN, o: "#46243a", k: "#24142c", h: "#3c2440", H: "#6a466a", g: "#4a2c4c", q: "#7ab4d8", m: "#c85462", t: "#ffc84c", T: "#e0903c", p: "#f4efe4", P: "#c2b4bc", b: "#c8567a", i: "#fff6e6", J: "#f08a4a", j: "#ffb066" });

  const WALK_PAL = { ...SKIN, o: "#46243a", k: "#5a2a20", h: "#a04c28", H: "#d07838", r: "#3fb0a4", t: "#f0705c", T: "#c04850", l: "#ff9c7c", p: "#f4efe4", P: "#c2b4bc", b: "#8a5a40" };
  const WALK_TOP = [
    "......ooooo...",
    "....ookHHHkoo.",
    "...okhHHhhhhko",
    "..rrkhhhhhhhho",
    ".okrkhhhhssso.",
    ".khhkhhhssseo.",
    ".khk.khhssseo.",
    ".kk..okSsssco.",
    "......oSSsso..",
    ".....otttto...",
    "....oTtttlo...",
    "....oTtsttlo..",
    "....oTtssto...",
    "....ooTtsso...",
    ".....oppppo...",
    ".....opPppo...",
  ];
  const WALK_LEGS = [
    [".....osPsso...", "....oSSooso...", "...oSSo..oso..", "..oSSo...osso.", "..obbo...obbo.", "..ooo.....ooo."],
    [".....ossso....", ".....oSsso....", "......Ssso....", ".....obbso....", ".....ooobbo...", "........oo...."],
    [".....ossSo....", "....osooSSo...", "...oso..oSSo..", "..osso...oSSo.", "..obbo...obbo.", "..ooo.....ooo."],
    [".....ossso....", ".....osSso....", ".....osSS.....", ".....osbbo....", ".....obboo....", ".....ooo......"],
  ];
  const WALKER = WALK_LEGS.map((legs) => art([...WALK_TOP, ...legs], WALK_PAL));

  const GULL_PAL = { o: "#4a3a5c", w: "#fbf6ec", s: "#d8d2e0", g: "#9aa4bc", k: "#4c4c6c", e: "#2a1a30", y: "#f4b63c", r: "#e87a3c" };
  const GULL_STAND = art([
    "..oooo......",
    ".owwwwo.....",
    ".owewwo.....",
    "yyowwso.....",
    "...owwsooo..",
    "...owwwgggoo",
    "...owwggggkk",
    "....oswwggo.",
    ".....oooooo.",
    ".....r..r...",
    "....rr.rr...",
  ], GULL_PAL);
  const GULL_PECK = art([
    "............",
    "............",
    "............",
    "...oooo.....",
    "..owwwwoooo.",
    ".owewwwgggoo",
    ".oswwwggggkk",
    "yyoosswwggo.",
    "y....oooooo.",
    ".....r..r...",
    "....rr.rr...",
  ], GULL_PAL);
  const GULL_FLY = [
    art([
      ".ok..........ko..",
      ".oggo......oggo..",
      "..owgo....ogwo...",
      "...owwo..owwo....",
      "....owwoowwooo...",
      ".oookwwwwwwwwewo.",
      ".kgggwwwwwwwwwoyy",
      "....oosssssooo...",
      "......ooooo......",
    ], GULL_PAL),
    art([
      ".................", ".................", "kk.............kk", "oggoo.......ooggo", ".owwwwoo.oowwwwo.", "..ooowwwowwwooo..", ".....owwwwwwewo..", "....oossssswwoyy.", "......ooooooo....",
    ], GULL_PAL),
    art([
      ".................", ".................", "......ooooo......", "...oowwwwwwwoo...", "..owwwwwwwwwwewo.", ".owwoosssssowwoyy", ".ogo..ooooo..ogo.", "ogko.........okgo", "kk.............kk",
    ], GULL_PAL),
  ];

  function walker(t) {
    const half = PERIOD, k = t % (half * 2), going = k < half ? 1 : -1;
    const u = k < half ? k / half : 1 - (k - half) / half;
    return { x: 372 + Math.round(u * 48), y: 150, flip: going < 0, frame: Math.floor(t / 3) % 4 };
  }
  const STAND = [
    { x: 230, y: 160, flip: false, peck: [20, 30], shade: true },
    { x: 248, y: 170, flip: true, peck: [62, 74], shade: true },
    { x: PIER.x1 - 4, y: SIDE_POSTS[1] - 21, flip: true, peck: [999, 999], shade: false },
    { x: 8, y: 172, flip: true, peck: [44, 50], shade: false },
    { x: 428, y: 281, flip: false, peck: [80, 90], shade: true },
  ];
  const flyers = [
    { cx: 160, cy: 270, rx: 46, ry: 13, dir: 1, ph: 0.1 },
    { cx: 366, cy: 74, rx: 34, ry: 12, dir: -1, ph: 0.6 },
    { cx: 420, cy: 232, rx: 32, ry: 11, dir: 1, ph: 0.35 },
  ];
  function flyer(f, t) {
    const a = TAU * (f.dir * (t / T) + f.ph);
    const x = f.cx + f.rx * Math.cos(a), y = f.cy + f.ry * Math.sin(a) - 1.5 * Math.sin((TAU * t) / 24 + f.ph * 9);
    const vx = -Math.sin(a) * f.dir;
    const k = (t + Math.round(f.ph * 24)) % 24;
    const pose = k < 4 ? 0 : k < 7 ? 1 : k < 11 ? 2 : k < 14 ? 1 : 1;
    return { x: Math.round(x), y: Math.round(y), flip: vx < 0, pose };
  }

  // cần câu, dây và phao
  function rodState(t) {
    const breathe = t % 24 < 12 ? 0 : 1;
    const k = t % 48, nibble = k >= 36 && k < 44 ? [1, 2, 0, 2, 1, 1, 0, 0][k - 36] : 0;
    return { breathe, nibble, hand: [PIER.hx1 - 4, PIER.y1 + 8 + breathe], tip: [PIER.hx1 + 26, PIER.y1 - 14 + breathe + nibble], float: [PIER.hx1 + 34, PIER.y1 + 22 + (nibble ? 2 : Math.round(0.7 * Math.sin((TAU * t) / 24)))] };
  }

  // ---------- danh sách vật: màn hình và việc tách asset dùng chung ----------
  // mỗi mục: lớp vẽ, thư mục, tên, chu kỳ khung, cách vẽ (draw) hoặc khung + vị trí (sprite), bóng (shadow)
  const parts = [];
  const add = (layer, dir, name, o) => parts.push({ layer, dir, name, period: 1, ...o });
  const pad2 = (n) => String(n).padStart(2, "0");
  const cell = (w, h, list) => {
    const c = new P.Buf(w, h);
    for (const [img, x, y] of list) paste(c, img, x, y);
    return c;
  };
  // vẽ ở toạ độ khu nghỉ rồi dời theo CAMP
  const camped = (fn) => (b) => { const c = buf(); fn(c); paste(b, c, CAMP.x - OX, CAMP.y - OY); };

  add("ground", "ground", "beach_ground", { draw: (b) => paste(b, drawGround(), -OX, -OY) });
  add("water", "fx", "beach_water", { period: T, tile: PER, draw: (b, t) => paste(b, drawWater(t), -OX, -OY) });

  // cầu tàu và thuyền
  const PIER_IMG = drawPier();
  add("structures", "shadows", "beach_pier_under_shadow", { draw: (b) => rect(b, PIER.hx0 + 2, PIER.hy1 + 4, PIER.hx1 - PIER.hx0 - 4, 4, "#14224a", 140) });
  add("structures", "structures", "beach_pier", { draw: (b) => paste(b, PIER_IMG, -OX, -OY), shadow: pierShadow, footY: PIER.hy1 + 12 });
  add("structures", "structures", "beach_boat_rope", {
    period: PERIOD,
    draw: (b, t) => rope(b, BOAT.x + BOAT.L - 2, BOAT.y - 3 + boatBob(t), PIER.x0 - 2, SIDE_POSTS.at(-1) - 6, 7),
  });
  add("structures", "structures", "beach_boat", {
    period: PERIOD, footY: BOAT.y + 18,
    draw: (b, t) => paste(b, boatSprite(t), BOAT.x - 4, BOAT.y - 47 + boatBob(t)),
    shadow: (s, t) => {
      const bob = boatBob(t);
      for (let i = 0; i < BOAT.L; i++) {
        const { half, mid, hull } = boatShape(i / (BOAT.L - 1));
        s.rect(BOAT.x + i + 4, BOAT.y + mid + half + hull + bob - 1, 1, 6);
      }
    },
  });
  add("structures", "structures", "beach_sailboat", {
    period: T,
    sprite: (t) => { const f = farPos(t); return { img: FAR, x: f.x - 14, y: f.y - 14 }; },
    shadow: (s, t) => { const f = farPos(t); s.rect(f.x - 6, f.y + 13, 24, 3); },
  });

  // bọt quanh chân cầu, thân thuyền, vệt rẽ nước
  add("structFoam", "fx", "beach_foam_pier", {
    period: PERIOD,
    draw: (b, t) => {
      for (const [i, px] of FRONT_POSTS.entries()) foamRing(b, px + 1, PIER.hy1 + 11, 4, t, i * 0.23);
      for (const y of SIDE_POSTS) {
        const by = y + 9;
        if (by > shoreY(PIER.x0) + 1) { foamRing(b, PIER.x0 - 2, by, 3, t, y / 60); foamRing(b, PIER.x1, by, 3, t, y / 47); }
      }
      foamRing(b, PIER.hx0 - 2, PIER.hy1 + 11, 3, t, 0.4); foamRing(b, PIER.hx1, PIER.hy1 + 11, 3, t, 0.7);
    },
  });
  add("structFoam", "fx", "beach_foam_boat", {
    period: PERIOD,
    draw: (b, t) => {
      const bob = boatBob(t);
      for (let i = 1; i < BOAT.L; i++) {
        const u = i / (BOAT.L - 1), { half, mid, hull } = boatShape(u), y = BOAT.y + mid + half + hull + bob + 1;
        const k = Math.sin(i / 4 - (TAU * t) / PERIOD * 2);
        if (k > -0.5) dot(b, BOAT.x + i, y + (u < 0.3 ? 1 : 0), "#dcf5ec", k > 0.3 ? 235 : 150);
        if (k > 0.75) dot(b, BOAT.x + i, y + 3, "#a8e2da", 170);
      }
    },
  });
  add("structFoam", "fx", "beach_wake", {
    period: T,
    draw: (b, t) => {
      const f = farPos(t), dir = Math.cos((TAU * t) / T) >= 0 ? 1 : -1;
      rect(b, f.x - 10, f.y + 13, 22, 1, "#c8eee6", 200);
      for (let i = 0; i < 4; i++) {
        const x = f.x - dir * (14 + i * 6 + ((t / 2) % 6));
        rect(b, x - 2, f.y + 11 - i, 4, 1, "#b4e4e4", 200 - i * 45);
        rect(b, x - 2, f.y + 14 + i, 4, 1, "#b4e4e4", 170 - i * 40);
      }
    },
  });

  // bọt quanh đá và đảo
  for (const [name, side] of [["beach_foam_rocks_left", (x) => x < VW / 2], ["beach_foam_rocks_right", (x) => x >= VW / 2]])
    add("propsFoam", "fx", name, {
      period: PERIOD,
      draw: (b, t) => ROCKS.forEach(([x, y, rx, ry], i) => { if (side(x) && y + ry > shoreY(x) - 6) foamRing(b, x, y + ry, rx + 1, t, i * 0.19); }),
    });
  add("propsFoam", "fx", "beach_foam_islet", {
    period: PERIOD,
    draw: (b, t) => {
      for (let i = 0; i < 150; i++) {
        const a = (i / 150) * TAU, k = Math.sin(a * 7 - (TAU * t) / PERIOD * 2), low = Math.sin(a) > -0.2;
        if (k < -0.55) continue;
        const g = k > 0.55 ? 4 : 3;
        dot(b, ISLET.x + (ISLET.rx + g) * Math.cos(a), ISLET.y + 5 + (ISLET.ry + g - 1) * Math.sin(a), "#e4f8ee", low ? 230 : 140);
      }
    },
  });

  // bóng dừa nằm dưới mọi đồ vật, thân và tán vẽ ở lớp trước
  PALMS.forEach((p, i) => {
    if (!p.islet) add("propsBack", "props", "beach_palm_" + pad2(i + 1), { sg: 0, period: PERIOD, shadow: (s, t) => palmShadow(s, i, t) });
  });
  BUSHES.forEach(([x, y, r], i) => add("propsBack", "props", "beach_bush_" + pad2(i + 1), {
    draw: (b) => bush(b, x, y, r), shadow: (s) => s.ellipse(x + 4, y + r, r * 1.6, r * 0.5), footY: y + r,
  }));
  for (const [name, x0, x1] of [["beach_fence_short", 192, 234], ["beach_fence_long", 270, 340]])
  {
    add("propsBack", "shadows", name + "_shadow", { draw: (b) => rect(b, x0, 39, x1 - x0 + 3, 2, "#2d5f48", 150) });
    add("propsBack", "props", name, { draw: (b) => fence(b, x0, x1, 38), footY: 39 });
  }
  add("propsBack", "props", "beach_towel", { draw: camped(towel), shadow: (s) => { s.rect(75 + CAMP.x, 116 + CAMP.y, 30, 1); s.rect(104 + CAMP.x, 92 + CAMP.y, 1, 25); } });
  add("propsBack", "props", "beach_umbrella_pole", { draw: camped(umbrellaPole), shadow: (s) => s.ellipse(136 + CAMP.x, 108 + CAMP.y, 31, 10), footY: 102 + CAMP.y });
  add("propsBack", "props", "beach_chair", { draw: camped(chair), shadow: (s) => s.ellipse(136 + CAMP.x, 112 + CAMP.y, 16, 4), footY: 112 + CAMP.y });
  add("propsBack", "props", "beach_bucket_red", { draw: camped((c) => paste(c, RED_BUCKET, 148, 106)), shadow: (s) => s.ellipse(156 + CAMP.x, 117 + CAMP.y, 8, 2.6) });
  add("propsBack", "props", "beach_spade", { draw: camped((c) => paste(c, SPADE, 160, 105)) });
  add("propsBack", "props", "beach_driftwood", { draw: (b) => driftwood(b, 204, 112), shadow: (s) => s.ellipse(228, 122, 24, 3), footY: 121 });
  add("propsBack", "props", "beach_islet", { draw: islet, shadow: (s) => s.ellipse(ISLET.x + 6, ISLET.y + 10, ISLET.rx + 2, ISLET.ry), footY: ISLET.y });
  add("propsBack", "props", "beach_rock_islet_01", { draw: (b) => rock(b, ISLET.x + 22, ISLET.y + 1, 8, 6, 3, true) });
  add("propsBack", "props", "beach_rock_islet_02", { draw: (b) => rock(b, ISLET.x - 25, ISLET.y + 5, 4, 3, 5, false) });
  add("propsBack", "props", "beach_starfish_orange", { draw: (b) => paste(b, art(STAR, STARS[0][2]), ISLET.x + 2, ISLET.y + 2) });
  ROCKS.forEach(([x, y, rx, ry, seed, moss], i) => add("propsBack", "props", "beach_rock_" + pad2(i + 1), {
    draw: (b) => rock(b, x, y, rx, ry, seed, moss), shadow: (s) => s.ellipse(x + 4, y + ry - 1, rx + 1, ry * 0.55), footY: y + ry,
  }));
  OUTER_ROCKS.forEach(([x, y, rx, ry], i) => add("propsBack", "props", "beach_rock_x" + pad2(i + 1), {
    draw: (b) => rock(b, x, y, rx, ry, i * 3 + 1, i % 3 === 0), shadow: (s) => s.ellipse(x + 4, y + ry - 1, rx + 1, ry * 0.55), footY: y + ry,
  }));
  for (const [x, y, h, ph] of [[-250, 130, 9, 0.2], [-160, 150, 7, 0.6], [-80, 90, 8, 0.1], [-200, 30, 9, 0.8], [570, 120, 8, 0.3], [660, 150, 9, 0.5], [760, 90, 7, 0.9], [-30, -30, 8, 0.45], [540, -20, 7, 0.15], [120, -40, 8, 0.7]])
    add("propsBack", "props", "beach_seagrass_h" + h, { period: PERIOD, draw: (b, t) => tuft(b, x, y, h, ph, t), footY: y + 2 });
  for (const [x, y] of [[-150, 352], [652, 334]]) add("propsBack", "props", "beach_islet", {
    footY: y, draw: (b) => { const o = { ...ISLET }; Object.assign(ISLET, { x, y }); islet(b); Object.assign(ISLET, o); },
    shadow: (s) => s.ellipse(x + 6, y + 10, ISLET.rx + 2, ISLET.ry),
  });
  const STAR_NAMES = ["orange", "pink", "amber"];
  STARS.forEach(([x, sy, pal], i) => {
    const y = Math.min(sy, dryLimit(x, 10));
    add("propsBack", "props", "beach_starfish_" + STAR_NAMES[i], { draw: (b) => paste(b, art(STAR, pal), x, y), shadow: (s) => s.rect(x + 2, y + 9, 7, 1) });
  });
  SHELLS.forEach(([x, y, rows, a, h]) => add("propsBack", "props", "beach_shell_" + (rows === SHELL_FAN ? "fan" : "spiral") + "_" + a.slice(1), {
    draw: (b) => paste(b, art(rows, { o: "#8a4a50", h, l: a, d: a }), x, Math.min(y, dryLimit(x, rows.length))),
  }));
  for (const [x, y, big] of PEBBLES)
    add("propsBack", "props", big ? "beach_pebble_big" : "beach_pebble_small", { draw: (b) => paste(b, big ? PEBBLE_BIG : PEBBLE, x, Math.min(y, dryLimit(x, 4))) });
  // đồ trên cầu tàu (chừa trống góc phải cho người câu)
  add("propsBack", "props", "beach_crate_fish", { draw: (b) => crate(b, PIER.hx0 + 3, PIER.y1 - 3), shadow: (s) => s.rect(PIER.hx0 + 8, PIER.y1 + 12, 16, 4), footY: PIER.y1 + 13 });
  add("propsBack", "props", "beach_bucket_wood", { draw: (b) => paste(b, WOOD_BUCKET, PIER.hx0 + 23, PIER.y1 + 5), shadow: (s) => s.ellipse(PIER.hx0 + 30, PIER.y1 + 14, 7, 2.5) });
  add("propsBack", "props", "beach_rope_coil", { draw: (b) => coil(b, PIER.x0 + 10, PIER.y0 + 57) });
  for (const [x, y, h, ph] of TUFTS) add("propsBack", "props", "beach_seagrass_h" + h, { period: PERIOD, draw: (b, t) => tuft(b, x, y, h, ph, t), footY: y + 2 });

  // mòng biển đứng, người trên bãi, người câu
  add("charsFoam", "fx", "beach_float_ripple", {
    period: PERIOD,
    draw: (b, t) => {
      const [fx, fy] = rodState(t).float, k = (t % 24) / 24;
      const rad = 3 + Math.round(k * 5), a = Math.round(220 * (1 - k));
      for (let i = 0; i < 40; i++) {
        const q = (i / 40) * TAU;
        dot(b, fx + rad * Math.cos(q), fy + 1 + rad * 0.45 * Math.sin(q), "#d8f4ee", a);
      }
      rect(b, fx - 1, fy + 2, 3, 1, "#e0574a", 110);
    },
  });
  const STAND_CELLS = [cell(12, 11, [[GULL_STAND, 0, 0]]), cell(12, 11, [[GULL_PECK, 0, 0]])];
  for (const g of STAND)
    add("chars", "chars", "beach_gull_stand", {
      period: T, footY: g.y + 11,
      sprite: (t) => ({ img: STAND_CELLS[t >= g.peck[0] && t < g.peck[1] && t % 4 < 2 ? 1 : 0], x: g.x, y: g.y, flip: g.flip }),
      shadow: g.shade ? (s) => s.ellipse(g.x + 8, g.y + 11, 6, 1.8) : null,
    });
  // người ngồi ghế: thở nhẹ
  const SIT_CELLS = [0, 1].map((br) => cell(SITTER.w, SITTER.h + 1, [[P.crop(SITTER, 0, 0, SITTER.w, 17), 0, br], [P.crop(SITTER, 0, 17 - br, SITTER.w, SITTER.h - 17 + br), 0, 17]]));
  add("chars", "chars", "beach_sitter", {
    period: 32, footY: 82 + CAMP.y + SITTER.h,
    sprite: (t) => ({ img: SIT_CELLS[t % 32 < 16 ? 0 : 1], x: 122 + CAMP.x, y: 82 + CAMP.y }),
    shadow: (s) => s.ellipse(133 + CAMP.x, 112 + CAMP.y, 9, 2.4),
  });
  // người đi dạo, nhấp nhô theo bước
  const WALK_CELLS = WALKER.map((img, i) => cell(14, img.h + 1, [[img, 0, i % 2 ? 0 : 1]]));
  add("chars", "chars", "beach_walker", {
    period: T, footY: 173,
    sprite: (t) => { const w = walker(t); return { img: WALK_CELLS[w.frame], x: w.x, y: w.y - 1, flip: w.flip }; },
    shadow: (s, t) => { const w = walker(t); s.ellipse(w.x + 10, w.y + 22, 8, 2.6); },
  });
  add("chars", "chars", "beach_fisher", {
    period: PERIOD, footY: PIER.y1 + 19,
    shadow: (s) => s.ellipse(PIER.hx1 - 11, PIER.y1 + 19, 9, 2.6),
    draw: (b, t) => {
      const r = rodState(t);
      paste(b, P.crop(FISHER, 0, 0, FISHER.w, 19), PIER.hx1 - 19, PIER.y1 - 6 + r.breathe);
      paste(b, P.crop(FISHER, 0, 19, FISHER.w, FISHER.h - 19), PIER.hx1 - 19, PIER.y1 + 13);
      const [hxr, hyr] = r.hand, [tx, ty] = r.tip, [fx, fy] = r.float;
      const mid = [hxr + 15, hyr - 15 + r.breathe];
      for (let i = 0; i <= 40; i++) {
        const q = bez([hxr - 4, hyr + 3], mid, [tx, ty], i / 40);
        dot(b, q[0], q[1], "#e6bb70"); if (i < 24) dot(b, q[0], q[1] + 1, "#6a3a24");
      }
      for (let i = 1; i <= 40; i++) {
        const u = i / 40, sag = (r.nibble ? 0 : 3) * Math.sin(Math.PI * u);
        dot(b, tx + (fx - tx) * u + sag, ty + (fy - ty) * u, "#fdf6e0", 175);
      }
      rect(b, fx - 1, fy - 1, 3, 1, "#e0574a"); rect(b, fx - 1, fy, 3, 1, "#fff6e6"); dot(b, fx, fy - 2, "#8a2e3c"); dot(b, fx - 1, fy - 1, "#ff9a72");
    },
  });

  // ô che và tán dừa nằm trên người
  add("propsFront", "props", "beach_umbrella_canopy", { draw: (b) => paste(b, UMBRELLA, CAMP.x - 1 - OX, CAMP.y - 1 - OY), footY: 103 + CAMP.y });
  PALMS.forEach((p, i) => add("propsFront", "props", "beach_palm_" + pad2(i + 1), {
    period: PERIOD, footY: p.base[1],
    draw: (b, t) => {
      paste(b, TRUNKS[i], -1 - OX, -1 - OY);
      tuft(b, p.base[0] - 3, p.base[1] - 1, p.islet ? 4 : 6, p.ph + 0.2, t);
      paste(b, canopy(i, t), p.top[0] - 49, p.top[1] - 49);
    },
  }));

  const FLY_CELLS = GULL_FLY.map((img) => cell(17, 9, [[img, 0, 0]]));
  flyers.forEach((f) => add("charsTop", "chars", "beach_gull_fly", {
    period: T,
    sprite: (t) => { const g = flyer(f, t); return { img: FLY_CELLS[g.pose], x: g.x, y: g.y, flip: g.flip }; },
    shadow: (s, t) => { const g = flyer(f, t); s.ellipse(g.x + 16, g.y + 30, 4, 1.4); },
  }));

  // ---------- ghép lớp ----------
  const shadowStrength = (layer) => (layer === "charsTop" ? [55, 60] : [88, 108]);
  // toàn bộ map của một vật (không kể bóng) ở khung t
  function renderPart(p, t) {
    const b = buf();
    if (p.draw) p.draw(b, t % p.period);
    else if (p.sprite) { const q = p.sprite(t % p.period); paste(b, q.img, q.x, q.y, q.flip); }
    return b;
  }
  // vật đứng yên chỉ vẽ một lần, cắt sát để dán lại cho nhanh
  function still(p) {
    if (!p.cached) {
      const full = renderPart(p, 0), r = P.bounds(full);
      p.cached = r ? { img: P.crop(full, r.x, r.y, r.w, r.h), x: r.x, y: r.y } : { img: new P.Buf(1, 1), x: 0, y: 0 };
    }
    return p.cached;
  }
  function paintLayer(id, t) {
    const b = buf(), mine = parts.filter((p) => p.layer === id);
    for (const sg of [0, 1]) {
      const s = shadowMask();
      let any = false;
      for (const p of mine) if (p.shadow && (p.sg ?? 1) === sg) { p.shadow(s, t % p.period); any = true; }
      if (any) s.paint(b, ...shadowStrength(id));
    }
    for (const p of mine) {
      if (p.sprite) { const q = p.sprite(t % p.period); paste(b, q.img, q.x, q.y, q.flip); }
      else if (!p.draw) continue;
      else if (p.period === 1) { const q = still(p); paste(b, q.img, q.x - OX, q.y - OY); }
      else p.draw(b, t % p.period);
    }
    return b;
  }

  // thứ tự vẽ từ dưới lên; "need" là các công tắc phải bật thì lớp mới hiện
  let ground = null;
  const ORDER = [
    { id: "ground", need: ["ground"], draw: () => ground || (ground = drawGround()) },
    { id: "water", need: ["fx"], draw: drawWater },
    ...[
      ["structures", ["structures"]], ["structFoam", ["fx", "structures"]], ["propsFoam", ["fx", "props"]], ["propsBack", ["props"]],
      ["charsFoam", ["fx", "npcs"]], ["chars", ["npcs"]], ["propsFront", ["props"]], ["charsTop", ["npcs"]],
    ].map(([id, need]) => ({ id, need, draw: (t) => paintLayer(id, t) })),
  ];
  const ALL = { ground: true, structures: true, props: true, npcs: true, fx: true };
  function frame(t, on = ALL) {
    const out = buf();
    for (const l of ORDER) if (l.need.every((n) => on[n])) paste(out, l.draw(((t % T) + T) % T), -OX, -OY);
    return out;
  }

  return {
    W, H, OX, OY, T, FPS, ORDER, frame, parts, renderPart, shadowMask, shadowStrength,
    sprites: { fisher: FISHER, sitter: SITTER, walker: WALKER, gullStand: GULL_STAND, gullPeck: GULL_PECK, gullFly: GULL_FLY },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = createBeach;
else root.createBeach = createBeach;
})(this);
