// WorldScene: chó Chẻo: thả ra sân, đi theo, ném bóng. Gộp vào prototype ở ../world.js.
import { W, H, clamp, hit, AWAKE, G, moodW, pickW, texKey } from '../../core/data.js';
import { Economy } from '../../systems/economy.js';
import { Quests } from '../../systems/quest.js';
import { say, hud, openDogShop } from '../../ui/ui.js';
import { SFX } from '../../systems/sfx.js';
import { playFx } from '../../systems/pixelfx.js';
import { MapData } from '../../maps/cache.js';
import { OB } from '../../maps/bounds.js';
import { DOG_SCALE, Actor } from '../../engine/Actor.js';
import { moveDog } from '../../systems/pathFollow.js';

export const dogsMethods = {
  pickDogSpot(i) {
    if (i === 0 && !hit(MapData.world.solids, 1040, 924, 5, 5)) return [1040, 924];
    let x = 640, y = 940, k = 0;
    do {
      const inYard = k < 30;
      x = inYard ? 496 + Math.random() * 224 : 1180 + Math.random() * 534;
      y = inYard ? 914 + Math.random() * 18 : 920 + Math.random() * 190;
      k++;
    } while (hit(MapData.world.solids, x, y, 5, 5) && k < 60);
    return [x, y];
  },
  spawnDog(info, i, px, py) {
    const [x, y] = px !== undefined && py !== undefined ? [px, py] : this.pickDogSpot(i);
    const d = {
      i, x, y, sx: x, sy: y,
      dir: 'down', pose: 'sit', f: 0, ft: 0,
      timer: 1 + Math.random() * 4,
      gx: x, gy: y,
      model: Number.isInteger(info?.model) && info.model >= 0 && info.model <= 12 ? info.model : 0,
      sm: Number.isInteger(info?.sm) ? info.sm : (info?.model === 12 ? 12 : info?.model === 7 || info?.model === 8 ? 7 : (info?.model === 5 || info?.model === 6 || info?.model === 10 ? 9 : (info?.model === 9 || info?.model === 11 ? 11 : (i * 5) % 6))),
      hat: typeof info?.hat === 'boolean' ? info.hat : true,
      happy: 0,
      rank: (i * .6180339 + .1) % 1,
      follow: false, fetch: 0,
      speed: 14 + Math.random() * 8,
      _p: 'sit',
    };
    this.dogs.push(d);
    this.dogA.push(new Actor(this));
    return d;
  },
  syncDogs() {
    while (this.dogs.length < Economy.dogs.length) {
      const i = this.dogs.length;
      this.spawnDog(Economy.dogs[i], i);
    }
  },
  openAdopt() {
    openDogShop((dog, idx) => {
      const ang = (idx * 2.1) % (Math.PI * 2);
      let sx = this.me.x + Math.cos(ang) * 20;
      let sy = this.me.y + 10 + Math.sin(ang) * 12;
      if (hit(MapData.world.solids, sx, sy, 5, 5)) [sx, sy] = this.pickDogSpot(idx);
      const d = this.spawnDog(dog, idx, sx, sy);
      d.happy = 4;
      this.burst(d.x, d.y, 5);
      playFx(this, 'poof', d.x, d.y - 8);
      hud(this.dogs.filter(x => x.pose !== 'sleep').length, this.dogs.length);
    });
  },
  updateDisplayDogs(dt) {
    const YB = { x0: 452, x1: 528, y0: 1026, y1: 1074 };
    for (const d of this.displayDogs) {
      d.happy = Math.max(0, d.happy - dt);
      if (d.pose === 'walk') {
        if (moveDog(d, dt, d.speed, MapData.world.solids, YB, MapData.worldNav)) {
          d.pose = 'sit';
          d.timer = 1.2 + Math.random() * 2.8;
        }
      } else {
        d.timer -= dt; d.f = 0;
        if (d.timer <= 0) {
          d.gx = YB.x0 + Math.random() * (YB.x1 - YB.x0);
          d.gy = YB.y0 + Math.random() * (YB.y1 - YB.y0);
          d.pose = 'walk';
        }
      }
    }
  },
  drawDog(d, a) {
    const side = d.pose === 'sleep' || d.dir === 'left' || d.dir === 'right' || (d.pose === 'sit' && d.dir === 'up');
    const face = side ? (d.dir === 'left' ? 'left' : 'right') : d.dir;
    const s = dogSprite(d.pose, face === 'left' ? 'right' : face, d.pose === 'sit' ? 0 : d.f, 1, d.hat, d.happy > 0, d.pose === 'sleep' ? d.sm : d.model, d.i * 13);
    a.set(s.c, d.x, d.y, s.fx, s.fy, face === 'left', s.sw, s.scale || DOG_SCALE);
  },
  drawBall() {
    const b = this.ball; if (!b) return;
    let bx = b.x, by = b.y, z = 0;
    if (b.state === 'fly') { bx = lerp(b.from[0], b.x, b.tt); by = lerp(b.from[1], b.y, b.tt); z = Math.sin(b.tt * Math.PI) * 22; } else if (b.state === 'carry') z = 8;
    const c = this.ballCanvas || (this.ballCanvas = ball16('#e63946'));
    const k = texKey(this, c); this.ballA.im.setTexture(k).setOrigin(.5, 1).setPosition(Math.round(bx), Math.round(by - z)).setDepth(by + 1);
    this.ballA.sh.setPosition(Math.round(bx), Math.round(by) - 1).setDisplaySize(5, 2).setDepth(by);
  },
  updateDogs(dt) {
    if (G.t > this.nextMood) { this.sitW = moodW(3); this.sleepW = moodW(6); this.nextMood = G.t + 30 + Math.random() * 40; }
    const frac = track(AWAKE, G.h), calling = G.t < G.callUntil, me = this.me;
    for (const d of this.dogs) {
      d.happy = Math.max(0, d.happy - dt);
      if (!calling) d.follow = false;
      const awake = d.rank < frac;
      if (d.fetch) continue;
      if (d.follow && d.pose !== 'sleep') {
        const a = d.i * 2.399, rr = 18 + Math.sqrt(d.rank) * 62;
        d.gx = me.x + Math.cos(a) * rr; d.gy = me.y + Math.sin(a) * rr * .7;
        const far = Math.hypot(d.gx - d.x, d.gy - d.y);
        if (far > 5) { d.pose = 'walk'; if (moveDog(d, dt, Math.min(46, 16 + far * .5), MapData.world.solids, OB, MapData.worldNav)) d.pose = 'sit'; } else d.pose = 'sit';
        continue;
      }
      if (!awake && !d.happy) {
        if (Math.hypot(d.sx - d.x, d.sy - d.y) > 4) { d.pose = 'walk'; d.gx = d.sx; d.gy = d.sy; if (moveDog(d, dt, 22, MapData.world.solids, OB, MapData.worldNav)) { d.sx = d.x; d.sy = d.y; } }
        else { d.pose = 'sleep'; d.ft += dt * .6; d.f = Math.floor(d.ft * 1.3) % 2; }
        continue;
      }
      if (d.pose === 'sleep') { d.pose = 'sit'; d.timer = 1 + Math.random() * 3; }
      if (d.pose === 'walk') {
        if (this.weather?.current?.kind === 'snow') {
          d._pawCd = (d._pawCd || 0) - dt;
          if (d._pawCd <= 0) { d._pawCd = 0.28; this.addFootprint(d.x, d.y - 1, d.dir, true); }
        }
        if (moveDog(d, dt, d.speed, MapData.world.solids, OB, MapData.worldNav)) { d.pose = 'sit'; d.timer = 2 + Math.random() * 7; }
      }
      else { d.timer -= dt; d.f = 0; if (d.timer <= 0) { if (Math.random() < .55) { let ok = false; for (let t = 0; t < 10; t++) { const a = Math.random() * 6.28, r = 20 + Math.random() * 90, tx = clamp(d.sx + Math.cos(a) * r, 414, W - 30), ty = clamp(d.sy + Math.sin(a) * r * .7, 60, H - 20); if (!hit(MapData.world.solids, tx, ty, 5, 5)) { d.gx = tx; d.gy = ty; ok = true; break; } } if (ok) d.pose = 'walk'; else d.timer = 1 + Math.random() * 2; } else d.timer = 2 + Math.random() * 6; } }
    }
    for (const d of this.dogs) if (d._p !== d.pose) { d._p = d.pose; if (d.pose === 'sleep') d.sm = d.model === 12 ? 12 : (d.model === 7 || d.model === 8) ? 7 : (d.model === 5 || d.model === 6 || d.model === 10) ? 9 : (d.model === 9 || d.model === 11) ? 11 : pickW(this.sleepW); }
    this.updateBall(dt);
  },
  updateBall(dt) {
    const ball = this.ball; if (!ball) return;
    const me = this.me, t = G.t;
    if (ball.state === 'fly') {
      ball.tt += dt * 2.2;
      if (ball.tt >= 1) { ball.tt = 1; ball.state = 'rest'; ball.t0 = t; let best = null, bd = 260; for (const d of this.dogs) if (d.pose !== 'sleep' && !d.fetch) { const dd = Math.hypot(d.x - ball.x, d.y - ball.y); if (dd < bd) { bd = dd; best = d; } } if (best) { best.fetch = 1; ball.dog = best; } }
      return;
    }
    const d = ball.dog;
    if (!d) { if (t - ball.t0 > 5) { this.ball = null; this.ballA.show(false); } return; }
    d.happy = .2;
    if (d.fetch === 1) { d.gx = ball.x; d.gy = ball.y; d.pose = 'walk'; moveDog(d, dt, 64, MapData.world.solids, OB, MapData.worldNav); d.ft += dt * 6; d.f = Math.floor(d.ft) % 4; if (Math.hypot(d.x - ball.x, d.y - ball.y) < 5) { d.fetch = 2; ball.state = 'carry'; } }
    else if (d.fetch === 2) {
      d.gx = me.x; d.gy = me.y + 6; d.pose = 'walk'; moveDog(d, dt, 58, MapData.world.solids, OB, MapData.worldNav); d.ft += dt * 6; d.f = Math.floor(d.ft) % 4;
      ball.x = d.x + (d.dir === 'left' ? -5 : d.dir === 'right' ? 5 : 0); ball.y = d.y - 3;
      if (Math.hypot(d.x - me.x, d.y - me.y - 6) < 16) {
        d.fetch = 0; d.pose = 'sit'; d.timer = 3; d.happy = 3; this.burst(d.x, d.y, 3);
        Economy.earn(10); SFX.play('coin');
        Quests.progress('fetch', 1);
        say('Giỏi quá! Chẻo #' + (d.i + 1) + ' nhặt bóng về rồi (+10 Xu)');
        this.ball = null; this.ballA.show(false);
      }
    }
    if (this.ball && this.ball.state !== 'fly' && t - (this.ball.t0 || t) > 18) { if (this.ball.dog) { this.ball.dog.fetch = 0; this.ball.dog.pose = 'sit'; } this.ball = null; this.ballA.show(false); }
  },
};
