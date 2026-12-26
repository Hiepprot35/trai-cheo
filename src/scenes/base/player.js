// người chơi: vẽ và di chuyển (trộn vào BaseScene)

import { hit, G, input, keys } from '../../core/data.js';
import { Life } from '../../systems/progress/life.js';
import { CHAR_SCALE } from '../../engine/Actor.js';

export const playerMethods = {
  drawMe() {
    const p = this.me, d = p.dir || 'down';
    if (p.mounted) { // đang cưỡi Chẻo Nơ
      const view = d === 'up' || d === 'down' ? d : 'side';
      const s = mountSprite(view, p.moving ? (p.running ? 'run' : 'trot') : 'stand', p.rideDist, true);
      if (s) { this.meA.set(s.c, p.x, p.y, s.fx, s.fy, d === 'left', s.sw, CHAR_SCALE); return; }
    }
    if (p.sitting && typeof heroSit === 'function') {
      const s = heroSit(G.outfit);
      this.meA.set(s, p.x, p.y, ...heroFoot(), false, 10, CHAR_SCALE * heroScale());
      return;
    }
    if (p.swing) { // đang ra đòn: khung thân + vũ khí do features/combat dựng
      this.meA.set(p.swing.canvas(), p.x, p.y, ...p.swing.foot, false, 12, p.swing.scale);
      return;
    }
    if (p.hoeT > 0 && typeof girlHoe === 'function') {
      const prog = 1 - p.hoeT / (p.hoeDur || 0.42);
      const tool = p.tool || 'hoe';
      const frames = HERO_ANIM.rows[tool].count;
      const hs = girlHoe(d, Math.min(frames - 1, Math.floor(prog * frames)), G.outfit, tool);
      this.meA.set(hs, p.x, p.y, ...heroFoot(), false, 12, CHAR_SCALE * heroScale());
      return;
    }
    const act = p.moving ? (p.running ? 'run' : 'walk') : 'idle';
    const fi = p.moving ? p.f : Math.floor(G.t * HERO_ANIM.rows.idle.fps);
    const s = hero(d, fi, G.outfit, act);
    this.meA.set(s, p.x, p.y, ...heroFoot(), false, 12, CHAR_SCALE * heroScale());
  },
  movePlayer(dt, solids, b) {
    const p = this.me;
    if (p.swing) { // ra đòn thì đứng lại
      p.moving = p.running = false;
      this.doorLock = Math.max(0, this.doorLock - dt);
      return [0, 0];
    }
    if (p.hoeT > 0) {
      p.hoeT = Math.max(0, p.hoeT - dt);
      if (!p.hoeT) p.tool = null;
      p.moving = false;
      p.running = false;
      this.doorLock = Math.max(0, this.doorLock - dt);
      return [0, 0];
    }
    const [ix, iy] = input(); p.moving = !!(ix || iy);
    p.running = p.moving && keys.has('shift') && !Life.starving;
    if (p.moving) {
      if (this._decorUseMouse) this._decorUseMouse = false;
      const sp = p.mounted ? (p.running ? 150 : 96) : p.running ? 90 : 64, nx = p.x + ix * sp * dt, ny = p.y + iy * sp * dt;
      const ox = p.x, oy = p.y;
      if (!hit(solids, nx, p.y, 4, 5) && nx > b.x0 && nx < b.x1) p.x = nx;
      if (!hit(solids, p.x, ny, 4, 5) && ny > b.y0 && ny < b.y1) p.y = ny;
      p.dir = Math.abs(ix) > Math.abs(iy) ? (ix < 0 ? 'left' : 'right') : iy < 0 ? 'up' : 'down';
      if (p.mounted) p.rideDist += Math.hypot(p.x - ox, p.y - oy); // khung chân đi theo quãng đường, không trượt
      p.ft += dt * (p.running ? 10 : 8.5); p.f = Math.floor(p.ft) % HERO_ANIM.rows.walk.count;
      if (this.weather && this.weather.current?.kind === 'snow') {
        if (this._lastFx === null) { this._lastFx = p.x; this._lastFy = p.y; }
        const stepD = Math.hypot(p.x - this._lastFx, p.y - this._lastFy);
        if (stepD > 40) { this._lastFx = p.x; this._lastFy = p.y; }
        else {
          this._footDist += stepD;
          this._lastFx = p.x; this._lastFy = p.y;
          if (this._footDist >= 6.5) {
            this._footDist = 0;
            this._footSide *= -1;
            const perp = Math.abs(ix) > Math.abs(iy) ? [0, 1] : [1, 0];
            this.addFootprint(p.x + perp[0] * this._footSide * 2.2, p.y - 1 + perp[1] * this._footSide * 1.4, p.dir, false);
          }
        }
      }
    } else { p.f = 0; p.ft = 0; this._lastFx = null; this._lastFy = null; }
    this.doorLock = Math.max(0, this.doorLock - dt);
    return [ix, iy];
  },
  addFootprint(x, y, dir, isPaw) { this.footprints.add(x, y, dir, isPaw); },
};
