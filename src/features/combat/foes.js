// Quái: đi tuần, thấy người thì đuổi, lấy đà rồi ra đòn theo đúng khung trong manifest, trúng đòn thì giật lùi,
// hết máu thì tan và một lúc sau mọc lại ở chỗ cũ.
import { G, hit } from '../../core/data.js';
import { combatFx } from './fx.js';

// hp, atk: máu và sát thương; speed: px/giây khi đuổi; sight: tầm phát hiện; range: tầm ra đòn; wait: nghỉ giữa 2 đòn
// steady: trúng đòn thường không đứt đòn đang ra
const STATS = {
  skeleton: { hp: 40, atk: 8, speed: 26, sight: 90, range: 24, wait: 1.1, coin: 6 },
  ghoul: { hp: 30, atk: 6, speed: 32, sight: 90, range: 28, wait: .9, coin: 5 },
  shaman: { hp: 34, atk: 10, speed: 18, sight: 140, range: 120, wait: 2, coin: 10 },
  hound: { hp: 32, atk: 10, speed: 52, sight: 110, range: 26, wait: 1.2, coin: 8 },
  ronin: { hp: 140, atk: 18, speed: 30, sight: 120, range: 34, wait: 1.3, coin: 40, steady: true },
};
const PATROL = 13, LEASH = 190, RESPAWN = 40, BOLT_SPEED = 110;

export class Foes {
  // onHurt(dmg, fromX): quái đánh trúng người; level: một mục trong LEVELS
  constructor(scene, list, monsters, onHurt, level) {
    this.scene = scene; this.onHurt = onHurt; this.level = level; this.bolts = [];
    this.list = list.map(([id, x1, y1, x2, y2], i) => this.make(id, monsters[id], x1, y1, x2, y2, i));
    this.update(0);
  }

  make(id, m, x1, y1, x2, y2, i) {
    const scene = this.scene, sheet = m.sheet.replace('.png', '');
    for (const [name, row] of Object.entries(m.rows)) {
      const key = `${sheet}_${name}`;
      if (!scene.anims.exists(key)) scene.anims.create({ key, repeat: row.loop ? -1 : 0, frames: row.ms.map((duration, f) => ({ key: sheet, frame: row.row * m.cols + f, duration })) });
    }
    const [ax, ay] = m.anchor, [ox, oy] = m.shadow.offset;
    const shadow = scene.add.image(x1, y1, m.shadow.file.replace('.png', ''));
    const im = scene.add.sprite(x1, y1, sheet).setOrigin(ax / m.cell[0], ay / m.cell[1]).play(`${sheet}_idle`);
    const bar = scene.add.graphics();
    const f = {
      id, m, sheet, im, shadow, bar, ox, oy, x1, y1, x2, y2, phase: i * 1.7, dist: Math.hypot(x2 - x1, y2 - y1),
      half: Math.min(14, m.cell[0] / 4), tall: m.cell[1] * .8,
    };
    this.reset(f);
    return f;
  }

  // chỉ số của một loài sau khi nhân độ khó
  statOf(id) {
    const s = STATS[id], k = this.level;
    return { ...s, hp: Math.round(s.hp * k.hp), atk: Math.round(s.atk * k.atk), speed: s.speed * k.speed, wait: s.wait * k.wait, coin: Math.round(s.coin * k.coin) };
  }
  // đổi độ khó: quái về chỗ, đầy máu theo mức mới
  setLevel(level) { this.level = level; this.resetAll(); }

  reset(f) {
    f.stat = this.statOf(f.id);
    Object.assign(f, { x: f.x1, y: f.y1, hp: f.stat.hp, state: 'patrol', t: 0, cool: 0, flash: 0, stun: 0, flip: false, kx: 0, ky: 0 });
    f.stars?.stop(); f.stars = null;
    f.im.setVisible(true).clearTint().play(`${f.sheet}_idle`);
    f.shadow.setVisible(true);
    f.bar.clear();
  }
  resetAll() {
    for (const f of this.list) this.reset(f);
    for (const b of this.bolts) b.im.destroy();
    this.bolts = [];
  }

