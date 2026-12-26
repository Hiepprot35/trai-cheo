// Sổ các vật đứng của một cảnh (sân trại và map phố đều dùng): thêm, gỡ, đổi mùa, mỗi khung hình cho chúng tự làm việc.
// Vật vào sổ là tự có cử động khớp tên ảnh (behaviors.js): không nối tay ở từng cảnh.
import { Thing, Tree, Bush, Gate, House } from './Thing.js';
import { behaviorOf } from './behaviors.js';
import { LEAVES } from '../systems/effects/bushes.js';
import { loadMapFx } from '../systems/effects/mapFx.js';
import { G } from '../core/data.js';

const classFor = d => {
  if (d.gate) return Gate;
  if (d.kind === 'house') return House;
  if (d.bush) return Bush;
  if (d.kind === 'tree') return Tree;
  return Thing;
};

export class ThingLayer {
  constructor(scene) {
    this.scene = scene;
    this.list = [];
    this.plants = [];          // đồ đung đưa / rụng lá
    this.wind = null;          // hiệu ứng gió đang chạy (fx/maps/plants.js)
    this.stale = false;        // có đồ mới cần gió
    this.closed = false;
    scene.events.once('shutdown', () => { this.closed = true; this.wind?.destroy(); });
  }
  // data.name: tên tra cử động khi ảnh mang khoá khác; data.w, data.h: cỡ nhìn thấy
  add(data) {
    this.animateByName(data);
    const Type = classFor(data), thing = new Type(this.scene, data);
    this.list.push(thing);
    return thing;
  }
  animateByName(data) {
    const im = data.sprite, name = data.name || im.texture.key, b = behaviorOf(name);
    if (!b) return;
    if (b.bush) {
      data.bush = true;
      if (b.leaves) data.palette = LEAVES[b.leaves];
      if (/^cx_flower_/.test(name)) data.kind = 'flower';
    }
    if (b.sway || b.fall) {
      this.plants.push({ im, key: im.texture.key, x: data.x, y: data.y, w: data.w ?? im.displayWidth, h: data.h ?? im.displayHeight, depth: im.depth, sway: b.sway, fall: b.fall });
      this.stale = true;
    }
  }
  // dựng lại gió cho mọi cây còn trong cảnh; file hiệu ứng chỉ tải khi có cây cần
  growWind() {
    this.stale = false;
    loadMapFx('plants').then(create => {
      if (this.closed) return;
      this.wind?.destroy();
      this.plants = this.plants.filter(p => p.im.active);
      this.wind = create(this.scene, { plants: this.plants, season: () => G.season });
    }).catch(err => console.warn('[ThingLayer]', err.message));
  }
  // rút khỏi sổ; phần nhìn thì nơi gọi chọn: smash(), fadeOut(), destroy() hay để hiệu ứng đang chạy lo nốt
  remove(match) {
    const out = [];
    this.list = this.list.filter(t => (match(t) ? (out.push(t), false) : true));
    return out;
  }
  find(match) { return this.list.find(match); }
  setSeason(season) { for (const t of this.list) t.setSeason(season); }
  // walkers[0] là người chơi; phần còn lại (chó, thú, khách) chỉ làm bụi rung
  update(dt, walkers) {
    if (this.stale) this.growWind();
    this.wind?.update(dt);
    const me = walkers[0], ease = Math.min(1, dt * 11);
    for (const t of this.list) {
      if (!t.alive) continue;
      t.step(walkers, dt);
      t.updateCover(me, ease);
    }
  }
  bushes() { return this.list.filter(t => t instanceof Bush && t.alive); }
  // điểm (x, y) có nằm khuất sau tán cây hay mái nhà đứng phía trước không
  covers(x, y) {
    return this.list.some(t => t.occlude && t.alive && t.y > y && t.y - t.occlude.h < y - 8 && Math.abs(t.x - x) < t.occlude.hw + 8);
  }
}
