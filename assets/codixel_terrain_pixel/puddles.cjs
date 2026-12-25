// Vũng nước mưa: N khung lặp liền, vòng sóng lan, giọt rơi, lấp loáng.
module.exports = P => {
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const N = 12;
  const C = ['#7c4a18', '#2a6f8e', '#3c93b0', '#62b6c8', '#a8e0e4', '#f2ffff'].map(hex);
  const SIZES = [[42, 21], [64, 31], [92, 44]];
  function frames(size, seed) {
    const [w, h] = SIZES[size], rng = P.rng(seed), ph = [rng() * 7, rng() * 7];
    const inside = (x, y) => {
      const dx = (x - w / 2 + .5) / (w / 2 - 1), dy = (y - h / 2 + .5) / (h / 2 - 1), a = Math.atan2(dy, dx);
      return Math.hypot(dx, dy) < .86 + Math.sin(a * 3 + ph[0]) * .1 + Math.sin(a * 5 + ph[1]) * .06;
    };
    const drops = Array.from({ length: size + 3 }, (_, i) => ({ x: Math.round(w * (.28 + .44 * ((i * .618 + rng() * .1) % 1))), y: Math.round(h * (.38 + rng() * .25)), t: Math.floor(i * N / (size + 3)) }));
    return Array.from({ length: N }, (_, t) => {
      const b = new P.Buf(w, h + 6), set = (x, y, c) => { if (inside(x, y)) b.pset(x, y + 6, c); };
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (!inside(x, y)) continue;
        let c = !inside(x, y - 2) ? C[1] : !inside(x, y + 1) ? C[4] : !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y + 2) ? C[3] : C[2];
        if (!inside(x, y - 2) && !inside(x, y - 1) || (!inside(x - 2, y) && y < h / 2)) c = C[0];                 // mép đất ướt
        b.pset(x, y + 6, c);
      }
      // mảng trời phản chiếu
      for (let i = 0; i < w * .22; i++) set(Math.round(w * .2) + i, Math.round(h * .3), C[3]);
      for (let i = 0; i < w * .12; i++) set(Math.round(w * .26) + i, Math.round(h * .3) + 2, C[3]);
      drops.forEach(d => {
        const k = (t - d.t + N) % N;
        if (k >= N - 2) { const fall = (N - k) * 3; b.pset(d.x, d.y + 6 - fall, C[4]); b.pset(d.x, d.y + 6 - fall - 1, C[3]); }
        else if (k === 0) { set(d.x, d.y, C[5]); b.pset(d.x - 2, d.y + 4, C[5]); b.pset(d.x + 2, d.y + 4, C[5]); b.pset(d.x, d.y + 3, C[4]); }
        else if (k < 8) {
          const rx = 2 + k * (1.6 + size * .75), ry = rx * .46, col = k < 3 ? C[5] : k < 5 ? C[4] : C[3];
          for (let a = 0; a < 6.29; a += .5 / rx) if (k < 6 || Math.sin(a * 6) > 0) set(Math.round(d.x + Math.cos(a) * rx), Math.round(d.y + Math.sin(a) * ry), col);
        }
      });
      const g = (t + seed) % N;
      if (g < 3) { const x = Math.round(w * .7), y = Math.round(h * .66); set(x, y, C[5]); if (g === 1) { set(x - 1, y, C[4]); set(x + 1, y, C[4]); set(x, y - 1, C[4]); set(x, y + 1, C[4]); } }
      return b;
    });
  }
  return { frames, N, SIZES };
};
