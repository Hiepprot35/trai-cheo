// WorldScene: Chẻo Nơ, bé chó cưỡi được. Gộp vào prototype ở ../world.js.
import { hit } from '../../core/data.js';
import { say } from '../../ui/ui.js';
import { MapData } from '../../maps/cache.js';
import { OB } from '../../maps/farm/bounds.js';
import { CHAR_SCALE, Actor } from '../../engine/Actor.js';
import { moveDog } from '../../systems/nav/pathFollow.js';
import { MOUNT_NAME, mountCallMethods } from '../base/mountCall.js';

export { MOUNT_NAME };
const HOME = [1222, 992]; // khoảng trống cạnh chỗ nhân vật xuất hiện, không bị cây che
const free = (x, y) => !hit(MapData.world.solids, x, y, 6, 5);
// tìm chỗ trống gần (x, y)
const spot = (x, y) => {
  if (free(x, y)) return [x, y];
  for (let r = 8; r <= 96; r += 8) for (let a = 0; a < 8; a++) {
    const nx = x + Math.cos(a * Math.PI / 4) * r, ny = y + Math.sin(a * Math.PI / 4) * r;
    if (free(nx, ny)) return [nx, ny];
  }
  return [x, y];
};

export const mountMethods = {
  useWhileMounted() { return false; },
  createMount() {
    const [x, y] = spot(...HOME);
    this.mountDog = { x, y, hx: x, hy: y, sx: x, sy: y, gx: x, gy: y, dir: 'right', pose: 'stand', timer: 4, dist: 0 };
    this.mountA = new Actor(this);
  },
  // gọi bằng nút: bé đang ở gần thì chạy từ chỗ bé, xa quá thì chạy vào từ mép màn hình
  mountFrom() {
    const d = this.mountDog, p = this.me;
    if (d && Math.hypot(d.x - p.x, d.y - p.y) < 240) return [d.x, d.y];
    return mountCallMethods.mountFrom.call(this);
  },
  nearMount() {
    const d = this.mountDog;
    return !!d && !this.me.mounted && Math.hypot(d.x - this.me.x, d.y - this.me.y) < 30;
  },
  mount() {
    const d = this.mountDog, p = this.me;
    if (this.sittingBench) this.standUpBench();
    if (free(d.x, d.y)) { p.x = d.x; p.y = d.y; }
    if (d.pose !== 'sleep') p.dir = d.dir;
    this.stopMountCall();
    this.hopOn();
  },
  dismount(quiet = false) {
    const p = this.me, d = this.mountDog;
    if (!d || !p?.mounted) return;
    p.mounted = false;
    // bé bước sang bên cạnh để không đè lên người
    const side = p.dir === 'left' ? 1 : -1;
    const [x, y] = free(p.x + side * 20, p.y) ? [p.x + side * 20, p.y] : free(p.x - side * 20, p.y) ? [p.x - side * 20, p.y] : [p.x, p.y];
    Object.assign(d, { x, y, sx: x, sy: y, gx: x, gy: y, pose: 'stand', timer: 4, dir: p.dir === 'left' ? 'left' : 'right' });
    this.mountA.show(true);
    if (!quiet) say(`${MOUNT_NAME} đợi ở đây nhé.`, 1800);
  },
  // thả rông: đứng, đi loanh quanh, nằm ngủ; người lại gần thì dậy
  updateMount(dt) {
    const d = this.mountDog, p = this.me;
    if (!d) return;
    if (p.mounted) { d.x = p.x; d.y = p.y; return; }
    if (this.caller) return; // đang chạy tới theo tiếng gọi
    const far = Math.hypot(d.x - p.x, d.y - p.y);
    if (far > 420 && (d.sx !== d.hx || d.sy !== d.hy)) { // đi xa rồi thì bé tự về sân
      Object.assign(d, { x: d.hx, y: d.hy, sx: d.hx, sy: d.hy, pose: 'stand', timer: 3 });
      return;
    }
    if (far < 40) {
      if (d.pose !== 'stand') d.pose = 'stand';
      d.timer = Math.max(d.timer, 2);
      d.dir = p.x < d.x ? 'left' : 'right';
      return;
    }
    if (d.pose === 'walk') {
      const ox = d.x, oy = d.y;
      const done = moveDog(d, dt, 20, MapData.world.solids, OB, MapData.worldNav);
      d.dist += Math.hypot(d.x - ox, d.y - oy);
      if (done) { d.pose = 'stand'; d.timer = 2 + Math.random() * 3; }
      return;
    }
    d.timer -= dt;
    if (d.timer > 0) return;
    const r = Math.random();
    if (d.pose === 'stand' && r < .45) {
      const [x, y] = spot(d.sx + (Math.random() - .5) * 70, d.sy + (Math.random() - .5) * 36);
      d.gx = x; d.gy = y; d.pose = 'walk';
    } else if (d.pose === 'stand' && r < .75) { d.pose = 'sleep'; d.timer = 9 + Math.random() * 10; }
    else { d.pose = 'stand'; d.timer = 2 + Math.random() * 3; }
  },
  drawMount() {
    const d = this.mountDog;
    if (!d) return;
    if (this.me.mounted || this.caller) { this.mountA.show(false); return; }
    this.mountA.show(true);
    if (d.pose === 'sleep') {
      const s = dogSprite('sleep', 'right', 0, 1, false, false, 1);
      this.mountA.set(s.c, d.x, d.y, s.fx, s.fy, d.dir === 'left', s.sw, CHAR_SCALE);
      return;
    }
    const view = d.pose === 'walk' && (d.dir === 'up' || d.dir === 'down') ? d.dir : 'side';
    const s = mountSprite(view, d.pose, d.dist, false);
    if (s) this.mountA.set(s.c, d.x, d.y, s.fx, s.fy, d.dir === 'left', s.sw, CHAR_SCALE);
  },
};
