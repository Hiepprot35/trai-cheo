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

/* ---------- nhà gỗ ---------- */
function cabin(wt, roof, label) {
  const W = wt * T, H = 6 * T, [c, x] = mk(W + 2, H + 2), o = 1;
  const wall = '#c9905a', wallD = '#a8703f', wallL = '#dba573';
  // tường
  R(x, wall, o + 6, 44 + o, W - 12, 42);
  for (let px = 6; px < W - 6; px += 6) { R(x, wallD, o + px, 44 + o, 1, 42); R(x, wallL, o + px + 1, 44 + o, 1, 42); }
  R(x, wallD, o + 6, 44 + o, W - 12, 2); R(x, '#8d8478', o + 6, 82 + o, W - 12, 4); R(x, '#a89f93', o + 6, 82 + o, W - 12, 1);
  R(x, '#7c4a2a', o + 4, 44 + o, 3, 42); R(x, '#7c4a2a', o + W - 7, 44 + o, 3, 42);
  // mái ngói đỏ có tuyết (đỉnh bo gọn, mái loe nhẹ, bóng đổ dưới diềm)
  for (let r = 0; r < 46; r++) {
    const t = r / 45;
    const curve = Math.pow(1 - t, 1.08);
    const ins = Math.round(curve * (W / 2 - 8));
    const x0 = Math.max(0, ins), x1 = Math.min(W, W - ins);
    const band = Math.floor(r / 5), off = band % 2 ? 4 : 0;
    const mid = W / 2;
    for (let px = x0; px < x1; px++) {
      const seg = (px + off) % 7;
      const rightSide = px > mid + 2;
      let col = seg === 0 || r % 5 === 4 ? roof[2] : seg > 4 ? roof[1] : (rightSide ? roof[1] : roof[0]);
      if (px < x0 + 2 || px >= x1 - 2) col = '#4f2c19';
      x.fillStyle = col;
      x.fillRect(o + px, o + 4 + r, 1, 1);
    }
    if (r < 22) {
      for (let px = x0 + 1; px < x1 - 1; px++) {
        const wave = 10 + Math.sin(px * 0.25) * 2.5 + ((px * 5) % 3);
        if (r < wave) {
          x.fillStyle = r >= wave - 2.2 ? C.snowSh : r >= wave - 4 ? '#dbe8f4' : C.snowHi;
          x.fillRect(o + px, o + 4 + r, 1, 1);
        }
      }
    }
  }
  R(x, '#4f2c19', o + Math.floor(W / 2) - 9, o + 3, 18, 3);
  R(x, C.snowHi, o + Math.floor(W / 2) - 8, o + 2, 16, 2);
  R(x, '#4f2c19', o + 1, o + 48, W - 2, 2);
  R(x, '#00000028', o + 6, o + 50, W - 12, 2);
  for (let px = 2; px < W - 2; px += 5) {
    const drop = (px % 10 === 0) ? 3 : 2;
    R(x, C.snowSh, o + px, o + 46, 5, drop);
    R(x, C.snowHi, o + px, o + 46, 5, 1);
  }
  // ống khói
  R(x, '#8a5a4a', o + W - 28, o - 0, 12, 24); R(x, '#a8705c', o + W - 28, o, 4, 24); R(x, C.snowHi, o + W - 30, o - 1, 16, 4); R(x, C.snowSh, o + W - 30, o + 2, 16, 1);
  // cửa sổ
  const win = wx => { R(x, '#f4ead3', o + wx, 54 + o, 18, 18); R(x, '#8fb8d0', o + wx + 2, 56 + o, 14, 14); R(x, '#b8d8e8', o + wx + 2, 56 + o, 14, 5); R(x, '#f4ead3', o + wx + 8, 56 + o, 2, 14); R(x, '#f4ead3', o + wx + 2, 62 + o, 14, 2); R(x, C.snowHi, o + wx - 1, 72 + o, 20, 2); R(x, '#a05a3a', o + wx - 1, 71 + o, 20, 1); };
  win(14); win(W - 32);
  // cửa chính
  const dx = Math.floor(W / 2) - 8;
  R(x, '#4d2615', o + dx - 2, 56 + o, 20, 30); R(x, '#8a4a2a', o + dx, 58 + o, 16, 28); R(x, '#a05c35', o + dx, 58 + o, 7, 28); R(x, '#6b3820', o + dx + 7, 58 + o, 2, 28);
  R(x, '#ffd25a', o + dx + 12, 72 + o, 2, 2);
  R(x, '#2f6b4a', o + dx + 3, 61 + o, 10, 8); R(x, '#8a4a2a', o + dx + 5, 63 + o, 6, 4); R(x, '#d8324a', o + dx + 6, 69 + o, 4, 3); R(x, '#ff6b6b', o + dx + 3, 62 + o, 1, 1); R(x, '#ffe27a', o + dx + 11, 62 + o, 1, 1);
  R(x, '#cfc6b8', o + dx - 3, 86 + o, 22, 4); R(x, '#e6dfd2', o + dx - 3, 86 + o, 22, 1);
  // đèn hiên
  R(x, '#3a2a20', o + dx - 8, 60 + o, 2, 6); R(x, '#ffd980', o + dx - 9, 66 + o, 4, 4);
  outline(c, '#3a2318');
  if (label) { const t = pixText(label, '#5a2f14', 8); const bw = t.width + 8, [b, bx] = mk(bw, 14); R(bx, '#d9a066', 0, 0, bw, 12); R(bx, '#f0c58c', 1, 1, bw - 2, 2); R(bx, '#8a5a30', 0, 11, bw, 1); bx.drawImage(t, 4, 2); outline(b, '#3a2318'); x.drawImage(b, Math.floor((W - bw) / 2), 40); R(x, '#3a2318', Math.floor(W / 2) - bw / 2 + 3, 38, 1, 3); R(x, '#3a2318', Math.floor(W / 2) + bw / 2 - 4, 38, 1, 3); }
  return c;
}

