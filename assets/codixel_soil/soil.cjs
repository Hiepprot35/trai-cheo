// Đất trồng. Ô cuốc ghép từ bộ đất vẽ tay plowed_soil (daneeklu, LPC) ở đúng cỡ 1:1; mô đất dưới cây
// rau giữ dáng hoạ sĩ vẽ trong Plants.png và tô lại cho khớp; cây to có vạt đất riêng ở gốc.
const path = require('path'), os = require('os');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const rgb = h => P.rgb(parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16));
// [khe, tối, nền, sáng, chói]
const PAL = {
  farm: ['#462b1e', '#5a3428', '#744a33', '#8c5e3c', '#a47450'].map(rgb),
  gh: ['#2c1c20', '#4c3430', '#66483a', '#806048', '#a07e5c'].map(rgb),
};
const SHEET = ['#854738', '#6c3833'].map(rgb);          // hai màu đất gốc: mặt và bóng

// ảnh cây còn đất gốc -> đất đã tô lại; wet: sẫm và lạnh hơn; maxHalf: bó mô đất lại (chậu)
function dress(im, { pal = 'farm', wet = false, maxHalf = 0, cx = 0 } = {}) {
  let c = PAL[pal];
  if (wet) c = c.map(v => { const [r, g, b] = P.unpack(v); return P.rgb(r * 0.68 | 0, g * 0.68 | 0, b * 0.76 | 0); });
  const isSoil = v => v === SHEET[0] || v === SHEET[1];
  // nới 1px hai bên để mô đất nhỏ dưới cây rau không lẫn vào luống (mô to của cây ăn quả giữ nguyên)
  const src = new P.Buf(im.w + 4, im.h + 1);
  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) src.pset(x + 2, y, im.px[y * im.w + x]);
  let lo = im.w, hi = 0;
  for (let i = 0; i < im.px.length; i++) if (isSoil(im.px[i])) { lo = Math.min(lo, i % im.w); hi = Math.max(hi, i % im.w); }
  if (hi - lo < 18) {
    const base = src.scaled(1);
    for (let y = 0; y < src.h - 1; y++) for (let x = 0; x < src.w; x++) {
      if (base.px[y * base.w + x]) continue;
      const side = [x - 1, x + 1].some(i => i >= 0 && i < base.w && isSoil(base.px[y * base.w + i]));
      if (side) src.px[y * src.w + x] = SHEET[0];
    }
  }
  const out = new P.Buf(src.w, src.h);
  const at = (x, y) => (x < 0 || y < 0 || x >= src.w || y >= src.h ? 0 : src.px[y * src.w + x]);
  const kept = (x, y) => isSoil(at(x, y)) && (!maxHalf || Math.abs(x - 2 + 0.5 - cx) <= maxHalf);
  const solid = (x, y) => kept(x, y) || (at(x, y) && !isSoil(at(x, y)));
  for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
    const v = at(x, y);
    if (!v) continue;
    if (!isSoil(v)) { out.pset(x, y, v); continue; }
    if (!kept(x, y)) continue;
    let k = v === SHEET[1] ? 2 : 3;                      // bóng hoạ sĩ vẽ quanh gốc giữ tối hơn một nấc
    if (!solid(x, y - 1) || !solid(x - 1, y)) k = 4;     // gờ bắt sáng phía trên trái
    if (!solid(x + 1, y)) k = 1;
    if (!solid(x, y + 1)) k = pal === 'gh' ? 1 : 0;       // chân mô
    out.pset(x, y, c[k]);
    if (!solid(x, y + 1)) out.pset(x, y + 1, c[0]);      // viền chân, tách khỏi nền
  }
  return out;
}

