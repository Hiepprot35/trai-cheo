// Ảnh thử không khí: ghép nhà gỗ + cây có sẵn vào đúng socket, phủ sương rừng. Chỉ để soát bố cục.
const path = require('path'), fs = require('fs'), os = require('os');

module.exports = (P, K, m, terrain, trees, root, out, exec) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cdx_mood_'));
  const webp = file => { const png = path.join(tmp, path.basename(file, '.webp') + '.png'); exec('sips', ['-s', 'format', 'png', file, '--out', png], { stdio: 'ignore' }); return P.load(png); };
  const treeDir = path.join(root, 'assets/images/props/trees');
  const art = { deep: [webp(path.join(treeDir, 's38_autumn_2.webp')), webp(path.join(treeDir, 'prop_pine_tree.webp'))], blossom: [webp(path.join(treeDir, 's38_autumn_1.webp'))] };
  // lá ngả xanh rêu cho rừng sâu
  for (const t of [...art.deep, ...art.blossom]) for (let i = 0; i < t.px.length; i++) {
    const v = t.px[i], a = v >>> 24, r = v & 255, g = (v >>> 8) & 255, bl = (v >>> 16) & 255;
    if (!a) continue;
    const l = r * .3 + g * .59 + bl * .11;
    t.px[i] = ((a << 24) | (Math.round(l * .55 + 18) << 16) | (Math.round(l * .78 + 14) << 8) | Math.round(l * .36 + 8)) >>> 0;
  }
  const b = K.canvas(P, terrain.w, terrain.h); b.px.set(terrain.px);
  const draw = (img, sx, sy, sw, sh, dx, dy) => {
    for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) {
      const v = img.px[(sy + j) * img.w + sx + i], a = v >>> 24;
      if (a) b.dot(dx + i, dy + j, [v & 255, (v >>> 8) & 255, (v >>> 16) & 255], a / 255);
    }
  };
  const items = [
    ...trees.map((t, i) => { const a = art[t.kind][i % art[t.kind].length]; return { y: t.y, go: () => draw(a, 0, 0, a.w, a.h, Math.round(t.x - a.w / 2), t.y - a.h) }; }),
    ...m.sockets.map(s => {
      const sh = P.load(path.join(root, 'assets/codixel_log_houses', `${s.sprite}_sheet.png`)), fw = sh.w / 8, fh = sh.h / 5;
      return { y: s.anchor.y, go: () => draw(sh, 0, 4 * fh, fw, fh, Math.round(s.anchor.x - fw / 2), s.anchor.y - fh) };
    }),
  ];
  items.sort((a, c) => a.y - c.y).forEach(it => it.go());
  // trời rừng: ngả lạnh, sương mỏng theo dải ở thung lũng và đỉnh
  b.box(0, 0, b.w, b.h, [30, 58, 92], .16);
  for (const [cx, cy, rx, ry, a] of [[2050, 560, 300, 70, .3], [2000, 300, 260, 40, .22], [760, 70, 260, 34, .2], [1780, 90, 240, 34, .2], [2180, 950, 200, 40, .18]]) {
    for (let y = cy - ry; y < cy + ry; y++) for (let x = cx - rx; x < cx + rx; x++) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy + Math.sin(x / 41) * 9) / ry) ** 2;
      if (d < 1) b.dot(x, y, [214, 232, 236], d < .4 ? a : d < .7 ? a * .6 : ((x + y) & 1) ? a * .4 : a * .15);
    }
  }
  // đom đóm trong rừng sâu
  trees.filter((t, i) => i % 9 === 0).forEach((t, i) => { const x = t.x + (i % 3) * 9 - 9, y = t.y - 14 - (i % 5) * 4; b.box(x - 1, y - 1, 4, 4, [255, 236, 130], .3); b.box(x, y, 2, 2, [255, 250, 190]); });
  P.save(b, out);
  fs.rmSync(tmp, { recursive: true });
};
