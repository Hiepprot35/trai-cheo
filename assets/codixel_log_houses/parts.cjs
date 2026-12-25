// Vật liệu và bộ phận: khúc gỗ, mộng góc, mái ván xẻ, rêu, cửa sổ, cửa, biển, khói.
// Ánh sáng từ trên-trái; tối ngả tím lạnh, sáng ngả vàng ấm; không dùng đen tuyền.
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const R = (...c) => c.map(hex);

const WOOD = {
  honey: R('#3a2230', '#6a3a24', '#8f5430', '#ad7038', '#c99048', '#e6bb70'),
  walnut: R('#2c1b2c', '#4c2b28', '#66392a', '#84502f', '#a26c3c', '#c49258'),
  cedar: R('#371c2e', '#64282a', '#87392e', '#a75234', '#c47244', '#e29e66'),
  birch: R('#4a3040', '#80543e', '#a87750', '#c59a66', '#dfbc82', '#f4dfae'),
  lacquer: R('#3a1630', '#6e1e2e', '#932a2e', '#b33c30', '#cf5c3a', '#ea9058'),
};
const ROOF = {
  red: R('#341a32', '#62233a', '#86303a', '#a8423c', '#c35c42', '#dd8a56'),
  rose: R('#3a1c3c', '#6c2e50', '#8f3f60', '#b0566c', '#cb7678', '#e6a48e'),
  orange: R('#3c1e2c', '#74341f', '#9a4a22', '#bd6428', '#da8634', '#f0b256'),
  green: R('#1c2a38', '#23493c', '#2f6340', '#457f42', '#689c48', '#9cbc58'),
  teal: R('#1d2440', '#21445a', '#27616a', '#368076', '#55a084', '#8ec49a'),
  blue: R('#1f1e40', '#27325e', '#314878', '#426392', '#6185a8', '#93aebc'),
  slate: R('#1e1c34', '#2b2c48', '#3b3f5a', '#50566e', '#6b7282', '#959896'),
  bark: R('#2a182a', '#472729', '#5f3628', '#7a492c', '#966236', '#b88a50'),
};
const STONE = R('#35263a', '#53465a', '#726a72', '#938c86', '#b5ae9a', '#d2cbac');
const MOSS = R('#1f3f3c', '#35682f', '#5a9030', '#8cb834', '#c2d456');
const GLOW = R('#7a3a2c', '#c2672c', '#eb9836', '#ffc454', '#ffe38a', '#fff6c4');
const INK = hex('#2e1a28');

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
const frac = v => v - Math.floor(v);
const hash = (x, y = 0) => frac(Math.sin(x * 127.1 + y * 311.7) * 43758.5453);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// dải phẳng, chỉ dither một dải mỏng ở ranh giới
const band = (v, x, y, n) => clamp(Math.round(v + bay(x, y) * 0.3), 0, n - 1);

function canvas(P, w, h) {
  const b = new P.Buf(w, h);
  b.dot = (x, y, c, a = 1) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= w || y >= h || a <= 0) return;
    const i = y * w + x, u = b.px[i], ua = (u >>> 24) / 255, oa = a + ua * (1 - a);
    const m = k => Math.round((c[k] * a + ((u >>> (8 * k)) & 255) * ua * (1 - a)) / oa);
    b.px[i] = ((Math.round(oa * 255) << 24) | (m(2) << 16) | (m(1) << 8) | m(0)) >>> 0;
  };
  b.box = (x, y, bw, bh, c, a) => { for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) b.dot(x + i, y + j, c, a); };
  return b;
}

