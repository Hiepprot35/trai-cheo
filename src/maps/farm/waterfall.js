// Hai thác nối ba hồ trên đồi. Sheet theo mùa được bake bởi assets/codixel_terrain_rebuild/export.cjs.
import { G } from '../../core/data.js';
import { TERRAIN } from './terrainData.js';
import { onSceneUpdate } from '../../engine/sceneHooks.js';

const FPS = 11;

export function addWaterfall(scene) {
  for (const f of TERRAIN.falls) {
    const keyOf = () => `${f.id}_${G.season}`;
    const animOf = key => {
      const tex = scene.textures.get(key);
      if (!tex.has('0')) for (let i = 0; i < f.frames; i++) tex.add(String(i), 0, i * f.w, 0, f.w, f.h);
      if (!scene.anims.exists(key)) scene.anims.create({ key, frames: Array.from({ length: f.frames }, (_, i) => ({ key, frame: String(i) })), frameRate: FPS, repeat: -1 });
      return key;
    };
    if (!scene.textures.exists(keyOf())) continue;
    const sprite = scene.add.sprite(f.x, f.y, keyOf()).setOrigin(0).setDepth(-1199);
    let season = null;
    const tick = () => { if (season !== G.season && scene.textures.exists(keyOf())) { season = G.season; sprite.play(animOf(keyOf())); } };
    tick();
    onSceneUpdate(scene, tick);
  }
}