/* ---------- nhà tầng / biệt thự khu đô thị ---------- */
function townhouse(wt, roof, label) {
  const W = wt * T, H = 9 * T, [c, x] = mk(W + 2, H + 2), o = 1;
  const wall2 = '#f2e1c4', wall2D = '#d9c29f', wall1 = '#c9905a', wall1D = '#a8703f', wall1L = '#dba573';
  // tầng 1 (y: 92..136)
  R(x, wall1, o + 6, 92 + o, W - 12, 44);
  for (let px = 6; px < W - 6; px += 6) { R(x, wall1D, o + px, 92 + o, 1, 44); R(x, wall1L, o + px + 1, 92 + o, 1, 44); }
  R(x, '#8d8478', o + 6, 132 + o, W - 12, 5); R(x, '#a89f93', o + 6, 132 + o, W - 12, 1);
  R(x, '#7c4a2a', o + 4, 92 + o, 3, 44); R(x, '#7c4a2a', o + W - 7, 92 + o, 3, 44);
  // tầng 2 (y: 48..92)
  R(x, wall2, o + 8, 48 + o, W - 16, 44);
  for (let px = 8; px < W - 8; px += 8) R(x, wall2D, o + px, 48 + o, 1, 44);
  R(x, '#7c4a2a', o + 6, 48 + o, 3, 44); R(x, '#7c4a2a', o + W - 9, 48 + o, 3, 44);
  // sàn & lan can ban công tầng 2
  R(x, '#6e4426', o + 4, 88 + o, W - 8, 6);
  R(x, '#a8703f', o + 4, 88 + o, W - 8, 2);
  R(x, '#5a3822', o + 12, 74 + o, W - 24, 2);
  for (let px = 14; px < W - 12; px += 6) R(x, '#8a5a35', o + px, 76 + o, 2, 12);
  // chậu hoa nhỏ trên ban công
  for (const fx of [22, W - 34]) {
    R(x, '#9e5339', o + fx, 70 + o, 12, 5);
    R(x, '#3d8052', o + fx + 1, 67 + o, 10, 4);
    R(x, '#ff7ca8', o + fx + 2, 66 + o, 2, 2);
    R(x, '#ffe066', o + fx + 7, 67 + o, 2, 2);
  }
  // mái ngói 2 tầng có tuyết (đỉnh bo gọn, xà gỗ, tuyết sóng tự nhiên)
  for (let r = 0; r < 46; r++) {
    const t = r / 45;
    const curve = Math.pow(1 - t, 1.08);
    const ins = Math.round(curve * (W / 2 - 10));
    const x0 = Math.max(0, ins), x1 = Math.min(W, W - ins);
    const band = Math.floor(r / 5), off = band % 2 ? 4 : 0;
    const mid = W / 2;
    for (let px = x0; px < x1; px++) {
      const seg = (px + off) % 7;
      const rightSide = px > mid + 2;
      let col = seg === 0 || r % 5 === 4 ? roof[2] : seg > 4 ? roof[1] : (rightSide ? roof[1] : roof[0]);
      if (px < x0 + 2 || px >= x1 - 2) col = '#4f2c19';
      x.fillStyle = col;
      x.fillRect(o + px, o + 4 + r, 1, 1);
    }
    if (r < 22) {
      for (let px = x0 + 1; px < x1 - 1; px++) {
        const wave = 10 + Math.sin(px * 0.22 + 1) * 2.5 + ((px * 3) % 3);
        if (r < wave) {
          x.fillStyle = r >= wave - 2.2 ? C.snowSh : r >= wave - 4 ? '#dbe8f4' : C.snowHi;
          x.fillRect(o + px, o + 4 + r, 1, 1);
        }
      }
    }
  }
  R(x, '#4f2c19', o + Math.floor(W / 2) - 11, o + 3, 22, 3);
  R(x, C.snowHi, o + Math.floor(W / 2) - 10, o + 2, 20, 2);
  R(x, '#4f2c19', o + 1, o + 48, W - 2, 2);
  R(x, '#00000028', o + 8, o + 50, W - 16, 2);
  for (let px = 2; px < W - 2; px += 5) {
    const drop = (px % 10 === 0) ? 3 : 2;
    R(x, C.snowSh, o + px, o + 46, 5, drop);
    R(x, C.snowHi, o + px, o + 46, 5, 1);
  }
  // ống khói
  R(x, '#8a5a4a', o + W - 28, o, 12, 24); R(x, '#a8705c', o + W - 28, o, 4, 24); R(x, C.snowHi, o + W - 30, o - 1, 16, 4);
  // cửa sổ tầng 2 & cửa kính ban công
  const win = (wx, wy) => { R(x, '#f4ead3', o + wx, wy + o, 18, 18); R(x, '#8fb8d0', o + wx + 2, wy + 2 + o, 14, 14); R(x, '#b8d8e8', o + wx + 2, wy + 2 + o, 14, 5); R(x, '#f4ead3', o + wx + 8, wy + 2 + o, 2, 14); R(x, '#f4ead3', o + wx + 2, wy + 8 + o, 14, 2); R(x, C.snowHi, o + wx - 1, wy + 18 + o, 20, 2); };
  win(18, 54); win(W - 36, 54);
  const bx0 = Math.floor(W / 2) - 10;
  R(x, '#5e3c23', o + bx0, 56 + o, 20, 32); R(x, '#8fb8d0', o + bx0 + 2, 58 + o, 16, 28); R(x, '#ffe699', o + bx0 + 2, 70 + o, 16, 16); R(x, '#5e3c23', o + bx0 + 9, 58 + o, 2, 28);
  // cửa sổ tầng 1
  win(14, 102); win(W - 32, 102);
  // cửa chính tầng 1
  const dx = Math.floor(W / 2) - 9;
  R(x, '#4d2615', o + dx - 2, 104 + o, 22, 32); R(x, '#8a4a2a', o + dx, 106 + o, 18, 30); R(x, '#a05c35', o + dx, 106 + o, 8, 30); R(x, '#6b3820', o + dx + 8, 106 + o, 2, 30);
  R(x, '#ffd25a', o + dx + 13, 121 + o, 2, 2);
  R(x, '#2f6b4a', o + dx + 4, 110 + o, 10, 8); R(x, '#8a4a2a', o + dx + 6, 112 + o, 6, 4); R(x, '#d8324a', o + dx + 7, 118 + o, 4, 3);
  R(x, '#cfc6b8', o + dx - 4, 136 + o, 26, 4); R(x, '#e6dfd2', o + dx - 4, 136 + o, 26, 1);
  // đèn hiên
  R(x, '#3a2a20', o + dx - 9, 108 + o, 2, 6); R(x, '#ffd980', o + dx - 10, 114 + o, 4, 4);
  R(x, '#3a2a20', o + dx + 24, 108 + o, 2, 6); R(x, '#ffd980', o + dx + 23, 114 + o, 4, 4);
  outline(c, '#3a2318');
  if (label) { const t = pixText(label, '#5a2f14', 8); const bw = t.width + 8, [b, bx] = mk(bw, 14); R(bx, '#d9a066', 0, 0, bw, 12); R(bx, '#f0c58c', 1, 1, bw - 2, 2); R(bx, '#8a5a30', 0, 11, bw, 1); bx.drawImage(t, 4, 2); outline(b, '#3a2318'); x.drawImage(b, Math.floor((W - bw) / 2), 90); }
  return c;
}

