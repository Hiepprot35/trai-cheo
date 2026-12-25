// Ráp khu chợ: đặt từng sprite (layer, độ sâu, bóng) và vẽ một khung tại thời điểm t.
// Mọi chuyển động lặp lại sau LOOP giây.
(function (root) {
  function make(P, mods) {
    const K = mods.kit(P);
    const { C, area, dot, box, blend, blit } = K;
    const ground = mods.ground(P, K), S = mods.stalls(P, K), G = mods.props(P, K), N = mods.npcs(P, K);
    const W = 320, H = 240, FPS = 8, LOOP = 24;
    const TAU = Math.PI * 2;
    const wave = (t, period, phase = 0) => Math.sin(TAU * (t / period) + phase);

    function create(opts = {}) {
      const items = [], shadows = [], lift = opts.lift || 0;
      let group = 'back';
      // item: {name, layer, depth, draw(fb, t, fx)}
      const add = (name, layer, depth, sprite, extra) => items.push({ name, layer, group, depth, sprite, draw: extra || ((fb) => blit(fb, sprite)) });
      const anim = (name, layer, depth, draw) => items.push({ name, layer, group, depth, draw });
      const shade = (layer, kind, a) => shadows.push({ layer, kind, group, owner: items.length ? items[items.length - 1].name : null, ...a });
      const oshade = (layer, cx, cy, rx, ry, a = 0.34) => shade(layer, 'oval', { cx, cy, rx, ry, a });

      add('north_edge', 'stalls', 20, S.northEdge());
      shade('stalls', 'awning', { x0: 0, x1: 320, y0: 28, y1: 32, a: 0.3 });

      // ---------- quầy ----------
      const STALLS = [
        { id: 'produce', cx: 54, base: 86, main: C.red, alt: C.cream, shape: 'flat', hem: 'round', cloth: C.green, icon: 'carrot' },
        { id: 'bakery', cx: 158, base: 82, main: C.brown, alt: C.yellow, shape: 'arch', hem: 'round', cloth: C.brown, icon: 'bread', cart: true },
        { id: 'fish', cx: 264, base: 89, main: C.blue, alt: C.cream, shape: 'flat', hem: 'wave', cloth: C.blue, icon: 'fish' },
        { id: 'flower', cx: 54, base: 190, main: C.green, alt: C.cream, shape: 'flat', hem: 'point', cloth: C.pink, icon: 'flower' },
        { id: 'craft', cx: 266, base: 192, main: C.plum, alt: C.cream, shape: 'peak', hem: 'point', cloth: C.plum, icon: 'yarn' },
      ];
      for (const s of STALLS) {
        s.lift = lift;
        group = s.id;
        const { cx, base, id } = s;
        add(id + '_back', 'stalls', base - 16, S.back(s));
        add(id + '_counter', 'stalls', base, s.cart ? S.cartCounter(s) : S.counter(s));
        const canopy = S.canopy(s), val = S.valance(s);
        add(id + '_canopy', 'stalls', base + 0.6, canopy);
        // mép mái lượn theo gió: từng cột dịch xuống tối đa 1 px theo một làn sóng chạy
        anim(id + '_valance', 'stalls', base + 0.7, (fb, t, fx) => {
          for (let x = 0; x < val.w; x++) {
            const d = fx && wave(t, 2, -x * 0.16 + cx) > 0.55 ? 1 : 0;
            for (let y = 0; y < val.h; y++) {
              const c = val.px[y * val.w + x];
              if (!(c >>> 24)) continue;
              fb.pset(val.ox + x, val.oy + y + d, c);
              if (d && y === 1) fb.pset(val.ox + x, val.oy + y, c);
            }
          }
        });
        if (s.shape === 'peak') add(id + '_pennant', 'stalls', base + 0.65, S.pennant(s));
        shade('stalls', 'awning', { owner: id + '_counter', x0: cx - 36, x1: cx + 47, y0: base - 9, y1: base + 8, a: 0.34 });
      }
      const at = id => STALLS.find(s => s.id === id);

      // ---------- hàng hoá ----------
      const goods = (s, name, spr, order = 1) => add(name, 'props', s.base + order * 0.01, spr);
      const onTop = (s, name, dx, spr, dy = 0) => goods(s, name, spr, 1 + Math.abs(dy) * 0.1);
      const floor = (name, spr, y, x, rx) => { add(name, 'props', y, spr); if (rx) oshade('props', x + 1.5, y - 0.5, rx, Math.max(2.5, rx * 0.34)); };
      const hang = (s, name, dx, dy, kind, inFront) => add(name, 'props', inFront ? s.base + 0.8 : s.base - 15, G.hanging(s.cx + dx, s.base + dy - lift, kind));

      { group = 'produce'; // nông sản
        const s = at('produce'), { cx, base } = s;
        goods(s, 'tomato_crate', G.crate(cx - 25, base - 11, 21, 'tomato', 6));
        goods(s, 'cabbage_crate', G.crate(cx + 24, base - 11, 20, 'cabbage', 7));
        floor('pumpkin_crate', G.crate(cx - 27, base + 9, 24, 'pumpkin', 11, 1), base + 9, cx - 27, 13);
        floor('carrot_crate', G.crate(cx + 22, base + 8, 18, 'carrot', 4), base + 8, cx + 22, 11);
        floor('seed_sack_a', G.sack(cx - 45, base + 8, C.yellow[4]), base + 8, cx - 45, 8);
        floor('pumpkin_loose', G.thing('pumpkin', cx - 8, base + 11), base + 11, cx - 8, 6);
        hang(s, 'garlic', -26, -40, 'garlic'); hang(s, 'chili', 27, -40, 'chili'); hang(s, 'garlic_b', 16, -40, 'garlic');
      }
      { group = 'bakery'; // bánh và cà phê
        const s = at('bakery'), { cx, base } = s;
        goods(s, 'bread_pile', G.breadPile(cx - 26, base - 13));
        goods(s, 'baguettes', G.baguettes(cx - 11, base - 14));
        goods(s, 'jam_jars', G.jarRow(cx + 14, base - 16), 0.9);
        goods(s, 'cups', G.cups(cx + 12, base - 11), 1.2);
        goods(s, 'kettle', G.kettle(cx + 30, base - 14), 1.3);
        hang(s, 'bread_sign', -25, -40, 'sign');
        floor('chalk_sign', G.aframe(cx - 46, base + 13), base + 13, cx - 46, 8);
        floor('flour_sack', G.sack(cx + 44, base + 10, C.cream[6], C.brown[4]), base + 10, cx + 44, 8);
      }
      { group = 'fish'; // cá và hải sản
        const s = at('fish'), { cx, base } = s;
        goods(s, 'ice_tray_l', G.iceTray(cx - 22, base - 12));
        goods(s, 'ice_tray_r', G.iceTray(cx + 22, base - 12));
        floor('fish_bucket', G.bucket(cx - 31, base + 9, G.tails), base + 9, cx - 31, 8);
        floor('crab_tub', G.crabTub(cx + 27, base + 9), base + 9, cx + 27, 11);
        floor('shrimp_box', G.shrimpBox(cx - 11, base + 10), base + 10, cx - 11, 11);
        hang(s, 'hung_fish_a', -22, -42, 'fish'); hang(s, 'hung_fish_b', 23, -42, 'fish');
      }
      { group = 'flower'; // hoa và thảo dược
        const s = at('flower'), { cx, base } = s;
        goods(s, 'pot_tulip', G.flowerPot(cx - 27, base - 12, 'tulip'));
        goods(s, 'pot_lavender', G.flowerPot(cx - 16, base - 11, 'lavender', C.blue), 1.1);
        goods(s, 'pot_daisy', G.flowerPot(cx + 17, base - 11, 'daisy', C.cream), 1.1);
        goods(s, 'pot_rose', G.flowerPot(cx + 29, base - 12, 'rose'));
        floor('pot_sunflower', G.flowerPot(cx - 33, base + 9, 'sunflower'), base + 9, cx - 33, 8);
        floor('herb_basket_a', G.herbBasket(cx - 17, base + 10, 'herb'), base + 10, cx - 17, 9);
        floor('herb_basket_b', G.herbBasket(cx + 18, base + 9, 'daisy'), base + 9, cx + 18, 9);
        floor('vase_blue', G.vase(cx + 31, base + 10, C.blue, 14), base + 10, cx + 31, 7);
        floor('vase_clay', G.vase(cx + 40, base + 7, C.brown, 11), base + 7, cx + 40, 6);
        hang(s, 'dry_herbs_a', -27, -40, 'herbs'); hang(s, 'dry_herbs_b', 26, -40, 'herbs'); hang(s, 'dry_herbs_c', 15, -40, 'herbs');
      }
      { group = 'craft'; // vải và đồ thủ công
        const s = at('craft'), { cx, base } = s;
        goods(s, 'bolt_red', G.bolt(cx - 24, base - 12, C.red));
        goods(s, 'bolt_blue', G.bolt(cx - 23, base - 17, C.blue), 1.2);
        goods(s, 'bolt_yellow', G.bolt(cx + 22, base - 12, C.yellow));
        goods(s, 'bolt_green', G.bolt(cx + 23, base - 17, C.green), 1.2);
        add('rug', 'props', base + 1, G.rug(cx - 2, base + 14));
        floor('carpet_roll_a', G.carpetRoll(cx + 33, base + 9, C.red, C.cream), base + 9, cx + 33, 6);
        floor('carpet_roll_b', G.carpetRoll(cx + 40, base + 6, C.blue, C.yellow), base + 6, cx + 40, 6);
        floor('craft_vase', G.vase(cx - 37, base + 10, C.orange, 12), base + 10, cx - 37, 7);
        floor('craft_vase_b', G.vase(cx - 47, base + 7, C.plum, 10), base + 7, cx - 47, 6);
        hang(s, 'lantern_a', -31, -40, 'lantern', true); hang(s, 'lantern_b', 31, -40, 'lantern2', true); hang(s, 'hung_pot', -18, -46, 'pot');
      }

      // ---------- giữa quảng trường ----------
      group = 'center';
      const FX = 160, FY = 160;
      const f = S.fountain(FX, FY);
      add('fountain_basin', 'stalls', FY + 6, f.basin);
      add('fountain_pillar', 'stalls', FY + 7, f.top);
      oshade('stalls', FX + 5, FY + 17, 34, 11);
      shadows[shadows.length - 1].owner = 'fountain_basin';
      group = 'board';
      add('notice_board', 'stalls', 238, S.noticeBoard(34, 238));
      oshade('stalls', 37, 237, 19, 4);

      group = 'loose';
      floor('barrel_top_l', G.barrel(101, 77), 77, 101, 9);
      floor('barrel_top_r', G.barrel(213, 80), 80, 213, 9);
      floor('barrel_side_l', G.barrel(12, 178), 178, 12, 9);
      floor('barrel_low_a', G.barrel(86, 232), 232, 86, 9);
      floor('barrel_low_b', G.barrel(101, 236), 236, 101, 9);
      floor('crate_low', G.crate(214, 237, 18, 'cabbage', 7), 237, 214, 11);
      floor('crate_side_r', G.crate(309, 171, 17, 'carrot', 4), 171, 309, 10);
      floor('handcart', G.handcart(283, 236), 236, 279, 24);

      group = 'gate';
      const POLES = [[122, 233], [198, 233]];
      for (const [i, [x, y]] of POLES.entries()) {
        add('gate_pole_' + i, 'stalls', y, G.pole(x, y, 36));
        oshade('stalls', x + 2, y - 0.5, 7, 2.5);
        add('gate_lantern_' + i, 'props', y + 1, G.hanging(x + (i ? -7 : 7), y - 34, 'lantern'));
        anim('gate_arm_' + i, 'props', y + 0.5, (fb) => { box(fb, i ? x - 9 : x + 2, y - 35, 7, 2, C.wood[3]); });
      }

      // ---------- dây cờ và đèn dây ----------
      const FLAG = [C.red, C.yellow, C.blue, C.green, C.cream, C.pink];
      // string(a, b, sag): điểm trên dây parabol
      const along = (a, b, sag, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + sag * 4 * u * (1 - u)];
      function bunting(name, a, b, sag, depth, seed) {
        anim(name, 'props', depth, (fb, t, fx) => {
          const len = b[0] - a[0];
          const sway = u => (fx ? wave(t, 3, seed + u * 2) * 1.1 * Math.sin(Math.PI * u) : 0);
          for (let x = 0; x <= len; x++) {
            const [px, py] = along(a, b, sag, x / len);
            dot(fb, px, Math.round(py + sway(x / len)), C.wood[1]);
          }
          const n = Math.floor(len / 9);
          for (let i = 0; i < n; i++) {
            const u = (i + 0.5) / n, [px, py] = along(a, b, sag, u);
            const x0 = Math.round(px) - 3, y0 = Math.round(py + sway(u)) + 1;
            const tip = fx ? Math.round(wave(t, 2, i * 0.9 + seed) * 1.4) : 0;
            const r = FLAG[(i + seed) % FLAG.length];
            for (let j = 0; j < 7; j++) {
              const half = 3 - Math.floor(j / 2), off = Math.round(tip * j / 6);
              const l = x0 + 3 - half + off, w = half * 2 + 1;
              box(fb, l, y0 + j, w, 1, r[j === 0 ? 5 : 3]);
              dot(fb, l, y0 + j, r[5]);
              if (w > 1) dot(fb, l + w - 1, y0 + j, r[2]);
              dot(fb, l - 1, y0 + j, r[1]); dot(fb, l + w, y0 + j, r[1]);
            }
            dot(fb, x0 + 3 + tip, y0 + 7, r[1]);
          }
        });
      }
      group = 'north';
      bunting('bunting_north_a', [-4, 8], [108, 9], 8, 27, 0);
      bunting('bunting_north_b', [108, 9], [212, 9], 9, 27, 2);
      bunting('bunting_north_c', [212, 9], [324, 8], 8, 27, 4);
      group = 'gate';
      bunting('bunting_gate', [122, 196], [198, 196], 7, 240, 1);

      const bulbs = [];
      const swing = (t, seed, u) => Math.round(wave(t, 3, seed) * 1.2 * Math.sin(Math.PI * u));
      function lights(name, a, b, sag, depth, n, seed) {
        const us = Array.from({ length: n }, (_, i) => (i + 0.5) / n);
        anim(name, 'props', depth, (fb, t, fx) => {
          const len = Math.round(b[0] - a[0]);
          for (let x = 0; x <= len; x++) { const [px, py] = along(a, b, sag, x / len); dot(fb, px, Math.round(py) + (fx ? swing(t, seed, x / len) : 0), C.iron[1]); }
          for (const u of us) {
            const [x, y0] = along(a, b, sag, u).map(Math.round), y = y0 + (fx ? swing(t, seed, u) : 0);
            box(fb, x - 1, y + 1, 3, 1, C.iron[2]);
            box(fb, x - 1, y + 2, 3, 3, C.yellow[4]); dot(fb, x - 1, y + 2, C.yellow[6]); box(fb, x - 1, y + 4, 3, 1, C.yellow[3]);
          }
        });
        us.forEach((u, i) => { const [x, y] = along(a, b, sag, u).map(Math.round); bulbs.push({ x, y: y + 3, u, seed, depth: depth + 0.1, phase: seed + i * 1.7 }); });
      }
      group = 'lights';
      lights('lights_top_l', [93, 30], [119, 27], 10, 100, 3, 0);
      lights('lights_top_r', [197, 27], [224, 34], 10, 100, 3, 3);

      // ---------- FX ----------
      for (const g of bulbs) anim('glow', 'fx', g.depth, (fb, t) => {
        const a = 0.2 + 0.08 * wave(t, 2, g.phase);
        for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) {
          const d = Math.hypot(x, y);
          if (d > 1.6 && d <= 4.2) blend(fb, g.x + x, g.y + y + swing(t, g.seed, g.u), C.yellow[5], d <= 2.9 ? a : a * 0.45);
        }
      });
      for (const [x, y] of [[at('craft').cx - 31, at('craft').base - 32 - lift], [at('craft').cx + 31, at('craft').base - 32 - lift], [129, 207], [191, 207]]) {
        group = y > 200 ? 'gate' : 'craft';
        anim('lantern_glow', 'fx', y > 200 ? 240.5 : at('craft').base + 0.9, (fb, t) => {
          const a = 0.17 + 0.06 * wave(t, 3, x);
          for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) {
            const d = Math.hypot(i, j);
            if (d <= 9) blend(fb, x + i, y + j, C.orange[5], d < 5 ? a : a * 0.5);
          }
        });
      }

      // nước đài phun
      group = 'center';
      anim('water_fx', 'fx', FY + 7.5, (fb, t) => {
        const Wt = C.water, frac = v => v - Math.floor(v);
        // gợn lan quanh chỗ nước rơi
        for (const [cx, cy, ph] of [[FX - 18, FY + 1, 0], [FX + 18, FY + 1, 0.5], [FX, FY + 6, 0.25]]) {
          for (const k of [0, 0.5]) {
            const a = frac(t / 1.5 + ph + k), r = 2 + a * 6;
            for (let an = 0; an < TAU; an += 0.16) {
              const x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r * 0.42;
              if (((x - FX) / 24) ** 2 + ((y - FY - 0.5) / 8.4) ** 2 > 1) continue;
              if (a < 0.8) blend(fb, x, y, Wt[5], 0.7 * (1 - a));
            }
          }
          box(fb, cx - 2, cy, 4, 1, Wt[6]); dot(fb, cx - 3, cy - 1 - (frac(t * 2 + ph) < 0.5 ? 1 : 0), Wt[6]); dot(fb, cx + 2, cy - 2 + (frac(t * 2 + ph) < 0.5 ? 1 : 0), Wt[5]);
        }
        // ba dòng nước từ đĩa trên, sọc sáng chạy xuống
        const stream = (x0, y0, x1, y1, w) => {
          for (let i = 0; i <= 40; i++) {
            const u = i / 40, x = x0 + (x1 - x0) * u, y = y0 - 3 * Math.sin(Math.PI * Math.min(1, u * 2.2)) * (u < 0.45 ? 1 : 0) + (y1 - y0) * u * u;
            const k = frac(u * 3 - t * 2);
            const col = k < 0.3 ? Wt[6] : k < 0.65 ? Wt[5] : Wt[4];
            blend(fb, x, y, col, 0.92);
            if (w > 1) blend(fb, x + 1, y, k < 0.5 ? Wt[5] : Wt[4], 0.75);
          }
        };
        stream(FX - 12, FY - 17, FX - 19, FY + 1, 2);
        stream(FX + 11, FY - 17, FX + 17, FY + 1, 2);
        stream(FX - 1, FY - 13, FX - 1, FY + 6, 2);
        // tia nhỏ trên chóp: vọt thẳng lên rồi vỡ thành giọt hai bên
        for (let j = 0; j < 6; j++) dot(fb, FX - 1, FY - 31 - j, frac(j / 6 - t * 2) < 0.5 ? Wt[6] : Wt[5]);
        for (const dir of [-1, 1]) for (const k of [0, 0.5]) {
          const u = frac(t * 1.5 + k), x = FX - (dir < 0 ? 1 : 0) + dir * (1 + u * 4), y = FY - 36 - 2 * Math.sin(Math.PI * Math.min(1, u * 2)) + u * u * 7;
          dot(fb, Math.round(x), Math.round(y), u < 0.6 ? Wt[6] : Wt[5]);
        }
        // lấp lánh
        [[FX - 9, FY + 3, 0], [FX + 8, FY + 5, 0.37], [FX - 17, FY - 3, 0.62], [FX + 15, FY - 4, 0.81], [FX + 4, FY - 17, 0.2]].forEach(([x, y, ph]) => {
          const a = frac(t / 2 + ph);
          if (a < 0.12 || (a > 0.24 && a < 0.36)) dot(fb, x, y, Wt[6]);
          else if (a < 0.24) { for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) dot(fb, x + dx, y + dy, dx || dy ? Wt[5] : [255, 255, 255]); }
        });
      });

      // khói ống: dải mỏng lượn sóng, nhạt dần
      const smoke = (name, x0, y0, h, amp, a0, depth, phase) => anim(name, 'fx', depth, (fb, t) => {
        for (let j = 0; j < h; j++) {
          const u = j / h;
          const x = x0 + Math.sin(j * 0.42 - TAU * t / 3 + phase) * (0.4 + u * amp) + u * u * 6;
          const gate = Math.sin(j * 0.5 - TAU * t / 2 + phase);
          if (gate < -0.55) continue;
          const w = (h > 20 ? 2 : 1) + Math.floor(u * (h > 20 ? 3.5 : 2.2));
          const a = a0 * (1 - u * 0.82) * (gate > 0.2 ? 1 : 0.6);
          for (let i = 0; i < w; i++) blend(fb, Math.round(x - w / 2) + i, y0 - j, u < 0.5 ? [240, 232, 222] : [196, 192, 214], a);
        }
      });
      group = 'bakery';
      const bk = at('bakery');
      smoke('smoke_pipe', bk.cx + 45, bk.base - 54 - lift, 27, 3.4, 0.95, 200, 0);
      smoke('steam_kettle', bk.cx + 24, bk.base - 26, 12, 1.6, 0.85, bk.base + 0.95, 2);
      smoke('steam_cup_a', bk.cx + 7, bk.base - 17, 9, 1.1, 0.85, bk.base + 0.95, 4);
      smoke('steam_cup_b', bk.cx + 16, bk.base - 17, 9, 1.1, 0.85, bk.base + 0.95, 1);

      // ---------- NPC ----------
      group = 'npc';
      const chars = Object.fromEntries(Object.entries(N.CAST).map(([k, d]) => [k, N.character(d)]));
      // nhịp thở: nửa trên hạ 1 px, chân đứng yên
      function drawNpc(fb, spr, x, y, down) {
        const cut = spr.h - 6;
        for (let j = 0; j < spr.h; j++) for (let i = 0; i < spr.w; i++) {
          const c = spr.px[j * spr.w + i];
          if (!(c >>> 24)) continue;
          fb.pset(spr.ox + i + x, spr.oy + j + y + (down && j < cut ? 1 : 0), c);
        }
      }
      function idle(name, who, dir, x, y, period, phase, shadow = true) {
        const spr = chars[who][dir];
        anim(name, 'npcs', y, (fb, t) => drawNpc(fb, spr, x, y, wave(t, period, phase) < -0.25));
        items[items.length - 1].npc = { who, dir, x, y, period, phase: +phase.toFixed(3) };
        if (shadow) oshade('npcs', x + 1, y, 7, 2.4, 0.36);
      }
      const KEEP = { produce: ['farmer', 0, 2.4], bakery: ['baker', 1, 3], fish: ['fishmonger', -1, 2], flower: ['florist', 0, 3], craft: ['weaver', 0, 2.4] };
      STALLS.forEach((s, i) => {
        const [who, dx, period] = KEEP[s.id];
        idle('vendor_' + s.id, who, 'front', s.cx + dx, s.base - 16, period, i * 1.9, false);
      });
      idle('customer_lady', 'lady', 'back', 74, 114, 3, 0.8);
      idle('customer_traveller', 'traveller', 'back', 246, 214, 2.4, 2.6);
      idle('customer_girl', 'girl', 'back', 126, 189, 2, 4.1);

      // người đi dạo: 11 giây sang phải, đứng ngắm 1 giây, 11 giây quay về, đứng 1 giây
      const A = 104, B = 214, Y = 118, WALK = 11;
      const stroll = t => {
        const u = ((t % LOOP) + LOOP) % LOOP;
        if (u < WALK) return { x: A + (B - A) * u / WALK, d: (B - A) * u / WALK, dir: 1 };
        if (u < WALK + 1) return { x: B, stand: 'back', dir: 1 };
        if (u < WALK * 2 + 1) return { x: B - (B - A) * (u - WALK - 1) / WALK, d: (B - A) * (u - WALK - 1) / WALK, dir: -1 };
        return { x: A, stand: 'front', dir: -1 };
      };
      anim('customer_stroller', 'npcs', Y, (fb, t) => {
        const p = stroll(t), x = Math.round(p.x);
        if (p.stand) return drawNpc(fb, chars.stroller[p.stand], x, Y, false);
        const spr = chars.stroller.side[Math.floor(p.d / 3) % 4];
        for (let j = 0; j < spr.h; j++) for (let i = 0; i < spr.w; i++) {
          const c = spr.px[j * spr.w + (p.dir < 0 ? spr.w - 1 - i : i)];
          if (c >>> 24) fb.pset(spr.ox + i + x, spr.oy + j + Y, c);
        }
      });
      shade('npcs', 'walker', { a: 0.36, at: t => [Math.round(stroll(t).x) + 1, Y], rx: 7, ry: 2.4 });

      items.sort((a, b) => a.depth - b.depth);

      // ---------- dựng khung ----------
      const mask = new Float32Array(W * H);
      function castShadows(fb, vis, t, list = shadows) {
        mask.fill(0);
        const mark = (x, y, a) => { if (x >= 0 && y >= 0 && x < W && y < H) mask[y * W + x] = Math.max(mask[y * W + x], a); };
        for (const s of list) {
          if (vis && !vis[s.layer]) continue;
          if (s.kind === 'awning') {
            // lõi bóng đặc, mép chuyển bằng một dải dither 3 px
            for (let y = s.y0 - 3; y < s.y1 + 3; y++) for (let x = s.x0 - 3; x < s.x1 + 3; x++) {
              const d = Math.min(x - s.x0, s.x1 - 1 - x, y - s.y0, s.y1 - 1 - y);
              if (d >= 1 || P.bt(x, y) < (d + 3) / 4) mark(x, y, s.a);
            }
          } else {
            const [cx, cy] = s.at ? s.at(t) : [s.cx, s.cy];
            for (let y = Math.floor(cy - s.ry); y <= Math.ceil(cy + s.ry); y++)
              for (let x = Math.floor(cx - s.rx); x <= Math.ceil(cx + s.rx); x++)
                if (((x + 0.5 - cx) / s.rx) ** 2 + ((y + 0.5 - cy) / s.ry) ** 2 <= 1) mark(x, y, s.a);
          }
        }
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (mask[y * W + x]) blend(fb, x, y, [44, 26, 84], mask[y * W + x]);
      }

      function frame(vis, t) {
        const fb = area(0, 0, W, H), fx = !!vis.fx, tt = fx ? t : 0;
        if (vis.ground) blit(fb, ground.buf);
        castShadows(fb, vis, t);
        for (const it of items) if (vis[it.layer]) it.draw(fb, t, fx);
        return fb;
      }
      return { frame, items, shadows, STALLS, bunting, lights, castShadows, chars, walker: { y: Y, from: A, to: B, walk: WALK, loop: LOOP } };
    }
    return { W, H, FPS, LOOP, create };
  }
  if (typeof module !== 'undefined') module.exports = make;
  else root.MK_SCENE = make;
})(typeof globalThis !== 'undefined' ? globalThis : this);