const LOG = 7;
// tường khúc gỗ nằm ngang trong vùng mask(x, y)
function logs(b, ramp, x0, x1, y0, y1, seed, mask = () => true) {
  for (let y = y0; y <= y1; y++) {
    const row = Math.floor((y1 - y) / LOG), r = LOG - 1 - ((y1 - y) % LOG);
    const joint = x0 + 14 + Math.floor(hash(row, seed) * Math.max(1, x1 - x0 - 28));
    for (let x = x0; x <= x1; x++) {
      if (!mask(x, y)) continue;
      let v = [4.4, 3.8, 3.2, 3.0, 2.5, 1.8, 0.6][r];
      v += (x1 - x0 > 0 ? (0.5 - (x - x0) / (x1 - x0)) * 0.7 : 0) + (hash(row, seed + 3) - 0.5) * 0.5;
      let t = band(v, x, y, 5);
      const g = Math.floor((x + row * 5) / 9);                      // vân gỗ ngắn
      if ((r === 2 || r === 4) && hash(g, row + seed) > 0.72 && (x + row * 5) % 9 < 4) t = Math.max(1, t - 1);
      if (x === joint && r > 0 && r < 6 && x1 - x0 > 50) t = 1;
      b.dot(x, y, ramp[t]);
    }
  }
}
// đầu khúc gỗ tròn nhô ra ở góc (mộng): vòng năm, sáng mép trên-trái
function logEnd(b, ramp, cx, cy) {
  for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
    const d = Math.hypot(i, j);
    if (d > 3.3) continue;
    let t = d > 2.4 ? (i + j < -1 ? 3 : 0) : d > 1.4 ? 4 : d > 0.6 ? 3 : 2;
    if (d <= 2.4 && i + j < -1) t = Math.min(5, t + 1);
    b.dot(cx + i, cy + j, ramp[t]);
  }
}
function corner(b, ramp, x, y0, y1) {
  for (let y = y1; y >= y0 + 3; y -= LOG) logEnd(b, ramp, x, y - 3);
}
function foundation(b, x0, x1, y0, y1) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const row = y < y0 + 3 ? 0 : 1, id = Math.floor((x + row * 4) / 8), edge = (x + row * 4) % 8 === 0 || y === y0 + 3;
    let t = edge ? 1 : (y === y0 || y === y0 + 4) ? 4 : hash(id, row) > 0.5 ? 3 : 2;
    if (y === y1) t = 0;
    b.dot(x, y, STONE[t]);
  }
}

// mái ván xẻ: hàng ván so le trong vùng mask; top(x) là mép trên để đánh bóng theo độ cao
function shingles(b, ramp, x0, x1, y0, y1, mask, seed, lightX) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!mask(x, y)) continue;
    const row = Math.floor((y - y0) / 5), r = (y - y0) % 5, off = (row & 1) * 3 + (row % 3);
    const id = Math.floor((x + off) / 6), c = (x + off) % 6;
    let v = 3.5 - (y - y0) / Math.max(1, y1 - y0) * 1.1 - (x - x0) / Math.max(1, x1 - x0) * 0.9 + (lightX ? lightX(x) : 0);
    v += (hash(id, row + seed) - 0.5) * 1.1;
    let t = band(v, x, y, 5);
    if (r === 0) t = Math.min(5, t + 1);
    if (r === 4) t = Math.max(0, t - 2);
    if (c === 0 && r > 0) t = Math.max(0, t - 1);
    if (!mask(x, y - 1) || !mask(x - 1, y)) t = 5;                 // rim sáng mép trên-trái
    if (!mask(x, y + 1)) t = 0; else if (!mask(x, y + 2)) t = 1;
    b.dot(x, y, ramp[t]);
  }
}
// thân gỗ tròn làm nóc / viền mái
function beam(b, ramp, x0, y0, x1, y1, r = 2) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let k = 0; k <= n; k++) {
    const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
    for (let j = -r; j <= r; j++) b.dot(x, y + j, ramp[j === -r ? 5 : j < 0 ? 4 : j === r ? 0 : 2]);
  }
}
// mảng rêu và cỏ trên mái; ngọn cỏ nghiêng theo pha gió
function moss(b, spots, phase) {
  spots.forEach(([x, y], n) => {
    const w = 3 + Math.floor(hash(n, 9) * 5);
    for (let i = 0; i < w; i++) {
      b.dot(x + i, y, MOSS[i < w / 2 ? 3 : 2]); b.dot(x + i, y + 1, MOSS[1]);
      if (hash(i, n) > 0.55) b.dot(x + i, y + 2, MOSS[1]);
    }
    for (let i = 1; i < w; i += 2) {
      const sway = Math.round(Math.sin(phase * Math.PI * 2 + n * 1.7 + i));
      b.dot(x + i, y - 1, MOSS[3]); b.dot(x + i + sway, y - 2, MOSS[4]);
    }
  });
}

