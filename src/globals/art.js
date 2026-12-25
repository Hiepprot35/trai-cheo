/* ========= bộ vẽ pixel: mọi hình đều vẽ bằng code, không dùng hình của game nào ========= */
const T = 16;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.max(0, Math.round(w)), Math.max(0, Math.round(h))); };
let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const lerp = (a, b, t) => a + (b - a) * t;
function track(keys, h) {
  for (let i = 1; i < keys.length; i++) if (h <= keys[i][0]) {
    const [h0, a] = keys[i - 1], [h1, b] = keys[i], t = (h - h0) / (h1 - h0 || 1);
    return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], t)) : lerp(a, b, t);
  }
  return keys[keys.length - 1][1];
}
const rgbOf = (() => { const [c, x] = mk(1, 1); return col => { x.clearRect(0, 0, 1, 1); x.fillStyle = col; x.fillRect(0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]]; }; })();
// viền nâu đậm quanh hình, như các vật thể trong game nông trại
function outline(c, col) {
  const w = c.width, h = c.height, x = c.getContext('2d'), d = x.getImageData(0, 0, w, h), a = d.data, add = [], [r, g, b] = rgbOf(col);
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) {
    if (a[(y * w + i) * 4 + 3]) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = i + dx, ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < w && ny < h && a[(ny * w + nx) * 4 + 3] > 0) { add.push((y * w + i) * 4); break; }
    }
  }
  for (const k of add) { a[k] = r; a[k + 1] = g; a[k + 2] = b; a[k + 3] = 255; }
  x.putImageData(d, 0, 0); return c;
}
// chữ pixel: vẽ chữ nhỏ rồi cắt ngưỡng để không bị mờ
function pixText(str, color, size = 8, bold = true) {
  const [c, x] = mk(str.length * size + 4, size + 4);
  x.font = `${bold ? 'bold ' : ''}${size}px ui-monospace,Menlo,Consolas,monospace`; x.textBaseline = 'top'; x.fillStyle = '#000'; x.fillText(str, 1, 1);
  const w = Math.ceil(x.measureText(str).width) + 2, d = x.getImageData(0, 0, c.width, c.height), a = d.data, [r, g, b] = rgbOf(color);
  for (let i = 0; i < a.length; i += 4) { const on = a[i + 3] > 110; a[i] = r; a[i + 1] = g; a[i + 2] = b; a[i + 3] = on ? 255 : 0; }
  x.putImageData(d, 0, 0);
  const [o, ox] = mk(w, size + 4); ox.drawImage(c, 0, 0); return o;
}

/* ---------- đất, đường, băng ---------- */
const SNOW = [], PATH = [], ICE = [];
const C = { snow: '#e9f1f8', snowSh: '#d3e0ed', snowHi: '#ffffff', ol: '#4a3326' };
for (let v = 0; v < 6; v++) {
  const [c, x] = mk(T, T); R(x, C.snow, 0, 0, T, T);
  for (let i = 0; i < 16; i++) R(x, rnd() < .55 ? C.snowSh : C.snowHi, rnd() * 15, rnd() * 15, rnd() < .3 ? 2 : 1, 1);
  if (v >= 4) { const gx = 3 + rnd() * 9, gy = 4 + rnd() * 8; for (const [dx, dy, cc] of [[0, 0, '#9fae83'], [1, -1, '#b9c49a'], [-1, -1, '#8b9a72'], [0, -2, '#b9c49a']]) R(x, cc, gx + dx, gy + dy, 1, 1); }
  SNOW.push(c);
}
for (let m = 0; m < 16; m++) {
  const [c, x] = mk(T, T); R(x, '#bf9a69', 0, 0, T, T);
  for (let i = 0; i < 18; i++) R(x, rnd() < .5 ? '#a98354' : '#d4b386', rnd() * 15, rnd() * 15, 1 + (rnd() < .3), 1);
  const edge = (side, nb) => {
    if (nb) return;
    for (let i = 0; i < T; i++) {
      const dep = 2 + (rnd() < .4 ? 1 : 0);
      if (side === 0) { R(x, C.snow, i, 0, 1, dep); R(x, '#a07a4c', i, dep, 1, 1); }
      if (side === 2) { R(x, C.snow, i, T - dep, 1, dep); R(x, '#a07a4c', i, T - dep - 1, 1, 1); }
      if (side === 3) { R(x, C.snow, 0, i, dep, 1); R(x, '#a07a4c', dep, i, 1, 1); }
      if (side === 1) { R(x, C.snow, T - dep, i, dep, 1); R(x, '#a07a4c', T - dep - 1, i, 1, 1); }
    }
  };
  edge(0, m & 1); edge(1, m & 2); edge(2, m & 4); edge(3, m & 8);
  PATH.push(c);
}
for (let m = 0; m < 16; m++) {
  const [c, x] = mk(T, T); R(x, '#bfe3f4', 0, 0, T, T);
  for (let i = 0; i < 5; i++) R(x, rnd() < .5 ? '#e8f7fd' : '#9fcfe6', rnd() * 12, rnd() * 15, 2 + rnd() * 3, 1);
  const e = (cond, rect) => { if (!cond) { R(x, '#7da6bf', ...rect); } };
  e(m & 1, [0, 0, T, 2]); e(m & 4, [0, T - 2, T, 2]); e(m & 8, [0, 0, 2, T]); e(m & 2, [T - 2, 0, 2, T]);
  ICE.push(c);
}

/* ---------- cây thông ---------- */
function giantPine() {
  const W = 96, H = 140, [c, x] = mk(W + 2, H + 2), cx = (W + 2) / 2;
  // thân cây to
  R(x, '#5a3822', cx - 6, H - 18, 12, 19);
  R(x, '#7c5033', cx - 4, H - 18, 5, 19);
  R(x, '#3d2415', cx + 3, H - 18, 3, 19);
  R(x, '#4f301c', cx - 9, H - 4, 4, 5);
  R(x, '#4f301c', cx + 5, H - 4, 4, 5);
  // 5 tầng tán thông khổng lồ phủ tuyết
  const tiers = 5, th = (H - 30) / tiers;
  const cols = ['#3f8c68', '#2e6e51', '#1f4f3c'];
  for (let t = 0; t < tiers; t++) {
    const top = 12 + t * th * 0.88, hgt = th + 16;
    const hw = 10 + t * ((W / 2 - 12) / (tiers - 1));
    for (let r = 0; r < hgt; r++) {
      const wave = (r === hgt - 1) ? 0 : Math.sin(r * 0.4) * 0.8;
      const half = Math.max(2, Math.round(hw * (r + 1) / hgt + wave)), y = Math.round(top + r);
      for (let i = -half; i <= half; i++) {
        const px = cx + i;
        let col = i < -half * 0.35 ? cols[0] : i > half * 0.35 ? cols[2] : cols[1];
        const snowTop = r < (t === 0 ? 8 : 4) && Math.abs(i) < half * (r < 2 ? 0.72 : 0.92);
        const snowTip = r >= hgt - 3 && ((Math.round(px) * 7 + t * 13) % 4 === 0);
        if (snowTop || snowTip) col = i > half * 0.3 ? C.snowSh : C.snowHi;
        x.fillStyle = col; x.fillRect(Math.round(px), y, 1, 1);
      }
    }
  }
  // dây kim tuyến vàng uốn lượn
  for (let s = 0; s < 4; s++) {
    const y0 = 24 + s * 22;
    const span = 18 + s * 16;
    for (let i = -span; i <= span; i++) {
      const t = i / span;
      const yy = Math.round(y0 + t * 6 + Math.sin(t * Math.PI) * 5);
      if (yy < H - 20) {
        R(x, '#ffe27a', cx + i, yy, 1, 2);
        if ((i + s) % 5 === 0) R(x, '#fff8c7', cx + i, yy, 1, 1);
      }
    }
  }
  // quả châu & đèn màu rực rỡ
  const cl = ['#ff5a5a', '#ffd25a', '#6fb8ff', '#ff9ad0', '#7ef29a', '#ffffff'];
  for (let i = 0; i < 64; i++) {
    const t = Math.floor(rnd() * tiers);
    const y = 18 + t * th * 0.88 + rnd() * (th + 6);
    const hw = 7 + ((y - 12) / (H - 30)) * (W / 2 - 14) * 0.85;
    if (y < H - 21) {
      const bx = Math.round(cx + (rnd() * 2 - 1) * hw), by = Math.round(y);
      const col = cl[i % cl.length];
      R(x, col, bx, by, 3, 3);
      R(x, '#ffffff', bx, by, 1, 1);
    }
  }
  // ngôi sao vàng to trên đỉnh
  R(x, '#e0a51d', cx - 5, 4, 10, 3);
  R(x, '#ffe27a', cx - 4, 3, 8, 5);
  R(x, '#ffe27a', cx - 1, 0, 3, 10);
  R(x, '#fff7be', cx - 2, 3, 5, 4);
  R(x, '#ffffff', cx - 1, 4, 2, 2);
  return outline(c, '#17342b');
}
const bush = () => { const sp = propsSheetImg && propCanvas('bush'); if (sp) return sp; const [c, x] = mk(20, 16); R(x, '#4d7a5a', 2, 6, 16, 8); R(x, '#5f9070', 4, 4, 11, 6); R(x, '#3d6648', 2, 11, 16, 3); R(x, C.snowHi, 4, 3, 10, 3); R(x, C.snowSh, 12, 5, 4, 2); R(x, '#cf4a4a', 6, 9, 2, 2); R(x, '#cf4a4a', 12, 8, 2, 2); return outline(c, '#17342b'); };
const rock = () => { const sp = propsSheetImg && propCanvas('rock'); if (sp) return sp; const [c, x] = mk(16, 12); R(x, '#9aa0ab', 2, 4, 12, 6); R(x, '#b7bdc7', 3, 3, 8, 4); R(x, C.snowHi, 3, 1, 8, 3); R(x, '#7b818c', 3, 8, 11, 2); return outline(c, '#3b3f4a'); };

