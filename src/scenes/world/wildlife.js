// Bụi rậm chui qua được (xem systems/bushes.js) và thú rừng của sân trại.
import { G, hit } from '../../core/data.js';
import { isWalkTile } from '../../maps/outdoor.js';
import { makeBush, stepBush, dropBush } from '../../systems/bushes.js';

// cánh hoa bung ra khi lội qua khóm, theo thứ tự cx_flower_0..3
const PETALS = [
  ['#6e1420', '#b82834', '#e8483c', '#ff8c6a', '#ffd0b0'],
  ['#8a2c5c', '#d0528c', '#f47cae', '#ffc0d8', '#ffeaf2'],
  ['#8a5a10', '#d89a18', '#f8c828', '#ffee80', '#fffad0'],
  ['#33347a', '#5058b4', '#7884e0', '#b4bcf8', '#e4e8ff'],
];
// scare: người lại gần chừng này thì bỏ chạy; range: đi quanh nhà xa nhất; step: tốc độ đổi khung
const KINDS = {
  deer: { speed: 22, flee: 72, scare: 52, range: 70, shadow: [22, 7], step: 6, walk: [0, 1, 2, 3] },
  fox: { speed: 30, flee: 68, scare: 46, range: 80, shadow: [22, 6], step: 9, walk: [0, 1, 2, 3] },
  rabbit: { speed: 44, flee: 84, scare: 44, range: 60, shadow: [12, 5], step: 2.6, hop: 6 },
  squirrel: { speed: 46, flee: 80, scare: 38, range: 50, shadow: [11, 4], step: 11, walk: [1, 2, 3] },
};
// loài, rồi điểm ở mong muốn (tự dời ra ô trống gần nhất)
const HOMES = [
  ['deer', 1780, 150], ['deer', 2230, 330], ['deer', 2200, 700],
  ['fox', 2170, 110], ['fox', 1150, 190],
  ['rabbit', 1870, 110], ['rabbit', 1700, 250], ['rabbit', 700, 120], ['rabbit', 2230, 770],
  ['squirrel', 1560, 130], ['squirrel', 2300, 210], ['squirrel', 520, 290],
];

