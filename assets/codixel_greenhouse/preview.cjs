// node preview.cjs -> plan/step3_preview.png: nhà kính đã lên đồ với ánh sáng như trong game (tint + glow), kèm nhân vật để so tương phản
const path = require('path'), os = require('os'), fs = require('fs');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const { W, H, build } = require('./room.cjs');
const furn = require('./furnish.cjs').furnish();
const { bg, glows, lighting } = build({ shadows: furn.shadows });
const t = [(lighting.tint >> 16) & 255, (lighting.tint >> 8) & 255, lighting.tint & 255];
const GLOW = [[255, 190, 100], [255, 226, 140], [255, 140, 50]];
const alphaAt = d => (d >= 1 ? 0 : d < .35 ? .9 - (.5 * d) / .35 : .4 * (1 - (d - .35) / .65));
function place(dst, src, cx, base) {                    // dán sprite theo điểm chân
  for (let j = 0; j < src.h; j++) for (let i = 0; i < src.w; i++) { const c = src.px[j * src.w + i]; if ((c >>> 24) > 127) dst.pset(cx - (src.w >> 1) + i, base - src.h + j, c); }
}
function lightUp(b) {
  const out = new P.Buf(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = P.unpack(b.px[y * W + x]).slice(0, 3).map((v, i) => (v * t[i]) / 255);
    for (const g of glows) {
      const a = alphaAt(Math.hypot(x + .5 - g.x, y + .5 - g.y) / g.r) * lighting.glowMax;
      if (a > 0) GLOW[g.c].forEach((v, i) => { c[i] += v * a; });
    }
    out.pset(x, y, c.map(v => Math.min(255, Math.round(v))));
  }
  return out;
}
const scene = new P.Buf(W, H); scene.px.set(bg.px);
const who = n => P.load(path.join(__dirname, 'src', n + '.png'));
const hero = who('preview_hero'), dog = who('preview_dog');
// vẽ theo độ sâu: đồ đạc, nhân vật, cún cùng một hàng đợi
const list = furn.props.map(p => ({ sy: p.sy, draw: () => { const s = furn.sprites[p.name]; place(scene, s, p.x + (s.w >> 1), p.y + s.h); } }));
for (const [src, x, y] of [[hero, 208, 228], [dog, 228, 226], [dog, 112, 172]]) list.push({ sy: y, draw: () => place(scene, src, x, y) });
list.sort((a, b) => a.sy - b.sy).forEach(o => o.draw());
P.save(lightUp(scene).scaled(3), path.join(__dirname, 'plan', 'step3_preview.png'));
console.log('prop:', furn.props.length, 'sprite:', Object.keys(furn.sprites).length, 'mau nen:', P.colorCount(bg).length);