// ô cuốc 16×16. mask: 1=Bắc 2=Đông 4=Nam 8=Tây (bit bật = có ô đất kề).
// Lòng ô là đúng một luống cắt từ plowed_soil ở cỡ 1:1; mép tự dựng: lượn nhẹ, gờ tối 1px, góc bo tròn.
const EDGE = [1, 1, 0, 0, 0, 1, 1, 2, 1, 1, 0, 0, 1, 2, 1, 1];          // độ thụt của mép, lặp mỗi 16px
const CLODS = [[[3, 3], [11, 12]], [[10, 4], [4, 12], [13, 9]], [[6, 2], [2, 11]], [[12, 2], [8, 12]]];
function tile(sheet, mask, wet) {
  const CLOD = [DIRT[4], DIRT[3], DIRT[1], DIRT[0]];
  const open = [!(mask & 1), !(mask & 2), !(mask & 4), !(mask & 8)];
  const inside = (x, y) => {
    const t = open[0] ? EDGE[(x + 16) % 16] : -9, b = open[2] ? EDGE[(x + 21) % 16] : -9;
    const l = open[3] ? EDGE[(y + 19) % 16] : -9, r = open[1] ? EDGE[(y + 27) % 16] : -9;
    if (y < t || y > 15 - b || x < l || x > 15 - r) return false;
    for (const [v, h, cx, cy] of [[0, 3, 4.5, 4.5], [0, 1, 11.5, 4.5], [2, 3, 4.5, 11.5], [2, 1, 11.5, 11.5]]) {
      if (!open[v] || !open[h]) continue;
      const px = x + 0.5, py = y + 0.5;
      if ((cx < 8 ? px < cx : px > cx) && (cy < 8 ? py < cy : py > cy) && Math.hypot(px - cx, py - cy) > 4.3) return false;
    }
    return true;
  };
  const out = new P.Buf(16, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    if (!inside(x, y)) continue;
    let v = sheet.px[(64 + 38 + y) * sheet.w + 40 + x];
    if (!inside(x, y - 1)) v = DIRT[1];                                  // gờ trên đổ bóng vào lòng
    else if (!inside(x, y + 1)) v = DIRT[0];                             // chân mép
    else if (!inside(x - 1, y) || !inside(x + 1, y)) v = DIRT[1];
    else if (!inside(x, y + 2)) v = DIRT[3];                             // gờ dưới bắt sáng
    if (wet) { const [r, g, b] = P.unpack(v); v = P.rgb(r * 0.74 | 0, g * 0.73 | 0, b * 0.84 | 0); }
    out.px[y * 16 + x] = v;
  }
  for (const [x, y] of CLODS[(mask * 5 + 1) % CLODS.length]) {
    if (!inside(x - 1, y - 1) || !inside(x + 2, y + 2)) continue;
    const c = wet ? CLOD.map(v => { const [r, g, b] = P.unpack(v); return P.rgb(r * 0.74 | 0, g * 0.73 | 0, b * 0.84 | 0); }) : CLOD;
    out.pset(x, y, c[0]); out.pset(x + 1, y, c[1]); out.pset(x, y + 1, c[2]); out.pset(x + 1, y + 1, c[3]);
  }
  return out;
}

