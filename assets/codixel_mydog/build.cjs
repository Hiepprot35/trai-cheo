// Chó nhà -> pixel art 64px. Chạy: node assets/codixel_mydog/build.cjs
const path = require("path"), os = require("os");
const P = require(path.join(os.homedir(), ".claude/skills/codixel/core/pixel.js"));
const DIR = __dirname;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const ramp = (...a) => a.map(hex);

// Ramp hue shift: tối ngả tím/xanh, sáng ngả vàng kem. Không có đen tuyền.
const R = {
  fur: ramp("#665a7a", "#918aa8", "#b9b4c8", "#d9d4da", "#eeeae6", "#fffcee"),
  red: ramp("#4e1033", "#7e1634", "#b31f30", "#da3b32", "#f26c48"),
  gold: ramp("#8a5530", "#c08a3a", "#e9bd57", "#ffe69a"),
  tag: ramp("#9c8272", "#cfb999", "#f0e2c2", "#fff8df"),
  pink: ramp("#8e5f72", "#b98690", "#dbaeac", "#f2d2c6"),
  nose: ramp("#2f2238", "#4a3747", "#6c5260", "#98797e"),
  green: ramp("#24423f", "#3f6a48", "#6f9a52"),
};
const OUT = { fur: ["#9c90ae", "#665a7a"], red: ["#7e1634", "#4e1033"], tag: ["#9c8272", "#7d6260"], gold: ["#8a5530", "#6a3a30"], pink: ["#9c90ae", "#665a7a"], nose: ["#4a3747", "#2f2238"], green: ["#3f6a48", "#24423f"] };

// ---------- hình học ----------
const poly = (pts) => (x, y) => {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const ell = (cx, cy, rx, ry, rot = 0) => (x, y) => {
  const c = Math.cos(rot), s = Math.sin(rot), dx = x - cx, dy = y - cy;
  return ((dx * c + dy * s) / rx) ** 2 + ((-dx * s + dy * c) / ry) ** 2 <= 1;
};
const cap = (ax, ay, bx, by, ra, rb = ra) => (x, y) => {
  const vx = bx - ax, vy = by - ay, t = P.clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy));
  return Math.hypot(x - ax - vx * t, y - ay - vy * t) <= ra + (rb - ra) * t;
};
const any = (...f) => (x, y) => f.some((g) => g(x, y));

function raster(fn, W, H, th = 0.5) {
  const m = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let n = 0;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) if (fn(x + (i + 0.5) / 4, y + (j + 0.5) / 4)) n++;
    m[y * W + x] = n >= 16 * th ? 1 : 0;
  }
  return m;
}
// ánh sáng từ trên-trái: pháp tuyến lấy từ mặt nạ đã làm mờ (khối tròn)
function volume(m, W, H, rad) {
  let h = Float32Array.from(m);
  for (let p = 0; p < 3; p++) {
    const n = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let s = 0, c = 0;
      for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) {
        const X = x + i, Y = y + j;
        s += X < 0 || Y < 0 || X >= W || Y >= H ? 0 : h[Y * W + X];
        c++;
      }
      n[y * W + x] = s / c;
    }
    h = n;
  }
  const g = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : h[y * W + x]);
  return (x, y) => {
    const gx = (g(x + 1, y) - g(x - 1, y)) * rad * 1.6, gy = (g(x, y + 1) - g(x, y - 1)) * rad * 1.6;
    const len = Math.hypot(gx, gy, 1);
    return (gx * 0.55 + gy * 0.85 + 0.55) / (len * 1.15); // ~0.48 ở mặt phẳng
  };
}