export class Wildlife {
  constructor(scene) {
    this.scene = scene;
    this.bushes = this.scene.clearableProps
      .filter(cp => /^cx_(bush|flower)_/.test(cp.sprite.texture.key))
      .map(cp => makeBush(cp.sprite, cp.x, cp.y, { cp, hw: cp.sprite.width * .42,
        petals: cp.kind === 'flower' ? PETALS[+cp.sprite.texture.key.slice(-1)] : null }));
    this.critters = [];
    for (const [kind, x, y] of HOMES) {
      const at = this.freeSpot(x, y);
      if (!at || !this.scene.textures.exists(`wild_${kind}_f0`)) continue;
      const k = KINDS[kind];
      this.critters.push({
        kind, ...at, home: at, gx: at.x, gy: at.y, dir: Math.random() < .5 ? -1 : 1,
        state: 'idle', timer: Math.random() * 3, ft: 0, frame: 0,
        sh: this.scene.add.image(at.x, at.y - 1, 'shadow').setDisplaySize(...k.shadow).setDepth(at.y - .5),
        im: this.scene.add.image(at.x, at.y, `wild_${kind}_f0`).setOrigin(.5, 1).setDepth(at.y),
      });
    }
  }
  wildFree(x, y) {
    return isWalkTile(x / 16 | 0, y / 16 | 0) && !hit(this.scene.getWorldSolids(), x, y, 6, 4);
  }
  // chỗ dừng chân: đi được và không bị tán cây đứng phía trước che khuất
  wildOpen(x, y) {
    return this.wildFree(x, y) && !this.scene.occluders.some(o => o.im.active && o.sy > y && o.sy - o.h < y - 8 && Math.abs(o.cx - x) < o.hw + 8);
  }
  // đường thẳng từ (x0, y0) tới (x1, y1) có đi được suốt không
  wildClear(x0, y0, x1, y1) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 8);
    for (let i = 1; i <= n; i++) if (!this.wildFree(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false;
    return true;
  }
  freeSpot(x, y) {
    for (let r = 0; r <= 200; r += 8) for (let a = 0; a < 6.28; a += r ? 8 / r : 7) {
      const px = Math.round(x + Math.cos(a) * r), py = Math.round(y + Math.sin(a) * r);
      if (this.wildOpen(px, py)) return { x: px, y: py };
    }
    return null;
  }
  // chạy ra xa người: ưu tiên chui vào một bụi ở phía đối diện, không có thì chọn hướng thoáng
  fleeFrom(a, from) {
    const away = Math.atan2(a.y - from.y, a.x - from.x);
    let target = null;
    if (a.kind === 'rabbit' || a.kind === 'squirrel') {
      let best = 150;
      for (const b of this.bushes) {
        const d = Math.hypot(b.x - a.x, b.y - a.y);
        if (d < best && d > 20 && Math.cos(Math.atan2(b.y - a.y, b.x - a.x) - away) > .3 && this.wildClear(a.x, a.y, b.x, b.y - 2)) { best = d; target = { x: b.x, y: b.y - 2 }; }
      }
    }
    for (const turn of [0, .6, -.6, 1.2, -1.2, 1.9, -1.9]) {
      if (target) break;
      const x = a.x + Math.cos(away + turn) * 90, y = a.y + Math.sin(away + turn) * 90;
      if (this.wildClear(a.x, a.y, x, y) && this.wildOpen(x, y)) target = { x, y };
    }
    for (const turn of [0, 1, -1, 2, -2]) {
      if (target) break;
      const x = a.x + Math.cos(away + turn) * 50, y = a.y + Math.sin(away + turn) * 50;
      if (this.wildClear(a.x, a.y, x, y)) target = { x, y };
    }
    if (!target) return;
    a.gx = target.x; a.gy = target.y; a.state = 'flee'; a.ft = 0;
  }
  updateCritter(a, dt) {
    const k = KINDS[a.kind], me = this.scene.me;
    a.timer -= dt;
    if (a.state !== 'flee' && Math.hypot(me.x - a.x, me.y - a.y) < (me.running ? k.scare * 1.5 : k.scare) && (me.moving || a.state === 'eat')) this.fleeFrom(a, me);
    let frame = 0, lift = 0;
    const dx = a.gx - a.x, dy = a.gy - a.y, d = Math.hypot(dx, dy);
    if ((a.state === 'walk' || a.state === 'flee') && d > 1.5) {
      const fast = a.state === 'flee';
      a.ft += dt * k.step * (fast ? 1.6 : 1);
      let speed = fast ? k.flee : k.speed;
      if (k.hop) {                                  // thỏ: nhún, bật lên, đáp xuống; chỉ tiến lúc đang bay
        const ph = a.ft % 1, air = ph > .2 && ph < .8;
        frame = ph <= .2 ? 1 : air ? 2 : 3;
        if (air) lift = Math.sin((ph - .2) / .6 * Math.PI) * k.hop; else speed = 0;
        speed *= 1.6;
      } else frame = k.walk[Math.floor(a.ft) % k.walk.length];
      const step = Math.min(d, speed * dt), nx = a.x + dx / d * step, ny = a.y + dy / d * step;
      if (this.wildFree(nx, ny)) { a.x = nx; a.y = ny; } else { a.state = 'idle'; a.timer = .5; }
      if (Math.abs(dx) > 1) a.dir = dx < 0 ? -1 : 1;
    } else {
      if (a.state === 'walk' || a.state === 'flee') {
        a.state = a.state === 'flee' ? 'idle' : Math.random() < .6 ? 'eat' : 'idle';
        a.timer = 1.6 + Math.random() * 3;
      } else if (a.timer <= 0) {
        const ang = Math.random() * 6.28, r = 20 + Math.random() * k.range;
        const x = a.home.x + Math.cos(ang) * r, y = a.home.y + Math.sin(ang) * r * .7;
        if (this.wildOpen(x, y) && this.wildClear(a.x, a.y, x, y)) { a.gx = x; a.gy = y; a.state = 'walk'; a.ft = 0; }
        else a.timer = .4;
      }
      // đang ăn thì thỉnh thoảng ngẩng đầu nghe ngóng
      if (a.state === 'eat') frame = (G.t + a.home.x) % 2.6 < 1.9 ? 4 : 0;
    }
    if (frame !== a.frame) { a.frame = frame; a.im.setTexture(`wild_${a.kind}_f${frame}`); }
    const x = Math.round(a.x), y = Math.round(a.y);
    a.im.setPosition(x, y - Math.round(lift)).setFlipX(a.dir < 0).setDepth(y);
    a.sh.setPosition(x, y - 1).setDepth(y - .5);
  }
  updateBushes(dt) {
    const walkers = [this.scene.me, ...this.critters, ...this.scene.dogs];
    // dọn đồ thì clearableProps thành mảng mới: chỉ lúc đó mới dựng lại tập tra cứu
    if (this._liveProps !== this.scene.clearableProps) { this._liveProps = this.scene.clearableProps; this._liveSet = new Set(this.scene.clearableProps); }
    for (let i = this.bushes.length - 1; i >= 0; i--) {
      const b = this.bushes[i];
      if (!b.im.active || !this._liveSet.has(b.cp)) { dropBush(b); this.bushes.splice(i, 1); continue; }
      stepBush(this.scene, b, walkers, dt);
    }
  }
  update(dt) {
    for (const a of this.critters) this.updateCritter(a, dt);
    this.updateBushes(dt);
  }
}
