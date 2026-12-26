// Ảnh soi lỗi: nhà cũ cạnh nhà mới trên nền cỏ của game, rồi từng trạng thái.
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const { P } = require('./house.cjs');
const ROOT = path.join(__dirname, '../..');

function sprite(rel) {
  const out = path.join(os.tmpdir(), 'cdx_' + path.basename(rel).replace(/\.\w+$/, '.png'));
  execFileSync('sips', ['-s', 'format', 'png', path.join(ROOT, rel), '--out', out], { stdio: 'ignore' });
  return P.load(out);
}
const oldPath = n => `assets/images/buildings/${{ house: 'home', fr_b: 'france', fr_c: 'france', fr_f: 'france', jp: 'japan', kr: 'korea' }[n.startsWith('house') ? 'house' : n.startsWith('fr') ? n.slice(0, 4) : n.slice(0, 2)]}/${n}.webp`;
function draw(dst, src, dx, dy) {
  for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
    const s = src.px[y * src.w + x], a = (s >>> 24) / 255, X = x + dx, Y = y + dy;
    if (!a || X < 0 || Y < 0 || X >= dst.w || Y >= dst.h) continue;
    const u = dst.px[Y * dst.w + X], m = k => Math.round(((s >>> (8 * k)) & 255) * a + ((u >>> (8 * k)) & 255) * (1 - a));
    dst.px[Y * dst.w + X] = (0xff000000 | (m(2) << 16) | (m(1) << 8) | m(0)) >>> 0;
  }
}
// ô cỏ 64x40 của terrain.js
const bits = Buffer.from(fs.readFileSync(path.join(ROOT, 'src/maps/farm/terrain.js'), 'utf8').match(/GRASS_TILE_B64 = '([^']+)'/)[1], 'base64');
function grass(w, h) {
  const b = new P.Buf(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y % 40) * 64 + (x % 64);
    b.px[y * w + x] = (bits[i >> 3] >> (7 - (i & 7))) & 1 ? 0xff26bc89 : 0xff2ca464;
  }
  return b;
}

exports.run = async all => {
  const hero = P.crop(P.load(path.join(ROOT, 'assets/codixel_villagers/export/hero.png')), 0, 0, 64, 64);
  // 1) nhà mới đứng trên cỏ, nhà cũ bên trái để so
  const PW = 300, per = 4;
  const cells = all.map(({ spec, rows }) => {
    const old = sprite(oldPath(spec.name)), now = rows[4][0];
    return { spec, old, now };
  });
  // nhà dãy quá rộng nên xếp một hàng riêng
  const wide = cells.filter(c => c.spec.w > 140), rest = cells.filter(c => c.spec.w <= 140), lines = [];
  for (let i = 0; i < rest.length; i += per) lines.push(rest.slice(i, i + per));
  for (const c of wide) lines.push([{ ...c, wide: true }]);
  const heights = lines.map(l => Math.max(...l.map(c => Math.max(c.old.h, c.now.h))) + 16);
  const scene = grass(PW * per, heights.reduce((a, b) => a + b, 0));
  let y = 0;
  lines.forEach((line, r) => {
    line.forEach((c, i) => {
      const base = y + heights[r] - 6;
      draw(scene, c.old, i * PW + 4, base - c.old.h);
      draw(scene, c.now, i * PW + (c.wide ? 250 : 144), base - c.now.h);
      P.text(scene, i * PW + 4, y + 3, c.spec.name.replace(/_/g, ' ').toUpperCase(), '#ffffff', 1);
    });
    draw(scene, hero, PW * per - 64, y + heights[r] - 66);
    y += heights[r];
  });
  // 2) từng trạng thái của mỗi nhà: 2 khung mỗi hàng
  const pick = [['idle', 0, 0], ['idle', 0, 4], ['glow', 1, 2], ['glow', 1, 6], ['smoke', 2, 1], ['smoke', 2, 5], ['door', 3, 0], ['door', 3, 3]];
  const SW = 246, rowH = all.map(a => a.rows[0][0].h + 4);
  const states = grass(SW * pick.length, rowH.reduce((a, b) => a + b, 0) + 12);
  pick.forEach(([n, , f], i) => P.text(states, i * SW + 6, 3, `${n} ${f}`.toUpperCase(), '#ffffff', 1));
  let sy = 12;
  all.forEach((a, n) => {
    pick.forEach(([, r, f], i) => draw(states, a.rows[r][f], i * SW + ((SW - a.rows[0][0].w) >> 1), sy));
    sy += rowH[n];
  });
  P.save(P.sheet([{ buf: scene, label: 'cu (trai) - moi (phai) x2', scale: 2 }, { buf: states, label: 'tung trang thai x1', scale: 1 }], { cols: 1 }), path.join(__dirname, 'preview_houses.png'));
  P.save(scene, path.join(os.tmpdir(), 'cdx_scene.png'));
  // gif hàng live của 4 nhà tiêu biểu
  const some = ['house_home', 'house_cafe', 'house_bakery', 'jp_pagoda'].map(n => all.find(a => a.spec.name === n));
  const gif = Array.from({ length: 8 }, (_, f) => {
    const b = grass(560, 200);
    some.forEach((a, i) => draw(b, a.rows[4][f], i * 140 + ((140 - a.rows[4][f].w) >> 1), 196 - a.rows[4][f].h));
    return b;
  });
  fs.writeFileSync(path.join(__dirname, 'preview.gif'), P.gif(gif, { delay: 140, scale: 3 }));
};