/* ---------- nhà 2 tầng nhìn mặt ngang (side-view horizontal townhouse) ---------- */

/* ---------- nhà 2 tầng góc nhìn ngang thẳng (orthographic 2.5D side-view) ---------- */

/* ---------- biển phân khu đô thị ---------- */
function zoneSign(label) {
  const t = pixText(label, '#fff6dc', 7, true);
  const bw = Math.max(44, t.width + 10);
  const [c, g] = mk(bw + 4, 28);
  const cx = Math.round((bw + 4) / 2);
  R(g, '#5a3a22', cx - 2, 12, 4, 16); R(g, '#8a5a35', cx - 1, 12, 2, 16);
  R(g, '#3d5a73', 2, 3, bw, 12); R(g, '#527899', 3, 4, bw - 2, 2); R(g, '#2a3f52', 2, 14, bw, 2);
  g.drawImage(t, Math.round(cx - t.width / 2), 5);
  return outline(c, '#231a14');
}

/* ---------- đồ vật ---------- */
const KENNEL_COLORS = { '#e7c28a': 'kennel_0', '#e0e6ee': 'kennel_1', '#e3b0a0': 'kennel_2', '#b9d6b0': 'kennel_3' };
function kennel(body) {
  const sp = propsSheetImg && propCanvas(KENNEL_COLORS[body && body[0]] || 'kennel_0'); if (sp) return sp;
  const [c, x] = mk(30, 28);
  R(x, body[1], 3, 11, 24, 15); R(x, body[0], 3, 11, 24, 3); R(x, body[2], 3, 24, 24, 2);
  for (let i = 0; i < 24; i += 4) R(x, body[2], 3 + i, 13, 1, 11);
  for (let r = 0; r < 12; r++) { const ins = r; R(x, '#b9604f', 1 + ins, 2 + r, 28 - ins * 2, 1); }
  for (let r = 0; r < 6; r++) R(x, C.snowHi, 6 + r * 2, 2 + r, 18 - r * 4 + 1, 1);
  R(x, C.snowHi, 7, 2, 16, 3); R(x, C.snowSh, 8, 5, 14, 1);
  R(x, '#2a1a1a', 11, 15, 8, 11); R(x, '#2a1a1a', 12, 14, 6, 1);
  R(x, '#f0d49a', 9, 8, 12, 5); R(x, '#8a5a30', 9, 12, 12, 1);
  R(x, '#fff', 11, 9, 2, 2); R(x, '#fff', 17, 9, 2, 2); R(x, '#fff', 12, 10, 6, 1);
  return outline(c, '#3a2318');
}
function snowman() {
  const sp = propsSheetImg && propCanvas('snowman'); if (sp) return sp;
  const [c, x] = mk(20, 28);
  const ball = (cx, cy, r) => { for (let y = -r; y <= r; y++) for (let i = -r; i <= r; i++) if (i * i + y * y <= r * r + r * .4) { const t = (y + r) / (2 * r); x.fillStyle = i > r * .35 || t > .7 ? '#cfdcec' : i < -r * .3 && t < .5 ? '#ffffff' : '#eef4fb'; x.fillRect(cx + i, cy + y, 1, 1); } };
  ball(10, 21, 6); ball(10, 13, 4.5); ball(10, 7, 3.6);
  R(x, '#2b2b3a', 6, 3, 9, 2); R(x, '#2b2b3a', 7, -1, 7, 4); R(x, '#c8324a', 7, 2, 7, 1);
  R(x, '#2b2b3a', 8, 6, 1, 1); R(x, '#2b2b3a', 12, 6, 1, 1); R(x, '#f08a30', 10, 8, 4, 1); R(x, '#f0a050', 10, 8, 3, 1);
  R(x, '#c8324a', 6, 10, 9, 2); R(x, '#c8324a', 12, 12, 2, 4); R(x, '#2b2b3a', 10, 15, 1, 1); R(x, '#2b2b3a', 10, 19, 1, 1); R(x, '#2b2b3a', 10, 23, 1, 1);
  R(x, '#6b4630', 1, 11, 4, 1); R(x, '#6b4630', 16, 10, 4, 1);
  return outline(c, '#3b4a63');
}
function gifts() {
  const sp = propsSheetImg && propCanvas('gifts'); if (sp) return sp;
  const [c, x] = mk(24, 16);
  const box = (bx, by, w, h, col, rib) => { R(x, col, bx, by, w, h); R(x, '#ffffff22', bx, by, w, 2); R(x, rib, bx + (w >> 1) - 1, by, 2, h); R(x, rib, bx, by + (h >> 1) - 1, w, 2); R(x, rib, bx + (w >> 1) - 2, by - 2, 4, 2); };
  box(2, 6, 10, 8, '#d8324a', '#ffe27a'); box(11, 3, 9, 11, '#3b82c4', '#f6f6f6'); box(7, 9, 8, 6, '#2f9a5a', '#ffd25a');
  return outline(c, '#3a2318');
}
function hay() { const sp = propsSheetImg && propCanvas('hay'); if (sp) return sp; const [c, x] = mk(20, 16); R(x, '#e3bf62', 1, 3, 18, 11); R(x, '#f2d684', 1, 3, 18, 3); R(x, '#c99a3e', 1, 12, 18, 2); for (let i = 0; i < 6; i++) R(x, '#b98a35', 3 + i * 3, 6 + (i % 2) * 2, 1, 5); R(x, C.snowHi, 3, 1, 12, 3); return outline(c, '#4a3326'); }
function bench() { const sp = propsSheetImg && propCanvas('bench'); if (sp) return sp; const [c, x] = mk(28, 16); R(x, '#c58a52', 1, 4, 26, 4); R(x, '#dba573', 1, 4, 26, 1); R(x, '#a8703f', 2, 8, 2, 6); R(x, '#a8703f', 24, 8, 2, 6); R(x, '#a8703f', 1, 1, 26, 2); R(x, C.snowHi, 3, 0, 22, 2); return outline(c, '#3a2318'); }
function ball16(col) { const [c, x] = mk(7, 7); for (let y = 0; y < 7; y++) for (let i = 0; i < 7; i++) if ((i - 3) ** 2 + (y - 3) ** 2 <= 9) R(x, i + y < 5 ? '#ff8a8a' : col, i, y, 1, 1); R(x, '#fff', 2, 1, 2, 1); return outline(c, '#4a1a1a'); }
function heart() {
  const [c, x] = mk(9, 8), rows = ['.xx...xx.', 'xxxx.xxxx', 'xxxxxxxxx', 'xxxxxxxxx', '.xxxxxxx.', '..xxxxx..', '...xxx...', '....x....'];
  rows.forEach((r, y) => [...r].forEach((ch, i) => { if (ch === 'x') R(x, y < 2 && i < 4 ? '#ff8aa0' : '#ff4f74', i, y, 1, 1); }));
  return outline(c, '#7a1f3a');
}
function icon(kind) {
  const [c, x] = mk(16, 16);
  if (kind === 'hand') { R(x, '#f6d2b0', 4, 5, 8, 8); R(x, '#f6d2b0', 4, 2, 2, 4); R(x, '#f6d2b0', 7, 1, 2, 5); R(x, '#f6d2b0', 10, 2, 2, 4); R(x, '#f6d2b0', 2, 8, 3, 3); R(x, '#e0b088', 4, 12, 8, 1); R(x, '#ff4f74', 6, 8, 2, 2); R(x, '#ff4f74', 8, 8, 2, 2); R(x, '#ff4f74', 6, 9, 4, 2); R(x, '#ff4f74', 7, 11, 2, 1); }
  if (kind === 'ball') { for (let y = 0; y < 16; y++) for (let i = 0; i < 16; i++) if ((i - 7.5) ** 2 + (y - 7.5) ** 2 <= 36) R(x, i + y < 11 ? '#ff8a8a' : '#e63946', i, y, 1, 1); R(x, '#fff', 4, 4, 3, 2); R(x, '#fff', 4, 6, 1, 1); }
  if (kind === 'bell') { R(x, '#ffd25a', 4, 3, 8, 8); R(x, '#ffe58a', 5, 3, 3, 8); R(x, '#ffd25a', 2, 10, 12, 3); R(x, '#d9a52a', 2, 12, 12, 1); R(x, '#d9a52a', 11, 5, 1, 6); R(x, '#a8741a', 7, 13, 3, 2); R(x, '#ffd25a', 7, 1, 2, 2); R(x, '#d8324a', 3, 10, 10, 1); }
  return outline(c, '#4a2a10');
}