/* ---------- chung cư mini 3 tầng kiểu đô thị ---------- */
function apartment(wt, wallCol = '#e6d8c3', accentCol = '#4f6d8a', label) {
  const W = wt * T, H = 11 * T, [c, x] = mk(W + 2, H + 2), o = 1;
  const wallD = '#c7b69d', trim = '#f5efe4';
  R(x, wallCol, o + 6, 22 + o, W - 12, 148);
  R(x, wallD, o + W - 14, 22 + o, 8, 148);
  for (const fy of [68, 114]) { R(x, accentCol, o + 4, fy + o, W - 8, 5); R(x, '#ffffff30', o + 4, fy + o, W - 8, 1); }
  R(x, '#7d828c', o + 6, 158 + o, W - 12, 12);
  R(x, '#9ea4b0', o + 6, 158 + o, W - 12, 2);
  R(x, accentCol, o + 2, 14 + o, W - 4, 10);
  R(x, '#ffffff35', o + 2, 14 + o, W - 4, 2);
  R(x, '#32485e', o + 2, 22 + o, W - 4, 2);
  for (let px = 6; px < W - 6; px += 8) R(x, '#32485e', o + px, 20 + o, 3, 2);
  R(x, '#00000024', o + 6, 24 + o, W - 12, 3);
  for (let px = 2; px < W - 2; px++) {
    const h = 3 + ((px % 11 === 0) ? 1 : 0);
    R(x, C.snowHi, o + px, 11 + o, 1, h);
    R(x, C.snowSh, o + px, 11 + o + h, 1, 1);
  }
  R(x, '#8c96a6', o + 18, 2 + o, 14, 10); R(x, '#b8c2d1', o + 20, 3 + o, 4, 8); R(x, C.snowHi, o + 17, 1 + o, 16, 2);
  R(x, '#7a523e', o + W - 28, 3 + o, 10, 9); R(x, C.snowHi, o + W - 29, 2 + o, 12, 2);
  const cols = Math.max(2, Math.floor((W - 28) / 28));
  const gap = Math.floor((W - 20 - cols * 18) / (cols + 1));
  for (const wy of [34, 80]) {
    for (let i = 0; i < cols; i++) {
      const wx = 10 + gap + i * (18 + gap);
      R(x, trim, o + wx, wy + o, 18, 22);
      R(x, '#7da8c4', o + wx + 2, wy + 2 + o, 14, 18);
      R(x, (i + wy) % 3 === 0 ? '#ffe596' : '#a8d0e6', o + wx + 2, wy + 2 + o, 14, 10);
      R(x, trim, o + wx + 8, wy + 2 + o, 2, 18);
      R(x, trim, o + wx + 2, wy + 10 + o, 14, 2);
      R(x, C.snowHi, o + wx - 1, wy + 22 + o, 20, 2);
      R(x, '#5a6370', o + wx - 1, wy + 23 + o, 20, 1);
    }
  }
  R(x, '#cfd6de', o + W - 24, 58 + o, 10, 7); R(x, '#6e7682', o + W - 22, 60 + o, 4, 4);
  R(x, '#cfd6de', o + 14, 104 + o, 10, 7); R(x, '#6e7682', o + 16, 106 + o, 4, 4);
  const dx = Math.floor(W / 2) - 11;
  R(x, accentCol, o + dx - 6, 128 + o, 34, 8);
  R(x, C.snowHi, o + dx - 6, 126 + o, 34, 3);
  R(x, '#3d281a', o + dx, 136 + o, 22, 34);
  R(x, '#9bc6e0', o + dx + 2, 138 + o, 8, 28); R(x, '#9bc6e0', o + dx + 12, 138 + o, 8, 28);
  R(x, '#ffe699', o + dx + 2, 152 + o, 8, 12); R(x, '#ffe699', o + dx + 12, 152 + o, 8, 12);
  R(x, '#ffd25a', o + dx + 10, 152 + o, 2, 4);
  R(x, '#cfc6b8', o + dx - 4, 169 + o, 30, 3);
  if (W >= 100) {
    for (const wx of [14, W - 30]) {
      R(x, trim, o + wx, 132 + o, 16, 18);
      R(x, '#8ab4cf', o + wx + 2, 134 + o, 12, 14);
      R(x, '#ffe596', o + wx + 2, 140 + o, 12, 8);
      R(x, trim, o + wx + 7, 134 + o, 2, 14);
    }
  }
  outline(c, '#2d241e');
  if (label) {
    const t = pixText(label, '#ffffff', 7, true);
    const bw = Math.min(W - 10, t.width + 8), [b, bx] = mk(bw, 13);
    R(bx, accentCol, 0, 0, bw, 11); R(bx, '#ffffff38', 1, 1, bw - 2, 2);
    bx.drawImage(t, Math.floor((bw - t.width) / 2), 2);
    outline(b, '#1f2833');
    x.drawImage(b, Math.floor((W - bw) / 2), 116);
  }
  return c;
}

