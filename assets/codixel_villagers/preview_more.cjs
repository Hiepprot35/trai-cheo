// node preview_more.cjs -> preview_more.png: 26 người mới, mỗi người xuống / phải / lên
const path = require('path'), os = require('os');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const M = require('./npcs_more.cjs');
const items = [];
for (const C of M.CAST) for (const dir of ['down', 'right', 'up']) {
  const s = M.draw(C, dir, 0), bg = new P.Buf(48, 48); bg.clear([62, 116, 60]);
  s.px.forEach((v, i) => { if (v >>> 24) bg.px[i] = v; });
  items.push({ buf: bg, label: C.id.toUpperCase().slice(0, 10) + ' ' + dir[0].toUpperCase() });
}
P.save(P.sheet(items.slice(0, 39), { cols: 9, scale: 3 }), path.join(__dirname, 'preview_more.png'));
P.save(P.sheet(items.slice(39), { cols: 9, scale: 3 }), path.join(__dirname, 'preview_more2.png'));
