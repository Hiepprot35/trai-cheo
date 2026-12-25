// Thác nước động: 8 khung lặp liền (vệt nước trôi 4px/khung), bọt và bụi nước ở chân.
module.exports = (P, K) => {
  const hex = K.hex, FOAM = [238, 250, 255];
  let WATER = ['#3a7591', '#5ba8cc', '#79c2e0', '#b8ecff'].map(hex);
  const N = 8, PERIOD = 32, W = 96, H_PAD = 24;
  const h32 = n => { const v = Math.imul(n * 374761393 + 1013, 1274126177); return (v ^ (v >>> 15)) >>> 0; };
  function frames(len, water) {
    if (water) WATER = water.map(hex);
    return Array.from({ length: N }, (_, t) => {
      const b = K.canvas(P, W, len + H_PAD), cx = W / 2;
      const puff = (x, y, r, a) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j * 2 <= r * r) b.dot(x + i, y + j, j > r / 3 ? WATER[3] : FOAM, a); };
      for (let y = 0; y < len; y++) {
        const k = y / len, half = Math.round(21 + k * k * 10 + Math.sin((y - t * 4) / PERIOD * Math.PI * 4) * 1.1);
        const inset = 0;
        for (let i = -half + inset; i <= half - inset; i++) {
          const col = Math.floor((i + 40) / 3), ph = (((y - t * 4 + h32(col) % PERIOD) % PERIOD) + PERIOD) % PERIOD;
          let c = h32(col + 77) % 4 === 0 ? WATER[0] : WATER[1];
          if (ph < 9) c = WATER[1];
          if (ph < 6) c = WATER[2];
          if (ph < 2 && h32(col) % 2 === 0) c = WATER[3];
          if (y < 10) c = y < 6 + ((i + y) & 1) * 2 ? WATER[1] : y < 8 ? WATER[3] : WATER[2];   // mặt nước bẻ qua mép
          if (k > .8 && ((i + y) & 1 || k > .92)) c = k > .92 ? WATER[3] : WATER[2];
          const edge = Math.abs(i) > half - 2;
          b.dot(cx + i, y, edge ? (i < 0 ? WATER[3] : WATER[0]) : c, y < 4 ? y / 4 : edge ? .8 : 1);
        }
      }
      // vòng sóng lan ra trên mặt hồ
      for (let n = 0; n < 2; n++) {
        const ph = ((t + n * N / 2) % N) / N, rx = 14 + ph * 15, ry = 5 + ph * 9;
        for (let a = 0; a < Math.PI; a += .035) b.dot(cx + Math.cos(a) * rx, len + 4 + Math.sin(a) * ry, WATER[3], (1 - ph) * .75);
      }
      // bọt cuộn ở chân và hạt nước bắn lên, pha theo khung nên lặp liền
      for (let n = 0; n < 11; n++) {
        const ph = (t + h32(n) % N) % N, x = cx - 21 + n * 4 + (h32(n + 3) % 3) - 1;
        puff(x, len + 2 + (h32(n + 9) % 5), 3 + (ph < 4 ? ph : N - ph), .92 - ph * .04);
      }
      for (let n = 0; n < 16; n++) {
        const ph = (t + h32(n + 40) % N) % N, dir = (h32(n + 50) % 2) * 2 - 1;
        const x = cx + dir * (6 + (h32(n + 60) % 14) + ph), y = len + 2 - Math.round(ph * 4 - ph * ph * .45);
        b.box(x, y, 2, 2, FOAM, 1 - ph / N);
      }
      for (let j = -14; j < 10; j++) for (let i = -28; i <= 28; i++) {
        const d = (i / 28) ** 2 + ((j + Math.sin((i + t * 4) / 5)) / 11) ** 2;
        if (d < 1) b.dot(cx + i, len + j, FOAM, d < .4 ? .22 : .1);        // sương mỏng
      }
      return b;
    });
  }
  const paste = (dst, src, x, y) => { for (let j = 0; j < src.h; j++) for (let i = 0; i < src.w; i++) { const v = src.px[j * src.w + i], a = (v >>> 24) / 255; if (a) dst.dot(x + i, y + j, [v & 255, (v >>> 8) & 255, (v >>> 16) & 255], a); } };
  // vị trí trên bản đồ: góc trái trên của khung và độ dài cột nước
  const place = (w, T) => ({ x: (w.x + w.width / 2) * T - W / 2, y: w.top * T - 5, len: 3 * T + 14 });
  return { frames, paste, place, N, W, H_PAD };
};
