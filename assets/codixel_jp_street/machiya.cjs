// Nhà Machiya dựng bằng render() của assets/codixel_log_houses nên cùng góc nhìn với nhà trong game:
// đầu hồi quay ra trước, hai dốc mái trải thẳng lên theo chiều sâu, không tường hông.
// Chỉ thay vật liệu: ván gỗ sẫm, ngói Kawara (uốn nhẹ), vách trát đất, cửa shoji, song kōshi.
// Không dither trên mặt gỗ và mặt ngói.
(function (root) {
  function make(P, H, PAL) {
    const { render, K, I, PADX, HEAD } = H;
    const { WOOD, KAWARA, PLASTER, PAPER, STONE, TORII, CREAM, INDIGO, MOSS, LAMP } = PAL;

    K.WOOD.sumi = WOOD;
    K.ROOF.kawara = KAWARA;
    I.WALL.sumi = (ramp, u, v) => {
      const c = ((Math.floor(u) % 6) + 6) % 6, id = Math.floor(u / 6);
      let t = c === 0 ? 1 : c === 1 ? 4 : c === 5 ? 2 : 3;
      if (c > 1 && c < 5 && K.hash(id, 3) > 0.6) t = 2;
      if (c === 3 && (Math.floor(v) + id * 5) % 13 < 3) t = 2;
      return ramp[t];
    };

    I.WALL.shikkui = (ramp, u, v, x, y, dim) => {
      const h = Math.floor(v);
      if (h < 17) {                                                   // namako: ngói vuông đặt chéo, mạch vữa nổi
        const a = ((Math.floor(u) + h) % 10 + 10) % 10, b = ((Math.floor(u) - h) % 10 + 10) % 10;
        if (a < 2 || b < 2) return CREAM[a === 0 || b === 0 ? 4 : 2];
        return KAWARA[dim > 0 ? 2 : 3];
      }
      if (h === 17) return KAWARA[1];
      if (h === 18) return KAWARA[5];
      return CREAM[dim > 0 ? 3 : 4];
    };

    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const OUT = WOOD[0];

    function outline(c, col) {
      const src = c.px.slice(), w = c.w, full = i => (src[i] >>> 24) > 200;
      for (let y = 0; y < c.h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (full(i)) continue;
        if ((x > 0 && full(i - 1)) || (x < w - 1 && full(i + 1)) || (y > 0 && full(i - w)) || (y < c.h - 1 && full(i + w))) c.dot(x, y, col);
      }
    }
    function composite(dst, src) {
      for (let i = 0; i < src.px.length; i++) {
        const s = src.px[i], a = (s >>> 24) / 255;
        if (a) dst.dot(i % src.w, (i / src.w) | 0, [s & 255, (s >>> 8) & 255, (s >>> 16) & 255], a);
      }
    }

    // ngói: cột ngói tròn chạy xuôi theo dốc (u = chiều sâu), mối lợp mỗi 7px theo dốc (v)
    const tile = (u, v, lit) => {
      const c = ((Math.floor(u) % 5) + 5) % 5;
      let t = [1, 5, 4, 3, 2][c];
      if (((Math.floor(v) % 7) + 7) % 7 === 0 && c > 0) t -= 1;
      return KAWARA[clamp(t + lit, 0, 6)];
    };

    // mái chữ A mặt trước, đúng hình học ROOFS.front của iso.cjs, biên dạng hơi võng (sori)
    function roofGeom(o) {
      const eave = o.B - o.wall, cx = o.x + o.w / 2, ov = 7, dep = Math.round(Math.max(o.d, 22) * 1.5);
      const half = [[0, 0], [0.3, 0.21], [0.62, 0.52], [1, 1]];
      const left = half.map(([px, py]) => [Math.round(o.x - ov + px * (o.w / 2 + ov)), Math.round(eave + 3 - py * (o.rise + 3))]);
      const right = left.slice(0, -1).reverse().map(p => [Math.round(2 * cx - p[0]), p[1]]);
      return { eave, cx: Math.round(cx), dep, pts: [...left, ...right], apex: left[left.length - 1] };
    }
    // y của mép mái trước tại cột x
    const frontY = (g, x) => {
      for (let i = 0; i < g.pts.length - 1; i++) {
        const p = g.pts[i], q = g.pts[i + 1];
        if (x >= p[0] && x <= q[0]) return p[1] + (q[1] - p[1]) * (x - p[0]) / Math.max(1, q[0] - p[0]);
      }
      return null;
    };

    function roof(dot, g, o) {
      const { pts, dep, apex } = g;
      let along = 0;
      const lens = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
      const x0 = pts[0][0], x1 = pts[pts.length - 1][0];
      for (let x = x0; x <= x1; x++) {
        let i = 0;
        while (i < pts.length - 2 && x > pts[i + 1][0]) i++;
        const p = pts[i], q = pts[i + 1], s = (x - p[0]) / Math.max(1, q[0] - p[0]);
        along = 0;
        for (let j = 0; j < i; j++) along += lens[j];
        const v = along + s * lens[i], yf = Math.round(p[1] + (q[1] - p[1]) * s), left = x < g.cx;
        const lit = left ? 0 : -1;
        for (let u = 0; u <= dep; u++) {
          let c = tile(u, v, lit);
          if (u >= dep - 1) c = KAWARA[u === dep ? (left ? 6 : 5) : 2];          // gờ đầu hồi phía sau đón sáng
          else if (u < 5) {                                                      // hàng ngói viền đầu hồi trước
            const k = ((x % 4) + 4) % 4;
            c = u === 4 ? KAWARA[1] : u === 0 ? KAWARA[1] : KAWARA[clamp([5, 4, 3, 1][k] + (u === 3 ? 1 : 0) + lit, 0, 6)];
          }
          dot(x, yf - u, c);
        }
        for (let j = 1; j <= 3; j++) dot(x, yf + j, WOOD[left ? [5, 3, 1][j - 1] : [4, 2, 1][j - 1]]);   // ván bịt đầu hồi
      }
      // đầu ngói tròn dọc hai mép hiên ngoài
      for (const [ex, dir] of [[x0, 1], [x1, -1]]) {
        const yb = pts[0][1];
        for (let u = 3; u < dep; u += 5) {
          dot(ex, yb - u, KAWARA[1]); dot(ex, yb - u - 1, KAWARA[6]); dot(ex, yb - u - 2, KAWARA[4]);
          dot(ex + dir, yb - u - 1, KAWARA[5]); dot(ex + dir, yb - u, KAWARA[3]); dot(ex + dir, yb - u - 2, KAWARA[3]);
        }
      }
      // bờ nóc: xếp ngói noshi chạy thẳng vào trong
      for (let u = 0; u <= dep; u++) {
        const seam = u % 6 === 0;
        [0, 6, 5, 4, 3, 2, 1].forEach((t, k) => dot(apex[0] - 3 + k, apex[1] - u, KAWARA[seam && k > 0 && k < 6 ? Math.max(1, t - 2) : t]));
      }
      // ngói quỷ (onigawara) ở đầu nóc trước
      const oni = ['...hhh...', '..hmmmd..', '.hmdddmd.', '.hmdhdmd.', 'hmmdddmmd', 'hmd.m.dmd', 'dd..d..dd'];
      oni.forEach((row, j) => [...row].forEach((ch, i) => {
        if (ch !== '.') dot(apex[0] - 4 + i, apex[1] - 5 + j, KAWARA[{ h: 6, m: 4, d: 1 }[ch]]);
      }));
    }

    function gable(dot, g, o, glow) {
      const { eave, cx, apex } = g;
      if (o.kind === 'kura') {
        for (let x = o.x; x <= o.x + o.w; x++) {
          const top = Math.round(frontY(g, x)) + 4;
          for (let y = top; y <= eave + 1; y++) dot(x, y, CREAM[y < top + 3 ? 2 : x > cx ? 3 : 4]);
        }
        for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) {
          const d = Math.hypot(i, j);
          if (d <= 6.3 && (d > 4.4 || d < 1.8)) dot(cx + i, eave - 8 + j, TORII[i + j < -2 ? 4 : 3]);
        }
        return;
      }
      for (let x = o.x; x <= o.x + o.w; x++) {
        const top = Math.round(frontY(g, x)) + 4;
        for (let y = top; y <= eave + 1; y++) {
          // bóng dưới mái: dải phẳng, chỉ dither ở ranh giới
          const depth = clamp((y - top) / 7, 0, 1);
          let t = P.band(0.25 + depth * 0.75, 4, x, y, 0.3) + 2;
          if (x > cx) t -= 1;
          dot(x, y, PLASTER[clamp(t, 1, 5)]);
        }
      }
      const post = (x, w) => { for (let y = Math.round(frontY(g, x)) + 4; y <= eave + 1; y++) for (let i = 0; i < w; i++) dot(x + i, y, WOOD[i === 0 ? 4 : 2]); };
      post(cx - 1, 3); post(o.x + 9, 2); post(o.x + o.w - 10, 2);
      const midY = eave - Math.round(o.rise * 0.45);
      for (let x = o.x; x <= o.x + o.w; x++) {
        if (frontY(g, x) + 4 > midY) continue;
        dot(x, midY, WOOD[4]); dot(x, midY + 1, WOOD[2]); dot(x, midY + 2, WOOD[1]);
      }
      // cửa sổ đầu hồi, mỗi nhà một kiểu: mushiko (song đứng), marumado (tròn), twin (đôi)
      const light = (x, y) => PAPER[clamp(Math.round(1 + glow * 2 + (y > eave - 7 ? 1 : 0)), 0, 5)];
      const slot = (wx, wy, ww, wh) => {
        for (let j = -1; j <= wh; j++) for (let i = -1; i <= ww; i++) {
          const edge = j < 0 || j >= wh || i < 0 || i >= ww;
          let c = edge ? WOOD[j < 0 || i < 0 ? 1 : 4] : light(wx + i, wy + j);
          if (!edge && i % 3 === 0) c = WOOD[2];
          if (!edge && j === 0) c = PAPER[0];
          dot(wx + i, wy + j, c);
        }
      };
      if (o.window === 'round') {
        const wy = eave - 8;
        for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) {
          const d = Math.hypot(i, j);
          if (d > 7.6) continue;
          let c = d > 6.2 ? WOOD[i + j < -2 ? 5 : i + j > 4 ? 1 : 3] : light(cx + i, wy + j);
          if (d <= 6.2 && (i === -2 || i === 2 || j === 0)) c = WOOD[3];
          if (d <= 6.2 && d > 5.2 && i + j < -2) c = PAPER[0];
          dot(cx + i, wy + j, c);
        }
      } else if (o.window === 'twin') {
        slot(cx - 16, eave - 10, 11, 7); slot(cx + 6, eave - 10, 11, 7);
      } else slot(cx - 12, eave - 10, 24, 7);
    }

    // mái hiên nhỏ (hisashi) chắn ngang trên tầng trệt
    function hisashi(dot, g, o) {
      const x0 = o.x - 6, x1 = o.x + o.w + 6, y = g.eave - 1;
      for (let x = x0; x <= x1; x++) {
        const k = (((x - x0) % 5) + 5) % 5, side = x < o.x + o.w / 2 ? 0 : -1;
        const inset = x - x0 < 2 || x1 - x < 2 ? 1 : 0;
        dot(x, y + inset, KAWARA[6 + side]);
        dot(x, y + 1 + inset, KAWARA[3]);
        for (let j = 2; j < 7; j++) dot(x, y + j, KAWARA[clamp([1, 5, 4, 3, 2][k] + side + (j === 6 ? -1 : 0), 0, 6)]);
        for (let j = 7; j < 9; j++) dot(x, y + j, KAWARA[j === 7 ? [1, 6, 5, 4, 1][k] : [1, 3, 2, 1, 1][k]]);
        dot(x, y + 9, WOOD[0]);
        if (x > o.x && x < o.x + o.w) {                                   // bóng hiên đổ xuống tường
          dot(x, y + 10, WOOD[0], 0.72); dot(x, y + 11, WOOD[0], 0.55);
          if (P.bt(x, y + 12) < 0.5) dot(x, y + 12, WOOD[0], 0.45);
        }
      }
    }

    // song kōshi: thanh đứng gỗ sẫm trên giấy sáng
    function lattice(dot, x, y, w, h, glow) {
      for (let j = -2; j <= h + 1; j++) for (let i = -2; i <= w + 1; i++) {
        let c;
        if (j < 0) c = WOOD[j === -2 ? 5 : 1];
        else if (j >= h) c = WOOD[j === h ? 5 : 2];
        else if (i < 0 || i >= w) c = WOOD[i === -2 || i === w ? 4 : 1];
        else {
          const k = i % 3;
          c = k === 0 ? WOOD[3] : k === 1 && i % 6 === 1 ? WOOD[5] : null;
          if (i % 3 === 1) c = null;
          if (!c) c = PAPER[clamp(Math.round(0.6 + glow * 2.4 + (j / h) * 1.4 - (j < 3 ? 1 : 0)), 0, 5)];
          if (j === Math.round(h * 0.3) || j === Math.round(h * 0.72)) c = WOOD[2];
        }
        dot(x + i, y + j, c);
      }
    }

    // cửa lùa shoji hai cánh: ô giấy phía trên, ván gỗ phía dưới
    function shoji(dot, x, y, w, h, glow) {
      for (let j = -2; j < h; j++) for (let i = -2; i <= w + 1; i++) {
        let c;
        if (j < 0) c = WOOD[j === -2 ? 5 : 1];
        else if (i < 0 || i >= w) c = WOOD[i === -2 ? 5 : i === -1 ? 3 : i === w ? 3 : 1];
        else {
          const half = Math.floor(w / 2), li = i < half ? i : i - half, pw = i < half ? half : w - half;
          const frame = li === 0 || li === pw - 1 || j === 0;
          if (frame) c = WOOD[li === 0 || j === 0 ? 5 : 2];
          else if (j >= h - 8) c = j === h - 8 ? WOOD[5] : li % 3 === 0 ? WOOD[1] : WOOD[3];
          else {
            c = PAPER[clamp(Math.round(1.2 + glow * 2.2 + (j / h) * 1.2 - (i >= half ? 0.7 : 0)), 0, 5)];
            if ((j % 5) === 0 || li === Math.floor(pw / 2)) c = WOOD[4];
          }
        }
        dot(x + i, y + j, c);
      }
      for (let i = -3; i <= w + 2; i++) { dot(x + i, y + h, STONE[5]); dot(x + i, y + h + 1, STONE[4]); dot(x + i, y + h + 2, STONE[2]); }
    }

    // mái nhỏ thoát khói trên dốc trái (koshi-yane)
    function vent(dot, x, y) {
      for (let j = 0; j < 9; j++) for (let i = 0; i < 12; i++) dot(x + i, y + j, j > 6 ? KAWARA[1] : i % 3 === 0 ? WOOD[1] : WOOD[i < 6 ? 4 : 3]);
      for (let k = 0; k < 5; k++) for (let i = -3 + k; i < 15 - k; i++) dot(x + i, y - k, KAWARA[k === 4 ? 6 : clamp([1, 5, 4, 3, 2][((i % 5) + 5) % 5] - (i > 6 ? 1 : 0), 0, 6)]);
      for (let i = -3; i < 15; i++) dot(x + i, y + 1, KAWARA[1]);
    }

    const fill = (dot, x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c); };
    const frameBox = (dot, x, y, w, h) => {
      fill(dot, x - 2, y - 2, w + 4, 1, WOOD[5]); fill(dot, x - 2, y - 1, w + 4, 1, WOOD[1]);
      fill(dot, x - 2, y, 1, h, WOOD[5]); fill(dot, x - 1, y, 1, h, WOOD[3]);
      fill(dot, x + w, y, 1, h, WOOD[3]); fill(dot, x + w + 1, y, 1, h, WOOD[1]);
    };

    // gian mở của trà quán: shoji kéo sang hai bên, tranh cuộn, bàn thấp
    function room(dot, x, y, w, h, glow) {
      frameBox(dot, x, y, w, h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const back = Math.abs(i - w / 2) < w * 0.24;
        dot(x + i, y + j, PAPER[j < 4 ? 0 : back && j < h - 8 ? 2 : 1]);
      }
      for (const sx of [x, x + w - 13]) for (let j = 0; j < h; j++) for (let i = 0; i < 13; i++) {
        const fr = i === 0 || i === 12 || i === 6 || j % 6 === 0;
        dot(sx + i, y + j, fr ? WOOD[i === 0 || j === 0 ? 5 : 3] : PAPER[clamp(Math.round(2 + glow * 2 - (j < 6 ? 1 : 0)), 0, 5)]);
      }
      const cx = x + Math.floor(w / 2);
      for (let j = 4; j < 19; j++) for (let i = -4; i <= 4; i++) dot(cx + i, y + j, j === 4 || j === 18 ? WOOD[0] : CREAM[i < 2 ? 4 : 3]);
      [[0, 7], [0, 8], [-1, 9], [1, 9], [0, 10], [0, 11], [-2, 12], [0, 13], [1, 14], [0, 15]].forEach(([i, j]) => dot(cx + i, y + j, WOOD[1]));
      for (let i = -14; i <= 14; i++) { dot(cx + i, y + h - 6, WOOD[6]); dot(cx + i, y + h - 5, WOOD[4]); dot(cx + i, y + h - 4, WOOD[2]); }
      for (const i of [-12, 11]) fill(dot, cx + i, y + h - 3, 2, 3, WOOD[2]);
      for (const i of [-9, 5, 9]) { fill(dot, cx + i, y + h - 9, 2, 3, CREAM[4]); dot(cx + i + 1, y + h - 8, CREAM[2]); dot(cx + i, y + h - 9, MOSS[5]); }
    }

    // sàn engawa trước gian mở: mặt sàn, mặt đứng, đá kê, đệm đỏ
    function deck(dot, x0, x1, y) {
      for (let x = x0; x <= x1; x++) {
        for (let j = 0; j < 6; j++) dot(x, y + j, WOOD[j === 0 ? 3 : (x - x0) % 9 === 8 ? 3 : j === 5 ? 5 : 4]);
        dot(x, y + 6, WOOD[6]);
        for (let j = 7; j < 10; j++) dot(x, y + j, WOOD[j === 9 ? 1 : 2]);
      }
      for (let x = x0 + 3; x < x1 - 4; x += 21) { fill(dot, x, y + 10, 4, 2, STONE[4]); fill(dot, x, y + 10, 4, 1, STONE[5]); }
      for (const cx of [x0 + 9, x1 - 20]) for (let j = 1; j < 5; j++) for (let i = 0; i < 12; i++) dot(cx + i, y + j, TORII[j === 1 ? 5 : i === 11 || j === 4 ? 2 : 3]);
    }

    // tủ hàng mở của cửa tiệm: hai tầng kệ, quầy bày bánh
    function shelves(dot, x, y, w, h) {
      frameBox(dot, x, y, w, h);
      for (let j = 0; j < h; j++) fill(dot, x, y + j, w, 1, PAPER[j < 6 ? 0 : 1]);
      const goods = [TORII[4], INDIGO[5], MOSS[5], LAMP[3], CREAM[4]];
      for (const sy of [h - 17, h - 9]) {
        for (let i = 1; i < w - 3; i += 5) {
          const k = (i * 7 + sy) % 5, tall = 4 + ((i + sy) % 2);
          fill(dot, x + i, y + sy - tall, 3, tall, goods[k]); fill(dot, x + i, y + sy - tall, 3, 1, CREAM[4]); dot(x + i + 2, y + sy - 2, WOOD[1]);
        }
        fill(dot, x, y + sy, w, 1, WOOD[6]); fill(dot, x, y + sy + 1, w, 1, WOOD[2]);
      }
      fill(dot, x - 2, y + h - 7, w + 4, 2, WOOD[6]); fill(dot, x - 2, y + h - 5, w + 4, 5, WOOD[3]);
      for (let i = 3; i < w - 4; i += 9) { fill(dot, x + i, y + h - 9, 6, 2, CREAM[3]); fill(dot, x + i + 1, y + h - 10, 4, 1, i % 2 ? [222, 134, 140] : CREAM[4]); }
      for (let i = 4; i < w; i += 8) fill(dot, x + i, y + h - 4, 1, 4, WOOD[1]);
    }

    // cửa bán mì: bếp sáng ấm, nồi nước dùng, quầy gỗ có bát
    function counter(dot, x, y, w, h, glow) {
      frameBox(dot, x, y, w, h);
      for (let j = 0; j < h; j++) fill(dot, x, y + j, w, 1, PAPER[clamp(Math.round((j < 5 ? 1 : 2) + glow), 0, 5)]);
      for (let i = 3; i < w - 2; i += 6) { fill(dot, x + i, y, 1, 5, WOOD[1]); fill(dot, x + i - 1, y + 5, 3, 2, WOOD[3]); }
      for (const px of [x + 3, x + w - 11]) { fill(dot, px, y + h - 15, 9, 7, KAWARA[2]); fill(dot, px - 1, y + h - 16, 11, 2, KAWARA[5]); fill(dot, px + 1, y + h - 13, 2, 4, KAWARA[4]); }
      fill(dot, x - 4, y + h - 8, w + 8, 1, WOOD[6]); fill(dot, x - 4, y + h - 7, w + 8, 2, WOOD[5]); fill(dot, x - 4, y + h - 5, w + 8, 1, WOOD[1]);
      fill(dot, x - 1, y + h - 4, w + 2, 4, WOOD[3]);
      for (let i = 1; i < w - 6; i += 9) { fill(dot, x + i, y + h - 11, 6, 1, CREAM[4]); fill(dot, x + i, y + h - 10, 6, 2, INDIGO[4]); fill(dot, x + i + 1, y + h - 8, 4, 1, INDIGO[2]); }
    }

    // tầng trên nhà trọ: vách trát, ba ô song, lan can gỗ
    function upper(dot, o, y0, y1, glow) {
      for (let y = y0; y <= y1; y++) for (let x = o.x; x <= o.x + o.w; x++) dot(x, y, PLASTER[x > o.x + o.w / 2 ? 3 : 4]);
      for (const x of [o.x + 9, o.x + o.w / 2 - 10, o.x + o.w - 29]) {
        const wx = Math.round(x), wy = y1 - 20, ww = 20;
        frameBox(dot, wx, wy, ww, 20);
        for (let j = 0; j < 20; j++) for (let i = 0; i < ww; i++) dot(wx + i, wy + j, i % 5 === 0 || j === 7 ? WOOD[3] : PAPER[clamp(Math.round(1.4 + glow * 2 + (j > 9 ? 1 : 0)), 0, 5)]);
      }
      for (const x of [o.x - 1, o.x + o.w - 2]) for (let y = y0; y <= y1; y++) for (let i = 0; i < 4; i++) dot(x + i, y, WOOD[[5, 4, 3, 1][i]]);
      fill(dot, o.x - 4, y1 - 10, o.w + 9, 1, WOOD[6]); fill(dot, o.x - 4, y1 - 9, o.w + 9, 2, WOOD[3]);
      for (let x = o.x - 3; x <= o.x + o.w + 3; x += 5) { fill(dot, x, y1 - 7, 1, 7, WOOD[5]); fill(dot, x + 1, y1 - 7, 1, 7, WOOD[1]); }
      fill(dot, o.x - 4, y1 - 1, o.w + 9, 2, WOOD[4]);
    }

    // mặt tiền nhà kho: cửa sắt dày, hai cửa sổ song, mái che cửa
    function kuraFront(dot, o, B, glow) {
      const dx = o.x + o.door[0], dw = o.door[1];
      fill(dot, dx - 4, B - 27, dw + 8, 27, CREAM[2]); fill(dot, dx - 4, B - 27, dw + 8, 1, CREAM[4]);
      fill(dot, dx - 2, B - 25, dw + 4, 25, CREAM[1]);
      fill(dot, dx, B - 25, dw, 25, KAWARA[2]); fill(dot, dx, B - 25, 1, 25, KAWARA[5]); fill(dot, dx + dw / 2, B - 25, 1, 25, KAWARA[0]); fill(dot, dx + dw / 2 + 1, B - 25, 1, 25, KAWARA[4]);
      for (const y of [B - 21, B - 13, B - 5]) for (let i = 3; i < dw - 2; i += 5) { dot(dx + i, y, KAWARA[6]); dot(dx + i, y + 1, KAWARA[0]); }
      fill(dot, dx + dw / 2 - 3, B - 13, 2, 3, LAMP[3]); fill(dot, dx - 5, B, dw + 10, 2, STONE[5]); fill(dot, dx - 5, B + 2, dw + 10, 2, STONE[3]);
      for (let i = -7; i < dw + 7; i++) {
        const k = ((i % 5) + 5) % 5;
        dot(dx + i, B - 34, KAWARA[6]); dot(dx + i, B - 33, KAWARA[3]);
        for (let j = 0; j < 3; j++) dot(dx + i, B - 32 + j, KAWARA[[1, 5, 4, 3, 2][k]]);
        dot(dx + i, B - 29, KAWARA[1]); dot(dx + i, B - 28, WOOD[0], 0.55);
      }
      for (const wx of [o.x + 5, o.x + o.w - 15]) {
        fill(dot, wx - 2, B - 37, 14, 14, CREAM[2]); fill(dot, wx - 2, B - 37, 14, 1, CREAM[4]);
        for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) dot(wx + i, B - 35 + j, i % 3 === 1 ? KAWARA[1] : PAPER[clamp(Math.round(1 + glow * 2), 0, 5)]);
      }
    }

    /**
     * o: { x, base, w, wall, d, rise, window, vent?, glow } — x, base là toạ độ màn chơi của mép trái và chân tường.
     * Mặt tiền (tính từ mép trái nhà): door [x, w], lattice [[x, w]], counter [x, w], room [x, w], shelves [x, w],
     * floors: 2 cho nhà hai tầng, kind: 'kura' cho nhà kho.
     */
    function machiya(o) {
      const dep = Math.round(Math.max(o.d, 22) * 1.5), M = 12, h = o.wall + o.rise + dep + 14;
      const kura = o.kind === 'kura';
      const spec = { name: 'machiya', w: o.w + M * 2, h, wood: 'sumi', roof: 'kawara', flat: true };
      const B = h - 5, loc = { ...o, x: M, B };
      spec.draw = t => t.blk({ x: M, w: o.w, wall: o.wall, d: o.d, rise: o.rise, roof: 'none', tex: kura ? 'shikkui' : 'sumi', stone: 0, seed: 5 });
      spec.over = (PP, b, padx, dy) => {
        const g = roofGeom(loc), glow = o.glow === undefined ? 1 : o.glow;
        const sheet = () => { const c = K.canvas(P, b.w, b.h); return [c, (x, y, col, a) => c.dot(Math.round(x) + padx, Math.round(y) + dy, col, a)]; };
        const [face, fdot] = sheet();
        if (kura) kuraFront(fdot, loc, B, glow);
        else {
          if (o.floors === 2) upper(fdot, loc, g.eave, B - 35, glow);
          for (const [x, w, hh = 17] of o.lattice || []) lattice(fdot, M + x, B - hh - 5, w, hh, glow);
          if (o.door) shoji(fdot, M + o.door[0], B - 25, o.door[1], 25, glow);
          if (o.counter) counter(fdot, M + o.counter[0], B - 27, o.counter[1], 27, glow);
          if (o.shelves) shelves(fdot, M + o.shelves[0], B - 27, o.shelves[1], 27);
          if (o.room) room(fdot, M + o.room[0], B - 31, o.room[1], 24, glow);
          const low = o.floors === 2 ? B - 34 : g.eave;
          for (const x of [M - 1, M + o.w - 2]) for (let y = low; y < B; y++) for (let i = 0; i < 4; i++) fdot(x + i, y, WOOD[[5, 4, 3, 1][i]]);
          if (o.room) deck(fdot, M - 4, M + o.w + 4, B - 7);
        }
        composite(b, face);
        const [layer, dot] = sheet();
        gable(dot, g, loc, glow);
        roof(dot, g, loc);
        outline(layer, OUT);
        composite(b, layer);
        if (!kura) {
          const [top, tdot] = sheet();
          hisashi(tdot, g, loc);
          if (o.floors === 2) hisashi(tdot, { eave: B - 34 }, loc);
          composite(b, top);
        }
        if (o.vent) {
          const vl = K.canvas(P, b.w, b.h);
          vent((x, y, c) => vl.dot(Math.round(x) + padx, Math.round(y) + dy, c), M + o.vent[0], B - o.vent[1]);
          outline(vl, OUT);
          composite(b, vl);
        }
      };
      const buf = render(spec, { breath: 0, wind: 0, glow: [1, 1, 1], open: 0, sway: 0, smoke: null });
      const g = roofGeom(loc);
      return {
        buf,
        x: o.x - M - PADX,
        y: o.base - B - HEAD,
        eave: o.base - o.wall,
        vent: o.vent ? [o.x + o.vent[0] + 6, o.base - o.vent[1] - 5] : null,
        top: o.base - (B - (g.apex[1] - g.dep)),
      };
    }

    return { machiya, outline, composite };
  }
  if (typeof module !== 'undefined') module.exports = make;
  else root.JP_MACHIYA = make;
})(typeof globalThis !== 'undefined' ? globalThis : this);
