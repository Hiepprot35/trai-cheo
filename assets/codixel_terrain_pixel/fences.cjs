// Bốn loại hàng rào 16x24, tự nối theo mặt nạ: 1=Bắc, 2=Đông, 4=Nam, 8=Tây.
module.exports = P => {
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const W = 16, H = 24;
  // [viền, tối, vừa, sáng, chói]
  const PAL = {
    go: ['#35190c', '#6e3814', '#a85c1e', '#d88a30', '#f6b858'],
    trang: ['#4a3a4c', '#a89cb0', '#d8d2dc', '#f6f2ee', '#ffffff'],
    da: ['#2e2832', '#5c5664', '#8c8690', '#b8b2b4', '#e0dad2'],
    tre: ['#2c3410', '#5c6e1c', '#8ca428', '#bcd044', '#e8ee80'],
  };
  function draw(type, mask) {
    const c = PAL[type].map(hex), b = new P.Buf(48, 56);          // vẽ rộng hơn ô rồi cắt để viền không chặn mối nối
    const ox = 16, oy = 16, box = (x, y, w, h, i) => b.rect(ox + x, oy + y, ox + x + w, oy + y + h, c[i]);
    if (mask === 'gate') {                                        // cổng: hai cọc thấp, thanh mảnh, giằng chéo
      for (const x of [1, 12]) { box(x, 7, 3, 15, 2); box(x, 7, 1, 15, 3); box(x, 6, 3, 2, 4); }
      for (const y of [10, 17]) { box(4, y, 8, 1, 4); box(4, y + 1, 8, 1, 2); }
      for (let i = 0; i < 6; i++) box(5 + i, 16 - i, 2, 1, 3);
      return P.crop(P.outline(b, c[0]), ox + 1, oy + 1, W, H);
    }
    const N = mask & 1, E = mask & 2, S = mask & 4, We = mask & 8;
    // thanh chạy dọc (vẽ trước để cọc đè lên)
    const vert = (y0, y1) => {
      if (type === 'da') { box(4, y0, 8, y1 - y0, 2); box(4, y0, 2, y1 - y0, 3); box(10, y0, 2, y1 - y0, 1); for (let y = y0; y < y1; y++) if (((y % 6) + 6) % 6 === 0) box(4, y, 8, 1, 1); }
      else { box(6, y0, 4, y1 - y0, 2); box(6, y0, 1, y1 - y0, 3); box(9, y0, 1, y1 - y0, 1); }
    };
    if (N) vert(-8, 14);
    const horiz = (x0, x1) => {
      const w = x1 - x0;
      if (type === 'go') for (const y of [9, 15]) { box(x0, y, w, 1, 4); box(x0, y + 1, w, 1, 3); box(x0, y + 2, w, 1, 2); box(x0, y + 3, w, 1, 1); }
      if (type === 'tre') for (const y of [8, 15]) { box(x0, y, w, 1, 4); box(x0, y + 1, w, 1, 2); box(x0, y + 2, w, 1, 1); }
      if (type === 'trang') { for (const y of [11, 17]) { box(x0, y, w, 1, 3); box(x0, y + 1, w, 1, 1); } }
      if (type === 'da') { box(x0, 10, w, 12, 2); box(x0, 10, w, 2, 4); box(x0, 12, w, 1, 3); box(x0, 16, w, 1, 1); box(x0, 21, w, 1, 1); for (let x = x0; x < x1; x++) { if (((x % 8) + 8) % 8 === 2) box(x, 12, 1, 4, 1); if (((x % 8) + 8) % 8 === 6) box(x, 17, 1, 4, 1); } }
    };
    if (We) horiz(-8, 8);
    if (E) horiz(8, 24);
    const picket = x => { box(x, 7, 3, 15, 3); box(x + 2, 8, 1, 14, 2); box(x + 1, 5, 1, 2, 4); box(x, 6, 1, 1, 3); box(x, 20, 3, 2, 1); };
    if (type === 'trang') { if (We) picket(1); if (E) picket(12); }
    const post = () => {
      if (type === 'go') { box(5, 4, 6, 18, 2); box(5, 4, 2, 18, 3); box(10, 5, 1, 17, 1); box(5, 3, 6, 3, 4); box(10, 3, 1, 3, 3); box(6, 6, 5, 1, 1); box(7, 10, 1, 4, 1); box(8, 16, 1, 3, 1); }
      if (type === 'tre') { box(5, 4, 3, 18, 3); box(8, 4, 3, 18, 2); box(5, 4, 1, 18, 4); box(10, 5, 1, 17, 1); for (const y of [9, 16]) { box(5, y, 6, 1, 1); box(5, y - 1, 6, 1, 4); } box(5, 3, 6, 1, 4); box(6, 4, 1, 1, 0); box(9, 4, 1, 1, 0); }
      if (type === 'trang') picket(6.5 | 0);
      if (type === 'da') { box(3, 7, 10, 15, 2); box(3, 7, 2, 15, 3); box(11, 8, 2, 14, 1); box(2, 4, 12, 4, 4); box(2, 7, 12, 1, 3); box(3, 14, 10, 1, 1); box(8, 8, 1, 6, 1); box(6, 15, 1, 7, 1); }
    };
    post();
    if (S) { if (type === 'da') { box(4, 22, 8, 10, 2); box(4, 22, 2, 10, 3); box(10, 22, 2, 10, 1); } else vert(22, 32); }
    const o = P.outline(b, c[0]);
    return P.crop(o, ox + 1, oy + 1, W, H);
  }
  // cells: [[cột, hàng]]; vẽ cả dãy lên dst, ô 16px, cọc cao hơn ô 8px
  function place(dst, type, cells, X, Y) {
    const has = new Set(cells.map(String));
    for (const [x, y] of [...cells].sort((a, b) => a[1] - b[1])) {
      const mask = (has.has(`${x},${y - 1}`) ? 1 : 0) | (has.has(`${x + 1},${y}`) ? 2 : 0) | (has.has(`${x},${y + 1}`) ? 4 : 0) | (has.has(`${x - 1},${y}`) ? 8 : 0);
      for (let i = 0; i < 16; i++) dst.rect(X + x * 16 + i + 2, Y + y * 16 + 14, X + x * 16 + i + 3, Y + y * 16 + 16, [70, 120, 40]);
      dst.sprite(draw(type, mask), X + x * 16, Y + y * 16 - 8);
    }
  }
  return { draw, place, types: Object.keys(PAL) };
};
