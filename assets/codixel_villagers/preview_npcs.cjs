// node preview_npcs.cjs [id,id,...] -> preview_npcs.png: mỗi người 3 hướng x 3 khung khác nhau (trái là bản lật của phải)
const path = require('path'), os = require('os');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const M = require('./npcs4.cjs');
const want = process.argv[2] ? process.argv[2].split(',') : M.CAST.map(c => c.id);
const items = [], clipped = [];
for (const C of M.CAST) {
  for (const dir of ['down', 'right', 'up']) for (let f = 0; f < M.FRAMES; f++) {
    const s = M.draw(C, dir, f);
    // điểm sáng hơn màu viền ở mép ô = hình bị cắt
    for (let i = 0; i < s.px.length; i++) {
      const x = i % 48, y = (i / 48) | 0;
      if ((x === 0 || y === 0 || x === 47) && (s.px[i] >>> 24) === 255) { const [r, g, b] = P.unpack(s.px[i]); if (0.3 * r + 0.59 * g + 0.11 * b > 120) { clipped.push(C.id + ' ' + dir + ' ' + f); break; } }
    }
    if (!want.includes(C.id) || f === 2) continue;           // khung 2 giống khung 0
    const bg = new P.Buf(48, 48); bg.clear([62, 116, 60]);
    s.px.forEach((v, i) => { const a = v >>> 24; if (a) bg.px[i] = a === 255 ? v : P.col(P.mix(P.unpack(bg.px[i]), P.unpack(v), a / 255)); });   // hào quang trong suốt
    items.push({ buf: bg, label: (C.id + ' ' + dir + ' ' + (f + 1)).toUpperCase() });
  }
}
P.save(P.sheet(items, { cols: 9, scale: 3 }), path.join(__dirname, 'preview_npcs.png'));
console.log('khung có điểm sáng ở mép:', clipped.join(', ') || 'không');
