// Layer 2 — hàng hoá và đạo cụ. Mỗi hàm trả về một sprite đã viền, đặt theo điểm chân (x, y).
(function (root) {
  function make(P, K) {
    const { C, area, dot, box, oval, art, outline, rim } = K;
    // Vẽ trong khung quanh điểm chân rồi viền + rim
    function sprite(x, y, w, h, draw, opt = {}) {
      const b = area(x - Math.ceil(w / 2) - 1, y - h - 1, x + Math.ceil(w / 2) + 1, y + 2);
      draw(b, x, y);
      if (opt.rim !== false) rim(b, { amt: opt.amt || 0.34 });
      return outline(b);
    }

    // ----- vật nhỏ, vẽ bằng lưới ký tự -----
    const M = {
      r: C.red[3], R: C.red[4], q: C.red[2], h: C.red[6], g: C.green[4], G: C.green[5], d: C.green[2],
      o: C.orange[3], O: C.orange[4], p: C.orange[2], y: C.yellow[4], Y: C.yellow[5], u: C.yellow[2],
      b: C.brown[4], B: C.brown[5], n: C.brown[2], c: C.cream[5], C: C.cream[3], w: C.cream[6],
      l: C.blue[4], L: C.blue[5], D: C.blue[2], k: C.blue[0], m: C.plum[3], M: C.plum[4], s: C.pink[3], S: C.pink[5],
      i: C.ice[2], I: C.ice[3], e: C.ice[4],
    };
    const ART = {
      tomato: ['..gg..', '.rgGr.', 'rRhRRr', 'rRRRRr', '.qrrq.'],
      carrot: ['...d.g.', '...dgd.', '..OOd..', '.OOo...', '.Oo....', 'po.....'],
      cabbage: ['..dGGd..', '.dGggGd.', 'dGgGGgGd', 'dggGGggd', '.dgGGgd.', '..dddd..'],
      pumpkin: ['....nd....', '..ooOOoo..', '.oOpOOpOo.', 'ooOpOOpOoo', 'ooOpOOpOoo', '.oopOOpoo.', '..pppppp..'],
      bread: ['..bBBBb..', '.BYBBYBB.', 'bBBYBBYBb', 'bbBBBBBbb', '.nnnnnnn.'],
      bun: ['.bBb.', 'BYBYB', 'nbbbn'],
      baguette: ['.B.', 'BYb', 'BBb', 'BYb', 'BBb', 'BYb', 'bbn'],
      jam: ['.cwc.', 'CccwC', '.nnn.', 'aAhAa', 'aAAAa', 'awwwa', '.qqq.'],
      cup: ['wwww..', 'nnnncc', 'cccc.c', 'ccccc.', '.CC...'],
      fish: ['...DDDD....D', '.DllllllD.DD', 'DkllllllllD.', '.LwwwwwwL.LD', '...LLLL....L'],
      redfish: ['...qqqq....q', '.qssssssq.qq', 'qksssssssss.', '.SwwwwwwS.Sq', '...SSSS....S'],
      crab: ['rr.....rr', 'r..hRh..r', '.rRRRRRr.', 'rRkRRRkRr', '.qrrrrrq.', 'q.q...q.q'],
      shrimp: ['.sSs.', 'sS.Ss', 's..qk', '.q...'],
      ice: ['..ei.eI...ei..', '.eIIieIIi.eIIi', 'eIiiIIiiIeIiiI', 'iiiiiiiiiiiiii'],
      icon: ['.'],
    };
    Object.assign(M, { a: C.red[3], A: C.red[4] });
    const put = (b, name, x, y, flip) => art(b, x, y, ART[name], M, flip);

    function thing(name, x, y, flip) {
      const r = ART[name];
      return sprite(x, y, r[0].length, r.length, (b) => put(b, name, x - (r[0].length >> 1), y - r.length, flip), { rim: false });
    }

    // Sọt gỗ: lòng sọt tối, hàng nhô lên, mặt trước hai nan
    function crate(x, y, w, fill, step, rows = 2) {
      const r = ART[fill], fh = r.length, fw = r[0].length, H = 9;
      return sprite(x, y, w, H + 5 + fh, (b) => {
        const x0 = x - (w >> 1);
        box(b, x0, y - H - 4, w, 5, C.wood[1]);
        // hàng sau so le nửa bước, mỗi hàng căn giữa sọt
        for (let j = 0; j < rows; j++) {
          const room = w - 2 - (rows - 1 - j) * (step >> 1);
          const n = Math.max(1, Math.floor((room - fw) / step) + 1), start = x0 + Math.floor((w - ((n - 1) * step + fw)) / 2);
          for (let i = 0; i < n; i++) put(b, fill, start + i * step, y - H - fh + 1 - (rows - 1 - j) * 2);
        }
        box(b, x0, y - H, w, H, C.wood[3]);
        box(b, x0, y - H, w, 1, C.wood[6]);
        box(b, x0, y - H + 1, w, 3, C.wood[4]);
        box(b, x0, y - H + 4, w, 1, C.wood[1]);
        box(b, x0, y - H + 5, w, 3, C.wood[4]);
        for (const px of [x0, x0 + w - 2]) { box(b, px, y - H - 3, 2, H + 3, C.wood[2]); dot(b, px, y - H - 3, C.wood[5]); }
      }, { rim: false });
    }

    // Trụ tròn: miệng elip, thân thẳng, đai ôm theo elip
    function cylinder(b, x, y, rx, h, ramp, { band = null, top = null, bulge = 0 } = {}) {
      const ry = Math.max(2, rx * 0.45), y1 = y - ry, y0 = y1 - h;
      for (let px = x - rx - 1; px < x + rx + 1; px++) {
        const u = (px + 0.5 - x) / (rx + bulge);
        if (Math.abs(u) > 1) continue;
        const k = Math.sqrt(1 - u * u);
        for (let py = Math.round(y0); py < Math.round(y1 + ry * k); py++) {
          const mid = 1 - Math.abs((py - (y0 + y1) / 2) / (h / 2 + 1));
          if (Math.abs(px + 0.5 - x) > rx + bulge * Math.max(0, mid)) continue;
          dot(b, px, py, ramp[u < -0.45 ? 5 : u < 0.35 ? 4 : u < 0.75 ? 3 : 2]);
        }
        if (band) for (const f of [0.22, 0.78]) { const by = Math.round(y0 + h * f + ry * k) - 1; dot(b, px, by, band[u < -0.3 ? 4 : 2]); dot(b, px, by + 1, band[1]); }
      }
      oval(b, x, y0, rx, ry, ramp[5]);
      if (top) oval(b, x, y0 + 0.4, rx - 1.4, ry - 1, top);
    }

    const barrel = (x, y) => sprite(x, y, 16, 22, (b) => {
      cylinder(b, x, y, 7, 15, C.wood, { band: C.iron, top: C.wood[4], bulge: 1.2 });
      box(b, x - 4, y - 18, 8, 1, C.wood[3]);
    }, { rim: false });

    const bucket = (x, y, content) => sprite(x, y, 14, 18, (b) => {
      cylinder(b, x, y, 6, 8, C.wood, { band: C.iron, top: C.water[2] });
      content(b, x, y - 11);
    }, { rim: false });
    const tails = (b, x, y) => {
      for (const [dx, dy] of [[-6, -5], [0, -7]]) art(b, x + dx, y + dy, ['D.....D', 'DD...DD', '.DlDlD.', '..lll..', '..LlL..', '..LlL..', '..LlL..'], M);
      box(b, x - 5, y + 1, 10, 1, C.water[5]);
    };

    const crabTub = (x, y) => sprite(x, y, 20, 16, (b) => {
      cylinder(b, x, y, 9, 6, C.wood, { band: C.iron, top: C.water[2] });
      put(b, 'crab', x - 8, y - 14); put(b, 'crab', x - 1, y - 12, true);
    }, { rim: false });

    const shrimpBox = (x, y) => crate(x, y, 18, 'shrimp', 4);

    const BURLAP = ['#4a2c3a', '#6e4a42', '#94704e', '#b8955e', '#d6ba78', '#ecd79a'].map(K.hex);
    function sackBody(b, x, y, grain, label) {
      const B = BURLAP;
      box(b, x - 5, y - 11, 10, 10, B[3]); box(b, x - 6, y - 8, 12, 7, B[3]); box(b, x - 5, y - 1, 10, 1, B[1]);
      box(b, x - 6, y - 8, 2, 7, B[4]); box(b, x + 3, y - 10, 3, 9, B[2]);
      box(b, x - 2, y - 11, 1, 4, B[2]); box(b, x + 1, y - 4, 1, 3, B[2]);
      // miệng bao cuộn mép, lộ hạt
      box(b, x - 6, y - 14, 12, 3, B[4]); box(b, x - 6, y - 14, 12, 1, B[5]); box(b, x - 6, y - 11, 12, 1, B[1]);
      box(b, x - 4, y - 15, 8, 2, grain); box(b, x - 2, y - 16, 4, 1, grain);
      box(b, x - 3, y - 8, 6, 5, B[5]); art(b, x - 2, y - 7, ['g..g', '.gg.', '.gg.'], { g: label });
    }
    const sack = (x, y, grain, label = C.green[3]) => sprite(x, y, 14, 18, (b) => sackBody(b, x, y, grain, label), { rim: false });

    // Chậu đất nung và cụm hoa
    const BLOOM = {
      tulip: ['.s.s..s.', 'sSssSssS', '.s.s..s.', '.d.d..d.', 'gddgddgd'],
      daisy: ['.w...w..', 'wywdwyw.', '.wd..wd.', 'ddwywdd.', 'dgdwdgdd'],
      lavender: ['.M..m.M.', 'mMm.MmMm', '.m.MmMm.', '.d.dm.d.', 'gdgdddgd'],
      sunflower: ['..yy....yy..', '.yYnYy.yYnYy', '.ynnny.ynnny', '..yy.d..yy..', '.gd..dg..d..', '..gddddddg..'],
      herb: ['..G..gG..', '.gGg.Ggg.', 'gGgdgGdGg', 'dggdggdgd', '.ddgddgd.'],
      rose: ['.rr..rr.', 'rhRr.Rhr', '.rq.grq.', 'gdgdgdgd'],
    };
    const bloom = (b, name, x, y) => art(b, x, y, BLOOM[name], { ...M, m: C.plum[3], M: C.plum[5], s: C.pink[3], S: C.pink[5] });
    const flowerPot = (x, y, name, glaze) => {
      const r = BLOOM[name], w = r[0].length;
      return sprite(x, y, w + 2, r.length + 9, (b) => {
        const ramp = glaze || C.brown;
        bloom(b, name, x - (w >> 1), y - 6 - r.length);
        box(b, x - 5, y - 7, 10, 2, ramp[5]); box(b, x - 4, y - 5, 8, 4, ramp[4]); box(b, x - 3, y - 1, 6, 1, ramp[2]);
        box(b, x + 2, y - 5, 2, 4, ramp[3]);
      }, { rim: false });
    };
    const herbBasket = (x, y, name) => sprite(x, y, 16, 16, (b) => {
      bloom(b, name, x - 4, y - 12);
      for (let j = 0; j < 7; j++) box(b, x - 7 + (j > 4 ? 1 : 0), y - 7 + j, 14 - (j > 4 ? 2 : 0), 1, j === 0 ? C.yellow[5] : C.yellow[j % 2 ? 2 : 3]);
      for (let i = x - 5; i < x + 6; i += 3) box(b, i, y - 6, 1, 5, C.yellow[1]);
    }, { rim: false });
    const vase = (x, y, ramp, tall) => sprite(x, y, 12, tall + 2, (b) => {
      const r = tall > 11 ? 5 : 4.5;
      oval(b, x, y - r, r, r, ramp[3]); oval(b, x - 1, y - r - 1, r - 1.4, r - 1.6, ramp[4]);
      box(b, x - 2, y - tall + 1, 4, tall - 2 * r + 2, ramp[3]); box(b, x - 3, y - tall, 6, 2, ramp[5]);
      box(b, x - r, y - r - 1, r * 2, 1, ramp[5]); box(b, x - 2, y - r - 3, 1, 2, C.cream[6]);
    }, { rim: false });

    // Cuộn vải nằm ngang: mặt trên, mặt trước và đầu cuộn
    const bolt = (x, y, ramp, w = 17) => sprite(x, y, w, 7, (b) => {
      const x0 = x - (w >> 1);
      box(b, x0, y - 6, w, 2, ramp[5]); box(b, x0, y - 4, w, 3, ramp[4]); box(b, x0, y - 1, w, 1, ramp[2]);
      box(b, x0 + 3, y - 6, 1, 6, ramp[3]); box(b, x0 + w - 4, y - 6, 1, 6, ramp[3]);
      oval(b, x0 + w - 1.5, y - 3, 2.2, 3, ramp[6]); box(b, x0 + w - 2, y - 4, 1, 2, ramp[2]);
    }, { rim: false });
    const carpetRoll = (x, y, ramp, alt) => sprite(x, y, 10, 28, (b) => {
      cylinder(b, x, y, 4, 21, ramp);
      for (const py of [y - 19, y - 9]) { box(b, x - 4, py, 8, 2, alt[5]); box(b, x - 4, py + 2, 8, 1, alt[3]); }
      oval(b, x, y - 23, 2.4, 1.2, ramp[1]);
    }, { rim: false });
    function rug(x, y) {
      const w = 34, h = 12, b = area(x - 19, y - h - 1, x + 19, y + 2);
      box(b, x - 17, y - h, w, h, C.plum[3]);
      box(b, x - 15, y - h + 2, w - 4, h - 4, C.yellow[4]);
      box(b, x - 13, y - h + 4, w - 8, h - 8, C.red[3]);
      for (let i = x - 10; i < x + 11; i += 7) art(b, i - 2, y - h + 4, ['.cc.', 'cLLc', 'cLLc', '.cc.'], M);
      for (let j = y - h; j < y; j += 2) { dot(b, x - 18, j, C.cream[4]); dot(b, x + 17, j, C.cream[4]); }
      return outline(b, 0.5);
    }

    const jarRow = (x, y) => sprite(x, y, 20, 9, (b) => {
      put(b, 'jam', x - 10, y - 6);
      art(b, x - 3, y - 6, ART.jam, { ...M, r: C.orange[2], R: C.orange[4], h: C.yellow[5], q: C.orange[1] });
      art(b, x + 4, y - 6, ART.jam, { ...M, r: C.plum[2], R: C.plum[3], h: C.plum[5], q: C.plum[1] });
    }, { rim: false });
    const cups = (x, y) => sprite(x, y, 16, 7, (b) => { put(b, 'cup', x - 8, y - 5); put(b, 'cup', x + 1, y - 5); }, { rim: false });
    const breadPile = (x, y) => sprite(x, y, 20, 12, (b) => {
      box(b, x - 10, y - 3, 20, 3, C.wood[4]); box(b, x - 10, y - 3, 20, 1, C.wood[6]);
      put(b, 'bread', x - 10, y - 7); put(b, 'bread', x + 1, y - 7); put(b, 'bun', x - 3, y - 10); put(b, 'bun', x - 8, y - 9);
    }, { rim: false });
    const baguettes = (x, y) => sprite(x, y, 12, 14, (b) => {
      for (const i of [-4, -1, 2]) put(b, 'baguette', x + i, y - 12 + (i === -1 ? -1 : 0));
      box(b, x - 5, y - 6, 10, 6, C.yellow[3]); box(b, x - 5, y - 6, 10, 1, C.yellow[5]); box(b, x - 5, y - 3, 10, 1, C.yellow[1]);
    }, { rim: false });
    const kettle = (x, y) => sprite(x, y, 14, 14, (b) => {
      const I = C.iron;
      box(b, x - 3, y - 6, 7, 6, I[3]); box(b, x - 4, y - 1, 9, 1, I[2]);
      box(b, x - 2, y - 8, 5, 2, I[2]);
      box(b, x - 3, y - 12, 7, 4, I[3]); box(b, x - 4, y - 13, 9, 1, I[4]);
      box(b, x - 2, y - 12, 2, 4, C.ice[2]); box(b, x - 2, y - 5, 2, 5, C.ice[2]);
      box(b, x, y - 15, 2, 2, C.wood[2]);
      box(b, x - 6, y - 12, 2, 2, I[4]);
      box(b, x + 4, y - 11, 3, 1, C.wood[2]); box(b, x + 6, y - 10, 1, 5, C.wood[2]); box(b, x + 4, y - 6, 2, 1, C.wood[2]);
    }, { rim: false });

    const iceTray = (x, y) => sprite(x, y, 28, 16, (b) => {
      // đống đá vụn gồ ghề, không đóng khung
      box(b, x - 13, y - 8, 26, 5, C.ice[3]);
      for (const [dx, dy, r] of [[-10, -8, 3.5], [-5, -10, 3], [1, -8, 3.5], [6, -9, 3], [11, -7, 3]]) { oval(b, x + dx, y + dy, r + 0.6, r * 0.8, C.ice[3]); box(b, x + dx - 2, y + dy - 2, 2, 1, C.ice[4]); }
      for (let i = x - 11; i < x + 11; i += 6) box(b, i, y - 5, 2, 1, C.ice[2]);
      put(b, 'fish', x - 13, y - 13); put(b, 'redfish', x + 1, y - 12); put(b, 'fish', x - 6, y - 8, true);
      box(b, x - 14, y - 3, 28, 3, C.blue[3]); box(b, x - 14, y - 3, 28, 1, C.blue[5]); box(b, x - 14, y - 1, 28, 1, C.blue[1]);
    }, { rim: false });

    const aframe = (x, y) => sprite(x, y, 16, 22, (b) => {
      box(b, x - 7, y - 19, 14, 16, C.wood[4]); box(b, x - 6, y - 18, 12, 13, [52, 58, 66]);
      box(b, x - 6, y - 3, 2, 3, C.wood[3]); box(b, x + 4, y - 3, 2, 3, C.wood[3]);
      art(b, x - 4, y - 16, ['.w.w....', '..w.....', 'cccccc..', 'ccccccc.', 'cccccc.c', '.cccccc.', '..cc....'], M);
      box(b, x - 4, y - 8, 8, 1, C.cream[3]);
    });

    // Đồ treo dưới mái, toạ độ (x, y) là điểm móc
    function hanging(x, y, kind) {
      const b = area(x - 9, y, x + 10, y + 22);
      if (kind === 'garlic') {
        box(b, x, y, 1, 3, C.yellow[2]);
        for (const [dx, dy] of [[-2, 2], [1, 4], [-2, 7], [1, 9]]) { box(b, x + dx, y + dy, 3, 3, C.cream[4]); dot(b, x + dx + 1, y + dy - 1, C.cream[3]); dot(b, x + dx, y + dy, C.cream[6]); }
      } else if (kind === 'chili') {
        box(b, x, y, 1, 3, C.yellow[2]);
        for (const [dx, dy] of [[-2, 2], [0, 4], [-3, 5], [1, 7], [-1, 8]]) { box(b, x + dx, y + dy, 2, 4, C.red[3]); dot(b, x + dx, y + dy, C.green[4]); dot(b, x + dx, y + dy + 1, C.red[5]); }
      } else if (kind === 'herbs') {
        box(b, x, y, 1, 3, C.yellow[3]);
        art(b, x - 4, y + 3, ['...yy...', '..ggGg..', '.gGgdgg.', 'gGdgGdgG', 'gdg.dg.d', '.d..g...'], M);
      } else if (kind === 'fish') {
        box(b, x, y, 1, 3, C.cream[3]);
        art(b, x - 3, y + 3, ['A.....A', '.AA.AA.', '..AAA..', '...a...', '..bAW..', '.bbAWW.', '.bbAWW.', '.bbAWW.', '..bAW..', '..bkW..', '...A...'],
          { A: C.stone[5], a: C.stone[4], b: C.blue[4], W: C.ice[4], k: C.stone[0] });
      } else if (kind === 'sign') {
        box(b, x - 5, y, 1, 4, C.iron[3]); box(b, x + 5, y, 1, 4, C.iron[3]);
        box(b, x - 8, y + 4, 17, 10, C.wood[3]); box(b, x - 7, y + 5, 15, 8, C.cream[5]);
        art(b, x - 4, y + 6, ['..uuuuu..', '.uyuyuyu.', 'uyyyyyyyu', 'uyyyyyyyu', '.uuuuuuu.'], M);
      } else if (kind === 'lantern' || kind === 'lantern2') {
        const ramp = kind === 'lantern' ? C.red : C.orange;
        box(b, x, y, 1, 3, C.iron[2]);
        box(b, x - 2, y + 3, 5, 1, C.wood[2]);
        oval(b, x + 0.5, y + 8, 4.2, 4.4, ramp[3]); oval(b, x, y + 7.5, 2.6, 3.4, ramp[5]); box(b, x - 1, y + 6, 2, 3, C.yellow[5]);
        box(b, x - 2, y + 12, 5, 1, C.wood[2]); box(b, x, y + 13, 1, 3, C.yellow[4]);
      } else if (kind === 'pot') {
        box(b, x - 3, y, 1, 6, C.yellow[2]); box(b, x + 3, y, 1, 6, C.yellow[2]);
        oval(b, x + 0.5, y + 10, 4.5, 4, C.blue[3]); box(b, x - 3, y + 6, 8, 2, C.blue[5]); box(b, x - 3, y + 10, 8, 1, C.cream[4]);
      }
      return outline(b, 0.55);
    }

    // Xe đẩy tay chở hàng
    const handcart = (x, y) => {
      const b = area(x - 30, y - 34, x + 30, y + 2);
      // tay cầm
      box(b, x + 14, y - 14, 14, 2, C.wood[5]); box(b, x + 14, y - 12, 14, 1, C.wood[2]); box(b, x + 26, y - 17, 3, 8, C.wood[3]);
      // hàng trên xe
      sackBody(b, x - 9, y - 13, C.yellow[4], C.red[3]);
      sackBody(b, x + 3, y - 12, C.wood[5], C.green[3]);
      put(b, 'pumpkin', x + 6, y - 22);
      put(b, 'cabbage', x - 4, y - 18);
      // thùng xe
      box(b, x - 18, y - 17, 34, 10, C.wood[3]); box(b, x - 18, y - 17, 34, 1, C.wood[6]); box(b, x - 18, y - 16, 34, 3, C.wood[4]);
      box(b, x - 18, y - 12, 34, 1, C.wood[1]); box(b, x - 18, y - 11, 34, 3, C.wood[4]);
      for (const px of [x - 18, x - 2, x + 14]) box(b, px, y - 18, 2, 11, C.wood[2]);
      // bánh
      const wx = x - 6, wy = y - 7;
      for (let py = wy - 8; py <= wy + 8; py++)
        for (let px = wx - 8; px <= wx + 8; px++) {
          const d = Math.hypot(px + 0.5 - wx, py + 0.5 - wy);
          if (d <= 7.6 && d > 5.2) dot(b, px, py, d > 6.6 ? C.iron[1] : py < wy - 2 ? C.wood[5] : C.wood[3]);
          else if (d <= 5.2) dot(b, px, py, C.wood[0]);
        }
      for (let a = 0; a < 6; a++) b.line(wx - 0.5, wy - 0.5, wx - 0.5 + Math.cos(a * 1.047 + 0.5) * 5, wy - 0.5 + Math.sin(a * 1.047 + 0.5) * 5, C.wood[4]);
      box(b, wx - 2, wy - 2, 3, 3, C.iron[4]);
      box(b, x + 9, y - 7, 3, 7, C.wood[2]);
      return outline(b);
    };

    // Cột gỗ có đèn lồng (cổng chợ)
    const pole = (x, y, h) => sprite(x, y, 10, h + 6, (b) => {
      box(b, x - 4, y - 3, 8, 3, C.stone[3]); box(b, x - 4, y - 3, 8, 1, C.stone[5]);
      box(b, x - 2, y - h, 4, h - 3, C.wood[3]); box(b, x - 2, y - h, 1, h - 3, C.wood[5]); box(b, x + 1, y - h, 1, h - 3, C.wood[2]);
      box(b, x - 3, y - h - 2, 6, 3, C.wood[4]); box(b, x - 1, y - h - 4, 2, 2, C.yellow[4]);
    }, { rim: false });

    return { thing, crate, barrel, bucket, tails, crabTub, shrimpBox, sack, flowerPot, herbBasket, vase, bolt, carpetRoll, rug,
      jarRow, cups, breadPile, baguettes, kettle, iceTray, aframe, hanging, handcart, pole };
  }
  if (typeof module !== 'undefined') module.exports = make;
  else root.MK_PROPS = make;
})(typeof globalThis !== 'undefined' ? globalThis : this);
