// tim bay lên khi vuốt ve, nói chuyện, nhận thưởng
import { clamp, texKey } from '../core/data.js';

export class Hearts {
  constructor(scene) { this.scene = scene; this.list = []; }
  burst(x, y, n = 3) {
    for (let i = 0; i < n; i++) {
      const im = this.scene.add.image(x + (Math.random() - .5) * 14, y - 14 - Math.random() * 6, texKey(this.scene, heart())).setDepth(8e5);
      this.list.push({ im, vy: 14 + Math.random() * 10, life: 1.1 + Math.random() * .5 });
    }
  }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const h = this.list[i];
      h.im.y -= h.vy * dt;
      h.life -= dt;
      if (h.life <= 0) { h.im.destroy(); this.list.splice(i, 1); }
      else h.im.setAlpha(clamp(h.life / .5, 0, 1));
    }
  }
}