// cửa sổ: khung gỗ, ô kính sáng ấm; lit 0..1
function windowPane(b, wood, x, y, w, h, lit, o = {}) {
  b.box(x - 2, y - 2, w + 4, h + 4, wood[0]);
  b.box(x - 1, y - 1, w + 2, h + 2, wood[4]);
  b.box(x, y + h, w + 1, 1, wood[2]);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const v = 1.6 + lit * 2.2 - (j / h) * 0.3 + (1 - Math.hypot((i - w * 0.35) / w, (j - h * 0.65) / h)) * 1.1;
    b.dot(x + i, y + j, GLOW[band(v, x + i, y + j, 6)]);
  }
  if (o.goods) for (let i = 1; i < w - 3; i += 5) {                  // hàng bày trong tủ kính
    const c = [MOSS[2], ROOF.red[3], ROOF.blue[4], WOOD.birch[4], ROOF.rose[4]][Math.floor(hash(i + x, y) * 5)];
    b.box(x + i, y + h - 5, 3, 4, c); b.box(x + i, y + h - 5, 3, 1, GLOW[5]); b.box(x, y + h - 1, w, 1, wood[1]);
  }
  for (let i = Math.floor(w / (w > 16 ? 3 : 2)); i < w - 2; i += Math.floor(w / (w > 16 ? 3 : 2))) b.box(x + i, y, 1, h, wood[1]);
  if (h > 7) b.box(x, y + Math.floor(h * 0.45), w, 1, wood[1]);
  b.box(x - 3, y + h + 2, w + 6, 2, wood[3]); b.box(x - 3, y + h + 2, w + 6, 1, wood[5]);
  // quầng ấm hắt ra tường
  for (let j = -5; j < h + 5; j++) for (let i = -5; i < w + 5; i++) {
    const dx = Math.max(-i, i - w + 1, 0), dy = Math.max(-j, j - h + 1, 0), d = Math.hypot(dx, dy);
    if (d > 2 && d < 5 && lit > 0.35) b.dot(x + i, y + j, GLOW[3], (lit - 0.35) * 0.3 * (1 - (d - 2) / 3));
  }
}
// cửa ván; open 0..3: cánh thu dần về bản lề trái, lộ bên trong ấm
function door(b, wood, x, y, w, h, open) {
  b.box(x - 2, y - 2, w + 4, h + 2, wood[0]);
  b.box(x - 1, y - 1, w + 2, h + 1, wood[4]);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const v = 2.2 + (j / h) * 1.6 - Math.abs(i - w / 2) / w * 1.4;
    b.dot(x + i, y + j, GLOW[band(v, x + i, y + j, 6) - (open ? 0 : 2)] || GLOW[0]);
  }
  const leaf = Math.round(w * [1, 0.7, 0.45, 0.22][open]);
  for (let j = 0; j < h; j++) for (let i = 0; i < leaf; i++) {
    let t = i % 4 === 0 ? 1 : i % 4 === 1 ? 3 : 2;
    if (j === 3 || j === h - 4) t = 4; else if (j === 4 || j === h - 3) t = 1;
    if (i === leaf - 1 && open) t = 5;
    b.dot(x + i, y + j, wood[t]);
  }
  if (open < 2) { b.dot(x + leaf - 3, y + h / 2, GLOW[4]); b.dot(x + leaf - 3, y + h / 2 + 1, GLOW[1]); }
  b.box(x - 3, y + h, w + 6, 2, STONE[4]); b.box(x - 3, y + h + 2, w + 6, 1, STONE[2]);
}
function awning(b, cols, x0, x1, y) {
  const [a, c] = cols.map(hex), dim = k => k.map((v, i) => Math.round(v * [0.72, 0.66, 0.8][i]));
  for (let x = x0; x <= x1; x++) {
    const stripe = Math.floor((x - x0) / 5) & 1 ? c : a, sc = (x - x0) % 5;
    for (let j = 0; j < 8; j++) b.dot(x, y + j, j < 2 ? stripe : j < 6 ? stripe : dim(stripe));
    if (sc > 0 && sc < 4) b.dot(x, y + 8, dim(stripe));
    b.dot(x, y - 1, INK);
    for (let j = 9; j < 12; j++) b.dot(x, y + j, INK, 0.28 - (j - 9) * 0.08);
  }
}