/* ---------- nhà phố kinh doanh / shophouse 2 tầng có mái hiên sọc ---------- */
function shopHouse(wt, awnA = '#c44d3b', awnB = '#fff4e4', wallCol = '#f2e1c4', label) {
  const W = wt * T, H = 8.5 * T, [c, x] = mk(W + 2, H + 2), o = 1;
  const roof = '#4f5d70', roofD = '#394554';
  R(x, wallCol, o + 6, 28 + o, W - 12, 54);
  R(x, '#00000018', o + W - 14, 28 + o, 8, 54);
  // mái Mansard ngói đá phiến vát cạnh
  for (let r = 0; r < 16; r++) {
    const ins = Math.max(0, Math.round((1 - r / 15) * 4));
    const band = Math.floor(r / 4), off = band % 2 ? 4 : 0;
    for (let px = 2 + ins; px < W - 2 - ins; px++) {
      const seg = (px + off) % 8;
      let col = seg === 0 || r % 4 === 3 ? '#2c3745' : seg > 5 ? roofD : '#5d6e85';
      if (px === 2 + ins || px === W - 3 - ins) col = '#2c3745';
      x.fillStyle = col;
      x.fillRect(o + px, o + 14 + r, 1, 1);
    }
  }
  R(x, '#6e8096', o + 5, 12 + o, W - 10, 2);
  R(x, '#2c3745', o + 1, 29 + o, W - 2, 2);
  R(x, '#00000024', o + 6, 31 + o, W - 12, 3);
  for (let px = 5; px < W - 5; px++) {
    const d = (px % 9 < 3) ? 1 : 0;
    R(x, C.snowHi, o + px, 10 + o, 1, 3 + d);
    R(x, C.snowSh, o + px, 13 + o + d, 1, 1);
  }
  for (let px = 2; px < W - 2; px += 7) R(x, C.snowHi, o + px, 28 + o, 4, 1);
  const winCount = W >= 110 ? 3 : 2;
  const gap = Math.floor((W - 18 - winCount * 16) / (winCount + 1));
  for (let i = 0; i < winCount; i++) {
    const wx = 9 + gap + i * (16 + gap);
    R(x, '#ffffff', o + wx, 38 + o, 16, 20);
    R(x, '#8bb6d1', o + wx + 2, 40 + o, 12, 16);
    R(x, i % 2 ? '#ffe599' : '#c0e1f2', o + wx + 2, 40 + o, 12, 8);
    R(x, '#ffffff', o + wx + 7, 40 + o, 2, 16);
    R(x, '#ffffff', o + wx + 2, 48 + o, 12, 2);
    R(x, '#965138', o + wx - 1, 58 + o, 18, 4);
    R(x, '#3d7d50', o + wx + 1, 56 + o, 14, 3);
    R(x, '#ff7ca8', o + wx + 3, 55 + o, 2, 2);
    R(x, '#ffd966', o + wx + 11, 56 + o, 2, 2);
  }
  R(x, '#7c5338', o + 5, 76 + o, W - 10, 56);
  R(x, '#5a3a26', o + 5, 126 + o, W - 10, 6);
  for (let px = 4; px < W - 4; px += 6) {
    const stripe = ((px >> 1) % 2 === 0) ? awnA : awnB;
    R(x, stripe, o + px, 72 + o, 6, 12);
    R(x, '#00000020', o + px, 82 + o, 6, 2);
  }
  R(x, C.snowHi, o + 4, 70 + o, W - 8, 3);
  const dw = 20, dx = Math.floor(W / 2) - 10;
  R(x, '#42281a', o + dx - 2, 88 + o, dw + 4, 42);
  R(x, '#ffe9a8', o + dx, 90 + o, dw, 38);
  R(x, '#a9d3ea', o + dx, 90 + o, dw, 14);
  R(x, '#42281a', o + dx + 9, 90 + o, 2, 38);
  R(x, '#ffd25a', o + dx + 13, 110 + o, 2, 3);
  if (dx - 12 > 14) {
    const sw = dx - 14;
    for (const sx of [10, dx + dw + 4]) {
      R(x, '#42281a', o + sx - 1, 92 + o, sw + 2, 28);
      R(x, '#fff0c4', o + sx, 93 + o, sw, 26);
      R(x, '#a9d3ea', o + sx, 93 + o, sw, 10);
      R(x, awnA, o + sx + 3, 110 + o, Math.max(4, sw - 12), 7);
      R(x, '#6e9c78', o + sx + sw - 7, 106 + o, 5, 11);
    }
  }
  R(x, '#cfc6b8', o + dx - 4, 130 + o, dw + 8, 4);
  outline(c, '#332218');
  if (label) {
    const t = pixText(label, '#fff8e8', 7, true);
    const bw = Math.min(W - 8, t.width + 8), [b, bx] = mk(bw, 13);
    R(bx, awnA, 0, 0, bw, 11); R(bx, '#ffffff35', 1, 1, bw - 2, 2);
    bx.drawImage(t, Math.floor((bw - t.width) / 2), 2);
    outline(b, '#2e1d14');
    x.drawImage(b, Math.floor((W - bw) / 2), 62);
  }
  return c;
}