// ---------- dựng sprite ----------
// part: { m: mask, mat, val(x,y)->bậc thực, crease }
// pose = { lift: lưng nhô lên (px), bow, tag: nơ / thẻ nhô lên, ear: khung tai }
const SPLIT = 16; // hàng ảnh phía trên đường này thuộc phần lưng nhô lên khi hít vào
function compose(W, H0, parts, details, pose = {}, pad = 0) {
  const lift = pose.lift || 0, H = H0 + pad;
  const up = { bow: pose.bow || 0, tag: pose.tag || 0 };
  // toạ độ đích -> toạ độ nghỉ
  const inv = (bone, x, y) => {
    y -= pad;
    if (bone === "body" && lift) return [x, y < SPLIT ? Math.min(y + lift, SPLIT) : y];
    return [x, y + (up[bone] || 0)];
  };
  const fwd = (bone, x, y) => [x, y + pad - (bone === "body" ? (y < SPLIT ? lift : 0) : up[bone] || 0)];
  const owner = Array(W * H).fill(null);
  const mat = Array(W * H).fill(null), lv = new Int8Array(W * H), id = new Int16Array(W * H).fill(-1);
  parts.forEach((p, k) => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, [sx, sy] = inv(p.bone, x, y);
      if (sy < 0 || sy >= H0 || !p.m[sy * W + sx]) continue;
      const [lo, hi] = p.range || [1, R[p.mat].length - 1];
      const v = P.clamp(p.val(sx, sy), lo, hi), top = R[p.mat].length - 1;
      mat[i] = p.mat; id[i] = k; owner[i] = p.bone;
      lv[i] = P.band(v / top, top + 1, sx, sy, p.strip ?? 0.22); // dither bám theo hình, không nhấp nháy
    }
  });
  // dọn silhouette
  const solid = Uint8Array.from(mat, (m) => (m ? 1 : 0)), clean = P.smoothMask(solid, W, H);
  for (let i = 0; i < W * H; i++) {
    if (!clean[i]) mat[i] = null;
    else if (!mat[i]) { const n = [i - 1, i + 1, i - W, i + W].find((j) => mat[j]); mat[i] = mat[n]; lv[i] = lv[n]; id[i] = id[n]; owner[i] = owner[n]; }
  }
  // đường tách khối: phần nằm dưới tối đi ở chỗ giáp phần đè lên
  const base = Int8Array.from(lv);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (!mat[i]) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + dx, Y = y + dy, j = Y * W + X;
      if (X < 0 || Y < 0 || X >= W || Y >= H || !mat[j] || id[j] <= id[i]) continue;
      const d = parts[id[j]].crease || 0;
      if (d) lv[i] = Math.max(1, Math.min(lv[i], base[i] - d));
    }
  }
  // rim light: mép đón sáng (đỉnh đầu, lưng, cạnh trái) sáng hơn 1 nấc
  const s = (x, y) => x >= 0 && y >= 0 && x < W && y < H && mat[y * W + x];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (mat[i] && (!s(x, y - 1) || (!s(x - 1, y) && y - pad < H0 * 0.75))) lv[i] = Math.min(R[mat[i]].length - 1, lv[i] + 1);
  }
  details((x, y, m, l, bone = "body") => { const [X, Y] = fwd(bone, x, y), i = Y * W + X; mat[i] = m; lv[i] = l; owner[i] = bone; });
  // outline lấy màu tối của chính vùng bên cạnh
  const out = new P.Buf(W + 2, H + 2);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (mat[y * W + x]) out.pset(x + 1, y + 1, R[mat[y * W + x]][lv[y * W + x]]);
  for (let y = -1; y <= H; y++) for (let x = -1; x <= W; x++) {
    if (s(x, y)) continue;
    const below = s(x, y + 1), right = s(x + 1, y), left = s(x - 1, y), above = s(x, y - 1);
    const m = above || left || right || below;
    if (!m) continue;
    out.pset(x + 1, y + 1, hex(OUT[m][above || (left && !right && !below) ? 1 : 0]));
  }
  out.owner = owner; out.ow = W;
  return out;
}
const line = (set, pts, m, l) => pts.forEach(([x, y]) => set(x, y, m, l));

// tai trái: nghỉ, cụp nhẹ đầu tai (vẫy)
const EAR_L = [
  [".ooooo...", "oMmmmmoo.", "oMqppmmmo", ".oMqppmmo", ".oMqpppMo", "..oMqpMo.", "...oMMo.."],
  [".........", ".oooooo..", "oMmmmmmoo", "oMqqppmmo", ".oMMqppMo", "..oMqpMo.", "...oMMo.."],
];

