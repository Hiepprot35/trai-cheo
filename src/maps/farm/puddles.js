// Vũng nước mưa gợn sóng trên đất; mùa đông ẩn đi. Sheet do assets/codixel_terrain_pixel/export.cjs sinh.
import { G } from '../../core/data.js';
import { onSceneUpdate } from '../../engine/sceneHooks.js';

const FRAMES = 12;

export function addPuddles(scene, puddles) {
  const sprites = [];
  puddles.forEach((p, i) => {
    const key = `puddle_${p.n}`;
    if (!scene.textures.exists(key)) return;
    const tex = scene.textures.get(key);
    if (!tex.has('0')) for (let f = 0; f < FRAMES; f++) tex.add(String(f), 0, f * p.w, 0, p.w, p.h);
    if (!scene.anims.exists(key)) scene.anims.create({ key, frames: Array.from({ length: FRAMES }, (_, f) => ({ key, frame: String(f) })), frameRate: 9, repeat: -1 });
    // ngay trên nền, dưới luống đất và đồ bày
    sprites.push(scene.add.sprite(p.x, p.y, key, '0').setOrigin(0).setDepth(-9000).play({ key, startFrame: i % FRAMES }));
  });
  let season = null;
  const tick = () => { if (season !== G.season) { season = G.season; for (const s of sprites) s.setVisible(season !== 'winter'); } };
  tick();
  onSceneUpdate(scene, tick);
}
