// Khu chợ bản rộng 1152x720 (cùng cỡ map trại Chẻo). Quầy và đài phun lấy từ scene.cjs rồi dời cả cụm;
// nền, nước, lá rơi, cây, nhà, đạo cụ, dân làng lấy thẳng từ game.
(function (root) {
  function make(P, mods, FX, img) {
    const K = mods.kit(P);
    const { C, area, dot, box, oval, blend, blit } = K;
    const market = mods.scene(P, mods).create({ lift: 14 });
    const W = 1152, H = 720, MW = W / 16, MH = H / 16, TAU = Math.PI * 2;

    // ---------- nền: đúng bộ vẽ đất của trại Chẻo ----------
    const path = Array.from({ length: MH }, () => new Array(MW).fill(0));
    const pave = (x0, y0, x1, y1) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (path[y] && x >= 0 && x < MW) path[y][x] = 1; };
    pave(19, 13, 53, 14); pave(18, 14, 55, 34); pave(17, 17, 56, 31); pave(20, 34, 52, 36);
    pave(34, 36, 38, 45); pave(0, 24, 17, 27); pave(56, 24, 72, 27);
    const stream = y => 128 + Math.sin(y / 83) * 22 + Math.sin(y / 37) * 6;
    const ponds = [];
    for (let y = -20; y < 750; y += 34) ponds.push({ cx: stream(y), cy: y, rx: 27, ry: 30 });
    ponds.push({ cx: 1010, cy: 596, rx: 96, ry: 62 }, { cx: 1052, cy: 250, rx: 54, ry: 38 });
    const terrain = FX.makeTerrain({ W, H, MW, MH, path, ponds });
    const painted = terrain.paint(FX.SEASON_PAL.summer, 'summer').getContext('2d').getImageData(0, 0, W, H).data;
    const ground = new P.Buf(W, H);
    ground.px.set(new Uint32Array(painted.buffer, painted.byteOffset, W * H));
    const wet = (x, y) => x >= 0 && y >= 0 && x < W && y < H && terrain.pondMask[(y | 0) * W + (x | 0)] === 1;

    // ---------- nước: hiệu ứng pixelfx pond-depth như ao sông của game ----------
    const waters = [
      { x0: 88, y0: 0, x1: 172, y1: 360, fish: 3, school: 5, lily: 0 },
      { x0: 88, y0: 360, x1: 172, y1: 720, fish: 3, school: 5, lily: 2 },
      { x0: 906, y0: 526, x1: 1116, y1: 668, fish: 6, school: 7, lily: 6 },
      { x0: 990, y0: 204, x1: 1112, y1: 296, fish: 3, school: 3, lily: 3 },
    ].map((a, n) => {
      const w = a.x1 - a.x0, h = a.y1 - a.y0, mask = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) mask[y * w + x] = wet(a.x0 + x, a.y0 + y) ? 1 : 0;
      const fx = FX.createFx(FX.pond, { fish: a.fish, school: a.school, lily: a.lily, weed: 8, stones: 10, jumps: true, flowers: true, mask, dist: FX.pond.shoreDistance(mask, w, h), w, h, threats: [], seed: 41 + n * 13 });
      return { ...a, w, h, mask, fx, frame: FX.createFrame(w, h) };
    });
    let waterTime = 0;
    function drawWater(fb, t) {
      const dt = t - waterTime;
      for (const a of waters) {
        if (dt > 0) a.fx.update(Math.min(0.15, dt));
        a.frame.color.fill(0);
        a.fx.draw(a.frame);
        for (let i = 0; i < a.w * a.h; i++) {
          const c = a.frame.color[i];
          if (!a.mask[i] || !(c >>> 24)) continue;
          blend(fb, a.x0 + (i % a.w), a.y0 + ((i / a.w) | 0), K.unpack(c), (c >>> 24) / 255);
        }
      }
      waterTime = t;
    }

    // ---------- các vật ----------
    const items = [], shadows = [];
    const put = (name, layer, x, y, depth = y) => {
      const s = img[name];
      if (!s) throw new Error('thiếu ảnh ' + name);
      const x0 = Math.round(x - s.w / 2), y0 = Math.round(y - s.h);
      items.push({ name, layer, depth, game: { x, y }, draw: fb => fb.sprite(s, x0, y0) });
      return { x, y, w: s.w, h: s.h };
    };

    // cụm của bản nhỏ: dời (dx, dy)
    const move = {
      produce: [392 - 54, 292 - 86], bakery: [576 - 158, 278 - 82], fish: [760 - 264, 296 - 89],
      flower: [372 - 54, 480 - 190], craft: [780 - 266, 472 - 192], center: [576 - 160, 404 - 160],
      board: [510 - 34, 562 - 238], gate: [576 - 160, 566 - 233],
    };
    const loose = {
      barrel_top_l: [476, 272], barrel_top_r: [668, 274], barrel_side_l: [292, 476], barrel_low_a: [296, 540], barrel_low_b: [313, 548],
      crate_low: [668, 556], crate_side_r: [868, 380], handcart: [838, 548],
    };
    const home = { barrel_top_l: [101, 77], barrel_top_r: [213, 80], barrel_side_l: [12, 178], barrel_low_a: [86, 232], barrel_low_b: [101, 236], crate_low: [214, 237], crate_side_r: [309, 171], handcart: [283, 236] };
    const offset = (group, name) => group === 'loose' ? (loose[name] ? [loose[name][0] - home[name][0], loose[name][1] - home[name][1]] : null) : move[group];
    for (const it of market.items) {
      if (it.layer === 'npcs') continue;
      const d = offset(it.group, it.name);
      if (!d) continue;                        // dây cờ, đèn dây và tường bắc của bản nhỏ: dựng lại theo cỡ mới
      items.push({ name: it.name, layer: it.layer, depth: it.depth + d[1], draw: (fb, t, fx) => {
        const o = fb.ox, p = fb.oy;
        fb.ox = o - d[0]; fb.oy = p - d[1];
        it.draw(fb, t, fx);
        fb.ox = o; fb.oy = p;
      } });
    }
    for (const s of market.shadows) {
      const d = offset(s.group, s.owner);
      if (!d || s.layer === 'npcs') continue;
      shadows.push(s.kind === 'awning' ? { ...s, x0: s.x0 + d[0], x1: s.x1 + d[0], y0: s.y0 + d[1], y1: s.y1 + d[1] } : { ...s, cx: s.cx + d[0], cy: s.cy + d[1] });
    }

    // dây cờ giăng giữa các cột đèn (cùng hàm của bản nhỏ)
    const from = market.items.length;
    market.bunting('cờ_bắc_a', [296, 196], [480, 200], 12, 0, 0);
    market.bunting('cờ_bắc_b', [480, 200], [672, 200], 14, 0, 2);
    market.bunting('cờ_bắc_c', [672, 200], [860, 196], 12, 0, 4);
    market.bunting('cờ_nam_a', [296, 498], [470, 500], 12, 0, 1);
    market.bunting('cờ_nam_b', [682, 500], [858, 498], 12, 0, 3);
    for (const it of market.items.slice(from)) items.push({ ...it, depth: it.name.startsWith('cờ_bắc') ? 215 : 540 });
    for (const [x, y] of [[296, 232], [480, 236], [672, 236], [860, 232], [296, 534], [470, 536], [682, 536], [858, 534]]) {
      put('cx_lamp_post', 'props', x, y);
      shadows.push({ layer: 'props', kind: 'oval', cx: x, cy: y - 1, rx: 6, ry: 2.2, a: 0.3 });
    }

    // cầu gỗ bắc qua suối trên đường tây
    items.push({ name: 'bridge', layer: 'stalls', depth: 1, draw: fb => {
      const x0 = Math.round(stream(408)) - 40, x1 = x0 + 80;
      box(fb, x0, 384, 80, 48, C.wood[4]);
      for (let x = x0; x < x1; x += 8) { box(fb, x, 384, 1, 48, C.wood[2]); box(fb, x + 1, 384, 1, 48, C.wood[5]); }
      for (const y of [380, 428]) {
        box(fb, x0 - 2, y, 84, 4, C.wood[5]); box(fb, x0 - 2, y, 84, 1, C.wood[6]); box(fb, x0 - 2, y + 4, 84, 2, C.wood[1]);
        for (const x of [x0 - 2, x0 + 26, x0 + 52, x0 + 78]) { box(fb, x, y - 5, 4, 10, C.wood[3]); box(fb, x, y - 5, 4, 1, C.wood[6]); }
      }
    } });

    // nhà gỗ sau lưng chợ
    const HOUSES = [['house_home', 250, 188], ['house_grocery', 392, 190], ['house_flower', 576, 172], ['house_boba', 764, 190], ['house_grocery', 920, 180]];
    for (const [n, x, y] of HOUSES) put(n, 'stalls', x, y);

    // đạo cụ của game quanh chợ
    for (const [n, x, y] of [
      ['prop_livestock_stall', 322, 396], ['prop_flower_cart', 862, 420], ['bench_wood', 500, 448], ['bench_wood', 652, 448], ['bench_wood', 576, 494],
      ['ff_crate_1', 316, 292], ['ff_crate_3', 334, 300], ['ff_crate_7', 846, 300], ['ff_crate_6', 862, 308], ['ff_sacks_flour', 656, 250], ['ff_sacks_veg', 488, 248],
      ['ff_firewood_pile', 868, 252], ['prop_signpost', 626, 612], ['prop_mailbox', 530, 610], ['cp_well', 232, 500], ['prop_trough', 300, 434],
    ]) put(n, 'props', x, y);

    // bồn hoa vòng quanh đài phun (hoa và cột đèn của game), chừa lối trên và dưới
    for (let k = 0; k < 16; k++) {
      const a = (k + 0.5) / 16 * TAU, x = Math.round(576 + Math.cos(a) * 58), y = Math.round(410 + Math.sin(a) * 34);
      if (Math.abs(x - 576) < 20) continue;
      put(`cx_flower_${k % 4}`, 'nature', x, y);
    }
    for (const x of [498, 654]) { put('cx_lamp_double', 'props', x, 404); shadows.push({ layer: 'props', kind: 'oval', cx: x, cy: 403, rx: 7, ry: 2.4, a: 0.3 }); }

    // vườn rào góc tây nam
    for (let x = 216; x <= 472; x += img.ff_fence_h.w - 1) { put('ff_fence_h', 'props', x, 606); put('ff_fence_h', 'props', x, 708); }
    for (let y = 634; y < 708; y += img.ff_fence_v.h - 6) { put('ff_fence_v', 'props', 200, y); put('ff_fence_v', 'props', 488, y); }
    for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) put(`cx_flower_${(row + (i > 4 ? 1 : 0)) % 4}`, 'nature', 232 + i * 28, 636 + row * 24);
    put('cp_scarecrow', 'props', 466, 668);
    // thuyền và lau sậy ở ao
    put('ff_boat_water', 'props', 1022, 620);
    for (const [x, y] of [[918, 570], [930, 640], [1102, 574], [1086, 648], [968, 662], [1000, 218], [1100, 272], [96, 200], [160, 300], [100, 520], [158, 628]]) put('prop_reeds', 'nature', x, y);

    // cây, bụi, hoa: rải theo lưới lệch, tránh quảng trường, đường, nước, nhà, vườn
    const rnd = P.rng(2026);
    const blocked = (x, y, m) => {
      if (x > 262 - m && x < 906 + m && y > 196 && y < 580 + m * 3) return true;
      if (y > 372 - m && y < 448 + m && (x < 280 || x > 890)) return true;
      if (x > 536 - m && x < 616 + m && y > 560) return true;
      if (x > 190 - m && x < 500 + m && y > 590 && y < 716) return true;
      if (x > 172 - m && x < 990 + m && y > 110 && y < 204) return true;
      for (let dx = -m; dx <= m; dx += 8) if (wet(P.clamp(x + dx, 0, W - 1), P.clamp(y - 4, 0, H - 1))) return true;
      return false;
    };
    const TREES = ['tree_oak', 'cx_tree_0', 'cx_tree_2', 'cx_tree_1', 'tree_birch', 'cx_tree_3', 'tree_cypress', 'tree_oak', 'cx_tree_0'];
    const RARE = ['tree_sakura', 'tree_orange', 'tree_willow', 'tree_jade', 'tree_plum'];
    const placed = [];
    for (let row = 0, y = 40; y < H + 50; y += 34, row++)
      for (let x = (row % 2) * 24; x < W + 30; x += 50) {
        const px = x + (rnd() * 24 - 12) | 0, py = y + (rnd() * 16 - 8) | 0;
        const dense = py < 118 || px < 76 || px > 1108 || py > 690;
        const r = rnd(), pick = rnd();
        if (blocked(px, py, 30) || r > (dense ? 0.97 : 0.34)) continue;
        const name = r < 0.09 ? RARE[pick * RARE.length | 0] : TREES[pick * TREES.length | 0];
        put(name, 'nature', px, py);
        placed.push([px, py]);
      }
    const SMALL = ['cx_bush_0', 'cx_bush_1', 'cx_bush_0', 'cx_flower_0', 'cx_flower_1', 'cx_flower_2', 'cx_flower_3', 'prop_flowers_daisy', 'prop_flowers_lavender', 'prop_mushrooms', 'cp_rock_1', 'prop_stump', 'cp_rock_2'];
    for (let n = 0, k = 0; n < 190 && k < 4000; k++) {
      const x = 10 + rnd() * (W - 20) | 0, y = 120 + rnd() * (H - 130) | 0;
      if (blocked(x, y, 12)) continue;
      put(SMALL[rnd() * SMALL.length | 0], 'nature', x, y);
      n++;
    }

    // ---------- dân làng (sheet 4x4 của game, vẽ cỡ 0.85 như trong game) ----------
    function person(fb, who, x, y, row, frame) {
      const s = img['npc_' + who], cell = 48, k = 0.85, size = Math.round(cell * k), ax = Math.round(size / 2), ay = Math.round(size * 0.958);
      for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
        const c = s.px[(row * cell + (j / k | 0)) * s.w + frame * cell + (i / k | 0)];
        if (c >>> 24) fb.pset(x - ax + i, y - ay + j, c);
      }
    }
    const DOWN = 0, LEFT = 1, RIGHT = 2, UP = 3;
    function stand(who, x, y, row, phase, shadow = true) {
      items.push({ name: who, layer: 'npcs', depth: y, draw: (fb, t) => person(fb, who, x, y - (Math.sin(TAU * t / 2.4 + phase) < -0.5 && !shadow ? -1 : 0), row, 0) });
      if (shadow) shadows.push({ layer: 'npcs', kind: 'oval', cx: x, cy: y - 1, rx: 9, ry: 3, a: 0.34 });
    }
    // đi theo vòng các điểm, 24 px/giây
    function walker(who, pts, phase) {
      const legs = pts.map((a, i) => { const b = pts[(i + 1) % pts.length]; return { a, b, len: Math.hypot(b[0] - a[0], b[1] - a[1]) }; });
      const total = legs.reduce((s, l) => s + l.len, 0);
      const at = t => {
        let d = (t * 24 + phase * total) % total;
        for (const l of legs) {
          if (d <= l.len) {
            const u = d / l.len, dx = l.b[0] - l.a[0], dy = l.b[1] - l.a[1];
            return { x: Math.round(l.a[0] + dx * u), y: Math.round(l.a[1] + dy * u), row: Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? RIGHT : LEFT) : dy > 0 ? DOWN : UP };
          }
          d -= l.len;
        }
        return { x: pts[0][0], y: pts[0][1], row: DOWN };
      };
      const item = { name: who, layer: 'npcs', depth: 0, at, draw: (fb, t) => { const p = at(t); person(fb, who, p.x, p.y, p.row, Math.floor(t * 24 / 6) % 4); } };
      items.push(item);
      shadows.push({ layer: 'npcs', kind: 'oval', at: t => { const p = at(t); return [p.x, p.y - 1]; }, rx: 9, ry: 3, a: 0.34 });
    }
    // người bán đứng sau quầy
    for (const [who, g, x, base] of [['gardener', 'produce', 392, 292], ['lang_baker', 'bakery', 576, 278], ['fisherman', 'fish', 759, 296], ['florist', 'flower', 372, 480], ['grandma', 'craft', 780, 472]])
      stand(who, x, base - 15, DOWN, x, false);
    stand('lang_elder', 414, 322, UP, 1);
    stand('nurse', 738, 326, UP, 3);
    stand('kid_girl', 546, 462, UP, 2);
    stand('painter', 398, 512, UP, 4);
    stand('rancher', 298, 420, UP, 5);
    stand('lang_seeds', 858, 446, LEFT, 0);
    walker('postman', [[430, 342], [722, 342]], 0.1);
    walker('kid_boy', [[478, 360], [674, 360], [674, 468], [478, 468]], 0.4);
    walker('adventurer', [[20, 410], [462, 410], [462, 350], [462, 410]], 0.2);
    walker('librarian', [[576, 706], [576, 512]], 0.65);
    walker('student', [[1132, 410], [884, 410]], 0.3);
    walker('mayor', [[448, 530], [704, 530]], 0.75);

    // ---------- lá rơi: hiệu ứng thời tiết của game ----------
    const leaves = Array.from({ length: 16 }, (_, i) => { const [x, y] = placed[(i * 7 + 3) % placed.length]; return { x: x - 8 + (i * 11) % 20, y: y - 6, h: 34 + (i * 13) % 20, v: (i % 4) + 1, delay: i * 0.83 }; });
    items.push({ name: 'leaves', layer: 'fx', depth: 9999, draw: (fb, t) => {
      for (const l of leaves) {
        const tt = (t + l.delay) % 7, fall = l.h / 10, air = Math.min(tt, fall), down = tt >= fall;
        if (tt > fall + 1.4) continue;
        const ox = Math.round(l.x + Math.sin(air * 2.6 + l.delay) * 7 + air * 5), oy = Math.round(l.y - l.h + air * 10);
        const pen = { px: (x, y, c) => { if (c) fb.pset(ox + x, oy + y, typeof c === 'string' ? K.hex(c) : c); } };
        FX.leaf.draw(pen, down ? 0.8 : (tt % 0.8), { ...FX.leaf.meta.options, variant: l.v % 3 === 0 ? 4 : 3 });
      }
    } });

    items.forEach((it, i) => { it.order = i; });
    const mask = new Float32Array(W * H);
    function castShadows(fb, vis, t) {
      mask.fill(0);
      const mark = (x, y, a) => { if (x >= 0 && y >= 0 && x < W && y < H) mask[y * W + x] = Math.max(mask[y * W + x], a); };
      for (const s of shadows) {
        if (!vis[s.layer]) continue;
        if (s.kind === 'awning') {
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
      for (let i = 0; i < W * H; i++) if (mask[i]) blend(fb, i % W, (i / W) | 0, [44, 26, 84], mask[i]);
    }

    function frame(vis, t) {
      const fb = area(0, 0, W, H), fx = !!vis.fx;
      if (vis.ground) { blit(fb, ground); drawWater(fb, fx ? t : waterTime); }
      castShadows(fb, vis, t);
      for (const it of items) if (it.at) it.depth = it.at(t).y;
      items.sort((a, b) => a.depth - b.depth || a.order - b.order);
      for (const it of items) if (vis[it.layer]) it.draw(fb, t, fx);
      return fb;
    }
    return { W, H, frame, items, shadows, castShadows, path, ponds, ground: terrain };
  }
  if (typeof module !== 'undefined') module.exports = make;
  else root.MK_WIDE = make;
})(typeof globalThis !== 'undefined' ? globalThis : this);
