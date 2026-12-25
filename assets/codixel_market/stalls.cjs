// Layer 1 — quầy hàng, đài phun nước, bảng thông báo, hàng rào cây và tường đá phía bắc.
(function (root) {
  function make(P, K) {
    const { C, area, dot, box, oval, art, outline, rim } = K;

    // ---------- Quầy hàng ----------
    // cx, base = điểm giữa đáy quầy. Người bán đứng ở base-13, giữa back và counter.
    function canopy(s) {
      const { cx, main, alt, shape } = s, base = s.base - (s.lift || 0);
      const bottom = base - 45, HW = 41;
      const b = area(cx - HW - 1, base - 72, cx + HW + 2, bottom + 1);
      const topAt = dx => {
        const u = Math.abs(dx) / HW;
        if (shape === 'arch') return Math.round(base - 63 + 9 * u * u);
        if (shape === 'peak') return Math.round(base - 68 + 17 * u);
        return base - 60 + (u > 0.95 ? 2 : u > 0.9 ? 1 : 0);
      };
      const stripes = shape === 'peak' ? 10 : 9;
      for (let x = cx - HW; x < cx + HW; x++) {
        const dx = x + 0.5 - cx;
        for (let y = topAt(dx); y < bottom; y++) {
          // bề rộng ở hàng y: mái hẹp dần về phía sau (hoặc chụm về đỉnh lều)
          let half = HW - 4 * Math.max(0, (bottom - y) / 15);
          if (shape === 'peak') half = Math.max(6, Math.min(HW, HW * (y - (base - 68) + 1) / 17));
          if (shape === 'arch') half = HW - 6 * Math.max(0, (bottom - y) / 18);
          const u = Math.max(-0.999, Math.min(0.999, dx / half));
          const i = Math.floor((u + 1) / 2 * stripes);
          const isMain = i % 2 === 0;
          const ramp = isMain ? main : alt;
          const d = y - topAt(dx), e = bottom - 1 - y;
          let t = d === 0 ? 5 : d <= 4 ? 4 : e <= 1 ? 4 : 3;
          if (x < cx - HW + 2) t += 1; else if (x >= cx + HW - 3) t -= 1;
          dot(b, x, y, ramp[Math.min(6, t + (isMain ? 0 : 2))]);
        }
      }
      // nếp gấp trước mái
      for (let x = cx - HW; x < cx + HW; x++) {
        const c = b.get(x, bottom - 3);
        if (c) dot(b, x, bottom - 3, K.mix(K.unpack(c), [60, 30, 70], 0.18));
      }
      return outline(b);
    }

    function valance(s) {
      const { cx, main, alt, hem } = s, base = s.base - (s.lift || 0);
      const top = base - 45, HW = 41;
      const b = area(cx - HW - 1, top, cx + HW + 2, top + 9);
      for (let x = cx - HW; x < cx + HW; x++) {
        const k = x - (cx - HW), u = (k + 0.5) / (HW * 2);
        const i = Math.floor(u * 9), ramp = i % 2 === 0 ? main : alt, lift = i % 2 === 0 ? 0 : 2;
        const p = (k % 9) - 4;
        let h;
        if (hem === 'point') h = 7 - Math.abs(p);
        else if (hem === 'wave') h = 5 + Math.round(Math.sin(k * Math.PI / 5));
        else h = Math.round(3 + 3.2 * Math.sqrt(Math.max(0, 1 - p * p / 22)));
        for (let j = 0; j < h; j++) dot(b, x, top + j, ramp[Math.min(6, (j === 0 ? 1 : j === h - 1 ? 4 : j === 1 ? 2 : 3) + lift)]);
      }
      return outline(b);
    }

    function back(s) {
      const { cx, base, cloth } = s, up = s.lift || 0;
      const b = area(cx - 40, base - 48 - up, cx + 40, base - 14);
      // phông vải sau lưng người bán, nằm trong bóng mái
      for (let x = cx - 34; x < cx + 34; x++) {
        const f = (x - cx + 34) % 11;
        for (let y = base - 46 - up; y < base - 17; y++) {
          const t = y < base - 39 - up ? 0 : f < 2 ? 0 : f < 6 ? 2 : 1;
          dot(b, x, y, cloth[t]);
        }
      }
      for (const x of [cx - 37, cx + 34]) {
        box(b, x, base - 47 - up, 3, 32 + up, C.wood[2]); box(b, x, base - 47 - up, 1, 32 + up, C.wood[3]);
      }
      return outline(b);
    }

    // Biểu tượng treo trước quầy, thay cho chữ
    const ICONS = {
      carrot: ['......gg.', '....oogg.', '...oooo..', '..ooOo...', '.oOo.....', '.o.......'],
      fish: ['.........', '..bbb...b', '.bBbbb.bb', 'bBkbbbbbb', '.bbbbb.bb', '..bbb...b'],
      bread: ['.........', '..ooooo..', '.oyoyoyo.', 'oooooooOo', 'oOOOOOOOo', '.OOOOOOO.'],
      flower: ['...p.p...', '..ppppp..', '.pp.y.pp.', '..ppppp..', '...pgp...', '...gg....'],
      yarn: ['...mmm...', '..mMmmm..', '.mmmMmmm.', '.mMmmmMm.', '..mmMmm.y', '...mmmyy.'],
    };
    const ICON_MAP = {
      g: C.green[4], o: C.orange[4], O: C.orange[2], b: C.blue[4], B: C.blue[6], k: C.blue[0],
      y: C.yellow[5], p: C.pink[3], m: C.plum[3], M: C.plum[5],
    };

    function counter(s) {
      const { cx, base, icon } = s, up = s.lift || 0;
      const b = area(cx - 39, base - 48 - up, cx + 39, base + 1);
      // cột trước đỡ mái
      for (const x of [cx - 37, cx + 34]) {
        box(b, x, base - 46 - up, 3, 35 + up, C.wood[4]); box(b, x, base - 46 - up, 1, 35 + up, C.wood[5]); box(b, x + 2, base - 46 - up, 1, 35 + up, C.wood[2]);
        box(b, x, base - 44 - up, 3, 3, C.wood[1]);
      }
      // mặt bàn
      box(b, cx - 37, base - 20, 74, 9, C.wood[5]);
      box(b, cx - 37, base - 20, 74, 1, C.wood[3]);
      box(b, cx - 37, base - 16, 74, 1, C.wood[4]);
      box(b, cx - 37, base - 12, 74, 1, C.wood[6]);
      // mặt trước ván đứng
      box(b, cx - 36, base - 11, 72, 11, C.wood[3]);
      for (let x = cx - 36; x < cx + 36; x += 9) {
        box(b, x, base - 11, 1, 11, C.wood[2]); box(b, x + 1, base - 11, 1, 11, C.wood[4]);
      }
      box(b, cx - 36, base - 11, 72, 2, C.wood[1]);
      box(b, cx - 36, base - 2, 72, 2, C.wood[2]);
      // biển gỗ
      box(b, cx - 8, base - 10, 16, 10, C.cream[2]);
      box(b, cx - 7, base - 9, 14, 8, C.cream[5]);
      art(b, cx - 4, base - 8, ICONS[icon], ICON_MAP);
      return outline(b);
    }

    // Xe đẩy cà phê - bánh: thân xe và hai bánh nan hoa
    function cartCounter(s) {
      const { cx, base } = s, up = s.lift || 0;
      const b = area(cx - 50, base - 64 - up, cx + 52, base + 2);
      for (const x of [cx - 37, cx + 34]) {
        box(b, x, base - 46 - up, 3, 35 + up, C.wood[4]); box(b, x, base - 46 - up, 1, 35 + up, C.wood[5]); box(b, x + 2, base - 46 - up, 1, 35 + up, C.wood[2]);
      }
      // ống khói mọc lên từ lò nướng ở đuôi xe
      box(b, cx + 43, base - 50 - up, 4, 30 + up, C.iron[2]); box(b, cx + 43, base - 50 - up, 1, 30 + up, C.iron[4]); box(b, cx + 46, base - 50 - up, 1, 30 + up, C.iron[1]);
      box(b, cx + 42, base - 53 - up, 6, 3, C.iron[3]); box(b, cx + 42, base - 53 - up, 6, 1, C.iron[4]);
      box(b, cx + 42, base - 38, 6, 2, C.brown[5]);
      // tay đẩy bên trái
      box(b, cx - 47, base - 16, 11, 2, C.wood[5]); box(b, cx - 47, base - 14, 11, 1, C.wood[2]); box(b, cx - 48, base - 17, 3, 5, C.wood[3]);
      // mặt bàn
      box(b, cx - 37, base - 20, 74, 8, C.wood[5]); box(b, cx - 37, base - 20, 74, 1, C.wood[3]); box(b, cx - 37, base - 13, 74, 1, C.wood[6]);
      // thân xe sơn vàng nâu
      box(b, cx - 36, base - 12, 72, 9, C.brown[4]); box(b, cx - 36, base - 12, 72, 2, C.brown[2]); box(b, cx - 36, base - 5, 72, 2, C.brown[2]);
      for (let x = cx - 36; x < cx + 36; x += 12) box(b, x, base - 10, 1, 5, C.brown[2]);
      box(b, cx - 14, base - 11, 28, 7, C.cream[5]); box(b, cx - 14, base - 11, 28, 1, C.cream[2]);
      art(b, cx - 11, base - 10, ICONS.bread, ICON_MAP);
      art(b, cx + 3, base - 10, ['.w.w.....', 'ccccccc..', 'cCCCCCccc', 'cCCCCCc.c', '.cCCCccc.', '..ccc....'], { w: C.cream[2], c: C.brown[2], C: C.brown[4] });
      // lò nướng: cửa lò có lửa
      box(b, cx + 36, base - 22, 13, 17, C.iron[2]); box(b, cx + 36, base - 22, 13, 2, C.iron[4]); box(b, cx + 36, base - 20, 2, 15, C.iron[3]);
      box(b, cx + 39, base - 16, 8, 7, C.iron[0]); box(b, cx + 40, base - 15, 6, 5, C.orange[3]); box(b, cx + 41, base - 13, 4, 3, C.yellow[5]);
      for (const x of [cx + 41, cx + 44]) box(b, x, base - 15, 1, 5, C.iron[1]);
      box(b, cx + 37, base - 5, 2, 5, C.iron[1]); box(b, cx + 46, base - 5, 2, 5, C.iron[1]);
      // bánh xe
      for (const wx of [cx - 26, cx + 26]) {
        const wy = base - 7;
        for (let y = wy - 9; y <= wy + 9; y++)
          for (let x = wx - 9; x <= wx + 9; x++) {
            const d = Math.hypot(x + 0.5 - wx, y + 0.5 - wy);
            if (d <= 8.6 && d > 6.2) dot(b, x, y, d > 7.6 ? C.iron[1] : y < wy - 2 ? C.wood[5] : C.wood[3]);
            else if (d <= 6.2) dot(b, x, y, C.wood[0]);
          }
        for (let a = 0; a < 6; a++) {
          const an = a * Math.PI / 3 + 0.26;
          b.line(wx - 0.5, wy - 0.5, wx - 0.5 + Math.cos(an) * 6, wy - 0.5 + Math.sin(an) * 6, C.wood[4]);
        }
        box(b, wx - 2, wy - 2, 4, 4, C.iron[3]); box(b, wx - 2, wy - 2, 2, 1, C.iron[4]);
      }
      return outline(b);
    }

    function pennant(s) {
      const { cx } = s, base = s.base - (s.lift || 0);
      const b = area(cx - 2, base - 82, cx + 14, base - 66);
      box(b, cx - 1, base - 79, 2, 12, C.wood[3]);
      box(b, cx - 1, base - 80, 2, 2, C.yellow[5]);
      art(b, cx + 1, base - 77, ['yyyyyyyyy', 'YYYYYYY..', 'yyyyy....', 'YYY......'], { y: C.yellow[4], Y: C.yellow[3] });
      return outline(b);
    }

    // ---------- Đài phun nước đá ----------
    function fountain(cx, cy) {
      const S = C.stone, W = C.water;
      const b = area(cx - 34, cy - 34, cx + 35, cy + 28);
      const rx = 29, ry = 12, wall = 10;
      // bệ
      oval(b, cx, cy + wall + 1, rx + 2, ry + 1, S[2]);
      oval(b, cx, cy + wall, rx + 2, ry + 1, S[3]);
      // thành trước, tô theo trụ: trái sáng, phải tối
      for (let x = cx - rx; x < cx + rx; x++) {
        const u = (x + 0.5 - cx) / rx, k = Math.sqrt(Math.max(0, 1 - u * u));
        const y0 = Math.round(cy + ry * k) - 1, y1 = Math.round(cy + wall + ry * k);
        const t = u < -0.45 ? 4 : u < 0.4 ? 3 : 2;
        for (let y = Math.round(cy); y < y1; y++) dot(b, x, y, S[y >= y1 - 2 ? t - 1 : y <= y0 + 2 ? t - 1 : t]);
        const a = Math.acos(u);
        if (Math.floor(a * 4.2) !== Math.floor(Math.acos(Math.max(-1, u - 1 / rx)) * 4.2)) for (let y = y0 + 1; y < y1; y++) dot(b, x, y, S[t - 1]);
      }
      // mặt trên thành bể
      oval(b, cx, cy, rx, ry, S[5]);
      for (let x = cx - rx; x < cx + rx; x++) {
        const u = (x + 0.5 - cx) / rx, k = Math.sqrt(Math.max(0, 1 - u * u));
        dot(b, x, Math.round(cy - ry * k), S[6]);
        dot(b, x, Math.round(cy + ry * k) - 1, S[6]);
        dot(b, x, Math.round(cy + ry * k), S[4]);
      }
      // lòng bể: thành trong tối, rồi mặt nước ba tầng có dải dither
      oval(b, cx, cy, rx - 4, ry - 3, S[1]);
      for (let y = cy - ry; y <= cy + ry; y++)
        for (let x = cx - rx; x <= cx + rx; x++) {
          const dx = (x + 0.5 - cx) / (rx - 4), dy = (y + 0.5 - cy - 1) / (ry - 3);
          const inRim = ((x + 0.5 - cx) / (rx - 4)) ** 2 + ((y + 0.5 - cy) / (ry - 3)) ** 2 <= 1;
          if (!inRim || dy < -0.72) continue;
          const v = dy * 0.5 + 0.5 - dx * 0.08;
          const lv = P.band(P.clamp(v, 0, 0.999), 4, x, y, 0.45);
          dot(b, x, y, [W[1], W[2], W[3], W[4]][lv]);
        }
      // rêu ở chân bể
      for (const [x, y, w] of [[cx - 25, cy + 16, 5], [cx + 14, cy + 19, 6], [cx - 6, cy + 21, 3]]) {
        box(b, x, y, w, 2, C.moss[3]); box(b, x + 1, y - 1, w - 2, 1, C.moss[4]); box(b, x + 1, y + 2, w - 2, 1, C.moss[2]);
      }
      const basin = outline(b);

      const t = area(cx - 18, cy - 34, cx + 19, cy + 4);
      // trụ giữa
      for (const [x, w, c] of [[cx - 4, 3, S[5]], [cx - 1, 3, S[4]], [cx + 2, 2, S[2]]]) box(t, x, cy - 15, w, 16, c);
      box(t, cx - 6, cy - 1, 12, 3, S[4]); box(t, cx - 6, cy - 1, 12, 1, S[6]); box(t, cx + 3, cy, 3, 2, S[2]);
      // đĩa trên
      for (let x = cx - 14; x < cx + 14; x++) {
        const u = (x + 0.5 - cx) / 14, k = Math.sqrt(Math.max(0, 1 - u * u));
        for (let y = cy - 17; y < Math.round(cy - 16 + 7 * k); y++) dot(t, x, y, S[u < -0.4 ? 4 : u < 0.4 ? 3 : 2]);
      }
      oval(t, cx, cy - 17, 14, 5, S[5]);
      oval(t, cx, cy - 17, 11, 3.4, S[1]);
      oval(t, cx, cy - 16.4, 10, 2.8, W[3]);
      oval(t, cx + 2, cy - 15.8, 6, 1.6, W[4]);
      for (let x = cx - 14; x < cx + 14; x++) {
        const u = (x + 0.5 - cx) / 14, k = Math.sqrt(Math.max(0, 1 - u * u));
        dot(t, x, Math.round(cy - 17 + 5 * k) - 1, S[6]);
      }
      // chóp phun
      box(t, cx - 2, cy - 25, 4, 9, S[4]); box(t, cx - 2, cy - 25, 1, 9, S[5]); box(t, cx + 1, cy - 25, 1, 9, S[2]);
      oval(t, cx, cy - 27, 4, 3, S[5]); box(t, cx - 2, cy - 29, 3, 1, S[6]); box(t, cx - 3, cy - 25, 6, 1, S[2]);
      return { basin, top: outline(t) };
    }

    // ---------- Bảng thông báo ----------
    function noticeBoard(cx, base) {
      const b = area(cx - 20, base - 36, cx + 20, base + 1);
      for (const x of [cx - 14, cx + 11]) { box(b, x, base - 27, 3, 27, C.wood[3]); box(b, x, base - 27, 1, 27, C.wood[5]); }
      box(b, cx - 15, base - 25, 30, 18, C.wood[2]);
      box(b, cx - 13, base - 23, 26, 14, C.wood[4]);
      box(b, cx - 13, base - 23, 26, 1, C.wood[2]);
      // giấy ghim
      const paper = (x, y, w, h, ink) => {
        box(b, x, y, w, h, C.cream[5]); box(b, x, y + h - 1, w, 1, C.cream[3]);
        for (let j = 2; j < h - 1; j += 2) box(b, x + 1, y + j, w - 2 - (j % 4 ? 1 : 0), 1, ink);
        dot(b, x + (w >> 1), y, C.red[3]);
      };
      paper(cx - 11, base - 21, 8, 10, C.cream[1]);
      paper(cx - 2, base - 22, 7, 8, C.blue[3]);
      paper(cx + 6, base - 20, 6, 9, C.brown[3]);
      // mái nhỏ
      for (let j = 0; j < 7; j++) {
        const half = 15 + j;
        box(b, cx - half, base - 33 + j, half * 2, 1, j === 0 ? C.red[5] : j % 3 === 0 ? C.red[2] : C.red[3]);
      }
      return outline(b);
    }

    // ---------- Hàng cây và tường đá thấp phía bắc ----------
    function northEdge() {
      const b = area(0, 0, 320, 29);
      box(b, 0, 0, 320, 14, C.moss[1]);
      const rnd = P.rng(77);
      const clumps = [];
      for (let x = -4; x < 330; x += 9) clumps.push([x + rnd() * 4, 3 + rnd() * 3, 7 + rnd() * 2]);
      for (let x = 0; x < 330; x += 11) clumps.push([x + rnd() * 5, 10 + rnd() * 2, 6 + rnd() * 2]);
      for (const [x, y, r] of clumps) {
        oval(b, x, y + 1, r, r * 0.82, C.moss[1]);
        oval(b, x - 0.5, y, r - 1, r * 0.72, C.moss[2]);
        oval(b, x - 2, y - 2, r * 0.5, r * 0.34, C.moss[3]);
        box(b, Math.round(x - 3), Math.round(y - 3), 2, 1, C.moss[4]);
      }
      // tường đá: nắp sáng, hai hàng khối
      box(b, 0, 14, 320, 4, C.stone[4]); box(b, 0, 14, 320, 1, C.stone[6]); box(b, 0, 17, 320, 1, C.stone[2]);
      box(b, 0, 18, 320, 10, C.stone[1]);
      for (let row = 0; row < 2; row++)
        for (let x = -(row * 9); x < 320; x += 18) {
          const t = (x / 18 + row) % 3 === 0 ? 4 : 3;
          box(b, x + 1, 18 + row * 5, 16, 4, C.stone[t]); box(b, x + 1, 18 + row * 5, 16, 1, C.stone[t + 1]);
        }
      for (const x of [22, 97, 131, 188, 247, 300]) {
        box(b, x, 14, 9, 2, C.moss[3]); box(b, x + 2, 13, 4, 1, C.moss[4]); box(b, x + 2, 16, 3, 3, C.moss[2]); dot(b, x + 3, 19, C.moss[2]);
      }
      return b;
    }

    return { canopy, valance, back, counter, cartCounter, pennant, fountain, noticeBoard, northEdge };
  }
  if (typeof module !== 'undefined') module.exports = make;
  else root.MK_STALLS = make;
})(typeof globalThis !== 'undefined' ? globalThis : this);