/* ---------- cô gái: hỗ trợ nhiều bộ đồ đổi ở Tiệm Thời Trang Nhật Bản ---------- */
const OUTFITS = [
  { id: 'noel', name: 'Đồ Noel (mặc định)', desc: 'Áo len trắng, váy hồng, nón Noel đỏ', top: '#ffffff', topSh: '#d9dbe6', skirt: '#f29ab5', skirtSh: '#d97796', accent: '#d97796', shoe: '#7a3f2a', hat: 'santa', hatC: '#d8324a', hatSh: '#a8243a' },
  { id: 'sakura', name: 'Yukata Anh Đào', desc: 'Yukata hồng phấn, đai obi kem, nơ cài tóc', top: '#f7c2d2', topSh: '#e593ae', skirt: '#f29ab5', skirtSh: '#c96f8f', accent: '#fff0d6', shoe: '#8a5a35', hat: 'bow', hatC: '#e85b86', hatSh: '#b83c63' },
  { id: 'matcha', name: 'Kimono Trà Xanh', desc: 'Kimono xanh matcha, đai vàng ấm, nơ kem', top: '#8cc493', topSh: '#659e6d', skirt: '#5e9468', skirtSh: '#416e4a', accent: '#f2c96b', shoe: '#6b4630', hat: 'bow', hatC: '#f2c96b', hatSh: '#c79a38' },
  { id: 'indigo', name: 'Hakama Chàm', desc: 'Áo kem cổ điển, váy hakama xanh chàm, ruy băng đỏ', top: '#f6eedc', topSh: '#d9cdb3', skirt: '#3d5478', skirtSh: '#283954', accent: '#c8402f', shoe: '#4a2f22', hat: 'bow', hatC: '#c8402f', hatSh: '#94281c' },
  { id: 'redcoat', name: 'Áo Khoác Đỏ', desc: 'Áo khoác dạ đỏ ấm, mũ beret trắng tuyết', top: '#c83e4d', topSh: '#962836', skirt: '#4a3d42', skirtSh: '#33282c', accent: '#f4ead3', shoe: '#4d2b1f', hat: 'beret', hatC: '#f4f8ff', hatSh: '#cfd9e8' },
  { id: 'sunny', name: 'Váy Nắng Xuân', desc: 'Áo vàng bơ, chân váy xanh trời, nơ nhỏ', top: '#f5d47a', topSh: '#d9ae4e', skirt: '#7cb7d9', skirtSh: '#568eb0', accent: '#ffffff', shoe: '#7a4b2a', hat: 'bow', hatC: '#7cb7d9', hatSh: '#4f7f9c' },
  { id: 'yepgown', name: 'Đầm Dạ Hội YEP', desc: 'Đầm đuôi cá trắng xanh băng lộng lẫy dự tiệc Tết', top: '#ffffff', topSh: '#cce0e0', skirt: '#ffffff', skirtSh: '#7fa1b5', accent: '#cce0e0', shoe: '#d8e4ea', hat: 'none', hatC: '#ffffff', hatSh: '#cce0e0' },
  { id: 'yepgown2', name: 'Đầm Công Chúa Kem Đào', desc: 'Đầm xòe bồng bềnh sắc kem đào sang trọng', top: '#ffeed6', topSh: '#d49a6a', skirt: '#ffeed6', skirtSh: '#d49a6a', accent: '#f5c89b', shoe: '#d9a473', hat: 'none', hatC: '#ffeed6', hatSh: '#d49a6a' },
  { id: 'yepgown3', name: 'Đầm Dạ Hội Ngân Hà', desc: 'Đầm xanh đêm tím huyền ảo lấp lánh ánh sao', top: '#1e1b4b', topSh: '#312e81', skirt: '#312e81', skirtSh: '#a855f7', accent: '#a855f7', shoe: '#6b21a8', hat: 'none', hatC: '#312e81', hatSh: '#a855f7' },
];
const outfitOf = id => OUTFITS.find(o => o.id === id) || OUTFITS[0];
let propsSheetImg = null;
const PROP_RECTS = {
  soil_raw: [0, 0, 24, 28],
  soil_tilled: [24, 0, 24, 28],
  hoe: [48, 0, 16, 16],
  bush: [64, 0, 20, 16],
  rock: [84, 0, 16, 12],
  snowman: [100, 0, 20, 28],
  gifts: [130, 0, 24, 16],
  hay: [154, 0, 20, 16],
  bench: [188, 0, 28, 16],
  kennel_0: [0, 40, 30, 28],
  kennel_1: [32, 40, 30, 28],
  kennel_2: [64, 40, 30, 28],
  kennel_3: [96, 40, 30, 28],
};
const propCache = {};
function propCanvas(name) {
  if (propCache[name]) return propCache[name];
  const r = PROP_RECTS[name];
  if (!r || !propsSheetImg) return null;
  const [sx, sy, sw, sh] = r;
  const [c, x] = mk(sw, sh);
  x.drawImage(propsSheetImg, sx, sy, sw, sh, 0, 0, sw, sh);
  return propCache[name] = c;
}
/* ---------- NPC & dân làng: assets/codixel_villagers/export/npc/*.png (export.cjs) ----------
   Sheet 4 cột x 4 hàng, ô 48x48: hàng 0 nhìn xuống, 1 nhìn trái (không dùng ở đây), 2 nhìn phải, 3 nhìn lên; cột 0-3 là 4 khung bước. */
