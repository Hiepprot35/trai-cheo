// dấu chân người và chó in trên tuyết, mờ dần rồi mất
const MAX = 180;

export class Footprints {
  constructor(scene) {
    this.g = scene.add.graphics().setDepth(-9900);
    this.list = [];
    this.dirty = false;
  }
  add(x, y, dir, isPaw = false) {
    const life = isPaw ? 9 : 14;
    this.list.push({ x, y, dir, isPaw, life });
    if (this.list.length > MAX) this.list.shift();
    this.dirty = true;
  }
  update(dt) {
    const g = this.g, list = this.list;
    if (!list.length) {
      if (this.dirty) { g.clear(); this.dirty = false; }
      return;
    }
    g.clear();
    for (let i = list.length - 1; i >= 0; i--) {
      const fp = list[i];
      fp.life -= dt;
      if (fp.life <= 0) { list.splice(i, 1); continue; }
      const a = Math.min(1, fp.life / 4) * (fp.isPaw ? 0.55 : 0.72);
      const px = Math.round(fp.x), py = Math.round(fp.y);
      if (fp.isPaw) {
        g.fillStyle(0x7c97b8, a);
        g.fillRect(px, py, 2, 2);
        g.fillStyle(0xffffff, a * 0.45);
        g.fillRect(px, py + 2, 2, 1);
      } else if (fp.dir === 'left' || fp.dir === 'right') {
        g.fillStyle(0x7c97b8, a);
        g.fillRect(px - 2, py - 1, 4, 2);
        g.fillStyle(0xd8e8f8, a * 0.5);
        g.fillRect(px - 2, py + 1, 4, 1);
      } else {
        g.fillStyle(0x7c97b8, a);
        g.fillRect(px - 1, py - 1, 2, 3);
        g.fillStyle(0xd8e8f8, a * 0.5);
        g.fillRect(px - 1, py + 2, 2, 1);
      }
    }
  }
}