// mô đất gốc cây to: gồ quanh thân, mép là những cục đất lổn nhổn, vài vết nứt do gốc đội đất lên
const DIRT = ['#462b1e', '#5a3428', '#744a33', '#885c3c', '#a2734c'].map(rgb);
const TUFT = ['#004337', '#2f8136', '#64a42c', '#8cc43c'].map(rgb);
function base(rx, ry, seed = 3) {
  const b = new P.Buf(rx * 2 + 12, ry * 2 + 12), cx = rx + 6, cy = ry + 6, rn = P.rng(seed * 7919);
  const n = Math.round(rx * 0.7);
  const lumps = Array.from({ length: n }, (_, i) => {               // cục đất xếp quanh vành
    const a = (i + rn() * 0.7) / n * Math.PI * 2, r = 0.82 + rn() * 0.14;
    return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r, 1.6 + rn() * 1.1];
  });
  const inLump = (x, y, [lx, ly, r]) => ((x + 0.5 - lx) / r) ** 2 + ((y + 0.5 - ly) / (r * 0.72)) ** 2 <= 1;
  const inside = (x, y) => Math.hypot((x + 0.5 - cx) / (rx * 0.95), (y + 0.5 - cy) / (ry * 0.95)) <= 1 || lumps.some(l => inLump(x, y, l));
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
    if (!inside(x, y)) continue;
    const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, lit = -(u * 0.7 + v * 0.75), d = Math.hypot(u, v);
    let k = 2;
    if (d < 0.62) k = lit > -0.12 ? 3 : 2;                          // phần gồ đón sáng
    else if (lit < -0.35) k = 1;
    if (!inside(x, y + 1) || !inside(x - 1, y) || !inside(x + 1, y)) k = 0;
    else if (!inside(x, y - 1)) k = lit > 0 ? 4 : 2;
    b.pset(x, y, DIRT[k]);
  }
  for (const [lx, ly, r] of [...lumps].sort((a, c) => a[1] - c[1])) {   // từng cục: đỉnh sáng, chân tối
    for (let y = Math.floor(ly - r); y <= ly + r; y++) for (let x = Math.floor(lx - r); x <= lx + r; x++) {
      if (!inLump(x, y, [lx, ly, r])) continue;
      const under = !inLump(x, y + 1, [lx, ly, r]), top = !inLump(x, y - 1, [lx, ly, r]);
      const k = under ? (inside(x, y + 1) ? 1 : 0) : top ? (x + 0.5 < lx ? 4 : 3) : x + 0.5 > lx + r * 0.3 ? 2 : 3;
      b.pset(x, y, DIRT[k]);
    }
  }
  for (const [a, len] of [[2.5, 0.55], [0.55, 0.6], [1.45, 0.5]]) {      // vết nứt toả từ gốc
    let px = cx + Math.cos(a) * rx * 0.2, py = cy + Math.sin(a) * ry * 0.2;
    for (let i = 0; i < rx * len; i++) {
      px += Math.cos(a) * 1; py += Math.sin(a) * ry / rx + (i % 3 === 1 ? 0.5 : 0);
      if (!inside(Math.round(px), Math.round(py) + 1)) break;
      b.pset(Math.round(px), Math.round(py), DIRT[0]); b.pset(Math.round(px), Math.round(py) + 1, DIRT[3]);
    }
  }
  const tufts = Math.round(rx * 0.4);
  for (let i = 0; i < tufts; i++) {                                  // vài túm cỏ mọc sát mép trước, không đều
    const a = (i + 0.15 + rn() * 0.7) / tufts * Math.PI * 1.1 - Math.PI * 0.05;
    const x = Math.round(cx + Math.cos(a) * rx * 0.97), y = Math.round(cy + Math.sin(a) * ry * 0.98), tall = rn() < 0.5;
    for (const [dx, dy, c] of [[0, 0, 0], [-1, 0, 1], [1, 0, 1], [0, -1, 2], [-2, -1, 2], [2, -1, 2], [0, -2, 3], [-1, -1, 1]]) if (dy > -2 || tall) b.pset(x + dx, y + dy, TUFT[c]);
  }
  return b;
}

// gờ đất nhỏ đắp đè lên chân thân, cho gốc như mọc trồi từ đất lên. w: nửa bề rộng
function lip(w, seed = 2) {
  const b = new P.Buf(w * 2 + 1, 4), rn = P.rng(seed);
  for (let x = 0; x <= w * 2; x++) {
    const h = Math.max(1, Math.round(2.4 * Math.sin(Math.PI * (x + 0.5) / (w * 2 + 1)) + rn() * 1.2 - 0.3));
    for (let j = 0; j < h; j++) b.pset(x, 3 - j, DIRT[j === h - 1 ? (x < w ? 4 : 3) : j === 0 ? 1 : 2]);
  }
  return b;
}
module.exports = { P, PAL, dress, tile, base, lip };
