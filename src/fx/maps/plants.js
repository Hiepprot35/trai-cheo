// Gió trên cây và lá rụng cho mọi cảnh. ThingLayer tự tải file này khi cảnh có đồ khai sway / fall
// trong things/behaviors.js. Không import mã game: cảnh đưa vào qua ctx.
import { createSway } from '../plants/sway.js';
import { createLeafFall } from '../plants/leaves.js';

export default function plantsFx(scene, ctx) {
  const swayed = ctx.plants.filter(p => p.sway).map(p => ({ ...p, ...p.sway }));
  const falling = ctx.plants.filter(p => p.fall).map(p => ({ ...p, ...p.fall }));
  const parts = [
    ...(swayed.length ? [createSway(scene, swayed, `mapfx_sway_${scene.scene.key}`)] : []),
    ...(falling.length ? [createLeafFall(scene, falling, { active: () => ctx.season() !== 'winter' })] : []),
  ];
  return {
    update(dt) { for (const p of parts) p.update(dt); },
    destroy() { for (const p of parts) p.destroy(); },
  };
}

(window.MAPFX ||= {}).plants = plantsFx;