const ICONS = {
  bread: ['..OOOOO..', '.OYYOYYO.', 'OYOYYOYYO', 'OOOOOOOOO', '.OOOOOOO.'],
  flower: ['...P.P...', '..PPYPP..', '...P.P...', '....G....', '..GGGG...'],
  cup: ['..W.W....', '.WWWWWW..', '.WOOOOWWW', '.WOOOOW.W', '..WWWW...'],
  boba: ['.....G...', '..WWWGW..', '..WOOOW..', '..WOOOW..', '..WKWKW..'],
  cross: ['...GGG...', '...GGG...', '.GGGGGGG.', '...GGG...', '...GGG...'],
  cart: ['O........', '.OWWWWWW.', '.OWWWWWW.', '..OOOOOO.', '..K...K..'],
  chair: ['..Y......', '..Y......', '..YYYYY..', '..Y...Y..', '..Y...Y..'],
  beer: ['.WWWWW...', '.YYYYYWW.', '.YYYYY.W.', '.YYYYYWW.', '.YYYYY...'],
  bag: ['...KKK...', '..K...K..', '.OOOOOOO.', '.OOYYYOO.', '.OOOOOOO.'],
  shirt: ['.PP...PP.', 'PPPPPPPPP', '..PPPPP..', '..PPPPP..', '..PPPPP..'],
  bowl: ['..W..W...', '.YYYYYYY.', 'RRRRRRRRR', '.RRRRRRR.', '..RRRRR..'],
  crate: ['.OOOOOOO.', '.OY.O.YO.', '.O.OYO.O.', '.OY.O.YO.', '.OOOOOOO.'],
  saw: ['OOO......', 'O.OWWWWWW', 'O.OWWWWW.', 'OOOWWWW..', '...W.W...'],
};
const INKS = { O: hex('#c87a34'), Y: hex('#ffd45a'), W: hex('#fff6dc'), P: hex('#e66a8c'), G: hex('#4fae5a'), K: hex('#3a2230'), R: hex('#b23c34') };
// biển gỗ treo đung đưa: hàng dưới lệch nhiều hơn hàng trên
function sign(b, wood, icon, x, y, sway) {
  b.box(x - 1, y - 4, 17, 2, wood[1]); b.box(x - 1, y - 4, 17, 1, wood[4]);
  for (const cx of [x + 2, x + 12]) { b.dot(cx, y - 2, INK); b.dot(cx, y - 1, INK); }
  for (let j = 0; j < 11; j++) {
    const dx = Math.round(sway * (j + 2) / 9);
    for (let i = 0; i < 15; i++) {
      let t = j === 0 || i === 0 ? 5 : j === 10 || i === 14 ? 0 : j === 9 || i === 13 ? 2 : 3;
      let c = wood[t];
      const ch = j >= 3 && j < 8 && i >= 3 && i < 12 ? ICONS[icon][j - 3][i - 3] : '.';
      if (ch !== '.') c = INKS[ch];
      b.dot(x + i + dx, y + j, c);
    }
  }
}
function chimney(b, x, y0, y1) {
  for (let y = y0; y <= y1; y++) for (let i = 0; i < 10; i++) {
    const row = Math.floor((y - y0) / 4), edge = (y - y0) % 4 === 3 || (i + row * 3) % 6 === 0;
    let t = edge ? 1 : i < 3 ? 4 : i < 7 ? 3 : 2;
    if (i === 0) t = 5; if (i === 9) t = 0;
    b.dot(x + i, y, STONE[t]);
  }
  b.box(x - 1, y0 - 3, 12, 3, STONE[3]); b.box(x - 1, y0 - 3, 12, 1, STONE[5]); b.box(x - 1, y0, 12, 1, STONE[0]);
  b.box(x + 2, y0 - 3, 6, 1, STONE[0]);
}
// ba cụm khói nối đuôi nhau; t 0..1 nên khung cuối khớp khung đầu
const SMOKE = R('#8a86a6', '#c6c3d4', '#f4f0ee');
function smoke(b, x, y, t) {
  for (let k = 0; k < 4; k++) {
    const a = frac(t + k / 4), cx = x + a * 7 + Math.sin(a * 6.283) * 2, cy = y - 3 - a * 25, r = 2.4 + a * 4.2;
    const alpha = a < 0.1 ? 0.55 + a * 4 : 0.95 * Math.pow(1 - (a - 0.1) / 0.9, 0.9);
    for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) {
      const d = Math.min(Math.hypot(i, j) / r, Math.hypot(i - r * 0.7, j - r * 0.3) / (r * 0.7));
      if (d > 1) continue;
      b.dot(cx + i, cy + j, SMOKE[i + j < -r * 0.5 ? 2 : i + j > r * 0.6 ? 0 : 1], alpha);
    }
  }
}