  get alive() { return this.list.filter(f => f.state !== 'dead'); }

  move(f, dx, dy) {
    const { solids } = this.scene.map, b = this.scene.cfg.bounds;
    const nx = f.x + dx, ny = f.y + dy;
    if (nx > b.x0 && nx < b.x1 && !hit(solids, nx, f.y, 5, 5)) f.x = nx;
    if (ny > b.y0 && ny < b.y1 && !hit(solids, f.x, ny, 5, 5)) f.y = ny;
  }

  // trúng đòn: trừ máu, giật lùi theo hướng (ux, uy); trả true nếu chết
  damage(f, amount, ux, uy, push, stun = 0) {
    f.hp -= amount; f.flash = .12; f.kx = ux * push * 8; f.ky = uy * push * 8;
    if (f.hp <= 0) { this.kill(f); return true; }
    if (stun) {
      f.stun = stun; f.state = 'chase'; f.im.play(`${f.sheet}_idle`);
      f.stars?.stop();
      f.stars = combatFx(this.scene, 'stunned', f.x, f.y - f.tall, { depth: f.y + 40 });
    } else if (!f.stat.steady) { f.state = 'hurt'; f.t = .25; f.im.play(`${f.sheet}_idle`); }
    if (f.state === 'patrol') f.state = 'chase';
    return false;
  }

  kill(f) {
    f.state = 'dead'; f.t = RESPAWN;
    f.stars?.stop(); f.stars = null;
    f.im.setVisible(false); f.shadow.setVisible(false); f.bar.clear();
    this.scene.fx.poof(f.x, f.y - 10);
  }

  update(dt) {
    const me = this.scene.me;
    for (const f of this.list) {
      if (f.state === 'dead') {
        f.t -= dt;
        if (f.t <= 0 && Math.hypot(me.x - f.x1, me.y - f.y1) > 160) { this.reset(f); this.scene.fx.poof(f.x, f.y - 10); }
        continue;
      }
      f.flash = Math.max(0, f.flash - dt);
      f.cool = Math.max(0, f.cool - dt);
      this.think(f, dt, me);
      if (f.kx || f.ky) {
        this.move(f, f.kx * dt, f.ky * dt);
        const k = Math.pow(.0005, dt);
        f.kx *= k; f.ky *= k;
        if (Math.abs(f.kx) + Math.abs(f.ky) < 4) f.kx = f.ky = 0;
      }
      this.draw(f);
    }
    this.updateBolts(dt, me);
  }

  think(f, dt, me) {
    if (f.stun > 0) {
      f.stun -= dt;
      f.stars?.image.setPosition(Math.round(f.x), Math.round(f.y - f.tall + 26)).setDepth(f.y + 40);
      if (f.stun <= 0) { f.stars?.stop(); f.stars = null; }
      return;
    }
    const dx = me.x - f.x, dy = me.y - f.y, d = Math.hypot(dx, dy) || 1;
    if (f.state === 'hurt') { f.t -= dt; if (f.t <= 0) f.state = 'chase'; return; }
    if (f.state === 'attack') return this.attack(f, dt, me);
    if (f.state === 'patrol') {
      if (d < f.stat.sight) { f.state = 'chase'; return; }
      return this.patrol(f, dt, me);
    }
    // đuổi: xa chỗ canh quá thì bỏ
    if (Math.hypot(f.x - f.x1, f.y - f.y1) > LEASH || d > f.stat.sight * 1.8) { f.state = 'patrol'; f.hp = f.stat.hp; return; }
    f.flip = dx < 0;
    const ranged = !!f.m.shot;
    const inRange = d < f.stat.range && (ranged || Math.abs(dy) < 18);
    if (inRange) {
      if (f.cool) f.im.play(`${f.sheet}_idle`, true);
      else { f.state = 'attack'; f.t = 0; f.landed = false; f.ax = f.x; f.ay = f.y; f.im.play(`${f.sheet}_attack`); }
      return;
    }
    this.move(f, dx / d * f.stat.speed * dt, dy / d * f.stat.speed * dt);
    f.im.play(`${f.sheet}_walk`, true);
  }

