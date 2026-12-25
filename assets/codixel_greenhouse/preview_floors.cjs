// node preview_floors.cjs <thư mục tạm> : mỗi kiểu nền một PNG (kèm đồ mặc định), rồi preview_floors.py ghép thành tờ
const path = require('path'), os = require('os');
const P = require(path.join(os.homedir(), '.claude/skills/codixel/core/pixel.js'));
const { W, H, build, FLOOR_IDS } = require('./room.cjs');
const furn = require('./furnish.cjs').furnish();
for (const id of FLOOR_IDS) {
  const { bg } = build({ shadows: furn.shadows, floor: id });
  const scene = new P.Buf(W, H); scene.px.set(bg.px);
  for (const p of [...furn.props].sort((a, b) => a.sy - b.sy)) {
    const s = furn.sprites[p.name];
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const c = s.px[j * s.w + i]; if ((c >>> 24) > 127) scene.pset(p.x + i, p.y + j, c); }
  }
  P.save(scene, path.join(process.argv[2], 'floor_' + id + '.png'));
}
