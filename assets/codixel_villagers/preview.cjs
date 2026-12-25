// node preview.cjs [nền] -> preview.png (11 nhân vật + 8 khung chạy) và preview.gif
const fs = require('fs'), path = require('path'), os = require('os');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const V = require('./villagers.cjs');
const bg = process.argv[2] || 'grass';
const out = process.argv[3] || __dirname;
const cell = (c, i, f) => V.scene(bg, V.idle(c, f - c.phase), i);
const px = (b, s) => (b.w > 24 ? s / 2 : s);   // ô 48x48 phóng bằng nửa ô 24
const items = V.CAST.map((c, i) => { const buf = cell(c, i, 0); return { buf, label: c.id.toUpperCase(), scale: px(buf, 8) }; });
const runs = Array.from({ length: V.RUN }, (_, f) => ({ buf: V.scene(bg, V.run(f), 1), label: 'RUN ' + (f + 1), scale: 4 }));
const big = P.sheet(items, { cols: 6 }), r = P.sheet(runs, { cols: 8 });
const one = P.sheet(V.CAST.map((c, i) => { const buf = cell(c, i, 0); return { buf, label: '', scale: px(buf, 2) }; }), { cols: 11 });
const all = new P.Buf(Math.max(big.w, r.w, one.w), big.h + r.h + one.h);
all.clear([24, 22, 32]);
all.sprite(big, 0, 0); all.sprite(r, 0, big.h); all.sprite(one, 0, big.h + r.h);
P.save(all, path.join(out, 'preview.png'));
const frames = Array.from({ length: 64 }, (_, f) => {
  const list = V.CAST.map((c, i) => { const buf = V.scene(bg, V.idle(c, f), i); return { buf, label: '', scale: px(buf, 6) }; });
  list.push({ buf: V.scene(bg, V.run(f), 1), label: '', scale: 3 });
  return P.sheet(list, { cols: 6 });
});
fs.writeFileSync(path.join(out, 'preview.gif'), P.gif(frames, { delay: 120 }));
console.log('ok', all.w, all.h);