const NPC_CAST_OF = { barista: 'innkeeper', guy: 'carpenter', glasses: 'doctor', blonde: 'baker', blondGuy: 'musician', frenchLady: 'librarian', artist: 'painter', deptHead: 'sailor', chairman: 'mayor', hrm: 'nurse', lead: 'adventurer', girlBlue: 'student', farmer: 'gardener', florist: 'florist', chef: 'chef', student: 'student', elder: 'grandma', postman: 'postman', musician: 'musician', miko: 'princess', baker: 'baker', tourist: 'adventurer', hoodie: 'kid_boy', shopper_girl: 'kid_girl', shopper_boy: 'kid_boy', shopper_aunt: 'innkeeper', shopper_uncle: 'fisherman', shopper_grandma: 'grandma', shopper_baker: 'baker', shopper_tourist: 'adventurer', shopper_hoodie: 'carpenter', shopper_school: 'student', shopper_office: 'guard', npc_livestock_seller: 'rancher', };
const NPC_CAST_POOL = [...new Set(Object.values(NPC_CAST_OF))];
const NPC_CAST_GIRLS = ['florist', 'blonde', 'miko', 'hrm', 'girlBlue', 'barista', 'frenchLady', 'elder'];
const NPC_FOLK_ALIAS = { npc_postman: 'postman', npc_florist: 'florist', npc_miko: 'miko', npc_musician: 'musician', npc_elder: 'elder', npc_farmer: 'farmer', npc_chef: 'chef', npc_student: 'student' };
const castImgs = {};
let castReady = false;
const castCache = {};
const strHash = str => { let h = 0; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0; return h; };
function castNameOf(kind) {
  const k = NPC_FOLK_ALIAS[kind] || kind;
  if (String(k).startsWith('lang_')) return k;   // dân làng riêng: gọi thẳng theo tên file
  return NPC_CAST_OF[k] || NPC_CAST_POOL[strHash(String(kind)) % NPC_CAST_POOL.length];
}
// d: 'down' | 'side' | 'up' | 'idle'; fi: khung bước (0-3), idle dùng khung 0 hoặc 2 (đứng yên, không nhún)
function castFrame(name, d, fi) {
  const key = name + ':' + d + ':' + fi;
  if (castCache[key]) return castCache[key];
  const row = d === 'side' ? 2 : d === 'up' ? 3 : 0;
  const col = d === 'idle' ? (fi ? 2 : 0) : fi;
  // cỡ ô suy từ ảnh (sheet luôn 4 cột x 4 hàng)
  const img = castImgs[name], w = img.width / 4, h = img.height / 4;
  const [c, x] = mk(w, h);
  x.drawImage(img, col * w, row * h, w, h, 0, 0, w, h);
  c._s = heroScale();   // cùng cỡ với nhân vật chính
  return castCache[key] = c;
}
// khung trống cho lúc ảnh chưa nạp xong
const blankNpc = () => mk(32, 47)[0];
function girl(dir, f, outfitId) {
  if (!castReady) return blankNpc();
  const name = castNameOf(NPC_CAST_GIRLS[strHash(outfitOf(outfitId).id) % NPC_CAST_GIRLS.length]);
  if (dir === 'up' || dir === 'side') return castFrame(name, dir, f & 3);
  return castFrame(name, 'idle', (typeof G !== 'undefined' ? Math.floor(G.t * 1.6) : 0) & 1);
}
/* ---------- người chơi: assets/codixel_villagers/export/hero.png + hero.json ----------
   Cỡ ô, điểm đặt chân, hàng và số khung của từng động tác lấy từ HERO_ANIM (assets/codixel_villagers/export.cjs sinh ra).
   Cột = hướng * slots + khung. */
// điểm đặt chân trong ô; sheet không khai anchor thì chân nằm cách đáy ô 2px
const heroFoot = () => HERO_ANIM.anchor || [HERO_ANIM.cell[0] / 2, HERO_ANIM.cell[1] - 2];
// hệ số thu nhỏ riêng của sheet nhân vật chính (nhân thêm với tỉ lệ nhân vật của cảnh)
const heroScale = () => HERO_ANIM.scale || 1;
let farmerHeroImg = null;
const heroCache = {};
function hero(dir, f, _outfitId, action = 'walk') {
  const [cw, ch] = HERO_ANIM.cell;
  const facing = dir === 'side' ? 'right' : HERO_ANIM.directions.includes(dir) ? dir : 'down';
  const { row, count } = HERO_ANIM.rows[action] || HERO_ANIM.rows.walk; // 'run' dùng chung khung đi
  const fi = ((f | 0) % count + count) % count;
  const key = `${row}:${facing}:${fi}`;
  if (heroCache[key]) return heroCache[key];
  const [c, x] = mk(cw, ch);
  const col = HERO_ANIM.directions.indexOf(facing) * HERO_ANIM.slots + fi;
  x.drawImage(farmerHeroImg, col * cw, row * ch, cw, ch, 0, 0, cw, ch);
  return heroCache[key] = c;
}
const heroSitCache = {};
function heroSit(_outfitId) {
  if (heroSitCache.main) return heroSitCache.main;
  const base = hero('down', 0, null, 'idle');
  const { width: w, height: h } = base;
  const [c, x] = mk(w, h);
  // thân trên hạ xuống 4px cho dáng ngồi ghế, đôi ủng (5 hàng quanh điểm đặt chân) thả trước ghế
  const foot = heroFoot()[1];
  x.drawImage(base, 0, 0, w, foot - 6, 0, 4, w, foot - 6);
  x.drawImage(base, 0, foot - 3, w, 5, 0, foot - 3, w, 5);
  return heroSitCache.main = c;
}
function girlHoe(dir, f, _outfitId, action = 'hoe') {
  return hero(dir, f, null, action);
}

