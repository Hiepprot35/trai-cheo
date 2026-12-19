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
function pine(big, deco) {
  const W = big ? 44 : 34, H = big ? 64 : 50, [c, x] = mk(W + 2, H + 2), cx = (W + 2) / 2;
  R(x, '#6b4630', cx - 2, H - 7, 4, 8); R(x, '#4f3222', cx + 1, H - 7, 1, 8);
  const tiers = 4, th = (H - 12) / tiers;
  const cols = ['#3b8060', '#2f6a4f', '#245441'];
  for (let t = 0; t < tiers; t++) {
    const top = 2 + t * th * .9, hgt = th + 9, hw = 5 + t * ((W / 2 - 6) / (tiers - 1));
    for (let r = 0; r < hgt; r++) {
      const half = Math.max(1, Math.round(hw * (r + 1) / hgt)), y = Math.round(top + r);
      for (let i = -half; i <= half; i++) {
        const px = cx + i;
        let col = i < -half * .35 ? cols[0] : i > half * .35 ? cols[2] : cols[1];
        if (r < (t === 0 ? 7 : 3) && Math.abs(i) < half * (r < 2 ? .7 : .9)) col = i > half * .3 ? C.snowSh : C.snowHi;
        else if (r >= hgt - 2 && ((px * 7 + t) % 3) === 0) col = C.snowHi;
        x.fillStyle = col; x.fillRect(Math.round(px), y, 1, 1);
      }
    }
  }
  if (deco) {
    const cl = ['#ff5a5a', '#ffd25a', '#6fb8ff', '#ff9ad0', '#ffffff'];
    for (let i = 0; i < (big ? 30 : 22); i++) {
      const t = Math.floor(rnd() * tiers), y = 6 + t * th * .9 + rnd() * (th + 4), hw = 4 + (y / H) * (W / 2 - 6) * .8;
      R(x, cl[i % 5], cx + (rnd() * 2 - 1) * hw, y, 2, 2);
    }
    for (let s = 0; s < 2; s++) for (let i = 0; i < W - 6; i++) { const y = 10 + i * .55 + (s ? 12 : 0) + Math.sin(i * .5) * 1.5; if (y < H - 12) R(x, '#ffe27a', cx - (W - 6) / 2 + i - (s ? -2 : 3) * 0 + (i * .1), y, 1, 1); }
    R(x, '#ffe27a', cx - 2, 0, 5, 3); R(x, '#fff6b5', cx - 1, 0, 3, 2); R(x, '#ffe27a', cx, -1, 1, 1);
  }
  return outline(c, '#17342b');
}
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
function otherTree(kind, big) {
  const W = big ? 42 : 34, H = big ? 56 : 46, [c, x] = mk(W + 2, H + 2), cx = (W + 2) / 2;
  const palettes = {
    oak:     { trunk: ['#6b4630', '#4f3222', '#8a5a35'], leaf: ['#5f946d', '#497856', '#355c40'], ol: '#1b3624' },
    birch:   { trunk: ['#e6e2d8', '#c7c1b4', '#5c554d'], leaf: ['#ebd07a', '#d6b252', '#b38f34'], ol: '#3b3322' },
    maple:   { trunk: ['#6b4630', '#4f3222', '#8a5a35'], leaf: ['#d9744a', '#bd5a35', '#8f3f24'], ol: '#3a1f16' },
    blossom: { trunk: ['#6e4a44', '#523430', '#8f635b'], leaf: ['#f0b9c8', '#db95aa', '#b87289'], ol: '#402630' },
  };
  const p = palettes[kind] || palettes.oak;
  const tw = big ? 6 : 4, th = big ? 16 : 13;
  // thân cây
  R(x, p.trunk[0], cx - tw / 2, H - th, tw, th + 1);
  R(x, p.trunk[1], cx + tw / 2 - 2, H - th, 2, th + 1);
  if (kind === 'birch') {
    for (let y = H - th + 2; y < H - 1; y += 3) R(x, p.trunk[2], cx - tw / 2 + ((y % 2) ? 1 : 0), y, 2, 1);
  }
  // tán lá tròn nhiều cụm
  const rMain = big ? 14 : 11, rSide = big ? 10 : 8, cy = H - th - rMain + 5;
  const blobs = [
    [cx - rSide * 0.9, cy + 4, rSide],
    [cx + rSide * 0.9, cy + 4, rSide],
    [cx - rSide * 0.45, cy - 5, rSide],
    [cx + rSide * 0.45, cy - 5, rSide],
    [cx, cy, rMain],
  ];
  for (const [bx, by, br] of blobs) {
    for (let dy = -br; dy <= br; dy++) for (let dx = -br; dx <= br; dx++) {
      if (dx * dx + dy * dy > br * br + br * 0.35) continue;
      const px = Math.round(bx + dx), py = Math.round(by + dy);
      if (px < 1 || py < 1 || px >= W + 1 || py >= H + 1) continue;
      const shade = dy < -br * 0.35 && dx < br * 0.45 ? p.leaf[0] : dy > br * 0.4 || dx > br * 0.45 ? p.leaf[2] : p.leaf[1];
      x.fillStyle = shade; x.fillRect(px, py, 1, 1);
    }
  }
  // mảng tuyết đọng mềm trên đỉnh tán
  for (let i = 0; i < blobs.length; i++) {
    const [bx, by, br] = blobs[i];
    if (i === 4 || i === 2 || i === 3) {
      for (let dy = -br; dy <= -br + 4; dy++) for (let dx = -br + 2; dx <= br - 2; dx++) {
        if (dx * dx + dy * dy <= br * br && ((Math.round(bx + dx) * 3 + dy) % 5 !== 0 || dy < -br + 2)) {
          x.fillStyle = dx > br * 0.25 ? C.snowSh : C.snowHi;
          x.fillRect(Math.round(bx + dx), Math.round(by + dy), 1, 1);
        }
      }
    }
  }
  return outline(c, p.ol);
}
const bush = () => { const [c, x] = mk(20, 16); R(x, '#4d7a5a', 2, 6, 16, 8); R(x, '#5f9070', 4, 4, 11, 6); R(x, '#3d6648', 2, 11, 16, 3); R(x, C.snowHi, 4, 3, 10, 3); R(x, C.snowSh, 12, 5, 4, 2); R(x, '#cf4a4a', 6, 9, 2, 2); R(x, '#cf4a4a', 12, 8, 2, 2); return outline(c, '#17342b'); };
const rock = () => { const [c, x] = mk(16, 12); R(x, '#9aa0ab', 2, 4, 12, 6); R(x, '#b7bdc7', 3, 3, 8, 4); R(x, C.snowHi, 3, 1, 8, 3); R(x, '#7b818c', 3, 8, 11, 2); return outline(c, '#3b3f4a'); };

