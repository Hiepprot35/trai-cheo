// node export_more.cjs -> export/npc/<tên sheet game>.png (hàng: xuống, trái, phải, lên; cột: 4 khung)
const fs = require('fs'), path = require('path'), os = require('os');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const M = require('./npcs_more.cjs');
const out = path.join(__dirname, 'export', 'npc');
fs.mkdirSync(out, { recursive: true });
let clipped = [];
for (const C of M.CAST) {
  const sheet = new P.Buf(48 * M.FRAMES, 48 * M.DIRS.length);
  M.DIRS.forEach((dir, row) => {
    for (let f = 0; f < M.FRAMES; f++) {
      const s = M.draw(C, dir, f);
      for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
        const v = s.px[y * 48 + x];
        sheet.px[(row * 48 + y) * sheet.w + f * 48 + x] = v;
        if (v >>> 24 && (x === 0 || x === 47 || y === 0 || y === 47)) clipped.push(C.id);
      }
    }
  });
  P.save(sheet, path.join(out, C.id + '.png'));
}
console.log(M.CAST.length, 'sheet; chạm mép:', [...new Set(clipped)].join(', ') || 'không');