/* ---------- bé Chẻo: cắt từ ảnh thật rồi ép về bảng màu pixel (như bản cũ) ---------- */
const FUR_RAMP = ['#221713', '#5d4a3f', '#9a8775', '#c4b6a0', '#ded3bd', '#efe8d7', '#fbf7ec', '#ffffff'].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
// thu nhỏ ảnh cắt, làm nét (unsharp) rồi ép về bảng màu lông ít tông, viền 1 pixel
function pixelate(src, w, gamma, sharp = 1, color = false) {
  const h = Math.round(w * src.height / src.width);
  let c = src;
  while (c.width > w * 2) { const half = document.createElement('canvas'); half.width = c.width >> 1; half.height = c.height >> 1; half.getContext('2d').drawImage(c, 0, 0, half.width, half.height); c = half; }
  const out = document.createElement('canvas'); out.width = w + 2; out.height = h + 2;
  const x = out.getContext('2d'); x.drawImage(c, 1, 1, w, h);
  const img = x.getImageData(0, 0, w + 2, h + 2), d = img.data, W2 = w + 2, H2 = h + 2;
  const L = new Float32Array(W2 * H2);
  for (let i = 0; i < L.length; i++) L[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11;
  const S = new Float32Array(L); // làm nét: trừ phần mờ trung bình 3x3
  for (let yy = 1; yy < H2 - 1; yy++) for (let xx = 1; xx < W2 - 1; xx++) {
    const i = yy * W2 + xx; if (d[i * 4 + 3] < 140) continue;
    let s = 0, n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const j = i + dy * W2 + dx; if (d[j * 4 + 3] > 140) { s += L[j]; n++; } }
    S[i] = L[i] + (L[i] - s / n) * 1.6 * sharp;
  }
  const all = [];
  for (let i = 0; i < S.length; i++) if (d[i * 4 + 3] > 140) all.push(S[i]);
  all.sort((a, b) => a - b);
  const lo = all[all.length * .01 | 0], hi = all[all.length * .97 | 0];
  const solid = [];
  for (let i = 0; i < S.length; i++) {
    solid.push(d[i * 4 + 3] > 140);
    if (!solid[i]) { d[i * 4 + 3] = 0; continue; }
    const v = Math.pow(Math.max(0, Math.min(1, (S[i] - lo) / (hi - lo))), gamma);
    if (color && d[i * 4] - (d[i * 4 + 1] + d[i * 4 + 2]) / 2 > 40) { [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]] = v > .72 ? [236, 92, 100] : v > .45 ? [200, 44, 58] : [146, 28, 44]; d[i * 4 + 3] = 255; continue; }
    const k = v < .2 ? 0 : v < .34 ? 1 : v < .46 ? 2 : v < .57 ? 3 : v < .68 ? 4 : v < .8 ? 5 : v < .93 ? 6 : 7;
    [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]] = FUR_RAMP[k]; d[i * 4 + 3] = 255;
  }
  for (let n = 0; n < solid.length; n++) if (!solid[n] && ((n % W2 && solid[n - 1]) || (n % W2 < W2 - 1 && solid[n + 1]) || solid[n - W2] || solid[n + W2])) d.set([125, 103, 84, 255], n * 4);
  x.putImageData(img, 0, 0);
  return out;
}
const PACKED = new Map(); // url ảnh -> blob URL, do src/engine/bootPack.js điền từ gói khởi động
const assetUrl = url => PACKED.get(url) || url;
const loadImg = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.src = assetUrl(src); });
const flipC = c => { const [o, x] = mk(c.width, c.height); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); return o; };
const DOGS = { sit: [], sleep: [], head: [] };
const MODELS = 13; // 0..2 = Chẻo, 3 = Chó Mía, 4 = Chó Mía (nệm & dép), 5 = Khoai (đứng), 6 = Khoai (ngồi), 7 = Chó Đậu, 8 = Chó Đậu (ngồi hết pin), 9 = Chó Chậu, 10 = Khoai (ngồi đợi), 11 = Chó Chậu (ngồi đợi), 12 = Chẻo Tóc Mái (áo ngủ hồng)
async function hydrateDogData(onProgress) {
  if (typeof DOG_SIT === 'undefined') return false;
  const dogUrls = [DOG_SIT, DOG_SLEEP, DOG_ADULT, DOG_BOW, DOG_CURL, DOG_SIT2, DOG_LIE, DOG_CURL2];
  const loadOne = onProgress ? (url => loadImg(url).then(img => { onProgress(); return img; })) : loadImg;
  const [sit, sleep, adult, bow, curl, sit2, lie, curl2] = await Promise.all(dogUrls.map(loadOne));
  const cp = (img, fn) => { const [c, x] = mk(img.width, img.height); fn ? fn(x, img) : x.drawImage(img, 0, 0); return c; };
  const crop = (img, fx, fy, fw, fh, ell) => cp(img, (x, im) => { const c = x.canvas; c.width = im.width * fw; c.height = im.height * fh; if (ell) { x.beginPath(); x.ellipse(c.width / 2, c.height / 2, c.width * .52, c.height * .52, 0, 0, 7); x.clip(); } x.drawImage(im, -im.width * fx, -im.height * fy); });
  const clean = adult;
  DOGS.sit[0] = { c: pixelate(cp(sit), 34, .8, 1.5), nat: 'left', hat: [.27, .12] };
  DOGS.sit[1] = { c: pixelate(cp(sit2), 30, .85, 1.5), nat: 'right', hat: [.72, .15] };
  DOGS.sit[2] = { c: pixelate(cp(lie), 50, .6, 1.2), nat: 'left', hat: [.4, .06] };
  DOGS.head[0] = { c: pixelate(crop(sit, 0, 0, .56, .57, true), 27, .8, 1.9), nat: 'left' };
  DOGS.head[1] = { c: pixelate(crop(sit2, .48, 0, .52, .5, true), 25, .85, 1.9), nat: 'right' };
  DOGS.head[2] = { c: pixelate(crop(clean, 0, 0, 1, .8), 27, .85, 1.9), nat: 'front' };
  const turn = img => cp(img, (x, im) => { const c = x.canvas; c.width = im.height; c.height = im.width; x.translate(0, c.height); x.rotate(-Math.PI / 2); x.drawImage(im, 0, 0); });
  DOGS.sleep[0] = { c: pixelate(turn(sleep), 40, .6, .8), nat: 'left', hat: [.25, .18] };
  if (!DOGS.sleep[1]?.frames) DOGS.sleep[1] = { c: pixelate(cp(bow), 46, .9, .8, true), nat: 'right', hat: [.72, .43] };
  const nobow = cp(bow, (x, im) => {
    x.drawImage(im, 0, 0); const W_ = im.width, H_ = im.height, d = x.getImageData(0, 0, W_, H_), a = d.data;
    for (let yy = 0; yy < H_; yy++) for (let xx = 0; xx < W_; xx++) {
      const i = (yy * W_ + xx) * 4; if (!a[i + 3]) continue;
      const r = a[i], g = a[i + 1], b = a[i + 2], inTag = xx > W_ * .34 && xx < W_ * .52 && yy > H_ * .22 && yy < H_ * .5;
      if (r - (g + b) / 2 > 35 || (inTag && (r - b > 16 || r * .3 + g * .59 + b * .11 < 195))) { a[i] = 240; a[i + 1] = 239; a[i + 2] = 234; }
    }
    x.putImageData(d, 0, 0);
  });
  DOGS.sleep[3] = { c: pixelate(cp(curl2), 40, .5, .7), nat: 'right', hat: [.8, .32] };
  DOGS.sleep[4] = { c: pixelate(nobow, 48, .8, 1), nat: 'right', hat: [.72, .43] };
  DOGS.sleep[5] = { c: pixelate(cp(lie), 46, .6, 1.1), nat: 'left', hat: [.4, .06] };
  DOGS.sleep[2] = { c: pixelate(cp(curl), 36, .5, .6), nat: 'right', hat: [.74, .38] };
  if (typeof dogCache !== 'undefined') dogCache.clear();
  return true;
}
// nền bản đồ ngoài trời theo mùa, nạp trước khi dựng bản đồ
const HILL_GROUNDS = {};
// game luôn mở vào mùa xuân: chỉ chờ nền xuân; đông (cảnh ngoài cửa sổ, bản đồ nhỏ) tải ngầm, hè và thu khi đổi mùa mới tải
const groundJobs = {};
function loadGround(k) {
  if (typeof HOUSES === 'undefined') return Promise.resolve();
  return groundJobs[k] || (groundJobs[k] = loadImg(HOUSES[`hill_ground_${k}`]).then(img => { HILL_GROUNDS[k] = img; }));
}
async function initDogs(onProgress) {
  const hasDogData = typeof DOG_SIT !== 'undefined';
  const sheetUrls = [PROPS_SHEET, FARMER_HERO];
  const castEntries = (typeof NPC_CAST !== 'undefined') ? Object.entries(NPC_CAST) : [];
  const hasHouses = typeof HOUSES !== 'undefined';
  const animalKeyNames = hasHouses ? [
    'animal_mia', 'animal_mia_orig_head', 'animal_mia_toy', 'animal_mia_sleep', 'animal_mia_head',
    'animal_vang_stand', 'animal_vang_sit', 'animal_vang_head', 'animal_vang_sleep',
    'animal_vang_ngoi_doi', 'animal_vang_ngoi_doi_head',
    'animal_dau', 'animal_dau_head', 'animal_dau_ngoi', 'animal_dau_ngoi_head', 'animal_dau_sleep',
    'animal_chau', 'animal_chau_head', 'animal_chau_ngoi_doi', 'animal_chau_ngoi_doi_head', 'animal_chau_sleep',
    'animal_bong_sit', 'animal_bong_head', 'animal_bong_sleep',
    'animal_bow_sleep_sheet', 'animal_bow_mount_sheet',
  ].filter(k => HOUSES[k]) : [];

  const groundKeys = hasHouses ? ['spring'] : [];
  const totalImgs = (hasDogData ? 8 : 0) + sheetUrls.length + castEntries.length + animalKeyNames.length + groundKeys.length;
  let loadedImgs = 0;
  const tick = () => { loadedImgs++; if (onProgress) onProgress(loadedImgs, totalImgs); };
  const loadTracked = url => loadImg(url).then(img => { tick(); return img; });

  const [sheets, castLoaded, animalLoaded, groundLoaded] = await Promise.all([
    Promise.all(sheetUrls.map(loadTracked)),
    Promise.all(castEntries.map(async ([k, url]) => [k, await loadTracked(url)])),
    Promise.all(animalKeyNames.map(async k => [k, await loadTracked(HOUSES[k])])),
    Promise.all(groundKeys.map(async k => [k, await loadTracked(HOUSES[`hill_ground_${k}`])])),
    hasDogData ? hydrateDogData(tick) : Promise.resolve(false),
  ]);

  for (const [k, img] of groundLoaded) HILL_GROUNDS[k] = img;
  loadGround('winter');
  const [pSheet, fHero] = sheets;
  propsSheetImg = pSheet;
  farmerHeroImg = fHero;
  if (castLoaded.length) {
    for (const [k, img] of castLoaded) castImgs[k] = img;
    castReady = true;
  }
  const animalImgs = Object.fromEntries(animalLoaded);
  MOUNT.sheet = animalImgs.animal_bow_mount_sheet || null;

  // Khi dogdata.js tải sau ở nền (bản Netlify split), đặt khung trống tạm để game vào ngay không lỗi
  if (!hasDogData) {
    const [ph] = mk(34, 34);
    const [phH] = mk(24, 24);
    for (let i = 0; i < 3; i++) {
      if (!DOGS.sit[i]) DOGS.sit[i] = { c: ph, nat: 'left', hat: [.27, .12] };
      if (!DOGS.head[i]) DOGS.head[i] = { c: phH, nat: 'left' };
    }
    for (let i = 0; i < 6; i++) {
      if (!DOGS.sleep[i]) DOGS.sleep[i] = { c: ph, nat: 'left', hat: [.25, .18] };
    }
  }

  const cp = (img, fn) => { const [c, x] = mk(img.width, img.height); fn ? fn(x, img) : x.drawImage(img, 0, 0); return c; };
  if (animalImgs.animal_mia) {
    const miaC = cp(animalImgs.animal_mia);
    DOGS.sit[3] = { c: miaC, nat: 'left', hat: [.27, .12], scale: 0.86 };
    DOGS.head[3] = { c: miaC, nat: 'left' };
    DOGS.sleep[6] = { c: miaC, nat: 'left', hat: [.27, .12], scale: 0.72 };
  }
  if (animalImgs.animal_mia_orig_head) DOGS.head[3] = { c: cp(animalImgs.animal_mia_orig_head), nat: 'left' };
  if (animalImgs.animal_mia_toy) {
    const toyC = cp(animalImgs.animal_mia_toy);
    DOGS.sit[4] = { c: toyC, nat: 'right', hat: [.35, .10], scale: 0.78 };
    DOGS.head[4] = { c: toyC, nat: 'right' };
  }
  if (animalImgs.animal_mia_sleep) DOGS.sleep[6] = { c: cp(animalImgs.animal_mia_sleep), nat: 'right', hat: [.72, .22], scale: 0.76 };
  if (animalImgs.animal_mia_head) DOGS.head[4] = { c: cp(animalImgs.animal_mia_head), nat: 'right' };
  if (animalImgs.animal_vang_stand) DOGS.sit[5] = { c: cp(animalImgs.animal_vang_stand), nat: 'right', hat: [.62, .22], scale: 0.88 };
  if (animalImgs.animal_vang_sit) DOGS.sit[6] = { c: cp(animalImgs.animal_vang_sit), nat: 'right', hat: [.68, .16], scale: 0.88 };
  if (animalImgs.animal_vang_head) {
    const vhC = cp(animalImgs.animal_vang_head);
    DOGS.head[5] = { c: vhC, nat: 'front' };
    DOGS.head[6] = { c: vhC, nat: 'front' };
  }
  if (animalImgs.animal_vang_sleep) {
    const vs = { c: cp(animalImgs.animal_vang_sleep), nat: 'left', hat: [.28, .28], scale: 0.72 };
    DOGS.sleep[9] = vs;
    DOGS.sleep[10] = vs;
  }
  if (animalImgs.animal_vang_ngoi_doi) {
    DOGS.sit[10] = { c: cp(animalImgs.animal_vang_ngoi_doi), nat: 'left', hat: [.28, .12], scale: 0.84 };
    if (animalImgs.animal_vang_ngoi_doi_head) DOGS.head[10] = { c: cp(animalImgs.animal_vang_ngoi_doi_head), nat: 'left' };
    else if (DOGS.head[5]) DOGS.head[10] = DOGS.head[5];
  }
  if (animalImgs.animal_dau) DOGS.sit[7] = { c: cp(animalImgs.animal_dau), nat: 'front', hat: [.54, .22], scale: 0.86 };
  if (animalImgs.animal_dau_head) DOGS.head[7] = { c: cp(animalImgs.animal_dau_head), nat: 'front' };
  if (animalImgs.animal_dau_ngoi) DOGS.sit[8] = { c: cp(animalImgs.animal_dau_ngoi), nat: 'left', hat: [.44, .18], scale: 1 };
  if (animalImgs.animal_dau_ngoi_head) DOGS.head[8] = { c: cp(animalImgs.animal_dau_ngoi_head), nat: 'left' };
  if (animalImgs.animal_dau_sleep) {
    const ds = { c: cp(animalImgs.animal_dau_sleep), nat: 'right', hat: [.86, .34], scale: 1 };
    DOGS.sleep[7] = ds;
    DOGS.sleep[8] = ds;
  }
  if (animalImgs.animal_chau) DOGS.sit[9] = { c: cp(animalImgs.animal_chau), nat: 'front', hat: [.48, .08], scale: 0.72 };
  if (animalImgs.animal_chau_head) DOGS.head[9] = { c: cp(animalImgs.animal_chau_head), nat: 'front' };
  if (animalImgs.animal_chau_ngoi_doi) {
    DOGS.sit[11] = { c: cp(animalImgs.animal_chau_ngoi_doi), nat: 'left', hat: [.25, .14], scale: 0.86 };
    if (animalImgs.animal_chau_ngoi_doi_head) DOGS.head[11] = { c: cp(animalImgs.animal_chau_ngoi_doi_head), nat: 'left' };
    else if (DOGS.head[9]) DOGS.head[11] = DOGS.head[9];
  }
  if (animalImgs.animal_chau_sleep) DOGS.sleep[11] = { c: cp(animalImgs.animal_chau_sleep), nat: 'left', hat: [.22, .22], scale: 0.72 };
  if (animalImgs.animal_bong_sit) DOGS.sit[12] = { c: cp(animalImgs.animal_bong_sit), nat: 'left', hat: [.30, .14], scale: 0.88 };
  if (animalImgs.animal_bong_head) DOGS.head[12] = { c: cp(animalImgs.animal_bong_head), nat: 'front' };
  if (animalImgs.animal_bong_sleep) DOGS.sleep[12] = { c: cp(animalImgs.animal_bong_sleep), nat: 'right', hat: [.78, .26], scale: 0.86 };
  // chó nơ Giáng sinh ngủ thở: sheet 8 cột, ô 64x47 (hàng dưới cùng trống), sinh bởi assets/codixel_mydog/anim.cjs
  if (animalImgs.animal_bow_sleep_sheet) {
    const sh = animalImgs.animal_bow_sleep_sheet, fw = 64, fh = 47, cols = sh.width / fw;
    const frames = Array.from({ length: cols * (sh.height / fh) }, (_, i) => {
      const [c, x] = mk(fw, fh - 1);
      x.drawImage(sh, (i % cols) * fw, Math.floor(i / cols) * fh, fw, fh - 1, 0, 0, fw, fh - 1);
      return c;
    });
    DOGS.sleep[1] = { c: frames[0], frames, frameMs: 150, nat: 'right', hat: [.66, .43], drawScale: .5 };
  }
}
/* ---------- Chẻo Nơ (bé cưỡi được): sheet sinh bởi assets/codixel_mydog/mount.cjs ---------- */
// ô 68x51; cột: đứng 1, đi 8, kiệu 6, phi 6; hàng: ngang, xuống (sau, trước), lên (sau, trước)
const MOUNT = {
  sheet: null, fw: 68, fh: 51, extra: 24, cache: {}, heroBox: {},
  gait: { stand: { col: 0, n: 1 }, walk: { col: 1, n: 8, stride: 13.8 }, trot: { col: 9, n: 6, stride: 29.7 }, run: { col: 15, n: 6, stride: 46 } },
  bob: { stand: [0], walk: [0, 1, 0, 0, 0, 1, 0, 0], trot: [0, -1, 0, 0, -1, 0], run: [1, 0, -1, -2, -1, 1] },
  rows: { side: [0], down: [1, 2], up: [3, 4] },
  seat: { side: 22, down: 17, up: 25 }, // mép dưới thân người ngồi (px trong ô)
};
// đầu + thân nhân vật (bỏ 7 hàng chân) để đặt lên lưng
function mountRider(dir) {
  let box = MOUNT.heroBox[dir];
  const src = hero(dir, 0, null, 'idle');
  if (!box) {
    const a = src.getContext('2d').getImageData(0, 0, src.width, src.height).data;
    let x0 = src.width, y0 = src.height, x1 = 0, y1 = 0;
    for (let y = 0; y < src.height; y++) for (let x = 0; x < src.width; x++) if (a[(y * src.width + x) * 4 + 3]) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    box = MOUNT.heroBox[dir] = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 - 7 };
  }
  return { src, box };
}
function mountLeg(x, hx, seatY, lean) {
  const px = (ax, ay, w, h, c) => R(x, c, ax, ay, w, h), OL = '#2e1a28';
  if (lean) { // nhìn ngang: đùi ngả trước, ống chân và ủng thả bên hông
    px(hx - 2, seatY - 2, 9, 5, OL); px(hx - 1, seatY - 1, 7, 3, '#464a68');
    px(hx + 3, seatY + 1, 5, 7, OL); px(hx + 4, seatY + 2, 3, 3, '#f4d0b0'); px(hx + 4, seatY + 4, 3, 1, '#d6a48c'); px(hx + 4, seatY + 5, 3, 2, '#ece8e4');
    px(hx + 3, seatY + 7, 7, 5, OL); px(hx + 4, seatY + 8, 4, 3, '#683e3a'); px(hx + 6, seatY + 9, 3, 2, '#683e3a'); px(hx + 4, seatY + 8, 4, 1, '#8c5a4c');
  } else { // nhìn trước/sau: chân thả thẳng hai bên
    px(hx, seatY - 1, 5, 6, OL); px(hx + 1, seatY, 3, 2, '#464a68'); px(hx + 1, seatY + 2, 3, 2, '#f4d0b0'); px(hx + 1, seatY + 4, 3, 1, '#ece8e4');
    px(hx, seatY + 5, 5, 5, OL); px(hx + 1, seatY + 6, 3, 3, '#683e3a'); px(hx + 1, seatY + 6, 3, 1, '#8c5a4c');
  }
}
function mountSprite(view, gait, dist, rider) {
  if (!MOUNT.sheet) return null;
  const g = MOUNT.gait[gait] || MOUNT.gait.stand, { fw, fh, extra } = MOUNT;
  const f = g.stride ? Math.floor(dist / g.stride * g.n) % g.n : 0;
  const key = `${view}|${gait}|${f}|${rider ? 1 : 0}`;
  if (MOUNT.cache[key]) return MOUNT.cache[key];
  const [c, x] = mk(fw, fh + extra);
  const [back, front] = MOUNT.rows[view];
  const layer = row => x.drawImage(MOUNT.sheet, (g.col + f) * fw, row * fh, fw, fh, 0, extra, fw, fh);
  layer(back);
  if (rider) {
    const bob = MOUNT.bob[gait], lag = gait === 'trot' || gait === 'run' ? (f + g.n - 1) % g.n : f;
    const { src, box } = mountRider(view === 'side' ? 'right' : view);
    const seatY = extra + MOUNT.seat[view] + bob[lag];
    const x0 = Math.round((view === 'side' ? 28 : fw / 2) - box.w / 2);
    x.drawImage(src, box.x, box.y, box.w, box.h, x0, seatY - box.h, box.w, box.h);
    if (view === 'side') mountLeg(x, x0 + Math.round(box.w / 2) - 1, seatY, true);
    else {
      // đùi nối từ hông ra hai bên, rồi ống chân thả xuống
      R(x, '#2e1a28', 18, seatY - 2, 32, 5); R(x, '#464a68', 19, seatY - 1, 30, 3);
      x.drawImage(src, box.x, box.y, box.w, box.h, x0, seatY - box.h, box.w, box.h);
      mountLeg(x, 17, seatY + 1, false); mountLeg(x, 46, seatY + 1, false);
    }
  }
  if (front !== undefined) layer(front);
  c._s = heroScale();   // người ngồi lấy từ sheet nhân vật: thu cùng cỡ với lúc đi bộ (cả bé, để lên xuống không đổi cỡ)
  return MOUNT.cache[key] = { c, fx: fw / 2, fy: extra + 48, sw: view === 'side' ? 40 : 30 };
}

