// node preview_directions.cjs -> preview_directions.png: mọi khung 4 hướng (trái là bản lật của phải)
const path = require('path'), os = require('os');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const M = require('./directions.cjs');
const rows = [];
let clipped = [];
for (const act of Object.keys(M.ROWS)) for (const dir of ['down', 'right', 'up']) {
  for (let f = 0; f < 6; f++) {
    if (f >= M.ROWS[act].count) { rows.push({ buf: new P.Buf(M.CELL, M.CELL), label: '' }); continue; }
    const s = M.draw(dir, act, f), bg = new P.Buf(M.CELL, M.CELL);
    bg.clear([62, 116, 60]); bg.sprite(s, 0, 0);
    rows.push({ buf: bg, label: (act + ' ' + dir + ' ' + (f + 1)).toUpperCase() });
    // điểm sáng chạm mép ô = hình bị cắt
    for (let i = 0; i < s.px.length; i++) {
      const x = i % M.CELL, y = (i / M.CELL) | 0;
      if ((x && y && x < M.CELL - 1 && y < M.CELL - 1) || !(s.px[i] >>> 24)) continue;
      const [r, g, b] = P.unpack(s.px[i]);
      if (0.3 * r + 0.59 * g + 0.11 * b > 90) { clipped.push(act + ' ' + dir + ' ' + (f + 1)); break; }
    }
  }
}
P.save(P.sheet(rows, { cols: 6, scale: 3 }), path.join(__dirname, 'preview_directions.png'));
console.log('khung bị cắt ở mép:', clipped.join(', ') || 'không');