// ================= A: đúng dáng trong ảnh =================
function poseA(pose = {}, pad = 0) {
  const src = P.load(path.join(DIR, "dog_cutout.png"));
  const W = 62, H = 44, K = 62 / 1320; // toạ độ đa giác đo trên ảnh cắt phóng 3x (1320x930)
  const Z = (pts) => poly(pts.map(([x, y]) => [x * K, y * K]));
  // độ sáng ảnh thật (trung bình theo ô) để giữ mảng sáng tối của lông
  const lum = new Float32Array(W * H), alpha = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let s = 0, n = 0, t = 0;
    for (let v = Math.floor(y / K / 3); v < (y + 1) / K / 3; v++) for (let u = Math.floor(x / K / 3); u < (x + 1) / K / 3; u++) {
      t++;
      const c = u < src.w && v < src.h ? src.px[v * src.w + u] : 0;
      if (c >>> 24 < 128) continue;
      const [r, g, b] = P.unpack(c);
      if (r - g > 45) continue; // bỏ ruy băng đỏ khi đo lông
      s += 0.3 * r + 0.59 * g + 0.11 * b; n++;
    }
    lum[y * W + x] = n ? s / n : -1; alpha[y * W + x] = n / t;
  }
  const sorted = [...lum].filter((v) => v >= 0).sort((a, b) => a - b);
  const p05 = sorted[(sorted.length * 0.05) | 0], p90 = sorted[(sorted.length * 0.9) | 0];
  const sil = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = Math.min(src.w - 1, ((x + 0.5) / K / 3) | 0), v = Math.min(src.h - 1, ((y + 0.5) / K / 3) | 0);
    sil[y * W + x] = src.px[v * src.w + u] >>> 24 >= 128 ? 1 : 0;
  }
  const fur = (m, bias = 0, rad = 3) => {
    const vol = volume(m, W, H, rad);
    return (x, y) => {
      const l = lum[y * W + x], t = l < 0 ? 0.6 : P.clamp((l - p05) / (p90 - p05));
      return 3.15 + (t - 0.65) * 1.5 + (vol(x, y) - 0.48) * 2.2 + bias;
    };
  };
  const part = (name, fn, mat, o = {}) => {
    const m = raster(fn, W, H, o.th);
    const p = { name, m, mat, range: o.range, crease: o.crease, strip: o.strip, bone: o.bone || "body" };
    p.val = o.val || (mat === "fur" ? fur(m, o.bias, o.rad) : (() => { const vol = volume(m, W, H, 2); return (x, y) => o.lv + (vol(x, y) - 0.48) * (o.k ?? 2); })());
    return p;
  };
  const body = sil.slice();
  const parts = [
    { name: "body", bone: "body", m: body, mat: "fur", range: [1, 4], val: fur(body, 0, 5), strip: 0.3 },
    part("haunch", Z([[50, 400], [95, 300], [190, 290], [262, 350], [290, 470], [250, 560], [150, 540], [60, 500]]), "fur", { range: [1, 4], crease: 0, rad: 4, bias: 0.1 }),
    part("hindpaw", Z([[8, 525], [40, 495], [110, 515], [180, 545], [235, 570], [245, 610], [215, 638], [140, 642], [90, 605], [25, 585]]), "fur", { bone: "hind", range: [1, 4], crease: 1, rad: 2 }),
    // ruy băng quanh thân
    part("band_l", Z([[465, 118], [555, 135], [470, 160], [385, 205], [345, 265], [325, 340], [345, 500], [300, 470], [276, 330], [282, 270], [330, 190], [385, 125]]), "red", { lv: 2, range: [1, 3] }),
    part("band_r", Z([[880, 150], [950, 165], [1020, 215], [1000, 222], [920, 195]]), "red", { lv: 2, range: [1, 3], th: 0.4 }),
    part("band_chest", Z([[470, 385], [565, 400], [520, 450], [455, 550], [400, 572], [392, 520], [420, 440]]), "red", { lv: 2, range: [1, 3] }),
    part("band_neck", Z([[870, 370], [990, 395], [1090, 465], [1143, 530], [1140, 570], [1080, 500], [990, 430], [870, 400]]), "red", { lv: 2, range: [1, 3], th: 0.35 }),
    // chân trước xa (bên phải ảnh)
    part("fore_r", Z([[1080, 640], [1185, 660], [1245, 750], [1315, 815], [1315, 850], [1270, 866], [1180, 850], [1150, 790], [1090, 785]]), "fur", { bone: "fore_r", range: [1, 4], crease: 2, rad: 2 }),
    // đầu
    part("head", Z([[590, 515], [690, 440], [760, 415], [880, 378], [990, 410], [1085, 480], [1140, 580], [1175, 660], [1110, 730], [1085, 790], [1000, 840], [950, 885], [870, 915], [780, 918], [710, 885], [690, 815], [630, 760], [600, 700], [610, 600]]), "fur", { bone: "head", range: [2, 4], crease: 3, rad: 4, bias: 0.25, strip: 0.2 }),
    part("muzzle", ell(825 * K, 815 * K, 140 * K, 105 * K, 0.15), "fur", { bone: "head", range: [2, 4], crease: 0, rad: 2, bias: 0.55 }),
    // chân trước gần
    part("fore_l", Z([[325, 690], [352, 620], [430, 575], [500, 600], [545, 680], [585, 760], [628, 830], [640, 875], [610, 912], [540, 920], [485, 895], [468, 830], [420, 750], [350, 718]]), "fur", { bone: "fore_l", range: [1, 4], crease: 2, rad: 3, bias: 0.15 }),
    // nơ
    part("tail_l", Z([[560, 140], [655, 150], [585, 230], [530, 290], [448, 358], [440, 275], [385, 255], [470, 200]]), "red", { bone: "bow", lv: 2.3, range: [1, 3], crease: 1 }),
    part("tail_r", Z([[672, 155], [760, 170], [800, 245], [870, 372], [800, 388], [748, 412], [712, 300], [680, 230]]), "red", { bone: "bow", lv: 2, range: [1, 3], crease: 1 }),
    part("tail_far", Z([[710, 145], [800, 150], [920, 220], [988, 268], [930, 270], [932, 308], [840, 250], [760, 200]]), "red", { bone: "bow", lv: 1.8, range: [1, 3], crease: 1 }),
    part("loop_l", Z([[465, 95], [480, 55], [520, 2], [575, 8], [625, 45], [665, 95], [660, 150], [600, 165], [520, 150], [470, 125]]), "red", { bone: "bow", lv: 2.6, k: 3, range: [1, 4], crease: 2 }),
    part("loop_r", Z([[722, 95], [760, 45], [820, 5], [858, 10], [900, 70], [925, 105], [918, 140], [850, 155], [770, 160], [720, 140]]), "red", { bone: "bow", lv: 2.3, k: 3, range: [1, 4], crease: 2 }),
    part("knot", Z([[655, 90], [722, 90], [730, 165], [660, 168]]), "red", { bone: "bow", lv: 2.6, range: [1, 4], crease: 2 }),
    part("tag", Z([[585, 240], [668, 244], [678, 292], [622, 466], [478, 420], [515, 318]]), "tag", { bone: "tag", lv: 2.2, k: 1, range: [1, 3], crease: 1, strip: 0.15 }),
  ];
  return compose(W, H, parts, (set) => {
    let bone = "body";
    const put = (x, y, m, l) => set(x, y, m, l, bone);
    const zx = (x) => Math.floor(x * K), zy = (y) => Math.floor(y * K);
    const zl = (pts, m, l) => {
      const mask = new Uint8Array(W * H);
      for (let k = 1; k < pts.length; k++) {
        const [ax, ay] = [zx(pts[k - 1][0]), zy(pts[k - 1][1])], [bx, by] = [zx(pts[k][0]), zy(pts[k][1])];
        const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
        for (let i = 0; i <= n; i++) mask[Math.round(ay + ((by - ay) * i) / n) * W + Math.round(ax + ((bx - ax) * i) / n)] = 1;
      }
      P.pixelPerfect(mask, W, H).forEach((v, i) => v && put(i % W, (i / W) | 0, m, l));
    };
    bone = "bow";
    // viền vàng nơ + lỗ vòng nơ + sọc caro
    zl([[500, 55], [545, 25], [620, 75]], "red", 0); zl([[760, 80], [830, 30], [880, 75]], "red", 0);
    zl([[480, 100], [515, 135], [575, 145]], "gold", 2); zl([[800, 145], [865, 135], [910, 100]], "gold", 2);
    zl([[450, 300], [560, 215], [640, 160]], "gold", 1); zl([[700, 185], [730, 280], [760, 390]], "gold", 1); zl([[755, 170], [850, 240], [930, 300]], "gold", 1);
    bone = "body";
    zl([[330, 195], [290, 270]], "gold", 1); zl([[420, 455], [398, 550]], "gold", 1);
    line(put, [[zx(775), zy(300)], [zx(800), zy(330)], [zx(310), zy(320)], [zx(430), zy(500)]], "green", 1);
    bone = "bow";
    put(zx(690), zy(118), "gold", 2);
    bone = "tag";
    // thẻ quà: cây thông + chữ
    const tx = zx(595), ty = zy(285);
    line(put, [[tx, ty], [tx - 1, ty + 1], [tx, ty + 1], [tx + 1, ty + 1]], "green", 1); put(tx, ty - 1, "gold", 2);
    zl([[535, 355], [610, 380]], "red", 2); zl([[520, 388], [612, 420]], "red", 2);
    bone = "bow";
    zl([[680, 165], [630, 245]], "gold", 1);
    // tai: vẽ tay. o=viền, m=lông sáng, M=lông vừa, p/q=hồng
    const stamp = (x0, y0, rows) => rows.forEach((r, j) => [...r].forEach((c, i) => {
      const t = { o: ["fur", 1], m: ["fur", 4], M: ["fur", 3], p: ["pink", 2], q: ["pink", 1] }[c];
      if (t) put(x0 + i, y0 + j, ...t);
    }));
    bone = "ear_l";
    stamp(zx(578), zy(440), EAR_L[pose.ear || 0]);
    bone = "ear_r";
    stamp(zx(1030), zy(590), ["..ooooo..", ".ommmmmoo", "ommppppmo", "ompppqqMo", "oMpqqqMo.", ".oMMMMo..", "..oooo..."]);
    bone = "head";
    zl([[700, 440], [770, 405], [880, 375], [975, 395], [1050, 440]], "fur", 2); // mép đỉnh đầu
    // mắt nhắm: cung cong
    const eye = (x, y) => { line(put, [[x, y], [x + 1, y + 1], [x + 2, y + 1], [x + 3, y + 1]], "nose", 1); };
    eye(zx(728), zy(642)); eye(zx(885), zy(710) - 0);
    // mũi + miệng + mõm
    const nx = zx(755), ny = zy(805);
    line(put, [[nx + 1, ny], [nx + 2, ny], [nx + 3, ny]], "nose", 2);
    line(put, [[nx, ny + 1], [nx + 1, ny + 1], [nx + 2, ny + 1], [nx + 3, ny + 1], [nx + 4, ny + 1]], "nose", 1);
    line(put, [[nx + 1, ny + 2], [nx + 2, ny + 2], [nx + 3, ny + 2]], "nose", 1);
    put(nx + 1, ny + 1, "nose", 0); put(nx + 3, ny + 2, "nose", 0); put(nx + 2, ny, "nose", 3);
    line(put, [[nx + 2, ny + 3], [nx + 1, ny + 4], [nx + 3, ny + 4], [nx + 4, ny + 4]], "fur", 1);
    // ngón chân
    for (const [x, y, b] of [[510, 885, "fore_l"], [560, 890, "fore_l"], [1225, 835, "fore_r"], [1270, 835, "fore_r"], [150, 610, "hind"], [195, 615, "hind"]]) {
      bone = b; line(put, [[zx(x), zy(y)], [zx(x), zy(y) + 1]], "fur", 1);
    }
  }, pose, pad);
}