/* ---------- nhà gỗ ---------- */
function cabin(wt, roof, label) {
  const W = wt * T, H = 6 * T, [c, x] = mk(W + 2, H + 2), o = 1;
  const wall = '#c9905a', wallD = '#a8703f', wallL = '#dba573';
  // tường
  R(x, wall, o + 6, 44 + o, W - 12, 42);
  for (let px = 6; px < W - 6; px += 6) { R(x, wallD, o + px, 44 + o, 1, 42); R(x, wallL, o + px + 1, 44 + o, 1, 42); }
  R(x, wallD, o + 6, 44 + o, W - 12, 2); R(x, '#8d8478', o + 6, 82 + o, W - 12, 4); R(x, '#a89f93', o + 6, 82 + o, W - 12, 1);
  R(x, '#7c4a2a', o + 4, 44 + o, 3, 42); R(x, '#7c4a2a', o + W - 7, 44 + o, 3, 42);
  // mái ngói đỏ có tuyết
  for (let r = 0; r < 46; r++) {
    const ins = Math.round((1 - r / 46) * (W / 2 - 10)), x0 = ins, x1 = W - ins;
    const band = Math.floor(r / 5), off = band % 2 ? 4 : 0;
    for (let px = x0; px < x1; px++) {
      const seg = (px + off) % 8;
      x.fillStyle = seg === 0 ? roof[2] : r % 5 === 4 ? roof[2] : seg > 5 ? roof[1] : roof[0];
      x.fillRect(o + px, o + 4 + r, 1, 1);
    }
  }
  for (let r = 0; r < 18; r++) { const ins = Math.round((1 - r / 46) * (W / 2 - 10)); for (let px = ins; px < W - ins; px++) if (r < 12 || (px * 5 + r) % 4) { x.fillStyle = r > 13 ? C.snowSh : r > 10 ? '#dbe8f4' : C.snowHi; x.fillRect(o + px, o + 4 + r, 1, 1); } }
  for (let px = 4; px < W - 4; px += 6) { R(x, C.snowSh, o + px, o + 46, 5, 2); R(x, C.snowHi, o + px, o + 46, 5, 1); }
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

/* ---------- đồ vật ---------- */
function kennel(body) {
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
  const [c, x] = mk(10, 36);
  R(x, '#3a3a46', 4, 8, 2, 26); R(x, '#4f4f5e', 2, 33, 6, 2); R(x, '#3a3a46', 2, 4, 6, 4); R(x, '#ffe39a', 3, 1, 4, 5); R(x, '#fff6d5', 4, 2, 2, 2); R(x, C.snowHi, 2, 0, 6, 2);
  R(x, '#2f6b4a', 3, 14, 4, 3); R(x, '#d8324a', 4, 14, 2, 1);
  return outline(c, '#22222c');
}
function gifts() {
  const [c, x] = mk(24, 16);
  const box = (bx, by, w, h, col, rib) => { R(x, col, bx, by, w, h); R(x, '#ffffff22', bx, by, w, 2); R(x, rib, bx + (w >> 1) - 1, by, 2, h); R(x, rib, bx, by + (h >> 1) - 1, w, 2); R(x, rib, bx + (w >> 1) - 2, by - 2, 4, 2); };
  box(2, 6, 10, 8, '#d8324a', '#ffe27a'); box(11, 3, 9, 11, '#3b82c4', '#f6f6f6'); box(7, 9, 8, 6, '#2f9a5a', '#ffd25a');
  return outline(c, '#3a2318');
}
function hay() { const [c, x] = mk(20, 16); R(x, '#e3bf62', 1, 3, 18, 11); R(x, '#f2d684', 1, 3, 18, 3); R(x, '#c99a3e', 1, 12, 18, 2); for (let i = 0; i < 6; i++) R(x, '#b98a35', 3 + i * 3, 6 + (i % 2) * 2, 1, 5); R(x, C.snowHi, 3, 1, 12, 3); return outline(c, '#4a3326'); }
function barrel() { const [c, x] = mk(14, 18); R(x, '#a8703f', 1, 2, 12, 14); R(x, '#c58a52', 1, 2, 4, 14); R(x, '#6b4630', 1, 5, 12, 1); R(x, '#6b4630', 1, 12, 12, 1); R(x, C.snowHi, 1, 1, 12, 3); return outline(c, '#3a2318'); }
function bench() { const [c, x] = mk(28, 16); R(x, '#c58a52', 1, 4, 26, 4); R(x, '#dba573', 1, 4, 26, 1); R(x, '#a8703f', 2, 8, 2, 6); R(x, '#a8703f', 24, 8, 2, 6); R(x, '#a8703f', 1, 1, 26, 2); R(x, C.snowHi, 3, 0, 22, 2); return outline(c, '#3a2318'); }
function fenceH() { const [c, x] = mk(T, 20); R(x, '#8a5a30', 0, 7, T, 2); R(x, '#8a5a30', 0, 12, T, 2); R(x, '#c58a52', 5, 3, 5, 16); R(x, '#dba573', 5, 3, 2, 16); R(x, C.snowHi, 4, 2, 7, 2); R(x, '#8a5a30', 0, 7, T, 1); return outline(c, '#3a2318'); }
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
];
const outfitOf = id => OUTFITS.find(o => o.id === id) || OUTFITS[0];
const girlCache = {};
function girl(dir, f, outfitId) {
  const o = outfitOf(outfitId);
  const key = o.id + ':' + dir + f; if (girlCache[key]) return girlCache[key];
  const [c, x] = mk(22, 36), O = 3, Y = 1;
  const P = (col, px, py, w, h) => R(x, col, O + px, Y + py, w, h);
  const skin = '#f6d2b0', skinSh = '#e0b088', hair = '#2a1b22', hairL = '#4a3340', white = '#ffffff';
  const top = o.top, topSh = o.topSh, skirt = o.skirt, skirtSh = o.skirtSh, acc = o.accent, shoe = o.shoe;
  const step = [0, 1, 0, -1][f], legL = step > 0 ? -1 : 0, legR = step < 0 ? -1 : 0, bob = f % 2 ? -1 : 0;
  const hat = () => {
    if (o.hat === 'santa') {
      P(o.hatC, 4, 2 + bob, 7, 2); P(o.hatC, 3, 4 + bob, 9, 2); P(o.hatSh, 3, 5 + bob, 9, 1); P(white, 2, 6 + bob, 11, 2); P(white, 11, 0 + bob, 3, 3); P('#e6e6f0', 11, 2 + bob, 3, 1);
    } else if (o.hat === 'beret') {
      P(o.hatC, 2, 3 + bob, 12, 3); P(o.hatSh, 3, 6 + bob, 10, 1); P(o.hatC, 7, 2 + bob, 2, 1);
    } else {
      P(o.hatC, 9, 4 + bob, 4, 3); P(o.hatSh, 10, 6 + bob, 2, 1); P(acc, 10, 5 + bob, 2, 1);
    }
  };
  const kimono = o.id === 'sakura' || o.id === 'matcha';
  if (dir === 'down') {
    P(hair, 3, 7 + bob, 10, 11); P(skin, 4, 9 + bob, 8, 6); P(hair, 4, 8 + bob, 8, 2); P(hairL, 5, 8 + bob, 3, 1);
    P(hair, 3, 9 + bob, 1, 9); P(hair, 12, 9 + bob, 1, 9);
    P('#2b1a14', 5, 11 + bob, 1, 2); P('#2b1a14', 10, 11 + bob, 1, 2); P('#fff', 5, 11 + bob, 1, 1); P('#fff', 10, 11 + bob, 1, 1);
    P('#f4a3a0', 4, 13 + bob, 2, 1); P('#f4a3a0', 10, 13 + bob, 2, 1); P('#b8453f', 7, 14 + bob, 2, 1);
    hat();
    P(top, 4, 16, 8, 6); P(topSh, 4, 21, 8, 1); P(topSh, 11, 17, 1, 4);
    if (kimono) { P(acc, 6, 16, 1, 4); P(acc, 9, 16, 1, 4); P(acc, 4, 20, 8, 2); }
    else P(acc, 7, 16, 2, 1);
    const al = f === 1 ? 1 : f === 3 ? -1 : 0;
    P(top, 2, 16, 2, kimono ? 5 : 3); P(skin, 2, (kimono ? 20 : 19) + al, 2, 2);
    P(top, 12, 16, 2, kimono ? 5 : 3); P(skin, 12, (kimono ? 20 : 19) - al, 2, 2);
    P(skirt, 4, 22, 8, 1); P(skirt, 3, 23, 10, 2); P(skirt, 2, 25, 12, kimono ? 4 : 1); P(skirtSh, 2, kimono ? 28 : 26, 12, 1); P(skirtSh, 3, 24, 10, 1);
    if (kimono) { P(acc, 3, 27, 10, 1); P(skin, 5, 29 + legL, 2, 2); P(skin, 9, 29 + legR, 2, 2); }
    else { P(skin, 5, 27 + legL, 2, 4); P(skin, 9, 27 + legR, 2, 4); }
    P(shoe, 4, 31 + legL, 3, 2); P(shoe, 9, 31 + legR, 3, 2); P('#fff', 4, 30 + legL, 3, 1); P('#fff', 9, 30 + legR, 3, 1);
  } else if (dir === 'up') {
    P(hair, 3, 7 + bob, 10, 12); P(hairL, 5, 9 + bob, 3, 7); P('#1a1016', 7, 12 + bob, 2, 6);
    hat();
    P(top, 4, 16, 8, 6); P(topSh, 4, 21, 8, 1);
    if (kimono) { P(acc, 4, 20, 8, 3); P(acc, 5, 19, 6, 1); }
    const al = f === 1 ? 1 : f === 3 ? -1 : 0;
    P(top, 2, 16, 2, kimono ? 5 : 3); P(skin, 2, (kimono ? 20 : 19) + al, 2, 2);
    P(top, 12, 16, 2, kimono ? 5 : 3); P(skin, 12, (kimono ? 20 : 19) - al, 2, 2);
    P(skirt, 4, 22, 8, 1); P(skirt, 3, 23, 10, 2); P(skirt, 2, 25, 12, kimono ? 4 : 1); P(skirtSh, 2, kimono ? 28 : 26, 12, 1); P(skirtSh, 3, 24, 10, 1);
    if (kimono) { P(acc, 3, 27, 10, 1); P(skin, 5, 29 + legL, 2, 2); P(skin, 9, 29 + legR, 2, 2); }
    else { P(skin, 5, 27 + legL, 2, 4); P(skin, 9, 27 + legR, 2, 4); }
    P(shoe, 4, 31 + legL, 3, 2); P(shoe, 9, 31 + legR, 3, 2); P('#fff', 4, 30 + legL, 3, 1); P('#fff', 9, 30 + legR, 3, 1);
  } else {
    P(hair, 2, 7 + bob, 9, 12); P(skin, 6, 9 + bob, 7, 6); P(hair, 4, 8 + bob, 9, 2); P(hairL, 6, 8 + bob, 3, 1);
    P('#2b1a14', 10, 11 + bob, 1, 2); P('#fff', 10, 11 + bob, 1, 1); P('#f4a3a0', 8, 13 + bob, 2, 1); P(skinSh, 13, 12 + bob, 1, 1); P('#b8453f', 11, 14 + bob, 2, 1);
    P(hair, 2, 17, 3, 2);
    hat(); if (o.hat === 'santa') P(white, 1, 6 + bob, 3, 2);
    P(top, 4, 16, 8, 6); P(topSh, 4, 21, 8, 1);
    if (kimono) P(acc, 4, 20, 8, 2);
    P(skirt, 4, 22, 8, 1); P(skirt, 3, 23, 10, 2); P(skirt, 2, 25, 12, kimono ? 4 : 1); P(skirtSh, 2, kimono ? 28 : 26, 12, 1); P(skirtSh, 3, 24, 10, 1);
    const sw = [0, 2, 0, -2][f];
    P(skin, 5 - sw, kimono ? 29 : 27, 2, kimono ? 2 : 4); P(shoe, 5 - sw, 31, 4, 2);
    P(skin, 8 + sw, kimono ? 29 : 27, 2, kimono ? 2 : 4); P(shoe, 8 + sw, 31, 4, 2);
    P(top, 6 + sw, 16, 3, kimono ? 5 : 3); P(skin, 6 + sw * 1.2, kimono ? 20 : 19, 2, kimono ? 2 : 3);
  }
  outline(c, '#3a2318');
  return girlCache[key] = c;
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
const MODELS = 3; // 0 = bé con ngồi (ảnh 1), 1 = bé con ngồi quay phải, 2 = chú lớn mặt to
async function initDogs() {
  const [sit, sleep, adult, bow, curl, sit2, lie, curl2] = await Promise.all([DOG_SIT, DOG_SLEEP, DOG_ADULT, DOG_BOW, DOG_CURL, DOG_SIT2, DOG_LIE, DOG_CURL2].map(loadImg));
  const cp = (img, fn) => { const [c, x] = mk(img.width, img.height); fn ? fn(x, img) : x.drawImage(img, 0, 0); return c; };
  const crop = (img, fx, fy, fw, fh, ell) => cp(img, (x, im) => { const c = x.canvas; c.width = im.width * fw; c.height = im.height * fh; if (ell) { x.beginPath(); x.ellipse(c.width / 2, c.height / 2, c.width * .52, c.height * .52, 0, 0, 7); x.clip(); } x.drawImage(im, -im.width * fx, -im.height * fy); });
  const clean = adult; // giữ nguyên hai nét lông mày đen
  DOGS.sit[0] = { c: pixelate(cp(sit), 34, .8, 1.5), nat: 'left', hat: [.27, .12] };
  DOGS.sit[1] = { c: pixelate(cp(sit2), 30, .85, 1.5), nat: 'right', hat: [.72, .15] };
  DOGS.sit[2] = { c: pixelate(cp(lie), 50, .6, 1.2), nat: 'left', hat: [.4, .06] };
  DOGS.head[0] = { c: pixelate(crop(sit, 0, 0, .56, .57, true), 27, .8, 1.9), nat: 'left' };
  DOGS.head[1] = { c: pixelate(crop(sit2, .48, 0, .52, .5, true), 25, .85, 1.9), nat: 'right' };
  DOGS.head[2] = { c: pixelate(crop(clean, 0, 0, 1, .8), 27, .85, 1.9), nat: 'front' };
  const turn = img => cp(img, (x, im) => { const c = x.canvas; c.width = im.height; c.height = im.width; x.translate(0, c.height); x.rotate(-Math.PI / 2); x.drawImage(im, 0, 0); });
  DOGS.sleep[0] = { c: pixelate(turn(sleep), 40, .6, .8), nat: 'left', hat: [.25, .18] };
  DOGS.sleep[1] = { c: pixelate(cp(bow), 46, .9, .8, true), nat: 'right', hat: [.72, .43] };
  // cùng ảnh bé buộc nơ nhưng gỡ nơ và thẻ để thành bé nằm trắng tinh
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
}
const E_ = (g, cx, cy, rx, ry, col) => { g.fillStyle = col; for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const u = (x + .5 - cx) / rx, v = (y + .5 - cy) / ry; if (u * u + v * v <= 1) g.fillRect(x, y, 1, 1); } };
function miniHat(g, x, y) { g.fillStyle = '#c62f2f'; for (let r = 0; r < 9; r++) { const hw = Math.round(1 + r * .55); g.fillRect(x - hw, y - 9 + r, hw * 2 + 1, 1); } R(g, '#a02222', x - 3, y - 3, 7, 3); R(g, '#fff', x - 6, y - 1, 13, 2); E_(g, x, y - 9, 2, 2, '#fff'); }
// thân, bốn chân, đuôi cong của bé khi đi (mặt quay sang trái), gốc toạ độ (ox,oy) là mặt đất
function walkBody(g, ox, oy, step) {
  const LINE = '#7d6754', FUR = '#efe8d7', LIT = '#fbf7ec', SHADE = '#ded3bd', TAN = '#c4b6a0', k = Math.round(step * 3);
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
    const m = DOGS.sleep[model % DOGS.sleep.length], im = m.c, [c2, g] = mk(im.width, im.height + 1);
    g.drawImage(face(m), 0, f ? 1 : 0);
    if (hat) { const hx = m.nat === 'right' === right ? m.hat[0] : 1 - m.hat[0]; miniHat(g, Math.round(im.width * hx), Math.round(im.height * m.hat[1])); }
    c = c2; fx = c.width / 2; fy = c.height - 2; sw = Math.min(34, c.width - 6);
  } else if (!walk) {
    const m = DOGS.sit[model], im = m.c, top = 12;
    if (m.adult) { // chú lớn: đầu + ngực lấy từ ảnh, thân ngồi (hông to, hai chân trước) vẽ thêm phía sau
      const Wc = im.width + 14, [c2, g] = mk(Wc, im.height + top + 14), cx = Wc / 2, gy = im.height + top + 12;
      const LINE = '#7d6754', FUR = '#efe8d7', LIT = '#fbf7ec', SHADE = '#ded3bd';
      const blob = (x, y, rx, ry) => { E_(g, x, y, rx + 1, ry + 1, LINE); E_(g, x, y, rx, ry, FUR); E_(g, x - rx * .25, y - ry * .3, rx * .6, ry * .5, LIT); E_(g, x + rx * .2, y + ry * .6, rx * .7, ry * .3, SHADE); };
      blob(cx - 11, gy - 8, 7.5, 8); blob(cx + 11, gy - 8, 7.5, 8); blob(cx, gy - 12, 11, 12);
      for (const sx of [-7, 3]) { R(g, LINE, cx + sx - 1, gy - 12, 7, 12); R(g, FUR, cx + sx, gy - 12, 5, 11); R(g, LIT, cx + sx, gy - 12, 2, 10); R(g, SHADE, cx + sx + 4, gy - 12, 1, 10); blob(cx + sx + 2.5, gy - 1, 4.2, 2.2); R(g, LINE, cx + sx + 1, gy - 1, 1, 2); R(g, LINE, cx + sx + 3, gy - 1, 1, 2); }
      g.drawImage(im, 7, top);
      if (hat) miniHat(g, Math.round(cx), top + 5);
      c = c2; fx = c.width / 2; fy = c.height - 1; sw = 28;
    } else {
      const [c2, g] = mk(im.width, im.height + top);
      g.drawImage(face(m), 0, top);
      if (hat) { const hx = (m.nat === 'right') === right ? m.hat[0] : 1 - m.hat[0]; miniHat(g, Math.round(im.width * hx), Math.round(top + im.height * m.hat[1])); }
      c = c2; fx = c.width / 2; fy = c.height - 1; sw = 22;
    }
  } else {
    const m = DOGS.head[model], hd = m.c, step = [0, 1, 0, -1][f], [c2, g] = mk(52, 62), ox = 33, oy = 58;
    walkBody(g, ox, oy, step);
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
function bedSprite() {
  const [c, g] = mk(40, 36);
  R(g, '#7a4c2a', 1, 1, 38, 34); R(g, '#a06a3c', 1, 1, 38, 3);
  R(g, '#fffaf0', 4, 5, 15, 9); R(g, '#fffaf0', 21, 5, 15, 9); R(g, '#e6dcc8', 4, 12, 15, 2); R(g, '#e6dcc8', 21, 12, 15, 2);
  R(g, '#b23a48', 3, 16, 34, 17); R(g, '#d8566a', 3, 16, 34, 3); R(g, '#8f2a38', 3, 30, 34, 3);
  for (let i = 0; i < 6; i++) R(g, '#f0d49a', 6 + i * 6, 23, 3, 3);
  return outline(c, '#3a2318');
}

/* ---------- nhân viên pha chế quán cà phê: mũ xanh rêu, sơ mi kem, tạp dề nâu ---------- */
let baristaCache = null;
function barista() {
  if (baristaCache) return baristaCache;
  const [c, x] = mk(22, 36), O = 3, Y = 1;
  const P = (col, px, py, w, h) => R(x, col, O + px, Y + py, w, h);
  const skin = '#f2c9a0', hair = '#2e201b', hairL = '#4f382e', cap = '#2e5436', capL = '#4e8a5a';
  const shirt = '#f4ead3', shirtSh = '#d9ccb0', apron = '#6b4630', apronD = '#4f3222', apronL = '#8a5a35';
  const pants = '#3b4252', shoe = '#4d2f1a';
  // tóc + mặt
  P(hair, 3, 7, 10, 9); P(skin, 4, 9, 8, 6);
  P(hair, 3, 9, 1, 4); P(hair, 12, 9, 1, 4); P(hairL, 5, 8, 3, 1);
  // mũ lưỡi trai barista
  P(cap, 3, 4, 10, 3); P(capL, 4, 4, 5, 1); P(cap, 2, 7, 12, 2); P('#223d28', 3, 8, 10, 1);
  // mắt + má + miệng
  P('#2b1a14', 5, 11, 1, 2); P('#2b1a14', 10, 11, 1, 2); P('#fff', 5, 11, 1, 1); P('#fff', 10, 11, 1, 1);
  P('#e89e98', 4, 13, 2, 1); P('#e89e98', 10, 13, 2, 1); P('#a0463a', 7, 14, 2, 1);
  // áo sơ mi kem + tay áo
  P(shirt, 3, 16, 10, 6); P(shirtSh, 3, 21, 10, 1);
  P(shirt, 1, 16, 2, 3); P(skin, 1, 19, 2, 3);
  P(shirt, 13, 16, 2, 3); P(skin, 13, 19, 2, 3);
  // tạp dề nâu + dây đeo + túi trước
  P(apron, 5, 16, 1, 2); P(apron, 10, 16, 1, 2);
  P(apron, 4, 18, 8, 8); P(apronL, 5, 18, 6, 1); P(apronD, 4, 25, 8, 1);
  P(apronD, 5, 22, 6, 2); P('#d9a066', 7, 21, 2, 1);
  // quần + giày
  P(pants, 4, 26, 3, 5); P(pants, 9, 26, 3, 5);
  P(shoe, 4, 31, 3, 2); P(shoe, 9, 31, 3, 2);
  return baristaCache = outline(c, '#3a2318');
}

/* ---------- khách quán cà phê: khách nam (áo len navy + khăn đỏ) & khách nữ (tóc bob + kính) ---------- */
const npcCache = {};
function guestGuy() {
  if (npcCache.guy) return npcCache.guy;
  const [c, x] = mk(22, 36), O = 3, Y = 1;
  const P = (col, px, py, w, h) => R(x, col, O + px, Y + py, w, h);
  const skin = '#f3cba6', hair = '#1f1b20', hairL = '#3a323b';
  const sweater = '#365273', sweaterSh = '#263b54', scarf = '#c0473a', scarfL = '#e36b5d', pants = '#4a423d', shoe = '#36261e';
  // tóc ngắn + mặt
  P(hair, 3, 6, 10, 8); P(hairL, 4, 6, 4, 1); P(skin, 4, 9, 8, 6);
  P(hair, 3, 8, 1, 4); P(hair, 12, 8, 1, 4); P(hair, 4, 8, 7, 1);
  P('#2b1a14', 5, 11, 1, 2); P('#2b1a14', 10, 11, 1, 2); P('#fff', 5, 11, 1, 1); P('#fff', 10, 11, 1, 1);
  P('#e8a39e', 4, 13, 2, 1); P('#e8a39e', 10, 13, 2, 1); P('#9e4c42', 7, 14, 2, 1);
  // khăn quàng cổ đỏ
  P(scarf, 3, 15, 10, 3); P(scarfL, 4, 15, 8, 1); P(scarf, 9, 18, 2, 4); P('#f4ead3', 9, 21, 2, 1);
  // áo len navy + tay áo
  P(sweater, 3, 18, 10, 7); P(sweaterSh, 3, 24, 10, 1);
  P(sweater, 1, 18, 2, 4); P(skin, 1, 22, 2, 2);
  P(sweater, 13, 18, 2, 4); P(skin, 13, 22, 2, 2);
  // quần + giày
  P(pants, 4, 25, 3, 6); P(pants, 9, 25, 3, 6);
  P(shoe, 4, 31, 3, 2); P(shoe, 9, 31, 3, 2);
  return npcCache.guy = outline(c, '#3a2318');
}
function guestGlasses() {
  if (npcCache.glasses) return npcCache.glasses;
  const [c, x] = mk(22, 36), O = 3, Y = 1;
  const P = (col, px, py, w, h) => R(x, col, O + px, Y + py, w, h);
  const skin = '#f6d2b0', hair = '#5e3726', hairL = '#82503a';
  const knit = '#d49a38', knitSh = '#ab7824', skirt = '#3f5e4d', skirtSh = '#2c4437', shoe = '#5a3a22';
  // tóc bob nâu + mái
  P(hair, 2, 6, 12, 11); P(hairL, 4, 7, 4, 1); P(skin, 4, 9, 8, 6);
  P(hair, 3, 8, 9, 2); P(hair, 2, 9, 2, 7); P(hair, 12, 9, 2, 7);
  // mắt + kính tròn pixel
  P('#2b1a14', 5, 11, 1, 2); P('#2b1a14', 10, 11, 1, 2);
  P('#3a2318', 4, 10, 3, 1); P('#3a2318', 9, 10, 3, 1);
  P('#3a2318', 4, 13, 3, 1); P('#3a2318', 9, 13, 3, 1);
  P('#3a2318', 7, 11, 2, 1); P('#d9effa', 5, 11, 1, 1); P('#d9effa', 10, 11, 1, 1);
  P('#f0a29e', 4, 14, 1, 1); P('#f0a29e', 11, 14, 1, 1); P('#b8453f', 7, 14, 2, 1);
  // áo len vàng mù tạt + tay áo
  P(knit, 3, 16, 10, 6); P(knitSh, 3, 21, 10, 1); P('#f4ead3', 6, 16, 4, 1);
  P(knit, 1, 16, 2, 4); P(skin, 1, 20, 2, 2);
  P(knit, 13, 16, 2, 4); P(skin, 13, 20, 2, 2);
  // váy xanh rêu + chân + giày
  P(skirt, 4, 22, 8, 1); P(skirt, 3, 23, 10, 3); P(skirtSh, 2, 26, 12, 1);
  P(skin, 5, 27, 2, 4); P(skin, 9, 27, 2, 4);
  P(shoe, 4, 31, 3, 2); P(shoe, 9, 31, 3, 2);
  return npcCache.glasses = outline(c, '#3a2318');
}
/* ---------- khách tây: tóc vàng, áo khoác be, mũ beret đỏ kiểu Pháp, họa sĩ ---------- */
function guestBlonde() {
  if (npcCache.blonde) return npcCache.blonde;
  const [c, x] = mk(22, 36), O = 3, Y = 1;
  const P = (col, px, py, w, h) => R(x, col, O + px, Y + py, w, h);
  const skin = '#fde1cb', hair = '#e5b84b', hairL = '#ffe699', hairD = '#b88424';
  const top = '#f7f1e3', topSh = '#ddd4c0', skirt = '#c8425a', skirtSh = '#9c2d42', shoe = '#5a3622';
  P(hair, 2, 6, 12, 13); P(hairD, 2, 16, 2, 3); P(hairD, 12, 16, 2, 3);
  P(hairL, 4, 6, 6, 2); P(skin, 4, 9, 8, 6);
  P(hair, 3, 8, 9, 2); P(hairL, 5, 8, 3, 1); P(hair, 2, 9, 2, 9); P(hair, 12, 9, 2, 9);
  P('#3474b8', 5, 11, 1, 2); P('#3474b8', 10, 11, 1, 2); P('#fff', 5, 11, 1, 1); P('#fff', 10, 11, 1, 1);
  P('#f6a6a0', 4, 13, 2, 1); P('#f6a6a0', 10, 13, 2, 1); P('#c45058', 7, 14, 2, 1);
  P(top, 3, 16, 10, 6); P(topSh, 3, 21, 10, 1); P('#c8425a', 6, 16, 4, 1);
  P(top, 1, 16, 2, 4); P(skin, 1, 20, 2, 2);
  P(top, 13, 16, 2, 4); P(skin, 13, 20, 2, 2);
  P(skirt, 4, 22, 8, 1); P(skirt, 3, 23, 10, 3); P(skirtSh, 2, 26, 12, 1);
  P(skin, 5, 27, 2, 4); P(skin, 9, 27, 2, 4);
  P(shoe, 4, 31, 3, 2); P(shoe, 9, 31, 3, 2);
  return npcCache.blonde = outline(c, '#3a2318');
}
function guestBlondGuy() {
  if (npcCache.blondGuy) return npcCache.blondGuy;
  const [c, x] = mk(22, 36), O = 3, Y = 1;
  const P = (col, px, py, w, h) => R(x, col, O + px, Y + py, w, h);
  const skin = '#fae0cb', hair = '#d9ac42', hairL = '#f7d87c';
  const coat = '#c9a679', coatSh = '#a38054', shirt = '#f5f2eb', pants = '#344157', shoe = '#4a2f1e';
  P(hair, 3, 6, 10, 7); P(hairL, 4, 6, 5, 2); P(skin, 4, 9, 8, 6);
  P(hair, 3, 8, 1, 3); P(hair, 12, 8, 1, 3); P(hair, 4, 8, 8, 1);
  P('#3474b8', 5, 11, 1, 2); P('#3474b8', 10, 11, 1, 2); P('#fff', 5, 11, 1, 1); P('#fff', 10, 11, 1, 1);
  P('#e8a39e', 4, 13, 1, 1); P('#e8a39e', 11, 13, 1, 1); P('#a45a4a', 7, 14, 2, 1);
  P(coat, 3, 16, 10, 9); P(coatSh, 3, 24, 10, 1);
  P(shirt, 6, 16, 4, 4); P('#2d4d7a', 7, 17, 2, 3);
  P(coatSh, 5, 16, 1, 8); P(coatSh, 10, 16, 1, 8);
  P('#7a5934', 3, 21, 10, 1);
  P(coat, 1, 16, 2, 5); P(skin, 1, 21, 2, 2);
  P(coat, 13, 16, 2, 5); P(skin, 13, 21, 2, 2);
  P(pants, 4, 25, 3, 6); P(pants, 9, 25, 3, 6);
  P(shoe, 4, 31, 3, 2); P(shoe, 9, 31, 3, 2);
  return npcCache.blondGuy = outline(c, '#3a2318');
}
function guestFrenchLady() {
  if (npcCache.frenchLady) return npcCache.frenchLady;
  const [c, x] = mk(22, 36), O = 3, Y = 1;
  const P = (col, px, py, w, h) => R(x, col, O + px, Y + py, w, h);
  const skin = '#fbe0ca', hair = '#7d442d', hairL = '#a66242';
  const beret = '#c8324a', beretSh = '#942034', skirt = '#2b3a54', skirtSh = '#1e293c', shoe = '#2e2226';
  P(hair, 2, 7, 12, 11); P(hairL, 4, 8, 3, 1); P(skin, 4, 9, 8, 6);
  P(hair, 2, 9, 2, 8); P(hair, 12, 9, 2, 8);
  P(beret, 2, 3, 12, 4); P(beretSh, 3, 6, 10, 1); P(beret, 6, 2, 3, 1);
  P('#2b1a14', 5, 11, 1, 2); P('#2b1a14', 10, 11, 1, 2); P('#fff', 5, 11, 1, 1); P('#fff', 10, 11, 1, 1);
  P('#f49e9a', 4, 13, 2, 1); P('#f49e9a', 10, 13, 2, 1); P('#b83848', 7, 14, 2, 1);
  for (let py = 16; py < 22; py++) P(py % 2 ? '#2b3a54' : '#ffffff', 3, py, 10, 1);
  P('#d8324a', 4, 15, 8, 2); P('#d8324a', 9, 17, 2, 3);
  P('#ffffff', 1, 16, 2, 4); P(skin, 1, 20, 2, 2);
  P('#ffffff', 13, 16, 2, 4); P(skin, 13, 20, 2, 2);
  P(skirt, 4, 22, 8, 1); P(skirt, 3, 23, 10, 3); P(skirtSh, 2, 26, 12, 1);
  P(skin, 5, 27, 2, 4); P(skin, 9, 27, 2, 4);
  P(shoe, 4, 31, 3, 2); P(shoe, 9, 31, 3, 2);
  return npcCache.frenchLady = outline(c, '#3a2318');
}
function guestArtist() {
  if (npcCache.artist) return npcCache.artist;
  const [c, x] = mk(22, 36), O = 3, Y = 1;
  const P = (col, px, py, w, h) => R(x, col, O + px, Y + py, w, h);
  const skin = '#f5d2b2', hair = '#c76832', hairL = '#e68c50';
  const beret = '#4a3c36', coat = '#324863', coatSh = '#223247', scarf = '#d9a441', pants = '#3d3938', shoe = '#4d2c1c';
  P(hair, 3, 7, 10, 8); P(hairL, 4, 8, 3, 1); P(skin, 4, 9, 8, 6);
  P(hair, 3, 9, 1, 4); P(hair, 12, 9, 1, 4);
  P(beret, 2, 4, 12, 3); P('#2e2521', 3, 6, 10, 1); P(beret, 6, 3, 2, 1);
  P('#34688f', 5, 11, 1, 2); P('#34688f', 10, 11, 1, 2); P('#fff', 5, 11, 1, 1); P('#fff', 10, 11, 1, 1);
  P(hair, 6, 13, 4, 1); P('#b0523d', 7, 14, 2, 1);
  P(scarf, 3, 15, 10, 3); P('#f2c868', 4, 15, 8, 1); P(scarf, 4, 18, 2, 4);
  P(coat, 3, 18, 10, 7); P(coatSh, 3, 24, 10, 1);
  P(coat, 1, 18, 2, 4); P(skin, 1, 22, 2, 2);
  P(coat, 13, 18, 2, 4); P(skin, 13, 22, 2, 2);
  P(pants, 4, 25, 3, 6); P(pants, 9, 25, 3, 6);
  P(shoe, 4, 31, 3, 2); P(shoe, 9, 31, 3, 2);
  return npcCache.artist = outline(c, '#3a2318');
}
/* ---------- nhân viên văn phòng: Trưởng phòng (đeo kính, tóc hơi ít), Chủ tịch, HRM, Lead ---------- */
function officeDeptHead() {
  if (npcCache.deptHead) return npcCache.deptHead;
  const [c, x] = mk(22, 36), O = 3, Y = 1;
  const P = (col, px, py, w, h) => R(x, col, O + px, Y + py, w, h);
  const skin = '#f2c8a2', skinHi = '#fae0c4', hair = '#3a3430', hairL = '#574f48';
  const shirt = '#cfe3f5', shirtSh = '#a8c4de', tie = '#8a2b36', pants = '#363c48', shoe = '#2e2420';
  // đầu trán cao, tóc hơi ít hai bên và lưa thưa trên đỉnh
  P(skin, 4, 7, 8, 8); P(skinHi, 5, 7, 6, 2);
  P(hair, 3, 8, 1, 5); P(hair, 12, 8, 1, 5);
  P(hair, 3, 7, 2, 1); P(hair, 11, 7, 2, 1);
  P(hairL, 5, 6, 1, 1); P(hairL, 7, 6, 2, 1); P(hairL, 10, 6, 1, 1);
  // mắt + gọng kính chữ nhật
  P('#2b1a14', 5, 11, 1, 2); P('#2b1a14', 10, 11, 1, 2);
  P('#2a2a32', 4, 10, 3, 1); P('#2a2a32', 9, 10, 3, 1);
  P('#2a2a32', 4, 13, 3, 1); P('#2a2a32', 9, 13, 3, 1);
  P('#2a2a32', 7, 11, 2, 1); P('#e3f4ff', 5, 11, 1, 1); P('#e3f4ff', 10, 11, 1, 1);
  P('#e09e96', 4, 14, 1, 1); P('#e09e96', 11, 14, 1, 1); P('#9e4d42', 7, 14, 2, 1);
  // sơ mi xanh nhạt + cà vạt đỏ đô
  P(shirt, 3, 16, 10, 9); P(shirtSh, 3, 24, 10, 1);
  P('#eef6fc', 6, 16, 4, 2); P(tie, 7, 17, 2, 6);
  P(shirt, 1, 16, 2, 5); P(skin, 1, 21, 2, 2);
  P(shirt, 13, 16, 2, 5); P(skin, 13, 21, 2, 2);
  P('#26282e', 3, 24, 10, 1); P('#d9b44a', 7, 24, 2, 1);
  P(pants, 4, 25, 3, 6); P(pants, 9, 25, 3, 6);
  P(shoe, 4, 31, 3, 2); P(shoe, 9, 31, 3, 2);
  return npcCache.deptHead = outline(c, '#2e221b');
}
function officeChairman() {
  if (npcCache.chairman) return npcCache.chairman;
  const [c, x] = mk(22, 36), O = 3, Y = 1;
  const P = (col, px, py, w, h) => R(x, col, O + px, Y + py, w, h);
  const skin = '#f2caa6', hair = '#9ea6b2', hairL = '#cfd6e0', hairD = '#6e7682';
  const suit = '#232d3f', suitSh = '#171e2b', suitL = '#34425c', shirt = '#f7f8fa', gold = '#e5b842', shoe = '#1e1a1c';
  // tóc bạc vuốt ngược phong thái Chủ tịch
  P(hair, 3, 6, 10, 6); P(hairL, 4, 6, 6, 2); P(hairD, 3, 8, 1, 4); P(hairD, 12, 8, 1, 4);
  P(skin, 4, 9, 8, 6); P(hair, 4, 8, 8, 1);
  P('#1f1c20', 5, 11, 1, 2); P('#1f1c20', 10, 11, 1, 2); P('#fff', 5, 11, 1, 1); P('#fff', 10, 11, 1, 1);
  P(hairD, 5, 10, 2, 1); P(hairD, 9, 10, 2, 1);
  P('#9c4c42', 7, 14, 2, 1);
  // vest navy đậm + sơ mi trắng + cà vạt vàng + ghim áo vàng
  P(suit, 2, 16, 12, 9); P(suitSh, 2, 24, 12, 1);
  P(suitL, 4, 16, 2, 5); P(suitL, 10, 16, 2, 5);
  P(shirt, 6, 16, 4, 5); P(gold, 7, 17, 2, 5); P(gold, 11, 18, 1, 1);
  P(suit, 0, 16, 2, 5); P(skin, 0, 21, 2, 2);
  P(suit, 14, 16, 2, 5); P(skin, 14, 21, 2, 2);
  P(suitSh, 4, 25, 3, 6); P(suitSh, 9, 25, 3, 6);
  P(shoe, 4, 31, 3, 2); P(shoe, 9, 31, 3, 2);
  return npcCache.chairman = outline(c, '#1c181a');
}
function officeHRM() {
  if (npcCache.hrm) return npcCache.hrm;
  const [c, x] = mk(22, 36), O = 3, Y = 1;
  const P = (col, px, py, w, h) => R(x, col, O + px, Y + py, w, h);
  const skin = '#f7d4b6', hair = '#4a2e22', hairL = '#6e4736';
  const blazer = '#8c3552', blazerSh = '#632238', blouse = '#fbf5ea', skirt = '#303440', shoe = '#2e2226';
  // tóc dài ngang vai gọn gàng
  P(hair, 2, 6, 12, 12); P(hairL, 4, 7, 4, 2); P(skin, 4, 9, 8, 6);
  P(hair, 3, 8, 9, 2); P(hair, 2, 9, 2, 8); P(hair, 12, 9, 2, 8);
  P('#2b1a14', 5, 11, 1, 2); P('#2b1a14', 10, 11, 1, 2); P('#fff', 5, 11, 1, 1); P('#fff', 10, 11, 1, 1);
  P('#f09c98', 4, 13, 2, 1); P('#f09c98', 10, 13, 2, 1); P('#c44d5c', 7, 14, 2, 1);
  // blazer đỏ mận + áo trong kem + dây thẻ nhân viên
  P(blazer, 3, 16, 10, 7); P(blazerSh, 3, 22, 10, 1);
  P(blouse, 6, 16, 4, 6); P('#4d8fd6', 6, 16, 1, 4); P('#4d8fd6', 9, 16, 1, 4); P('#ffffff', 7, 20, 2, 2);
  P(blazer, 1, 16, 2, 4); P(skin, 1, 20, 2, 2);
  P(blazer, 13, 16, 2, 4); P(skin, 13, 20, 2, 2);
  P(skirt, 4, 23, 8, 4); P('#1e2129', 4, 26, 8, 1);
  P(skin, 5, 27, 2, 4); P(skin, 9, 27, 2, 4);
  P(shoe, 4, 31, 3, 2); P(shoe, 9, 31, 3, 2);
  return npcCache.hrm = outline(c, '#301d22');
}
function officeLead() {
  if (npcCache.lead) return npcCache.lead;
  const [c, x] = mk(22, 36), O = 3, Y = 1;
  const P = (col, px, py, w, h) => R(x, col, O + px, Y + py, w, h);
  const skin = '#f4cca6', hair = '#202229', hairL = '#3d4252';
  const hoodie = '#2f6e68', hoodieSh = '#214f4b', tee = '#f4f6f8', pants = '#3d4758', shoe = '#4a4e59';
  // tóc đen hơi đánh rối hiện đại + tai nghe vắt cổ
  P(hair, 3, 6, 10, 8); P(hairL, 4, 6, 5, 2); P(skin, 4, 9, 8, 6);
  P(hair, 3, 8, 1, 4); P(hair, 12, 8, 1, 4); P(hair, 4, 8, 7, 1);
  P('#2b1a14', 5, 11, 1, 2); P('#2b1a14', 10, 11, 1, 2); P('#fff', 5, 11, 1, 1); P('#fff', 10, 11, 1, 1);
  P('#e6a09a', 4, 13, 1, 1); P('#e6a09a', 11, 13, 1, 1); P('#9e4c42', 7, 14, 2, 1);
  // áo khoác xanh teal + áo thun trắng + tai nghe
  P(hoodie, 3, 16, 10, 9); P(hoodieSh, 3, 24, 10, 1);
  P(tee, 6, 16, 4, 8); P('#ffd25a', 7, 18, 2, 2);
  P('#222630', 4, 15, 2, 2); P('#222630', 10, 15, 2, 2);
  P(hoodie, 1, 16, 2, 5); P(skin, 1, 21, 2, 2);
  P(hoodie, 13, 16, 2, 5); P(skin, 13, 21, 2, 2);
  P(pants, 4, 25, 3, 6); P(pants, 9, 25, 3, 6);
  P(shoe, 4, 31, 3, 2); P(shoe, 9, 31, 3, 2);
  return npcCache.lead = outline(c, '#22262e');
}
function guestSprite(kind) {
  if (kind === 'barista') return barista();
  if (kind === 'guy') return guestGuy();
  if (kind === 'glasses') return guestGlasses();
  if (kind === 'blonde') return guestBlonde();
  if (kind === 'blondGuy') return guestBlondGuy();
  if (kind === 'frenchLady') return guestFrenchLady();
  if (kind === 'artist') return guestArtist();
  if (kind === 'deptHead') return officeDeptHead();
  if (kind === 'chairman') return officeChairman();
  if (kind === 'hrm') return officeHRM();
  if (kind === 'lead') return officeLead();
  return girl('down', 0);
}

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
