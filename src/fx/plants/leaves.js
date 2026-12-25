// Lá lìa cành: rơi chao từ tán xuống gốc, nằm lại một lúc rồi tan. Dùng khung lá wx_leaf của hệ thời tiết.
import { wind } from './wind.js';

// trees: [{ x, y, w, h, depth, variants, rate }]; (x, y) là gốc cây, rate là số lá mỗi giây khi cây trên màn hình
export function createLeafFall(scene, trees, { max = 40, active = () => true } = {}) {
  const pool = Array.from({ length: max }, () => ({ on: false, im: null }));
  let t = 0;

  const spawn = tree => {
    const leaf = pool.find(l => !l.on);
    if (!leaf) return;
    const variant = tree.variants[Math.floor(Math.random() * tree.variants.length)];
    Object.assign(leaf, {
      on: true, variant, age: 0, rest: 0, ph: Math.random() * 6.28,
      x: tree.x + (Math.random() - .5) * tree.w * .75,
      y: tree.y - tree.h * (.35 + Math.random() * .5),
      floor: tree.y + (Math.random() - .5) * 10,
      fall: 13 + Math.random() * 10, depth: tree.depth,
    });
    if (!leaf.im) leaf.im = scene.add.image(0, 0, 'wx_leaf', `${variant}_0`);
    leaf.im.setVisible(true).setAlpha(1).setFlipX(Math.random() < .5);
  };

  return {
    update(dt) {
      t += dt;
      if (!scene.textures.get('wx_leaf').has('0_0')) return;      // hệ thời tiết chưa cắt khung
      const view = scene.cameras.main.worldView;
      if (active()) for (const tree of trees) {
        if (tree.x < view.x - 40 || tree.x > view.right + 40 || tree.y < view.y || tree.y - tree.h > view.bottom) continue;
        if (Math.random() < tree.rate * dt) spawn(tree);
      }
      for (const l of pool) {
        if (!l.on) continue;
        l.age += dt;
        if (l.y < l.floor) {
          const swing = Math.sin(l.age * 3.2 + l.ph);
          l.x += (swing * 14 + 6 + wind(l.x, t) * 16) * dt;
          l.y += l.fall * (.55 + .45 * Math.abs(swing)) * dt;
          l.im.setFrame(`${l.variant}_${Math.floor(l.age * 10 + l.ph) % 8}`).setDepth(Math.max(l.depth, l.y) + 1);
        } else {
          // khung 8 là lá nằm bẹt; lá chạm đất thì nằm dưới chân người
          if (!l.rest) l.im.setFrame(`${l.variant}_8`).setDepth(l.floor - 8);
          l.rest += dt;
          l.im.setAlpha(Math.min(1, (3 - l.rest) / .8));
          if (l.rest > 3) { l.on = false; l.im.setVisible(false); }
        }
        l.im.setPosition(Math.round(l.x), Math.round(Math.min(l.y, l.floor)));
      }
    },
    destroy() { for (const l of pool) l.im?.destroy(); },
  };
}