const E_ = (g, cx, cy, rx, ry, col) => { g.fillStyle = col; for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const u = (x + .5 - cx) / rx, v = (y + .5 - cy) / ry; if (u * u + v * v <= 1) g.fillRect(x, y, 1, 1); } };
function miniHat(g, x, y) { g.fillStyle = '#c62f2f'; for (let r = 0; r < 9; r++) { const hw = Math.round(1 + r * .55); g.fillRect(x - hw, y - 9 + r, hw * 2 + 1, 1); } R(g, '#a02222', x - 3, y - 3, 7, 3); R(g, '#fff', x - 6, y - 1, 13, 2); E_(g, x, y - 9, 2, 2, '#fff'); }
// thân, bốn chân, đuôi cong của bé khi đi (mặt quay sang trái), gốc toạ độ (ox,oy) là mặt đất
function walkBody(g, ox, oy, step, golden = false) {
  const LINE = golden ? '#664324' : '#7d6754';
  const FUR = golden ? '#c9975a' : '#efe8d7';
  const LIT = golden ? '#e0b87c' : '#fbf7ec';
  const SHADE = golden ? '#ab7a42' : '#ded3bd';
  const TAN = golden ? '#946632' : '#c4b6a0';
  const k = Math.round(step * 3);
  const r = (x, y, w, h, c) => R(g, c, ox + x, oy + y, w, h), e = (x, y, rx, ry, c) => E_(g, ox + x, oy + y, rx, ry, c);
  for (const [x, o, c] of [[-4, -k, SHADE], [11, k, SHADE], [-7, k, FUR], [8, -k, FUR]]) {
    const up = o > 0 ? 2 : 0;
    r(x + o - 1, -8, 6, 9 - up, LINE); r(x + o, -8, 4, 8 - up, c); r(x + o - 2, -up - 1, 6, 2, LINE); r(x + o - 1, -up - 1, 4, 1, LIT);
  }
  e(13, -17, 3, 3, LINE); e(16, -20, 4, 3, LINE); e(13, -17, 2, 2, FUR); e(16, -20, 3, 2, TAN);
  e(3, -11, 13, 8, LINE); e(3, -11, 12, 7, FUR); e(2, -14, 8, 3, LIT); e(5, -7, 8, 2, SHADE);
  e(-6, -12, 6, 7, FUR);
}
const dogCache = new Map();
function dogSprite(pose, dir, f, k, hat, happy, model = 0, phase = 0) {
  if (pose !== "sleep") model %= MODELS;
  const walk = pose === 'walk', right = dir === 'right';
  // dáng ngủ có hoạt ảnh: chọn khung theo đồng hồ, phase lệch nhịp giữa các bé
  const anim = pose === 'sleep' ? DOGS.sleep[model % DOGS.sleep.length]?.frames : null;
  const af = anim ? (Math.floor(performance.now() / DOGS.sleep[model % DOGS.sleep.length].frameMs) + phase) % anim.length : 0;
  const key = [pose, right ? 1 : 0, walk ? f : af, hat ? 1 : 0, model].join('|');
  let s = dogCache.get(key); if (s) return s;
  let c, fx, fy, sw, scale;
  const face = m => m.nat === 'front' ? m.c : (m.nat === 'right') === right ? m.c : flipC(m.c);
  if (anim) {
    const m = DOGS.sleep[model % DOGS.sleep.length], im = anim[af];
    const [c2, g] = mk(im.width, im.height);
    g.drawImage((m.nat === 'right') === right ? im : flipC(im), 0, 0);
    if (hat) { const hx = (m.nat === 'right') === right ? m.hat[0] : 1 - m.hat[0]; miniHat(g, Math.round(im.width * hx), Math.round(im.height * m.hat[1])); }
    c = c2; fx = c.width / 2; fy = c.height; sw = 56; scale = m.drawScale;
  } else if (pose === 'sleep') {
    const m = DOGS.sleep[model % DOGS.sleep.length] || DOGS.sleep[0], im = m.c;
    const sc = m.scale || 1, dw = Math.round(im.width * sc), dh = Math.round(im.height * sc);
    const [c2, g] = mk(dw, dh + 1);
    g.drawImage(face(m), 0, 0, im.width, im.height, 0, f ? 1 : 0, dw, dh);
    if (hat) { const hx = m.nat === 'right' === right ? m.hat[0] : 1 - m.hat[0]; miniHat(g, Math.round(dw * hx), Math.round(dh * m.hat[1])); }
    c = c2; fx = c.width / 2; fy = c.height - 2; sw = Math.min(34, c.width - 6);
  } else if (!walk || DOGS.sit[model]?.custom) {
    const m = DOGS.sit[model] || DOGS.sit[0], im = m.c, top = 12;
    const sc = m.scale || 1, dw = Math.round(im.width * sc), dh = Math.round(im.height * sc);
    if (m.custom && walk) {
      const bob = (f % 2) ? 0 : 2;
      const [c2, g] = mk(dw, dh + top + 2);
      g.drawImage(face(m), 0, 0, im.width, im.height, 0, top + bob, dw, dh);
      if (hat) { const hx = (m.nat === 'right') === right ? m.hat[0] : 1 - m.hat[0]; miniHat(g, Math.round(dw * hx), Math.round(top + bob + dh * m.hat[1])); }
      c = c2; fx = c.width / 2; fy = c.height - 1; sw = 24;
    } else if (m.adult) { // chú lớn: đầu + ngực lấy từ ảnh, thân ngồi (hông to, hai chân trước) vẽ thêm phía sau
      const Wc = im.width + 14, [c2, g] = mk(Wc, im.height + top + 14), cx = Wc / 2, gy = im.height + top + 12;
      const LINE = '#7d6754', FUR = '#efe8d7', LIT = '#fbf7ec', SHADE = '#ded3bd';
      const blob = (x, y, rx, ry) => { E_(g, x, y, rx + 1, ry + 1, LINE); E_(g, x, y, rx, ry, FUR); E_(g, x - rx * .25, y - ry * .3, rx * .6, ry * .5, LIT); E_(g, x + rx * .2, y + ry * .6, rx * .7, ry * .3, SHADE); };
      blob(cx - 11, gy - 8, 7.5, 8); blob(cx + 11, gy - 8, 7.5, 8); blob(cx, gy - 12, 11, 12);
      for (const sx of [-7, 3]) { R(g, LINE, cx + sx - 1, gy - 12, 7, 12); R(g, FUR, cx + sx, gy - 12, 5, 11); R(g, LIT, cx + sx, gy - 12, 2, 10); R(g, SHADE, cx + sx + 4, gy - 12, 1, 10); blob(cx + sx + 2.5, gy - 1, 4.2, 2.2); R(g, LINE, cx + sx + 1, gy - 1, 1, 2); R(g, LINE, cx + sx + 3, gy - 1, 1, 2); }
      g.drawImage(im, 7, top);
      if (hat) miniHat(g, Math.round(cx), top + 5);
      c = c2; fx = c.width / 2; fy = c.height - 1; sw = 28;
    } else {
      const [c2, g] = mk(dw, dh + top);
      g.drawImage(face(m), 0, 0, im.width, im.height, 0, top, dw, dh);
      if (hat) { const hx = (m.nat === 'right') === right ? m.hat[0] : 1 - m.hat[0]; miniHat(g, Math.round(dw * hx), Math.round(top + dh * m.hat[1])); }
      c = c2; fx = c.width / 2; fy = c.height - 1; sw = Math.round(22 * sc);
    }
  } else {
    const m = DOGS.head[model] || DOGS.head[0], hd = m.c, step = [0, 1, 0, -1][f], [c2, g] = mk(52, 62), ox = 33, oy = 58;
    walkBody(g, ox, oy, step, model === 5 || model === 6 || model === 10);
    const hdL = m.nat === 'right' ? flipC(hd) : hd, hy = Math.round(oy - hd.height - 9 + Math.abs(step) * -1);
    g.drawImage(hdL, Math.round(ox - hd.width * (m.nat === 'front' ? .62 : .86)), hy);
    if (hat) miniHat(g, Math.round(ox - hd.width * (m.nat === 'front' ? .12 : .36)), hy + 6);
    c = right ? flipC(c2) : c2; fx = right ? 52 - ox : ox; fy = oy + 1; sw = 26;
  }
  s = { c, w: c.width, h: c.height, fx, fy, sw, scale };
  dogCache.set(key, s); return s;
}

