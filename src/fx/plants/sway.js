// Cây đung đưa theo gió: gốc đứng yên, ngọn lệch nguyên từng hàng pixel nên không nhoè.
// plants: [{ im, x, y, w, h, key, amp, still, bend }]
//   amp   số px ngọn lệch nhiều nhất
//   still phần thân tính từ gốc đứng yên (0..1)
//   bend  độ cong: 1 nghiêng đều, lớn hơn thì chỉ ngọn oằn xuống
import { buildAtlas } from './atlas.js';
import { wind, onScreen } from './wind.js';

const STEP = 1 / 10;

export function createSway(scene, plants, atlasKey) {
  const parts = [], done = new Set();
  for (const p of plants) {
    if (done.has(p.key)) continue;
    done.add(p.key);
    const src = scene.textures.get(p.key).getSourceImage(), w = src.width, h = src.height;
    for (let a = -p.amp; a <= p.amp; a++) parts.push({
      name: `${p.key}@${a}`, w: w + p.amp * 2, h,
      paint(ctx, x, y) {
        for (let row = 0; row < h; row++) {
          const k = Math.max(0, (1 - row / h - p.still) / (1 - p.still));
          ctx.drawImage(src, 0, row, w, 1, x + p.amp + Math.round(a * k ** p.bend), y + row, w, 1);
        }
      },
    });
  }
  buildAtlas(scene, atlasKey, parts);
  // khung rộng thêm đều hai bên nên gốc (0.5, 1) vẫn đúng chỗ
  const list = plants.map(p => {
    p.im.setTexture(atlasKey, `${p.key}@0`);
    return { ...p, level: 0, lag: ((p.x * 7 + p.y * 13) % 100) / 100 * 0.5 };
  });

  let t = 0, acc = STEP;
  return {
    update(dt) {
      t += dt; acc += dt;
      if (acc < STEP) return;
      acc %= STEP;
      const view = scene.cameras.main.worldView;
      for (const p of list) {
        if (!p.im.active || !onScreen(view, p.x, p.y, p.w, p.h)) continue;
        const level = Math.round(wind(p.x + p.y * 0.4, t + p.lag) * p.amp);
        if (level === p.level) continue;
        p.level = level;
        p.im.setFrame(`${p.key}@${level}`, false, false);
      }
    },
    destroy() { if (scene.textures.exists(atlasKey)) scene.textures.remove(atlasKey); },
  };
}