// ================= B: góc nhìn ngang =================
function sideB() {
  const W = 62, H = 40;
  const part = (fn, mat, o = {}) => {
    const m = raster(fn, W, H, o.th), rad = o.rad ?? 3, vol = volume(m, W, H, rad);
    const base = o.lv ?? (mat === "fur" ? 3.15 : 2.2), k = o.k ?? (mat === "fur" ? 3 : 2.4);
    return { m, mat, range: o.range, crease: o.crease, strip: o.strip, val: (x, y) => base + (vol(x, y) - 0.48) * k };
  };
  const F = (fn, o = {}) => part(fn, "fur", { range: [1, 4], ...o });
  const parts = [
    F(cap(46, 34.5, 60, 35, 2.2), { lv: 2.2, rad: 2 }),                                  // chân trước xa
    F(poly([[44.5, 20], [47.5, 12.5], [49.5, 12], [53, 17], [52.5, 23]]), { lv: 2.4, rad: 2, range: [2, 3] }), // tai xa
    F(any(ell(22, 26, 16, 12.5), ell(31, 28, 10, 11), cap(20, 33, 38, 33, 6)), { rad: 6, strip: 0.3, k: 2.6, lv: 3.3, range: [2, 4] }), // thân
    F(ell(13.5, 28.5, 11, 10), { rad: 4, crease: 1, lv: 3.25, range: [2, 4] }),          // đùi sau
    F(any(ell(5.5, 33, 5.5, 4.5, -0.3), cap(5, 35, 13, 36, 2.5, 1.8)), { rad: 2, crease: 2, lv: 3.3 }), // đuôi cuộn
    F(any(cap(14, 36, 23, 36.3, 2.8, 2.4), ell(24, 36.4, 3.4, 2.4)), { rad: 2, crease: 3, lv: 3.3, range: [2, 4] }), // bàn chân sau
    part(poly([[20, 13], [25, 13.5], [24, 22], [24.5, 32], [26, 38], [21.5, 38], [20, 30], [19.5, 21]]), "red", { range: [1, 3], crease: 1 }),
    part(poly([[33, 17], [37, 19], [35.5, 27], [32.5, 33], [29, 34.5], [30.5, 27]]), "red", { range: [1, 3], crease: 1 }),
    F(any(ell(43.5, 25.5, 10.5, 9.2), ell(40, 29, 7.5, 6)), { rad: 4, crease: 3, lv: 3.4, range: [2, 4], strip: 0.2 }), // đầu
    F(any(ell(51.5, 30.2, 5.6, 4.2, 0.1), cap(46, 28, 53, 29.5, 4.5, 3.4)), { rad: 3, lv: 3.6, range: [2, 4] }), // mõm
    F(poly([[35.5, 22], [35.8, 12.5], [37.8, 11.2], [44, 17], [43, 21], [39, 23]]), { rad: 2, crease: 3, lv: 3.1, range: [2, 4] }), // tai gần
    F(any(cap(36, 34, 52, 36.6, 3.6, 2.4), ell(56.5, 36.4, 4.2, 2.6)), { rad: 2, crease: 3, lv: 3.4, range: [2, 4] }), // chân trước gần
    part(poly([[21, 12], [15, 14], [11, 19], [14, 19], [15, 21.5], [22, 14]]), "red", { range: [1, 3], crease: 1 }),
    part(poly([[23, 12], [29, 13], [34, 18], [31, 18.5], [31, 21], [23, 14]]), "red", { range: [1, 3], crease: 1 }),
    part(poly([[21, 10], [17, 4], [13, 3], [11, 7], [13, 13], [18, 13.5]]), "red", { lv: 2.6, k: 3.5, range: [1, 4], crease: 2 }),
    part(poly([[23, 10], [27, 3.5], [31, 2.5], [33.5, 6], [31, 12], [26, 13.5]]), "red", { lv: 2.3, k: 3.5, range: [1, 4], crease: 2 }),
    part(ell(22, 11.5, 2.6, 2.8), "red", { lv: 2.8, range: [1, 4], crease: 2 }),
    part(poly([[25.5, 17], [29, 17], [30.5, 19.5], [30, 26], [23.5, 25.5], [23.5, 19]]), "tag", { range: [1, 3], crease: 1, k: 1, strip: 0.15 }),
  ];
  return compose(W, H, parts, (set) => {
    const L = (pts, m, l) => line(set, pts, m, l);
    // nơ: lỗ vòng, viền vàng, sọc
    L([[14, 6], [15, 7], [16, 8], [17, 8]], "red", 0); L([[30, 5], [29, 6], [28, 7], [27, 8]], "red", 0);
    L([[12, 10], [13, 11], [14, 12], [15, 12], [16, 12]], "gold", 2); L([[31, 10], [30, 11], [29, 12], [28, 12]], "gold", 2);
    L([[19, 14], [18, 15], [17, 16], [16, 17], [15, 18]], "gold", 1); L([[26, 14], [27, 15], [28, 16], [29, 17]], "gold", 1);
    L([[21, 22], [21, 23], [21, 24], [21, 25], [21, 26], [21, 27], [21, 28], [22, 29], [22, 30], [22, 31], [22, 32]], "gold", 1);
    L([[23, 28], [22, 25], [32, 26]], "green", 1); set(22, 11, "gold", 2);
    // thẻ: dây, cây thông, chữ
    L([[24, 14], [25, 15], [26, 16]], "gold", 1); set(27, 18, "gold", 2);
    L([[27, 19], [26, 20], [27, 20], [28, 20]], "green", 1); L([[25, 22], [26, 22], [28, 22], [26, 24], [27, 24]], "red", 2);
    // lòng tai
    L([[37, 14], [37, 15], [38, 15], [37, 16], [38, 16], [39, 16], [38, 17], [39, 17], [40, 17], [38, 18], [39, 18]], "pink", 2); L([[37, 17], [37, 18], [38, 19]], "pink", 1);
    L([[48, 15], [49, 16], [49, 15]], "pink", 1);
    // mắt nhắm
    L([[46, 24], [47, 25], [48, 25], [49, 25], [50, 24]], "nose", 1);
    // mũi (đầu mõm), miệng
    L([[55, 28], [56, 28]], "nose", 2); L([[54, 29], [55, 29], [56, 29], [57, 29]], "nose", 1); L([[55, 30], [56, 30], [57, 30]], "nose", 1);
    set(56, 30, "nose", 0); set(55, 28, "nose", 3);
    L([[55, 32], [54, 33], [53, 33], [52, 33], [51, 33], [50, 32]], "fur", 1);
    // ngón chân
    L([[58, 36], [58, 37], [60, 36], [60, 37], [24, 36], [24, 37], [26, 36], [26, 37]], "fur", 1);
  });
}