/* ---------- đồ mới cho bản Phaser: bảng note, giường ---------- */
function noticeBoard() {
  const [c, g] = mk(42, 46);
  R(g, '#6b4630', 6, 18, 4, 26); R(g, '#6b4630', 32, 18, 4, 26); R(g, '#4f3222', 9, 18, 1, 26);
  R(g, '#a05a3a', 2, 5, 38, 6); R(g, '#c27a52', 2, 5, 38, 2); R(g, C.snowHi, 1, 1, 40, 5); R(g, C.snowSh, 3, 6, 36, 1);
  R(g, '#c58a52', 4, 11, 34, 22); R(g, '#dba573', 4, 11, 34, 2); R(g, '#8a5a30', 4, 31, 34, 2);
  for (const [x, y, w, h, col] of [[7, 14, 9, 8, '#fff6dc'], [18, 15, 8, 9, '#ffd2dc'], [28, 14, 8, 8, '#d3eaff'], [10, 24, 9, 6, '#dcf7cf'], [22, 25, 11, 6, '#ffeaa8']]) {
    R(g, col, x, y, w, h); R(g, '#d8324a', x + (w >> 1), y, 2, 2); R(g, '#8a6a5a', x + 1, y + 3, w - 3, 1); R(g, '#8a6a5a', x + 1, y + 5, w - 5, 1);
  }
  return outline(c, '#3a2318');
}