  patrol(f, dt, me) {
    let tx = f.x1, ty = f.y1;
    if (f.dist) {
      const dur = f.dist / PATROL, p = (G.t + f.phase) % (dur * 2);
      if (p < dur) { tx = f.x2; ty = f.y2; }
    }
    const d = Math.hypot(tx - f.x, ty - f.y);
    if (d < 1.5) { f.flip = me.x < f.x; f.im.play(`${f.sheet}_idle`, true); return; }
    const step = Math.min(d, PATROL * dt);
    this.move(f, (tx - f.x) / d * step, (ty - f.y) / d * step);
    f.flip = tx < f.x;
    f.im.play(`${f.sheet}_walk`, true);
  }

  attack(f, dt, me) {
    const row = f.m.rows.attack;
    f.t += dt * 1000;
    let i = 0, sum = row.ms[0];
    while (f.t >= sum && i < row.ms.length - 1) sum += row.ms[++i];
    const [mx, my] = row.move?.[i] || [0, 0];
    f.x = f.ax + (f.flip ? -mx : mx); f.y = f.ay; f.hopY = my;
    if (!f.landed && i >= row.hit[0]) {
      f.landed = true;
      if (f.m.shot) this.shoot(f, me);
      else {
        const front = (me.x - f.x) * (f.flip ? -1 : 1);
        if (front > -8 && front < f.stat.range + 8 && Math.abs(me.y - f.y) < 20) this.onHurt(f.stat.atk, f.x);
      }
    }
    if (f.t >= sum) { f.state = 'chase'; f.cool = f.stat.wait; f.x = f.ax; f.hopY = 0; }
  }

  shoot(f, me) {
    const [sx, sy] = f.m.shot.from, x = f.x + (f.flip ? -sx : sx), y = f.y + sy;
    const dx = me.x - x, dy = me.y - 14 - y, d = Math.hypot(dx, dy) || 1;
    const im = this.scene.add.image(x, y, 'mon_bolt_sheet', 0).setDepth(f.y + 1).setFlipX(dx < 0);
    this.bolts.push({ im, x, y, vx: dx / d * BOLT_SPEED, vy: dy / d * BOLT_SPEED, t: 2.2, atk: f.stat.atk });
  }
  updateBolts(dt, me) {
    this.bolts = this.bolts.filter(b => {
      b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt;
      b.im.setPosition(Math.round(b.x), Math.round(b.y)).setDepth(b.y + 16);
      const hitMe = Math.abs(b.x - me.x) < 8 && Math.abs(b.y - (me.y - 14)) < 12;
      if (hitMe) this.onHurt(b.atk, b.x - b.vx);
      if (!hitMe && b.t > 0) return true;
      this.scene.fx.bits(b.x, b.y + 8, [0x46dccd, 0xc8fff6], { count: 8 });
      b.im.destroy();
      return false;
    });
  }

  draw(f) {
    const x = Math.round(f.x), y = Math.round(f.y);
    const hop = f.state === 'attack' ? f.hopY || 0 : 0;
    f.im.setPosition(x, y + hop).setFlipX(f.flip).setDepth(f.y);
    if (f.flash) f.im.setTintFill(0xffffff); else f.im.clearTint();
    f.shadow.setPosition(x + f.ox, y + f.oy).setDepth(f.y - .5);
    f.bar.clear();
    if (f.hp >= f.stat.hp) return;
    const w = STATS[f.id].hp > 100 ? 34 : 20, top = y - Math.round(f.tall) - 6;
    f.bar.setDepth(f.y + 1)
      .fillStyle(0x2a1010, 1).fillRect(x - w / 2 - 1, top - 1, w + 2, 4)
      .fillStyle(0xe0483c, 1).fillRect(x - w / 2, top, Math.max(1, Math.round(w * f.hp / f.stat.hp)), 2);
  }
}
