// Layer 0 — nền quảng trường: đá cuội cũ, lối đi lát phiến, rêu trong kẽ, cỏ ven rìa.
(function (root) {
  function make(P, K) {
    const { C, hex, area, dot, box, oval } = K;
    const W = 320, H = 240;

    // Lối đi chính: làn ngang trước dãy quầy trên, sân quanh đài phun, lối vào phía nam.
    function inPath(x, y) {
      const court = ((x - 160) / 50) ** 2 + ((y - 164) / 34) ** 2 <= 1;
      const lane = y >= 101 && y < 127 && x >= 14 && x < 306;
      const neck = x >= 140 && x < 180 && y >= 120 && y < 150;
      const gate = x >= 134 && x < 186 && y >= 186;
      return court || lane || neck || gate;
    }

    function paving(seed, rowH, minW, varW, tones, hi, lo, mortar) {
      const b = area(0, 0, W, H), rnd = P.rng(seed), stones = [];
      box(b, 0, 0, W, H, mortar);
      for (let y = -3, r = 0; y < H; y += rowH, r++) {
        for (let x = -Math.floor(rnd() * minW) - 2; x < W;) {
          const w = minW + Math.floor(rnd() * varW), h = rowH - 1;
          const n = P.noise((x + w / 2) / 46, (y + h / 2) / 34, seed) + (rnd() - 0.5) * 0.45;
          const t = n < 0.4 ? 0 : n < 0.66 ? 1 : 2;
          box(b, x, y, w - 1, h, tones[t]);
          box(b, x + 1, y, w - 3, 1, hi[t]);
          box(b, x + 1, y + h - 1, w - 3, 1, lo[t]);
          for (const [cx, cy] of [[x, y], [x + w - 2, y], [x, y + h - 1], [x + w - 2, y + h - 1]]) dot(b, cx, cy, mortar);
          stones.push({ x, y, w: w - 1, h });
          x += w;
        }
      }
      return { b, stones };
    }

    const R = (...c) => c.map(hex);
    const cob = paving(11, 7, 7, 5, R('#958c8e', '#9f9691', '#a9a093'), R('#ada39c', '#b7ad9f', '#c0b6a2'), R('#857c87', '#8f8689', '#998f8c'), hex('#6f6478'));
    const flag = paving(29, 10, 12, 7, R('#bba78d', '#c4b094', '#ccb99a'), R('#d3c09e', '#dac8a5', '#e1d0ab'), R('#a8927f', '#b19c86', '#b9a58c'), hex('#8e7874'));

    const g = area(0, 0, W, H);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) g.pset(x, y, (inPath(x, y) ? flag : cob).b.get(x, y));

    // Gờ gạch viền lối đi
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const me = inPath(x, y);
        const near = d => [[d, 0], [-d, 0], [0, d], [0, -d]].some(([dx, dy]) => inPath(x + dx, y + dy) !== me);
        if (!me && near(2)) g.pset(x, y, (x + y) % 6 === 0 ? hex('#6f6478') : near(1) ? hex('#8a6d72') : hex('#a2857c'));
      }

    // Rêu: chỉ nằm trong kẽ, gom thành mảng, dày hơn ở rìa và chân đài phun
    const mortarCob = P.col(hex('#6f6478')), mortarFlag = P.col(hex('#8e7874'));
    const mossy = (x, y) => P.fbm(x / 26, y / 22, 2, 7) + (Math.min(x, W - x, y, H - y) < 34 ? 0.1 : 0) - (inPath(x, y) ? 0.07 : 0);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const c = g.get(x, y);
        if (c !== mortarCob && c !== mortarFlag) continue;
        const m = P.noise(x / 5, y / 5, 13) > 0.34 ? mossy(x, y) : 0;
        if (m > 0.73) g.pset(x, y, C.moss[3]);
        else if (m > 0.66) g.pset(x, y, C.moss[2]);
      }
    const tuft = P.rng(5);
    for (const s of cob.stones) {
      const x = s.x, y = s.y + s.h;
      if (inPath(x, y) || mossy(x, y) < 0.72 || tuft() > 0.45) continue;
      box(g, x - 1, y - 1, 4, 2, C.moss[3]); box(g, x, y - 2, 2, 1, C.moss[4]); box(g, x, y + 1, 2, 1, C.moss[1]);
    }

    // Mảng cỏ ven rìa
    const patches = [
      [[-2, 112, 14, 11], [4, 124, 11, 8]],
      [[322, 104, 15, 12], [314, 119, 10, 9]],
      [[6, 236, 22, 12], [28, 244, 18, 10]],
      [[312, 236, 24, 13], [288, 245, 20, 10]],
      [[88, 241, 14, 6]], [[232, 242, 17, 7]],
      [[-1, 34, 12, 14]], [[321, 36, 13, 15]],
      [[108, 30, 12, 6]], [[214, 29, 13, 6]],
      [[2, 208, 10, 12]], [[318, 204, 11, 13]],
    ];
    const rnd = P.rng(41);
    for (const blobs of patches) {
      const has = (x, y) => blobs.some(([cx, cy, rx, ry]) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 + (P.noise(x / 4, y / 4, 3) - 0.5) * 0.9 <= 1);
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          if (!has(x, y)) { if (has(x, y - 1)) g.pset(x, y, hex('#5c5270')); continue; }
          g.pset(x, y, !has(x, y + 1) || !has(x, y + 2) ? C.moss[2] : !has(x, y - 1) ? C.moss[5] : C.moss[3]);
        }
      // Bụi lá cỏ xếp theo ô, lệch nhẹ: có cấu trúc, không rắc hạt
      for (let y = 2; y < H + 6; y += 6)
        for (let x = (y % 12 ? 2 : 6); x < W + 4; x += 8) {
          const px = x + Math.floor(rnd() * 3) - 1, py = y + Math.floor(rnd() * 3) - 1;
          if (!has(px - 2, py) || !has(px + 2, py) || !has(px, py - 2) || !has(px, py + 2)) continue;
          dot(g, px - 2, py - 1, C.moss[4]); dot(g, px - 1, py, C.moss[4]); dot(g, px, py - 2, C.moss[5]);
          dot(g, px, py - 1, C.moss[4]); dot(g, px + 1, py, C.moss[4]); dot(g, px + 2, py - 1, C.moss[4]);
          box(g, px - 1, py + 1, 3, 1, C.moss[2]);
        }
    }
    const flower = (x, y, petal) => {
      for (const [dx, dy] of [[1, 0], [0, 1], [2, 1], [1, 2]]) dot(g, x + dx, y + dy, petal);
      dot(g, x + 1, y + 1, C.yellow[4]); box(g, x, y + 3, 3, 1, C.moss[1]);
    };
    [[3, 108], [8, 120], [310, 100], [313, 116], [12, 228], [20, 233], [298, 232], [306, 226], [90, 236], [236, 236]]
      .forEach(([x, y], i) => flower(x, y, [C.cream[6], C.pink[4], C.yellow[5], C.cream[6], C.plum[5]][i % 5]));

    return { buf: g, inPath };
  }
  if (typeof module !== 'undefined') module.exports = make;
  else root.MK_GROUND = make;
})(typeof globalThis !== 'undefined' ? globalThis : this);