/* ---------- nhà phố hiện đại 2 tầng mái bằng ---------- */
function villaModern(wt, wallCol = '#e9e4da', roofCol = '#4a5568', label) {
  const W = wt * T, H = 8 * T, [c, x] = mk(W + 2, H + 2), o = 1;
  R(x, wallCol, o + 6, 20 + o, W - 12, 102);
  R(x, '#cfc8bc', o + W - 16, 20 + o, 10, 102);
  R(x, '#9c6e46', o + 8, 22 + o, 24, 98);
  for (let px = 10; px < 32; px += 4) R(x, '#7d5432', o + px, 22 + o, 1, 98);
  // mái bằng hiện đại có viền coping + bóng đổ
  R(x, '#64748b', o + 1, 14 + o, W - 2, 3);
  R(x, roofCol, o + 2, 17 + o, W - 4, 5);
  R(x, '#2d3748', o + 2, 21 + o, W - 4, 2);
  R(x, '#00000024', o + 6, 23 + o, W - 12, 3);
  for (let px = 1; px < W - 1; px++) {
    const d = (px % 13 < 4) ? 1 : 0;
    R(x, C.snowHi, o + px, 11 + o, 1, 3 + d);
    R(x, C.snowSh, o + px, 14 + o + d, 1, 1);
  }
  R(x, '#2d3748', o + 38, 30 + o, W - 52, 28);
  R(x, '#8cc2de', o + 40, 32 + o, W - 56, 24);
  R(x, '#ffe79e', o + 40, 42 + o, W - 56, 14);
  R(x, '#2d3748', o + 38 + Math.floor((W - 52) / 2), 30 + o, 2, 28);
  R(x, roofCol, o + 4, 62 + o, W - 8, 6);
  R(x, C.snowHi, o + 38, 59 + o, W - 46, 3);
  const dx = Math.floor(W / 2) - 8;
  R(x, '#4f3320', o + dx - 1, 86 + o, 18, 34);
  R(x, '#8f5a34', o + dx + 1, 88 + o, 14, 32);
  R(x, '#ffd25a', o + dx + 12, 104 + o, 2, 2);
  R(x, '#ffe27a', o + dx - 6, 94 + o, 3, 4);
  R(x, '#ffe27a', o + dx + 20, 94 + o, 3, 4);
  if (W >= 96) {
    R(x, '#2d3748', o + W - 34, 82 + o, 22, 22);
    R(x, '#9bc6e0', o + W - 32, 84 + o, 18, 18);
    R(x, '#ffe599', o + W - 32, 92 + o, 18, 10);
  }
  R(x, '#7d828c', o + 6, 118 + o, W - 12, 4);
  R(x, '#cfc6b8', o + dx - 4, 121 + o, 24, 3);
  outline(c, '#2d2926');
  if (label) {
    const t = pixText(label, '#f7fafc', 7, true);
    const bw = Math.min(W - 8, t.width + 8), [b, bx] = mk(bw, 12);
    R(bx, roofCol, 0, 0, bw, 10); bx.drawImage(t, Math.floor((bw - t.width) / 2), 1);
    outline(b, '#1f242d');
    x.drawImage(b, Math.floor((W - bw) / 2), 62);
  }
  return c;
}

/* ---------- nhà 2 tầng nhìn mặt ngang (side-view horizontal townhouse) ---------- */

/* ---------- nhà 2 tầng góc nhìn ngang thẳng (orthographic 2.5D side-view) ---------- */

