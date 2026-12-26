// Mọi hiệu ứng của game, gọi theo tên qua scene.fx: fx.coin(x, y), fx.thud(x, y), fx.bits(...), fx.splash(x, y).
// Cảnh nào kế thừa BaseScene đều có sẵn. Thêm hiệu ứng pixelfx mới: khai trong systems/effects/pixelfx.js (xem skill game-fx).
import { playFx, FX_NAMES } from '../systems/effects/pixelfx.js';

export class Effects {
  constructor(scene) { this.scene = scene; }

  // name là tên trong pixelfx, hoặc { mod, lift } cho hiệu ứng nằm trong file riêng của map
  play(name, x, y, opts) { return playFx(this.scene, name, x, y, opts); }

  // tim bay (vuốt ve, nói chuyện, nhận thưởng)
  love(x, y, n) { this.scene.hearts.burst(x, y, n); }

  // vài hạt vuông văng ra rồi tan: lá, dăm gỗ, bụi đất
  bits(x, y, cols, { count = 12, spread = 28, rise = 16, depth = y + 40 } = {}) {
    const s = this.scene;
    for (let i = 0; i < count; i++) {
      const px = x + (Math.random() - 0.5) * 18, py = y - 6 - Math.random() * 14, size = Math.random() < 0.5 ? 2 : 3;
      const bit = s.add.rectangle(px, py, size, size, cols[i % cols.length], 1).setDepth(depth);
      s.tweens.add({
        targets: bit, x: px + (Math.random() - 0.5) * spread, y: py - Math.random() * rise + 20, alpha: 0, rotation: (Math.random() - 0.5) * 3,
        duration: 420 + Math.random() * 240, ease: 'Quad.out', onComplete: () => bit.destroy(),
      });
    }
  }

  // nước bắn (tưới, múc, cuốc)
  splash(x, y) {
    const s = this.scene;
    for (let k = 0; k < 7; k++) {
      const dx = (Math.random() - 0.5) * 14, dy = -Math.random() * 5;
      const d = s.add.rectangle(x + dx, y - 2, 2, 2, k % 2 ? 0x5fb8f5 : 0xcceeff).setDepth(y + 10);
      s.tweens.add({ targets: d, x: x + dx * 1.6, y: y - 9 + dy, alpha: 0, duration: 300, onComplete: () => d.destroy() });
    }
  }

  // khúc gỗ rơi ra, nảy một nhịp rồi bay vào người chơi
  logs(x, y, count) {
    const s = this.scene;
    for (let i = 0; i < count; i++) {
      const g = s.add.graphics().setPosition(x, y).setDepth(9.1e4);
      for (const [col, rx, ry, w, h] of [[0x4a2a12, -5, -3, 10, 6], [0x8a5a35, -4, -2, 8, 4], [0xc58a52, -4, -2, 7, 1], [0xe0b583, 2, -1, 2, 2]]) g.fillStyle(col, 1).fillRect(rx, ry, w, h);
      const tx = x + (i - (count - 1) / 2) * 14 + (Math.random() - 0.5) * 6, ty = y + 6 + (Math.random() - 0.5) * 6;
      const fly = () => {
        if (!g.active || !s.me) return g.destroy();
        const sx = g.x, sy = g.y;
        s.tweens.add({
          targets: { u: 0 }, u: 1, duration: 240, ease: 'Quad.in', onComplete: () => g.destroy(),
          onUpdate: tw => {
            if (!g.active || !s.me) return;
            const u = tw.getValue();
            g.setPosition(sx + (s.me.x - sx) * u, sy + (s.me.y - 12 - sy) * u).setScale(1 - u * 0.35);
          },
        });
      };
      s.tweens.add({
        targets: g, x: tx, y: ty - 16, rotation: (Math.random() - 0.5) * 1.2, duration: 210 + i * 35, ease: 'Quad.out',
        onComplete: () => s.tweens.add({ targets: g, y: ty, duration: 220, ease: 'Bounce.out', onComplete: () => s.time.delayedCall(180 + i * 60, fly) }),
      });
    }
  }
}

// mỗi hiệu ứng pixelfx là một phương thức cùng tên: fx.coin(x, y, opts)
for (const name of FX_NAMES) Effects.prototype[name] ||= function (x, y, opts) { return this.play(name, x, y, opts); };
