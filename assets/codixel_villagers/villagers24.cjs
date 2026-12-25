// Dân làng Trại Chẻo: nữ nhân vật chính 48x48 (heroine.cjs) + 10 NPC 24x24, vẽ hoàn toàn bằng code. Chạy được cả Node lẫn trình duyệt.
(function (root) {
  'use strict';
  const P = typeof require === 'function' && typeof module !== 'undefined' ? require(require('path').join(require('os').homedir(), '.claude/skills/codixel/core/pixel.js')) : root.P;
  const Hero = typeof require === 'function' && typeof module !== 'undefined' ? require('./heroine.cjs') : root.Heroine;
  const N = 24;
  const IDLE = 16;               // số khung một vòng thở (130ms/khung)
  const SPLIT = 18;              // từ hàng này trở xuống là chân, không nhún theo nhịp thở

  /* ---------- màu: [viền, tối ngả lạnh, giữa, sáng ngả ấm] ---------- */
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const turn = (h, to, max) => { const d = ((to - h + 540) % 360) - 180; return (h + Math.sign(d) * Math.min(Math.abs(d), max) + 360) % 360; };
  function ramp(hex, skin) {
    const [h, s, l] = P.toHsl(rgb(hex));
    if (skin) return [P.hsl(350, 0.36, 0.27), P.hsl(h - 7, s * 0.72, l * 0.82), rgb(hex), P.hsl(h + 8, s, l + (1 - l) * 0.3)];
    if (l > 0.8) return [P.hsl(250, 0.2, 0.34), P.hsl(228, 0.3, l - 0.15), rgb(hex), P.hsl(48, 0.6, Math.min(0.98, l + 0.09))];
    return [
      P.hsl(turn(h, 262, 42), Math.min(0.7, s * 0.85 + 0.08), Math.max(0.09, l * 0.4)),
      P.hsl(turn(h, 250, 18), Math.min(1, s * 0.98), l * 0.73),
      rgb(hex),
      P.hsl(turn(h, 52, 13), Math.min(1, s * 0.96), l + (1 - l) * 0.24),
    ];
  }
  const EYE = [44, 28, 56], GLINT = [255, 250, 232];

  /* ---------- lớp vẽ: mỗi ô là [vật liệu, nấc] ---------- */
  const layer = () => new Array(N * N).fill(null);
  const put = (L, x, y, m, t = 2) => { if (x >= 0 && y >= 0 && x < N && y < N) L[y * N + x] = [m, t]; };
  // chữ thường = màu giữa, CHỮ HOA = tối, 1..6 = sáng của vật liệu thứ n, # mắt, % má hồng, * ánh trắng
  function stamp(L, C, rows, x, y, bob = 0) {
    rows.forEach((r, j) => {
      const yy = y + j + (bob && y + j < SPLIT ? bob : 0);
      [...r].forEach((ch, i) => {
        if (ch === '.' || ch === ' ') return;
        if (ch === '#') put(L, x + i, yy, 'eye');
        else if (ch === '%') put(L, x + i, yy, 'cheek');
        else if (ch === '*') put(L, x + i, yy, 'glint');
        else if (ch >= '1' && ch <= '6') put(L, x + i, yy, Object.keys(C.mats)[ch - 1], 3);
        else put(L, x + i, yy, ch.toLowerCase(), ch === ch.toLowerCase() ? 2 : 1);
      });
    });
    return L;
  }

  // Tô một lớp lên buf: viền lấy màu tối nhất của chính vật liệu kề bên, mép trên đầu/vai sáng thêm một nấc.
  function paint(buf, L, C, { outline = true, rim = true } = {}) {
    const at = (x, y) => (x >= 0 && y >= 0 && x < N && y < N ? L[y * N + x] : null);
    const colOf = (m, t) => (m === 'eye' ? EYE : m === 'glint' ? GLINT : m === 'cheek' ? C.cheek : C.ramps[m][t]);
    if (outline) {
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        if (at(x, y)) continue;
        const near = [at(x, y + 1), at(x - 1, y), at(x + 1, y), at(x, y - 1)].find(c => c && C.ramps[c[0]]);
        if (near) buf.pset(x, y, P.col(C.ramps[near[0]][0]));
      }
    }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const c = at(x, y);
      if (!c) continue;
      let [m, t] = c;
      if (rim && C.ramps[m] && m !== 's' && y < 17 && !at(x, y - 1)) t = Math.min(3, t + 1);
      buf.pset(x, y, P.col(colOf(m, t)));
    }
  }

  const blend = (buf, x, y, col, a) => {
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const under = buf.get(x, y);
    if (!(under >>> 24)) { buf.pset(x, y, ((((a * 255) | 0) << 24) | (P.col(col) & 0xffffff)) >>> 0); return; }
    buf.pset(x, y, P.col(P.mix(P.unpack(under), col, a)));
  };
  const dot = (buf, x, y, col) => { if (x >= 0 && y >= 0 && x < N && y < N) buf.pset(x, y, P.col(col)); };
  const glow = (buf, cx, cy, r, col, a) => {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= r) blend(buf, x, y, col, d <= r * 0.55 ? a : a * 0.5);
    }
  };
  const steam = (buf, x, y, f) => {
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 4) % 8) / 8;
      const yy = Math.round(y - u * 5), xx = x + [0, 1, 1, 0, 0, -1, -1, 0][(f + k * 4) % 8];
      blend(buf, xx, yy, [240, 244, 255], 0.85 * (1 - u));
      blend(buf, xx, yy - 1, [240, 244, 255], 0.5 * (1 - u));
    }
  };

  /* =================================================================== *
   *  11 nhân vật. draw(f, bob) trả về { layers: [[lớp, tuỳ chọn]], fx }  *
   *  Thân đặt tại x=4 (rộng 16), tâm nằm giữa cột 11 và 12.             *
   * =================================================================== */
  const CAST = [];
  const add = def => {
    def.ramps = Object.fromEntries(Object.entries(def.mats).map(([k, v]) => [k, ramp(v, k === 's')]));
    def.cheek = P.mix(def.ramps.s[2], [232, 82, 96], 0.45);
    CAST.push(def);
  };

  /* ---- Nữ nhân vật chính: vẽ riêng ở 48x48 trong heroine.cjs ---- */
  CAST.push({ id: 'farmer', name: 'Nông dân', role: 'Nhân vật chính (nữ)', phase: 0, size: Hero.N, idle: Hero.idle });

  /* ---- Chủ quán cà phê ---- */
  add({
    id: 'barista', name: 'Cô Mơ', role: 'Chủ quán cà phê', phase: 3,
    mats: { s: '#f6c49a', h: '#8c3f2e', c: '#f0e6d2', g: '#5f7f45', m: '#b9c2cf', b: '#4a3340' },
    draw(f, bob) {
      const sw = [0, 0, 0, 1, 1, 1, 0, 0][(f + 2) % 8];
      const pony = stamp(layer(), this, sw
        ? ['.hhh..', 'hhhhh.', '.cchhh', '...hhh', '....hh', '....Hh', '.....H']
        : ['.hhh..', 'hhhhh.', '.cchh.', '...hhh', '...hhh', '...Hh.', '...H..'], 12, 1 + bob);
      const body = stamp(layer(), this, [
        '.....hhhhhh.....',
        '....hhhhhhhh....',
        '...hhhhhhhhhh...',
        '...hhhhhhsshh...',
        '...hhssssssshh..',
        '...hs#ssss#sh...',
        '...hs#ssss#sh...',
        '....%ssSSss%....',
        '.....cssssc.....',
        '....ccgccgcc....',
        '...cccggggccc...',
        '..ccCggggggCcc..',
        '..ssCgGGGGgCss..',
        '....gggggggg....',
        '...gggggggggg...',
        '....bbb..bbb....',
        '....bbb..bbb....',
        '...bbbb..bbbb...',
      ], 4, 4, bob);
      const tray = stamp(layer(), this, [
        '.cccc...',
        '.bbbbc..',
        '.cccCc..',
        '.cccc...',
        'mmmmmmm.',
        '...ss...',
      ], 15, 11 + bob);
      return { layers: [[pony], [body], [tray]], fx: buf => steam(buf, 17, 10 + bob, f) };
    },
  });

  /* ---- Thợ rèn ---- */
  add({
    id: 'smith', name: 'Anh Sắt', role: 'Thợ rèn', phase: 7,
    mats: { s: '#d9935f', h: '#3b3446', r: '#9c3b2e', l: '#7a4a2a', t: '#565566', m: '#9aa6b8' },
    draw(f, bob) {
      const body = stamp(layer(), this, [
        '....rrrrrrrr....',
        '...rrrrrrrrrr...',
        '...rrrrrrrrrrrr.',
        '...hsssssssshRr.',
        '...hHHsssSHHh.R.',
        '...hs#ssss#sh...',
        '...hsssSSsssh...',
        '...hhhhsshhhh...',
        '....hhhhhhhh....',
        '.sstlhhhhhhltss.',
        'sssslllllllLssss',
        'sssSlllllllLSsss',
        'ssS.llLLLLll.Sss',
        'ss..llllllll..ss',
        '....llllllll....',
        '....ttt..ttt....',
        '....ttt..ttt....',
        '...hhhh..hhhh...',
      ], 4, 4, bob);
      const up = f % IDLE >= 10 && f % IDLE < 13 ? 1 : 0;
      const hammer = stamp(layer(), this, [
        'mmmmm',
        'mmmmm',
        'MMMMM',
        '..l..',
        '..l..',
        '..l..',
        '.ss..',
        '.ss..',
        '..l..',
      ], 18, 8 + bob - up);
      return {
        layers: [[body], [hammer]],
        fx: buf => {
          const k = f % IDLE - 13;
          if (k >= 0 && k < 3) [[-1, -1], [5, -1], [2, -2]].forEach(([dx, dy], i) =>
            dot(buf, 18 + dx + (i === 0 ? -k : i === 1 ? k : 0), 8 + dy - (i === 2 ? k : 0), k < 2 ? [255, 222, 110] : [240, 130, 40]));
        },
      };
    },
  });

  /* ---- Người bán hạt giống ---- */
  add({
    id: 'seeds', name: 'Dì Thóc', role: 'Bán hạt giống', phase: 11,
    mats: { s: '#eeb184', o: '#e07b28', u: '#d9a93f', t: '#a4713f', g: '#6da83a', h: '#5a3428' },
    draw(f, bob) {
      const body = stamp(layer(), this, [
        '.......oo.......',
        '.....oooooo.....',
        '....oooooooo....',
        '...oooooooooo...',
        '...ooOOOOOOoo...',
        '..ooOhhhhhhOoo..',
        '..ooOs#ss#sOoo..',
        '..ooOs#ss#sOoo..',
        '..ooO%sSSs%Ooo..',
        '.oooooOOOOooooo.',
        '.oootuuuuuuoooo.',
        'ooooutuuuuuuoooo',
        'oooOuutuuuuuOooo',
        'ooOsuuutuuuusOoo',
        'ooO.uuuutuuu.Ooo',
        'oOO.uuuuuuuu.OOo',
        '....uuuuuuuu....',
        '....hhh..hhh....',
        '...hhhh..hhhh...',
      ], 4, 3, bob);
      const sw = [0, 0, 0, 0, 1, 1, 1, 1][f % 8];
      const bag = stamp(layer(), this, [
        sw ? '...g.g..' : '..g...g.',
        sw ? '...ggg..' : '..gg.gg.',
        '...ggg..',
        'tttttttt',
        'TTTTTTTT',
        'ttt44ttt',
        'tttttttt',
        '.tttttt.',
      ], 13, 11 + bob);
      return { layers: [[body], [bag]] };
    },
  });

  /* ---- Ngư dân ---- */
  add({
    id: 'fisher', name: 'Chú Lưới', role: 'Ngư dân', phase: 5,
    mats: { s: '#e3a577', y: '#f0c52e', n: '#2d4f86', h: '#8a5a3a', t: '#b59a4a', r: '#d8423a' },
    draw(f, bob) {
      const body = stamp(layer(), this, [
        '.......22.......',
        '.....nnnnnn.....',
        '....nnnnnnnn....',
        '...nnnnnnnnnn...',
        '...NNNNNNNNNN...',
        '...hssssssssh...',
        '...hs#ssss#sh...',
        '...hs#ssss#sh...',
        '...h%ssSSss%h...',
        '....hhhsshhh....',
        '...yyyyhhyyyy...',
        '..yyyyyYyyyyyy..',
        '..yYyyyY3yyyYy..',
        '..yYyyyYyyyyYy..',
        '..ssyyyY3yyyss..',
        '...yyyyYyyyyyy..',
        '...YYYYYYYYYY...',
        '....nnn..nnn....',
        '...NNNN..NNNN...',
      ], 4, 3, bob);
      const bend = [0, 0, 0, 0, 1, 1, 1, 0][f % 8];
      const rod = layer();
      const pts = [[17, 18], [17, 17], [18, 16], [18, 15], [18, 14], [19, 13], [19, 12], [19, 11], [20, 10], [20, 9], [20, 8], [20, 7], [21, 6], [21, 5], [21, 4], [21, 3 + bend], [22, 2 + bend]];
      pts.forEach(([x, y], i) => put(rod, x, y + (y < SPLIT ? bob : 0), 't', i % 4 === 3 ? 1 : 2));
      return {
        layers: [[body], [rod, { rim: false }]],
        fx: buf => {
          const sx = [0, 0, -1, -1, 0, 0, 1, 1][f % 8] * 0.5;
          const bx = Math.round(21.6 + sx);
          for (let y = 3 + bend + bob; y < 12; y++) blend(buf, y < 7 ? 22 : bx, y, [225, 236, 255], 0.45);
          dot(buf, bx, 12, [216, 66, 58]); dot(buf, bx, 13, [246, 240, 226]);
        },
      };
    },
  });

  /* ---- Thợ mộc ---- */
  add({
    id: 'carpenter', name: 'Bác Mộc', role: 'Thợ mộc', phase: 13,
    mats: { s: '#e6a676', r: '#b5533a', b: '#8c6036', t: '#4f6478', g: '#b4b6c0', c: '#d6b16a' },
    draw(f, bob) {
      const body = stamp(layer(), this, [
        '....bbbbbbb.....',
        '...bbbbbbbbbb...',
        '...BBBBBBBBBBbb.',
        '...ggsssssssg...',
        '...gsggsssggg...',
        '...ss#ssss#ss...',
        '...ss#sSSs#ss...',
        '....gggggggg....',
        '.....gsSSsg.....',
        '...rrrcsscrrr...',
        '..rrRrrccrrRrr..',
        '..rrRrrRrrrRrr..',
        '..ssrrrRrrrrss..',
        '..ssbbbccbbbss..',
        '....tttttttt....',
        '....ttt..ttt....',
        '....ttt..ttt....',
        '...bbbb..bbbb...',
      ], 4, 4, bob);
      const axe = stamp(layer(), this, [
        'gg....',
        'ggg.bb',
        '2ggggb',
        '2ggggb',
        'Gg...b',
        'G....b',
        '....bb',
        '....b.',
        '....bs',
        '....ss',
        '....b.',
      ], 1, 6 + bob);
      const tools = stamp(layer(), this, ['c', 'c', 'c'], 15, 18);
      const k = f % IDLE;
      return {
        layers: [[body], [tools, { rim: false }], [axe]],
        fx: buf => { if (k >= 2 && k < 5) dot(buf, 1 + (k - 2), 8 + bob - (k === 4 ? 0 : 0), GLINT); },
      };
    },
  });

  /* ---- Thầy thuốc ---- */
  add({
    id: 'herbalist', name: 'Thầy Lá', role: 'Thầy thuốc', phase: 9,
    mats: { s: '#f5c59c', j: '#2fa68c', c: '#f1e7c9', h: '#2f2a46', b: '#b98a3c', p: '#e266c8' },
    draw(f, bob) {
      const body = stamp(layer(), this, [
        '......hhhh......',
        '......hhhh.b....',
        '....hhhbbbhh....',
        '...hhhhhhhhhh...',
        '...hhhhhhsshh...',
        '..hhssssssssshh.',
        '..hhshhsshhshh..',
        '..hhh*#hh#*hhh..',
        '..hhshhsshhshh..',
        '..hh%ssSSss%hh..',
        '..hh..ssss..hh..',
        '..hhjjcsscjjhh..',
        '...hjjjccjjjh...',
        '...jjjjjcjjjj...',
        '..jjJjjjcjjJjj..',
        '..ssjjjjcjjjss..',
        '....jjjjcjjj....',
        '....jjjccjjj....',
        '....jjccccjj....',
        '....jcc..ccj....',
        '.....bb..bb.....',
      ], 4, 1, bob).slice();
      const satchel = stamp(layer(), this, ['.jj.', 'Jjjj', 'bbbb', 'bBBb', 'bbbb'], 15, 13 + bob);
      const potion = stamp(layer(), this, [
        '.bb.',
        '.cc.',
        'pppp',
        'p66p',
        'PppP',
      ], 4, 13 + bob);
      const pulse = [0.12, 0.18, 0.26, 0.34, 0.4, 0.34, 0.26, 0.18][f % 8];
      return {
        layers: [[body], [satchel], [potion]],
        fx: buf => {
          glow(buf, 5.5, 16 + bob, 3.6, [255, 150, 235], pulse);
          const u = f % 8;
          if (u < 5) blend(buf, 4 + (u % 2), 12 + bob - u, [255, 190, 244], 0.9 - u * 0.15);
        },
      };
    },
  });

  /* ---- Cụ trưởng làng ---- */
  add({
    id: 'elder', name: 'Cụ Đa', role: 'Trưởng làng', phase: 2,
    mats: { s: '#e2a882', p: '#6c3d8e', y: '#d9a441', w: '#e8e6ee', b: '#7d4f2e', r: '#c93f5c' },
    draw(f, bob) {
      const body = stamp(layer(), this, [
        '................',
        '................',
        '...ppp..........',
        '..pppppp........',
        '.ppppPPwwwww....',
        'pppPPpwssssssww.',
        'ppPppwwsssssssw.',
        'ppPppwwWWssWWww.',
        'pPpppPws#ss#sww.',
        'pPppPpw%swws%w..',
        'pPppPppwwsswww..',
        'pppPPpppwwwwpp..',
        '.ppPPpppyywypp..',
        '..pPPpppppyppp..',
        '.yyyyyyyyyyyyy..',
        '....bb....bb....',
      ], 4, 6, bob);
      const tap = f % IDLE >= 6 && f % IDLE < 9 ? 1 : 0;
      const cane = stamp(layer(), this, [
        '.bbb',
        '.bbB',
        '..b.',
        '..b.',
        '.sss',
        '..b.',
        '..b.',
        '..b.',
        '..b.',
        '..B.',
      ], 18, 12 - tap);
      return {
        layers: [[body], [cane, { rim: false }]],
        fx: buf => {
          const u = (f % IDLE) / IDLE, x = Math.round(3 + Math.sin(u * 6.283) * 1.5), y = Math.round(6 + Math.cos(u * 12.566) * 1.2);
          glow(buf, x, y, 1, [255, 232, 130], 0.35); dot(buf, x, y, [255, 244, 170]);
        },
      };
    },
  });

  /* ---- Em bé ---- */
  add({
    id: 'kid', name: 'Bé Nấm', role: 'Trẻ trong làng', phase: 6,
    mats: { s: '#f8c8a0', h: '#b4622a', y: '#f7cf3c', a: '#46b4d8', r: '#e8527a', w: '#f2f0f4' },
    draw(f, bob) {
      const hop = f % IDLE >= 8 && f % IDLE < 11 ? 1 : 0;
      const body = stamp(layer(), this, [
        hop ? '.....h....h.....' : '.......h..h.....',
        '....h.hhhhhh....',
        '...hhhhhhhhhhh..',
        '...hhhhhhhhhhhh.',
        '..hhhhsshhsshh..',
        '...hs#ssss#shh..',
        '...hs#ssss#sh...',
        '....%ssrrss%....',
        '.....yyyyyy.....',
        '....yyy66yyy....',
        '...syyyyyyyys...',
        '...s.yyyyyy.s...',
        '.....aaaaaa.....',
        '.....aaA.Aaa....',
        '.....ss...ss....',
        '.....ss...ss....',
        '....rrr...rrr...',
      ], 4, 5, bob);
      const stick = stamp(layer(), this, ['...H', '..H.', '..H.', '.H..', '.H..', 'H...'], 17, 11 + bob);
      const spin = stamp(layer(), this, f % 4 < 2
        ? ['..rr.', 'a.r..', 'aa2yy', '..w.y', '.ww..']
        : ['rr.yy', '.r.y.', '..2..', '.a.w.', 'aa.ww'], 18, 7 + bob);
      return { layers: [[body], [stick, { rim: false }], [spin, { rim: false }]] };
    },
  });

  /* ---- Thợ làm bánh ---- */
  add({
    id: 'baker', name: 'Chị Bột', role: 'Thợ làm bánh', phase: 14,
    mats: { s: '#f7c6a0', w: '#eef0f6', c: '#ecd9ac', h: '#6e3f2c', t: '#cf8a32', r: '#b4586a' },
    draw(f, bob) {
      const body = stamp(layer(), this, [
        '.....wwwww......',
        '...wwwwwwwww....',
        '..wwwwwwwwwwww..',
        '..wwWwwwwwWwww..',
        '...wwWwwwwWww...',
        '....wwwwwwww....',
        '....WWWWWWWW....',
        '...hhhhhhhhhh...',
        '...hssssssssh...',
        '...hs#ssss#sh...',
        '...ss#ssss#ss...',
        '...%%ssSSss%%...',
        '.....ssssss.....',
        '...rrcssssccrr..',
        '..rrrcccccccrrr.',
        '..rrcccccccccrr.',
        '..sscccCCCCccss.',
        '...cccccccccc...',
        '....rrr..rrr....',
        '....rrr..rrr....',
        '...hhhh..hhhh...',
      ], 4, 1, bob);
      const bread = stamp(layer(), this, [
        '......tt.',
        '.....t5tt',
        '....ttttT',
        '...t5tT..',
        '..ttttT..',
        '.t5tT....',
        'ttssT....',
        '.TssT....',
      ], 13, 9 + bob);
      return { layers: [[body], [bread]], fx: buf => steam(buf, 20, 7 + bob, f + 3) };
    },
  });

  /* ---- Lính gác ---- */
  add({
    id: 'guard', name: 'Cậu Canh', role: 'Lính gác', phase: 4,
    mats: { s: '#e9ad80', m: '#a6b0c4', n: '#3b4f8c', b: '#77492e', a: '#f5a62c', r: '#b8343c' },
    draw(f, bob) {
      const fl = [0, 1, 0, 0, 1, 1, 0, 1][f % 8];
      const cape = stamp(layer(), this, [
        '.....nnnnnnnnnn.....',
        '...nnnnnnnnnnnnnn...',
        '..nnnnnnnnnnnnnnnn..',
        '.nnnnnnnnnnnnnnnnnn.',
        '.nnnnnnnnnnnnnnnnnn.',
        'nnnnNNNNNNNNNNNNnnnn',
        'nnnnNNNNNNNNNNNNnnnn',
        fl ? '.mmm.NNN....NNN.mmm.' : 'mmm..NNN....NNN..mmm',
      ], 2, 12, bob);
      const body = stamp(layer(), this, [
        '.......rr.......',
        '.......rr.......',
        '.....mmmmmm.....',
        '....mm2mmmmm....',
        '...mmmmmmmmmm...',
        '...MMMMMMMMMM...',
        '...MssssssssM...',
        '...ms#ssss#sm...',
        '...ms#ssss#sm...',
        '...m%ssSSss%m...',
        '.....ssssss.....',
        '..nnnnnaannnnn..',
        '.nnnnnnmmnnnnnn.',
        '.nnnnmmmmmmnnnn.',
        '...MbbbaabbbM...',
        '...ssmmMMmmss...',
        '....bbb..bbb....',
        '....bbb..bbb....',
        '....BBB..BBB....',
        '...BBBB..BBBB...',
      ], 4, 2, bob);
      const sword = stamp(layer(), this, [
        '.2..',
        '.2m.',
        '.2m.',
        '.2m.',
        '.2m.',
        '.2m.',
        'aaaa',
        '.ss.',
        '.a..',
      ], 3, 9 + bob);
      const lantern = stamp(layer(), this, [
        '.bb.',
        'b..b',
        'bbbb',
        'ba6b',
        'baab',
        'bbbb',
      ], 15, 15 + bob);
      const pulse = [0.22, 0.3, 0.24, 0.34, 0.26, 0.2, 0.3, 0.24][f % 8];
      return {
        layers: [[cape], [body], [sword, { rim: false }], [lantern, { rim: false }]],
        fx: buf => { glow(buf, 16.5, 18.5 + bob, 4.2, [255, 196, 90], pulse); if (fl) dot(buf, 16, 18 + bob, [255, 246, 190]); },
      };
    },
  });

  /* ---------- một khung đứng thở ---------- */
  function idle(C, f) {
    if (C.idle) return C.idle(f);
    const k = ((f + C.phase) % IDLE + IDLE) % IDLE;
    const bob = k >= IDLE / 2 ? 1 : 0;
    const buf = new P.Buf(N, N);
    const d = C.draw(k, bob);
    d.layers.forEach(([L, o]) => paint(buf, L, C, o));
    if (d.fx) d.fx(buf);
    return buf;
  }

  /* ---------- nền và bóng ---------- */
  function background(kind, seed) {
    const buf = new P.Buf(N, N), R = P.rng(seed * 97 + 5);
    if (kind === 'grass') {
      buf.clear([62, 116, 60]);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const v = P.noise(x * 0.16 + seed * 7, y * 0.16, 3);
        if (v > 0.62) buf.pset(x, y, P.col([72, 130, 62])); else if (v < 0.36) buf.pset(x, y, P.col([52, 102, 60]));
      }
      for (let i = 0; i < 9; i++) {
        const x = 1 + Math.floor(R() * 21), y = 2 + Math.floor(R() * 20);
        [[0, 0], [2, 0], [1, 1]].forEach(([a, b]) => buf.pset(x + a, y + b, P.col([98, 156, 66])));
        buf.pset(x + 1, y + 2, P.col([44, 88, 56]));
      }
      if (seed % 2) buf.pset(seed % 4 === 1 ? 2 : 21, 5, P.col([190, 186, 96]));
    } else if (kind === 'brick') {
      buf.clear([112, 86, 88]);
      for (let row = 0; row < 6; row++) {
        const off = row % 2 ? 4 : 0;
        for (let col = -1; col < 4; col++) {
          const x = col * 8 + off, y = row * 4, v = P.hash(col + seed * 3, row, 11);
          const base = v < 0.33 ? [146, 112, 100] : v < 0.66 ? [140, 106, 98] : [152, 118, 104];
          buf.rect(x, y, x + 7, y + 3, base);
          buf.rect(x, y, x + 7, y + 1, P.mix(base, [220, 184, 146], 0.2));
          buf.pset(x + 6, y + 2, P.col(P.mix(base, [70, 44, 74], 0.4)));
        }
      }
    } else {
      buf.clear([36, 34, 52]);
      for (let i = 0; i < 5; i++) buf.pset(Math.floor(R() * N), Math.floor(R() * N), P.col([52, 50, 72]));
    }
    return buf;
  }
  function shadow(buf, a = 0.5) {
    const big = buf.w > N, cx = big ? 23.5 : 11.5, cy = big ? 45.6 : 21.9, rx = big ? 14 : 7, ry = big ? 2.6 : 1.6;
    for (let y = 0; y < buf.h; y++) for (let x = 0; x < buf.w; x++) {
      if (Math.hypot((x - cx) / rx, (y - cy) / ry) > 1) continue;
      buf.pset(x, y, P.col(P.mix(P.unpack(buf.get(x, y)), [14, 12, 34], a)));
    }
  }
  // nền luôn là ô 24x24; nhân vật 48x48 thì nền phóng đôi để hạt nền cùng cỡ giữa các thẻ
  function scene(bg, sprite, seed) {
    let base = background(bg, seed);
    if (sprite.w > N) base = base.scaled(sprite.w / N);
    shadow(base);
    for (let i = 0; i < base.px.length; i++) {
      const c = sprite.px[i], a = c >>> 24;
      if (a) base.px[i] = a === 255 ? c : P.col(P.mix(P.unpack(base.px[i]), P.unpack(c), a / 255));
    }
    return base;
  }

  const api = { N, IDLE, RUN: Hero.RUN, CAST, idle, run: Hero.run, background, shadow, scene };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Villagers = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