/* ---------- nhân viên pha chế quán cà phê: mũ xanh rêu, sơ mi kem, tạp dề nâu ---------- */
function guestSprite(kind, frame = 0, moving = false, dir = null) {
  const fi = moving ? ((frame | 0) & 3) : ((frame | 0) & 1);
  if (kind === 'player' || kind === 'office_player') return hero('down', 0, G.outfit);
  if (!castReady) return blankNpc();
  return castFrame(castNameOf(kind), dir || (moving ? 'side' : 'idle'), fi);
}
function barista() { return guestSprite('barista'); }

/* ---------- icon hành động nhỏ trên đầu khách trong quán ---------- */
const cafeIconCache = {};
function cafeActIcon(kind, f) {
  const key = kind + (f % 2);
  if (cafeIconCache[key]) return cafeIconCache[key];
  const [c, g] = mk(12, 11), alt = f % 2;
  if (kind === 'sip' || kind === 'brew') {
    // cốc cà phê bốc khói
    R(g, '#ffffff', 3, 5, 6, 5); R(g, '#e6dcc8', 3, 9, 6, 1); R(g, '#6b4630', 4, 5, 4, 1);
    R(g, '#ffffff', 9, 6, 1, 2);
    R(g, '#f4f8ff', alt ? 4 : 5, 1, 1, 2); R(g, '#f4f8ff', alt ? 7 : 6, 2, 1, 2);
  } else if (kind === 'chat') {
    // bong bóng trò chuyện 3 chấm
    R(g, '#fff6dc', 1, 2, 10, 6); R(g, '#fff6dc', 3, 8, 2, 1);
    R(g, '#6b4630', 3, 4, 1, 1); R(g, '#6b4630', 5, alt ? 3 : 4, 1, 1); R(g, '#6b4630', 7, 4, 1, 1);
  } else if (kind === 'music') {
    // nốt nhạc nhỏ
    const dy = alt ? 0 : 1;
    R(g, '#ff6b9a', 3, 5 + dy, 2, 2); R(g, '#ff6b9a', 7, 4 + dy, 2, 2);
    R(g, '#ff6b9a', 4, 2 + dy, 1, 4); R(g, '#ff6b9a', 8, 1 + dy, 1, 4);
    R(g, '#ff6b9a', 4, 1 + dy, 5, 1);
  } else if (kind === 'wave') {
    // lấp lánh chào hỏi
    R(g, '#ffe27a', 5, 1 + alt, 2, 6); R(g, '#ffe27a', 3, 3 + alt, 6, 2);
    R(g, '#fff6dc', 5, 3 + alt, 2, 2);
  }
  return cafeIconCache[key] = outline(c, '#3a2318');
}