module.exports = { poseA, R, P, compose, raster, volume, poly, ell, cap, any, line };
if (require.main !== module) return;
const a = poseA(), b = sideB();
P.save(a, path.join(DIR, "dog_pose_64.png"));
P.save(b, path.join(DIR, "dog_side_64.png"));
const ref = P.resize(P.load(path.join(DIR, "dog_cutout.png")), 440, 310);
P.save(P.sheet([
  { buf: ref, label: "ANH GOC (TACH NEN)", scale: 1 },
  { buf: a, label: "A - DUNG DANG ANH", scale: 8 },
  { buf: b, label: "B - GOC NGANG", scale: 8 },
  { buf: a, label: "A 1X", scale: 1 }, { buf: a, label: "A 2X", scale: 2 }, { buf: b, label: "B 1X", scale: 1 }, { buf: b, label: "B 2X", scale: 2 },
], { cols: 3, bg: [86, 108, 84], check: [[96, 120, 92], [92, 115, 88]] }), path.join(DIR, "preview.png"));
for (const [n, s] of [["A", a], ["B", b]]) console.log(n, JSON.stringify(P.edgeCheck(s).nubs), s.w + "x" + s.h, "colors", P.colorCount(s).length, "top share", P.colorCount(s)[0].share.toFixed(2), JSON.stringify(Object.fromEntries(Object.entries(P.edgeCheck(s)).map(([k, v]) => [k, v.length]))));
