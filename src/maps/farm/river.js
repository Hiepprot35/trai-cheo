// Vệt nắng lấp lánh trôi theo dòng sông giữa bản đồ (sông vẽ sẵn trong nền).
import { TERRAIN } from './terrainData.js';
import { onSceneUpdate } from '../../engine/sceneHooks.js';

const N = 70, SPEED = 14;          // px/giây, nước suối lững lờ

// river: { rows: [[x trái, x phải] mỗi 8px], cuts: [[y0, y1] đoạn bị cầu/thác che], depth }; bỏ trống = sông trại
export function addRiverGlints(scene, river) {
  const rows = river?.rows || TERRAIN.river, top = rows.findIndex(Boolean) * 8, span = rows.length * 8 - top;
  const g = scene.add.graphics().setDepth(river?.depth ?? -4999);
  const cuts = river?.cuts || [...TERRAIN.bridges.map(b => [b.y0 - 12, b.y1 + 6]), ...TERRAIN.falls.filter(f => f.id.startsWith('song')).map(f => [f.y - 4, f.y + f.h - 8])];
  const seeds = Array.from({ length: N }, (_, i) => ({ at: (i * 0.618 % 1) * span, side: (i * 0.377 % 1) * 2 - 1, len: 2 + (i % 3), ph: i * 1.7 }));
  let t = 0, acc = 0;
  const tick = (_, ms) => {
    t += ms / 1000; acc += ms;
    if (acc < 80) return;
    acc = 0; g.clear();
    for (const s of seeds) {
      const y = Math.floor(top + (s.at + t * SPEED) % span), rv = rows[y >> 3];
      const glow = Math.sin(t * 1.6 + s.ph);
      if (!rv || glow < 0 || cuts.some(([a, b]) => y >= a && y < b)) continue;
      const x = Math.round((rv[0] + rv[1]) / 2 + s.side * ((rv[1] - rv[0]) / 2 - 6));
      g.fillStyle(glow > 0.75 ? 0xf2ffff : 0xa5e4ec, 1).fillRect(x, y, 1, glow > 0.4 ? s.len + 2 : s.len);
    }
  };
  onSceneUpdate(scene, tick);
}