/* ---------- dãy nhà phố 2 tầng nằm ngang (side-view rowhouse) ---------- */
function rowHouseH(wt = 10, roof = ['#4e8a5a', '#3f7249', '#2e5436'], label) {
  const W = wt * T, H = 8.5 * T, [c, x] = mk(W + 2, H + 2), o = 1;
  const walls2 = ['#f4e8d4', '#e8dfd1', '#f7ede0'];
  const walls1 = ['#d9b388', '#caa176', '#dbb992'];
  const trim = '#5f3b22';
  const units = 3, uw = Math.floor((W - 12) / units);

  // ---- Tường & cửa từng căn liền kề 2 tầng ----
  for (let u = 0; u < units; u++) {
    const ux = 6 + u * uw;
    // tầng 2
    R(x, walls2[u % walls2.length], o + ux, 42 + o, uw, 42);
    R(x, '#00000018', o + ux, 42 + o, uw, 3);
    // tầng 1
    R(x, walls1[u % walls1.length], o + ux, 84 + o, uw, 44);
    R(x, '#8d8478', o + ux, 122 + o, uw, 6);
    R(x, '#a89f93', o + ux, 122 + o, uw, 1);
    // cột ngăn giữa các căn
    R(x, trim, o + ux, 42 + o, 2, 86);
    if (u === units - 1) R(x, trim, o + ux + uw - 2, 42 + o, 2, 86);

    // 2 cửa sổ tầng 2 mỗi căn
    for (let wi = 0; wi < 2; wi++) {
      const wx = ux + 6 + wi * 20;
      if (wx + 16 > ux + uw - 4) continue;
      R(x, '#f5efe4', o + wx, 52 + o, 14, 18);
      R(x, '#8ab4cf', o + wx + 2, 54 + o, 10, 14);
      R(x, (u + wi) % 2 ? '#ffe599' : '#c0e1f2', o + wx + 2, 60 + o, 10, 8);
      R(x, '#f5efe4', o + wx + 6, 54 + o, 2, 14);
      R(x, '#965138', o + wx - 1, 70 + o, 16, 3);
    }
    // cửa chính + 1 cửa sổ tầng 1
    const dx = ux + 6;
    R(x, '#4d2615', o + dx, 94 + o, 16, 32);
    R(x, u === 1 ? '#4a627a' : '#8a4a2a', o + dx + 1, 95 + o, 14, 31);
    R(x, '#ffd25a', o + dx + 11, 112 + o, 2, 2);
    R(x, roof[0], o + dx - 2, 91 + o, 20, 4);
    R(x, C.snowHi, o + dx - 2, 89 + o, 20, 2);
    const wx1 = ux + 26;
    if (wx1 + 16 < ux + uw - 2) {
      R(x, '#f5efe4', o + wx1, 95 + o, 16, 18);
      R(x, '#8ab4cf', o + wx1 + 2, 97 + o, 12, 14);
      R(x, '#ffe599', o + wx1 + 2, 103 + o, 12, 8);
      R(x, '#f5efe4', o + wx1 + 7, 97 + o, 2, 14);
    }
  }
  // gờ ngang phân tầng 1 & 2 liền mạch
  R(x, trim, o + 3, 81 + o, W - 6, 5);
  R(x, '#8a5a35', o + 3, 81 + o, W - 6, 2);
  // mái dài liền mạch vát cạnh, tuyết sóng tự nhiên & 2 ống khói gạch nhỏ
  for (let r = 0; r < 30; r++) {
    const ins = Math.max(0, Math.round((1 - r / 29) * 3));
    const band = Math.floor(r / 5), off = band % 2 ? 4 : 0;
    for (let px = 2 + ins; px < W - 2 - ins; px++) {
      const seg = (px + off) % 7;
      let col = seg === 0 || r % 5 === 4 ? roof[2] : seg > 4 ? roof[1] : roof[0];
      if (px === 2 + ins || px === W - 3 - ins) col = '#4f2c19';
      x.fillStyle = col;
      x.fillRect(o + px, o + 12 + r, 1, 1);
    }
    if (r < 16) {
      for (let px = 3 + ins; px < W - 3 - ins; px++) {
        const wave = 8 + Math.sin(px * 0.2 + 0.8) * 2.5 + ((px * 5) % 2);
        if (r < wave) {
          x.fillStyle = r >= wave - 2 ? C.snowSh : r >= wave - 3.5 ? '#dbe8f4' : C.snowHi;
          x.fillRect(o + px, o + 12 + r, 1, 1);
        }
      }
    }
  }
  for (const chx of [Math.floor(W * 0.24), Math.floor(W * 0.72)]) {
    R(x, '#8a5a4a', o + chx, o + 2, 10, 12);
    R(x, '#a8705c', o + chx, o + 2, 4, 12);
    R(x, C.snowHi, o + chx - 1, o + 1, 12, 3);
    R(x, C.snowSh, o + chx - 1, o + 3, 12, 1);
  }
  R(x, '#4f2c19', o + 4, 10 + o, W - 8, 3);
  R(x, C.snowHi, o + 5, 9 + o, W - 10, 2);
  R(x, '#4f2c19', o + 1, 41 + o, W - 2, 2);
  R(x, '#00000028', o + 6, 43 + o, W - 12, 2);
  for (let px = 2; px < W - 2; px += 5) {
    const drop = (px % 10 === 0) ? 3 : 2;
    R(x, C.snowSh, o + px, 40 + o, 5, drop);
    R(x, C.snowHi, o + px, 40 + o, 5, 1);
  }
  outline(c, '#3a2318');
  if (label) {
    const t = pixText(label, '#fff6dc', 7, true);
    const bw = Math.min(W - 10, t.width + 8), [b, bx] = mk(bw, 11);
    R(bx, roof[1], 0, 0, bw, 10); bx.drawImage(t, Math.floor((bw - t.width) / 2), 1);
    outline(b, '#2e1d14');
    x.drawImage(b, Math.floor((W - bw) / 2), 77);
  }
  return c;
}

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
function lamp() {
  const sp = propsSheetImg && propCanvas('lamp'); if (sp) return sp;
  const [c, x] = mk(10, 36);
  R(x, '#3a3a46', 4, 8, 2, 26); R(x, '#4f4f5e', 2, 33, 6, 2); R(x, '#3a3a46', 2, 4, 6, 4); R(x, '#ffe39a', 3, 1, 4, 5); R(x, '#fff6d5', 4, 2, 2, 2); R(x, C.snowHi, 2, 0, 6, 2);
  R(x, '#2f6b4a', 3, 14, 4, 3); R(x, '#d8324a', 4, 14, 2, 1);
  return outline(c, '#22222c');
}
function gifts() {
  const sp = propsSheetImg && propCanvas('gifts'); if (sp) return sp;
  const [c, x] = mk(24, 16);
  const box = (bx, by, w, h, col, rib) => { R(x, col, bx, by, w, h); R(x, '#ffffff22', bx, by, w, 2); R(x, rib, bx + (w >> 1) - 1, by, 2, h); R(x, rib, bx, by + (h >> 1) - 1, w, 2); R(x, rib, bx + (w >> 1) - 2, by - 2, 4, 2); };
  box(2, 6, 10, 8, '#d8324a', '#ffe27a'); box(11, 3, 9, 11, '#3b82c4', '#f6f6f6'); box(7, 9, 8, 6, '#2f9a5a', '#ffd25a');
  return outline(c, '#3a2318');
}
function hay() { const sp = propsSheetImg && propCanvas('hay'); if (sp) return sp; const [c, x] = mk(20, 16); R(x, '#e3bf62', 1, 3, 18, 11); R(x, '#f2d684', 1, 3, 18, 3); R(x, '#c99a3e', 1, 12, 18, 2); for (let i = 0; i < 6; i++) R(x, '#b98a35', 3 + i * 3, 6 + (i % 2) * 2, 1, 5); R(x, C.snowHi, 3, 1, 12, 3); return outline(c, '#4a3326'); }
function barrel() { const sp = propsSheetImg && propCanvas('barrel'); if (sp) return sp; const [c, x] = mk(14, 18); R(x, '#a8703f', 1, 2, 12, 14); R(x, '#c58a52', 1, 2, 4, 14); R(x, '#6b4630', 1, 5, 12, 1); R(x, '#6b4630', 1, 12, 12, 1); R(x, C.snowHi, 1, 1, 12, 3); return outline(c, '#3a2318'); }
function bench() { const sp = propsSheetImg && propCanvas('bench'); if (sp) return sp; const [c, x] = mk(28, 16); R(x, '#c58a52', 1, 4, 26, 4); R(x, '#dba573', 1, 4, 26, 1); R(x, '#a8703f', 2, 8, 2, 6); R(x, '#a8703f', 24, 8, 2, 6); R(x, '#a8703f', 1, 1, 26, 2); R(x, C.snowHi, 3, 0, 22, 2); return outline(c, '#3a2318'); }
function fenceH() { const sp = propsSheetImg && propCanvas('fenceH'); if (sp) return sp; const [c, x] = mk(T, 20); R(x, '#8a5a30', 0, 7, T, 2); R(x, '#8a5a30', 0, 12, T, 2); R(x, '#c58a52', 5, 3, 5, 16); R(x, '#dba573', 5, 3, 2, 16); R(x, C.snowHi, 4, 2, 7, 2); R(x, '#8a5a30', 0, 7, T, 1); return outline(c, '#3a2318'); }
function ball16(col) { const [c, x] = mk(7, 7); for (let y = 0; y < 7; y++) for (let i = 0; i < 7; i++) if ((i - 3) ** 2 + (y - 3) ** 2 <= 9) R(x, i + y < 5 ? '#ff8a8a' : col, i, y, 1, 1); R(x, '#fff', 2, 1, 2, 1); return outline(c, '#4a1a1a'); }
function heart() {
  const [c, x] = mk(9, 8), rows = ['.xx...xx.', 'xxxx.xxxx', 'xxxxxxxxx', 'xxxxxxxxx', '.xxxxxxx.', '..xxxxx..', '...xxx...', '....x....'];
  rows.forEach((r, y) => [...r].forEach((ch, i) => { if (ch === 'x') R(x, y < 2 && i < 4 ? '#ff8aa0' : '#ff4f74', i, y, 1, 1); }));
  return outline(c, '#7a1f3a');
}
function mat() {
  const [c, x] = mk(30, 20); R(x, '#8a93b8', 1, 1, 28, 18); R(x, '#6e769c', 1, 1, 28, 1); R(x, '#6e769c', 1, 18, 28, 1);
  for (let i = 1; i < 29; i += 2) { R(x, '#a3abd0', i, 1, 1, 1); R(x, '#a3abd0', i + 1, 18, 1, 1); }
  const flower = (fx, fy, r) => { for (let a = 0; a < 6.28; a += 1.05) R(x, '#e9a050', fx + Math.cos(a) * r, fy + Math.sin(a) * r * .8, 3, 3); R(x, '#f6e6c8', fx, fy, 3, 3); };
  flower(9, 8, 4); flower(21, 12, 3.5);
  return outline(c, '#46496a');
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
  lamp: [120, 0, 10, 36],
  gifts: [130, 0, 24, 16],
  hay: [154, 0, 20, 16],
  barrel: [174, 0, 14, 18],
  bench: [188, 0, 28, 16],
  fenceH: [216, 0, 16, 20],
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
/* ---------- NPC & dân làng: assets/characters/chibi/npc/*.png (scripts/chibi/export.py) ----------
   Ô 32x47: hàng 0 nhìn xuống, 1 nhìn trái (không dùng ở đây), 2 nhìn phải, 3 nhìn lên; cột 0-3 là 4 khung bước. */
const NPC_CAST_OF = { barista: 'innkeeper', guy: 'carpenter', glasses: 'doctor', blonde: 'baker', blondGuy: 'musician', frenchLady: 'librarian', artist: 'painter', deptHead: 'sailor', chairman: 'mayor', hrm: 'nurse', lead: 'adventurer', girlBlue: 'student', farmer: 'gardener', florist: 'florist', chef: 'chef', student: 'student', elder: 'grandma', postman: 'postman', musician: 'musician', miko: 'princess', baker: 'baker', tourist: 'adventurer', hoodie: 'kid_boy', shopper_girl: 'kid_girl', shopper_boy: 'kid_boy', shopper_aunt: 'innkeeper', shopper_uncle: 'fisherman', shopper_grandma: 'grandma', shopper_baker: 'baker', shopper_tourist: 'adventurer', shopper_hoodie: 'carpenter', shopper_school: 'student', shopper_office: 'guard', npc_bat_trang: 'blacksmith', npc_troll: 'miner', npc_livestock_seller: 'rancher' };
const NPC_CAST_POOL = [...new Set(Object.values(NPC_CAST_OF))];
const NPC_CAST_GIRLS = ['florist', 'blonde', 'miko', 'hrm', 'girlBlue', 'barista', 'frenchLady', 'elder'];
const NPC_FOLK_ALIAS = { npc_postman: 'postman', npc_florist: 'florist', npc_miko: 'miko', npc_musician: 'musician', npc_elder: 'elder', npc_farmer: 'farmer', npc_chef: 'chef', npc_student: 'student' };
const castImgs = {};
let castReady = false;
const castCache = {};
const strHash = str => { let h = 0; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0; return h; };
function castNameOf(kind) {
  const k = NPC_FOLK_ALIAS[kind] || kind;
  return NPC_CAST_OF[k] || NPC_CAST_POOL[strHash(String(kind)) % NPC_CAST_POOL.length];
}
// d: 'down' | 'side' | 'up' | 'idle'; fi: khung bước (0-3), idle dùng khung 0 hoặc 2 (đứng yên, không nhún)
function castFrame(name, d, fi) {
  const key = name + ':' + d + ':' + fi;
  if (castCache[key]) return castCache[key];
  const row = d === 'side' ? 2 : d === 'up' ? 3 : 0;
  const col = d === 'idle' ? (fi ? 2 : 0) : fi;
  const [c, x] = mk(32, 47);
  x.drawImage(castImgs[name], col * 32, row * 47, 32, 47, 0, 0, 32, 47);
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
/* ---------- người chơi: assets/characters/chibi/hero.png ----------
   Ô 56x53. Hàng: 0 = đứng (2 frame), 1 = đi (4), 2 = cuốc (6), 3 = chặt (6).
   Cột = hướng * 6 + khung; hướng: down, left, right, up. */
let farmerHeroImg = null;
const heroCache = {};
const HERO_DIR_COL = { down: 0, left: 6, right: 12, side: 12, up: 18 };
const HERO_ROWS = { idle: [0, 2], walk: [1, 4], run: [1, 4], hoe: [2, 6], chop: [3, 6] };
function hero(dir, f, _outfitId, action = 'walk') {
  const d = HERO_DIR_COL[dir] !== undefined ? dir : 'down';
  const [row, count] = HERO_ROWS[action] || HERO_ROWS.walk;
  const fi = ((f | 0) % count + count) % count;
  const key = `${row}:${d}:${fi}`;
  if (heroCache[key]) return heroCache[key];
  const [c, x] = mk(56, 53);
  x.drawImage(farmerHeroImg, (HERO_DIR_COL[d] + fi) * 56, row * 53, 56, 53, 0, 0, 56, 53);
  return heroCache[key] = c;
}
const heroSitCache = {};
function heroSit(_outfitId) {
  if (heroSitCache.main) return heroSitCache.main;
  const base = hero('down', 0, null, 'idle');
  const [c, x] = mk(56, 53);
  // thân trên hạ xuống 4px cho dáng ngồi ghế, đôi ủng thả trước ghế
  x.drawImage(base, 0, 0, 56, 45, 0, 4, 56, 45);
  x.drawImage(base, 0, 48, 56, 5, 0, 48, 56, 5);
  return heroSitCache.main = c;
}
function girlHoe(dir, f, _outfitId, action = 'hoe') {
  return hero(dir, Math.max(0, Math.min(5, f | 0)), null, action);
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
const loadImg = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.src = src; });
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
  DOGS.sleep[1] = { c: pixelate(cp(bow), 46, .9, .8, true), nat: 'right', hat: [.72, .43] };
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
async function initDogs(onProgress) {
  const hasDogData = typeof DOG_SIT !== 'undefined';
  const sheetUrls = [PROPS_SHEET, FARMER_HERO];
  const castEntries = (typeof NPC_CAST !== 'undefined') ? Object.entries(NPC_CAST) : [];
  const hasHouses = typeof HOUSES !== 'undefined';
  const hakuUrl = hasHouses ? HOUSES.npc_haku : null;
  const animalKeyNames = hasHouses ? [
    'animal_mia', 'animal_mia_orig_head', 'animal_mia_toy', 'animal_mia_sleep', 'animal_mia_head',
    'animal_vang_stand', 'animal_vang_sit', 'animal_vang_head', 'animal_vang_sleep',
    'animal_vang_ngoi_doi', 'animal_vang_ngoi_doi_head',
    'animal_dau', 'animal_dau_head', 'animal_dau_ngoi', 'animal_dau_ngoi_head', 'animal_dau_sleep',
    'animal_chau', 'animal_chau_head', 'animal_chau_ngoi_doi', 'animal_chau_ngoi_doi_head', 'animal_chau_sleep',
    'animal_bong_sit', 'animal_bong_head', 'animal_bong_sleep',
  ].filter(k => HOUSES[k]) : [];

  const totalImgs = (hasDogData ? 8 : 0) + sheetUrls.length + castEntries.length + (hakuUrl ? 1 : 0) + animalKeyNames.length;
  let loadedImgs = 0;
  const tick = () => { loadedImgs++; if (onProgress) onProgress(loadedImgs, totalImgs); };
  const loadTracked = url => loadImg(url).then(img => { tick(); return img; });

  const [sheets, castLoaded, hakuLoaded, animalLoaded] = await Promise.all([
    Promise.all(sheetUrls.map(loadTracked)),
    Promise.all(castEntries.map(async ([k, url]) => [k, await loadTracked(url)])),
    hakuUrl ? loadTracked(hakuUrl) : Promise.resolve(null),
    Promise.all(animalKeyNames.map(async k => [k, await loadTracked(HOUSES[k])])),
    hasDogData ? hydrateDogData(tick) : Promise.resolve(false),
  ]);

  const [pSheet, fHero] = sheets;
  propsSheetImg = pSheet;
  farmerHeroImg = fHero;
  if (castLoaded.length) {
    for (const [k, img] of castLoaded) castImgs[k] = img;
    castReady = true;
  }
  hakuImg = hakuLoaded;
  const animalImgs = Object.fromEntries(animalLoaded);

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
function dogSprite(pose, dir, f, k, hat, happy, model = 0) {
  if (pose !== "sleep") model %= MODELS;
  const walk = pose === 'walk', right = dir === 'right';
  const key = [pose, right ? 1 : 0, walk ? f : 0, hat ? 1 : 0, model].join('|');
  let s = dogCache.get(key); if (s) return s;
  let c, fx, fy, sw;
  const face = m => m.nat === 'front' ? m.c : (m.nat === 'right') === right ? m.c : flipC(m.c);
  if (pose === 'sleep') {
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
  s = { c, w: c.width, h: c.height, fx, fy, sw };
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
// Haku giữ ảnh vẽ riêng, mọi NPC khác dùng sheet trong NPC_CAST
let hakuImg = null, hakuCache = null;
function guestSprite(kind, frame = 0, moving = false, dir = null) {
  const fi = moving ? ((frame | 0) & 3) : ((frame | 0) & 1);
  if (kind === 'player' || kind === 'office_player') return hero('down', 0, G.outfit);
  if (kind === 'haku' && hakuImg) {
    if (!hakuCache) {
      const [c, x] = mk(Math.max(22, hakuImg.width), Math.max(36, hakuImg.height + 2));
      x.imageSmoothingEnabled = false;
      x.drawImage(hakuImg, Math.round((c.width - hakuImg.width) / 2), c.height - 2 - hakuImg.height);
      hakuCache = c;
    }
    return hakuCache;
  }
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
