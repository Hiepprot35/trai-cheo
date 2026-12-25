// Cây, bụi, đèn, cửa hang: xanh đậm, tối ngả xanh tím, sáng ngả vàng, viền lấy từ chính vật.
const TREES = require('../codixel_oak/trees.cjs');

module.exports = P => {
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  // [viền, tối, hơi tối, vừa, sáng, rim]
  const LEAF = {
    spring: ['#0f2a33', '#17433c', '#1f5c3a', '#2f7a34', '#559c34', '#9ac63c'],
    summer: ['#0c2430', '#123a3a', '#185036', '#246c30', '#438c2e', '#82b434'],
    autumn: ['#231c30', '#263c34', '#35542e', '#56702a', '#8a8a2a', '#d0aa36'],
    winter: ['#142236', '#1d3a46', '#27504e', '#3a6a5c', '#a8c6dc', '#f2faff'],
  };
  const WOOD = ['#241222', '#43222a', '#6a3a26', '#8e5a2e', '#b8823c'].map(hex);
  const hash = (a, b) => { const v = Math.imul(a * 374761393 + b * 668265263 + 11, 1274126177); return (v ^ (v >>> 15)) >>> 0; };
  // tán = nhiều cụm lá tròn chồng nhau; mỗi điểm lấy cụm nằm trước nhất rồi tô theo hướng sáng trên-trái
  function canopy(b, clumps, c) {
    const top = new Float32Array(b.w * b.h).fill(-1), tone = new Int8Array(b.w * b.h).fill(-1);
    clumps.forEach(([cx, cy, r], n) => {
      for (let y = Math.floor(cy - r - 2); y <= cy + r + 2; y++) for (let x = Math.floor(cx - r - 2); x <= cx + r + 2; x++) {
        if (x < 1 || y < 1 || x >= b.w - 1 || y >= b.h - 1) continue;
        const dx = x - cx, dy = y - cy, edge = r + (hash((x + n * 7) >> 1, y >> 1) % 3) - 1, d = Math.hypot(dx, dy);
        if (d > edge) continue;
        const i = y * b.w + x, z = n * 3 + Math.sqrt(Math.max(0, r * r - d * d));
        if (z < top[i]) continue;
        top[i] = z;
        const l = (-dx * .45 - dy * .9) / r;
        tone[i] = l > .55 ? 4 : l > .12 ? 3 : l > -.4 ? 2 : 1;
      }
    });
    for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
      const i = y * b.w + x; let t = tone[i];
      if (t < 0) continue;
      // lá nhỏ hình chữ v: một nấc sáng hơn cụm đang đứng
      const h = hash((x + (y >> 2) * 2) >> 2, y >> 2), lx = (x + (y >> 2) * 2) & 3, ly = y & 3;
      if (h % 3 === 0 && ((ly === 1 && (lx === 0 || lx === 2)) || (ly === 2 && lx === 1))) t = Math.min(4, t + 1);
      if (y > 1 && tone[i - b.w] < 0 && t >= 3) t = 5;                     // rim ở đỉnh tán
      b.pset(x, y, c[t]);
    }
  }
  // cây: 0 sồi nhỏ, 1 thông nhỏ, 2 sồi lớn, 3 thông lớn (vẽ ở codixel_oak/trees.cjs)
  const tree = (season, idx) => TREES[['oakSmall', 'pineSmall', 'oak', 'pine'][idx]].sprite(P, season);
  function bush(season, idx) {
    const c = LEAF[season].map(hex), b = new P.Buf(idx ? 36 : 26, idx ? 26 : 20), cx = b.w / 2, base = b.h - 2;
    canopy(b, (idx ? [[-9, -8, 8], [9, -7, 7], [0, -13, 10], [-2, -6, 8], [7, -6, 7]] : [[-5, -6, 6], [5, -6, 6], [0, -9, 8]]).map(([x, y, r]) => [cx + x, base + y, r]), c);
    if (season !== 'winter') for (const [x, y] of idx ? [[10, 9], [22, 14], [27, 9]] : [[8, 8], [17, 12]]) { b.pset(x, y, [214, 60, 76]); b.pset(x + 1, y, [255, 128, 96]); b.pset(x, y + 1, [132, 30, 70]); }
    return P.outline(b, c[0]);
  }
  // đèn: kính đèn sáng rực kể cả ban ngày
  const IRON = ['#1c1430', '#33304c', '#57587a', '#8c92b0'].map(hex), FIRE = ['#c8481c', '#ff9a24', '#ffd84a', '#fff9d0'].map(hex), RED = ['#5a0e28', '#a81c30', '#e8442c', '#ff9a50'].map(hex);
  const box = (b, x, y, w, h, col) => b.rect(x, y, x + w, y + h, col);
  const head = (b, x, y) => { box(b, x - 1, y - 2, 10, 2, IRON[2]); box(b, x + 1, y - 4, 6, 2, IRON[1]); box(b, x, y, 8, 9, IRON[0]); box(b, x + 1, y + 1, 6, 7, FIRE[2]); box(b, x + 2, y + 2, 3, 4, FIRE[3]); box(b, x + 6, y + 1, 1, 7, FIRE[1]); box(b, x, y + 9, 8, 1, IRON[2]); };
  function lamp(kind) {
    const b = new P.Buf(28, 46), base = 44;
    const pole = (x, top) => { box(b, x, top, 3, base - top, IRON[1]); box(b, x, top, 1, base - top, IRON[3]); box(b, x - 2, base - 3, 7, 3, IRON[2]); box(b, x - 3, base, 9, 1, IRON[0]); };
    if (kind === 'post') { pole(12, 16); head(b, 10, 7); }
    if (kind === 'double') { pole(12, 12); box(b, 4, 12, 19, 2, IRON[2]); head(b, 1, 16); head(b, 18, 16); box(b, 12, 8, 3, 4, FIRE[2]); }
    if (kind === 'red') {
      pole(5, 8); box(b, 7, 8, 14, 2, IRON[2]); box(b, 17, 10, 1, 4, IRON[1]);
      box(b, 14, 14, 7, 2, IRON[0]); box(b, 12, 16, 11, 11, RED[1]); box(b, 13, 17, 8, 8, RED[2]); box(b, 15, 18, 3, 6, RED[3]); for (const y of [19, 23]) box(b, 12, y, 11, 1, RED[0]); box(b, 14, 27, 7, 2, IRON[0]); box(b, 17, 29, 1, 4, FIRE[2]);
    }
    if (kind === 'torch') {
      box(b, 12, 22, 4, base - 22, WOOD[2]); box(b, 12, 22, 1, base - 22, WOOD[4]); box(b, 10, 20, 8, 4, IRON[1]); box(b, 10, 20, 8, 1, IRON[3]);
      for (const [x, y, w, h, i] of [[10, 12, 8, 8, 0], [11, 9, 6, 11, 1], [12, 12, 4, 8, 2], [13, 15, 2, 5, 3], [13, 6, 2, 3, 1], [17, 8, 1, 2, 2]]) box(b, x, y, w, h, FIRE[i]);
    }
    return P.outline(b, IRON[0]);
  }
  // cửa hang: vòm đá, khung gỗ chống, đèn treo, đường ray tối vào trong
  function cave() {
    const R = ['#241428', '#43262c', '#6a4324', '#8e6424', '#b88c34'].map(hex), b = new P.Buf(56, 48), cx = 28, base = 46;
    for (let y = 2; y < base; y++) for (let x = 1; x < 55; x++) {
      const u = (x - cx) / 26, v = (base - y) / 43, d = u * u + v * v * v;
      if (d > 1) continue;
      const qx = x >> 3, qy = (y + (qx & 1) * 3) >> 2, h = hash(qx, qy), ex = x & 7, ey = (y + (qx & 1) * 3) & 3;
      b.pset(x, y, R[ex === 0 || ey === 0 ? 1 : ey === 1 ? 4 - (h % 2) : 2 + (h % 2)]);
    }
    for (let y = 14; y < base; y++) for (let x = 12; x < 45; x++) {
      const u = (x - cx) / 16, v = (y - 30) / 16;
      if (y < 30 && u * u + v * v > 1) continue;
      b.pset(x, y, y > base - 8 ? [30, 14, 34] : y < 24 ? [16, 8, 26] : [22, 10, 30]);
    }
    for (const x of [13, 40]) { box(b, x, 22, 4, base - 22, WOOD[2]); box(b, x, 22, 1, base - 22, WOOD[4]); box(b, x + 3, 22, 1, base - 22, WOOD[0]); }
    box(b, 10, 19, 37, 5, WOOD[2]); box(b, 10, 19, 37, 1, WOOD[4]); box(b, 10, 23, 37, 1, WOOD[0]);
    for (const x of [22, 34]) for (let y = 34; y < base; y++) b.pset(x + (x < cx ? -1 : 1) * ((y - 34) >> 2), y, [96, 92, 112]);
    for (let y = 36; y < base; y += 4) box(b, 19, y, 19, 1, WOOD[1]);
    box(b, 27, 24, 3, 2, IRON[1]); box(b, 26, 26, 5, 6, IRON[0]); box(b, 27, 27, 3, 4, FIRE[2]); box(b, 28, 28, 1, 2, FIRE[3]);
    return P.outline(b, R[0]);
  }
  return { tree, bush, lamp, cave, seasons: Object.keys(LEAF) };
};