function shutters(b, wood, x, y, w, h) {
  for (const sx of [x - 6, x + w + 2]) for (let j = -1; j < h + 1; j++) for (let i = 0; i < 4; i++) b.dot(sx + i, y + j, wood[i === 0 ? 4 : i === 3 ? 0 : j % 3 === 0 ? 1 : 2]);
}
function flowerBox(b, wood, x, y, w) {
  b.box(x - 2, y, w + 4, 4, wood[1]); b.box(x - 2, y, w + 4, 1, wood[5]); b.box(x - 2, y + 4, w + 4, 1, INK, 0.3);
  for (let i = -1; i < w + 1; i += 2) { b.box(x + i, y - 2, 2, 2, MOSS[2 + (i & 2 ? 1 : 0)]); if (hash(x + i, y) > 0.4) b.dot(x + i, y - 3, [ROOF.rose[4], GLOW[4], ROOF.red[4]][Math.floor(hash(y, x + i) * 3)]); }
}
function lantern(b, x, y) {
  b.box(x - 2, y - 2, 5, 1, INK); b.box(x - 2, y - 1, 5, 7, ROOF.red[2]); b.box(x - 1, y - 1, 3, 7, GLOW[2]); b.box(x, y, 1, 4, GLOW[4]); b.box(x - 2, y + 6, 5, 1, INK);
  for (let j = -4; j < 11; j++) for (let i = -6; i < 7; i++) { const d = Math.hypot(i, j - 2); if (d > 4 && d < 6.5) b.dot(x + i, y + j, GLOW[3], 0.14); }
}
function barrel(b, x, y) {
  const w = WOOD.walnut;
  for (let j = 0; j < 14; j++) { const bulge = j < 2 || j > 11 ? 1 : 0;
    for (let i = bulge; i < 11 - bulge; i++) { let t = i < 3 ? 4 : i < 7 ? 3 : 2; if (i % 3 === 0) t -= 1; if (j === 3 || j === 10) t = 0; if (i === bulge || i === 10 - bulge || j === 13) t = 0; b.dot(x + i, y + j, w[t]); } }
  b.box(x + 2, y, 7, 3, w[5]); b.box(x + 3, y + 1, 5, 1, w[3]); b.box(x + 1, y + 14, 10, 1, INK, 0.3);
}
function crate(b, x, y, kind) {
  const w = WOOD.honey, fill = kind ? [ROOF.red[4], ROOF.red[3]] : [GLOW[3], GLOW[2]];
  for (let i = 0; i < 4; i++) { b.box(x + i * 2 + 1, y - 2 + (i & 1), 2, 2, fill[i & 1]); b.dot(x + i * 2 + 1, y - 2 + (i & 1), GLOW[5]); }
  b.box(x, y, 10, 8, w[0]); b.box(x + 1, y + 1, 8, 6, w[3]); b.box(x + 1, y + 1, 8, 1, w[5]); b.box(x + 1, y + 4, 8, 1, w[1]); b.box(x + 1, y + 8, 9, 1, INK, 0.3);
}
function bush(b, x, y, r) {
  for (let j = -r; j <= r; j++) for (let i = -r - 2; i <= r + 2; i++) {
    const d = (i / (r + 2)) ** 2 + (j / r) ** 2; if (d > 1) continue;
    const lit = -(i + j * 1.6) / r + (hash(x + i, y + j) - 0.5) * 1.2;
    b.dot(x + i, y + j, MOSS[d > 0.75 && lit < 0 ? 0 : lit > 0.8 ? 4 : lit > 0 ? 3 : lit > -0.8 ? 2 : 1]);
  }
}

module.exports = { shutters, flowerBox, lantern, barrel, crate, bush, WOOD, ROOF, STONE, MOSS, GLOW, INK, LOG, hash, hex, canvas, logs, logEnd, corner, foundation, shingles, beam, moss, windowPane, door, awning, sign, chimney, smoke };
