import { hit, G, tickClock, texKey } from '../core/data.js';
import { CW, CH, MENU_SPOT } from '../maps/interiors/cafe.js';
import { MapData } from '../maps/cache.js';
import { CB } from '../maps/farm/bounds.js';
import { SHOP_CATALOGS } from '../systems/progress/economy.js';
import { findPath } from '../systems/nav/path.js';
import { moveDog } from '../systems/nav/pathFollow.js';
import { SFX } from '../systems/audio/sfx.js';
import { Tool } from '../systems/tools.js';
import { UI, say, flash, setUse, fade, openShop } from '../ui/ui.js';
import { Actor, DOG_SCALE } from '../engine/Actor.js';
import { BaseScene, zoomFor } from './base/BaseScene.js';
import { idleBob, hopOffset, showActIcon } from './base/npcMotion.js';

/* ======================= QUÁN CÀ PHÊ ======================= */
const EXIT_X = [224, 256];
const IDLE = { on: [2.6, 2], off: [1.8, 2.6], waveDist: 42, amp: 1.4, freq: 8 };

export class CafeScene extends BaseScene {
  constructor() { super('Cafe'); }
  get placeName() { return 'Quán cà phê'; }
  questNav() { return MapData.cafeNav; }
  mapDetail() {
    return {
      bg: MapData.cafe.bg,
      pins: [
        { x: MENU_SPOT.x, y: MENU_SPOT.y, label: 'Quầy cà phê & bánh', color: '#b45309' },
        { x: CW / 2, y: CH - 12, label: 'Cửa ra Trại Chẻo', color: '#16a34a' },
      ],
    };
  }
  create() {
    this.initBase(CW, CH);
    this.cameras.main.setBackgroundColor('#2a1a12');
    this.add.image(0, 0, texKey(this, MapData.cafe.bg)).setOrigin(0).setDepth(-1e4);
    this.initLighting(MapData.cafe);
    this.seats = MapData.cafe.seats.map((s, i) => ({ ...s, dir: 'down', pose: 'sit', f: 0, ft: 0, gx: s.x, gy: s.y, timer: 1 + i * .8, speed: 14 + Math.random() * 8, happy: 0 }));
    this.dogA = this.seats.map(() => new Actor(this));
    this.guests = MapData.cafe.guests.map((g, i) => {
      const a = new Actor(this); if (g.tint != null) a.im.setTint(g.tint);
      const ic = this.add.image(0, 0, 'shadow').setOrigin(.5, 1).setDepth(7e5).setVisible(false);
      return { ...g, a, ic, homeX: g.x, homeY: g.y, gx: g.x, gy: g.y, path: null, flip: false, timer: 1 + i * .7, actOn: g.action === 'brew', hop: 0, phase: i * 1.3, saidAt: -20 };
    });
    this.events.on('wake', () => this.arrive());
    this.arrive(true);
  }
  arrive(first) {
    UI.act = k => this.act(k);
    this.syncSceneUI('Quán cà phê');
    this.me.x = CW / 2; this.me.y = CH - 14; this.me.dir = 'up'; this.doorLock = .8;
    this.cameras.main.setZoom(zoomFor()); this.fitTint(); this.cam(true);
    if (first) say('Quán ấm áp! Đứng trước quầy bấm E để mua/bán đồ uống & bánh');
  }
  nearMenu() { return Math.hypot(this.me.x - MENU_SPOT.x, this.me.y - MENU_SPOT.y) < 14; }
  nearGuest() { let best = null, bd = 26; for (const g of this.guests) { const d = Math.hypot(g.x - this.me.x, g.y - this.me.y); if (d < bd) { bd = d; best = g; } } return best; }
  act(kind) {
    if (G.modal) return;
    if (kind === 'use') {
      if (this.nearMenu()) {
        return openShop('Quán cà phê Trại Chẻo', SHOP_CATALOGS.cafe, () => {
          const d = this.seats[Math.floor(Math.random() * this.seats.length)];
          if (d) { d.happy = 3; this.fx.love(d.x, d.y, 3); }
        });
      }
      const g = this.nearGuest();
      if (g) return this.talkNpc(g);
      const free = Tool.anywhereAct();
      if (!free) return say(`Khu này không dùng được ${Tool.name()}`, 2000);
      kind = free;
    }
    flash(kind);
    if (kind === 'pet') {
      const d = this.nearestTo(this.seats, 30); if (!d) return say('Lại gần một bé rồi vuốt ve nhé');
      this.petDog(d, ['Ngoan quá! (+3 Xu)', 'Chẻo thích lắm! (+3 Xu)', 'Hự hự, vẫy đuôi kìa! (+3 Xu)', 'Bé cười toe toét! (+3 Xu)']);
    } else if (kind === 'ball') say('Ra sân chơi bóng nhé, trong quán chật lắm');
    else if (kind === 'call') this.callDogs(this.seats);
  }
  pickCafeSpot() {
    for (let i = 0; i < 20; i++) {
      const x = 26 + Math.random() * (CW - 52);
      const y = 144 + Math.random() * (CH - 158);
      if (!hit(MapData.cafe.solids, x, y, 6, 6)) return [x, y];
    }
    return [256, 186];
  }
  // đi theo các điểm đã tính sẵn: hai ô trống kề nhau thì đoạn nối cũng trống, không cần dò va chạm lại
  walkGuest(g, step) {
    while (step > 0 && g.path.length) {
      const p = g.path[0], dx = p.x - g.x, dy = p.y - g.y, l = Math.hypot(dx, dy);
      if (l <= step) { g.x = p.x; g.y = p.y; g.path.shift(); step -= l; }
      else { g.x += dx / l * step; g.y += dy / l * step; step = 0; }
    }
  }
  updateGuests(dt) {
    for (const g of this.guests) {
      g.hop = Math.max(0, g.hop - dt);
      g.timer -= dt;
      const dist = Math.hypot(g.x - this.me.x, g.y - this.me.y);
      let showIcon = false, dy = 0, iconKind = g.action, moving = false;
      if (g.action === 'brew') {
        if (g.timer <= 0) {
          if (Math.random() < .7) { g.gx = 182 + Math.random() * 156; g.speed = 11 + Math.random() * 12; g.timer = 2.5 + Math.random() * 4; }
          else { g.gx = g.x; g.timer = 1 + Math.random() * 3.5; }
          g.actOn = Math.random() < .6;
        }
        const dx = g.gx - g.x;
        if (Math.abs(dx) > 1.5) { g.x += Math.sign(dx) * Math.min(Math.abs(dx), (g.speed || 14) * dt); g.flip = dx < 0; moving = true; dy = -Math.abs(Math.sin(G.t * 8 + g.phase)) * 1.2; }
        showIcon = g.actOn || dist < 38;
      } else if (g.action === 'wander') {
        if (g.timer <= 0) {
          if (Math.random() < .7) {
            [g.gx, g.gy] = this.pickCafeSpot();
            g.path = findPath(MapData.cafeWalkNav, g.x, g.y, g.gx, g.gy, 2000);
            g.speed = 10 + Math.random() * 14;
            g.timer = 4 + Math.random() * 5;
            g.actKind = null;
          } else {
            g.path = null;
            const pool = ['sip', 'music', 'chat', 'wave', null];
            g.actKind = pool[Math.floor(Math.random() * pool.length)];
            g.timer = .8 + Math.random() * 5.2;
          }
        }
        if (g.path?.length) {
          const flipX = g.x;
          this.walkGuest(g, (g.speed || 14) * dt);
          if (Math.abs(g.x - flipX) > .01) g.flip = g.x < flipX;
          moving = true; dy = -Math.abs(Math.sin(G.t * 8 + g.phase)) * 1.2;
        } else if (g.actKind) { iconKind = g.actKind; showIcon = true; }
      } else {
        ({ dy, show: showIcon } = idleBob(g, this.me, dist, IDLE));
      }
      dy += hopOffset(g);
      const gFrame = moving ? (Math.floor(G.t * 7 + g.phase) % 4) : (Math.floor(G.t * 1.6 + g.phase) % 2);
      const spr = guestSprite(g.sprite, gFrame, moving);
      g.a.set(spr, g.x, g.y + dy, spr.width / 2, spr.height - 2, g.flip, 12);
      showActIcon(this, g, showIcon, iconKind, dy);
    }
  }
  update(_, ms) {
    const dt = Math.min(.05, ms / 1000); G.t += dt; tickClock(dt);
    const [ix, iy] = this.movePlayer(dt, MapData.cafe.solids, CB);
    if (!this.doorLock && this.me.y > CH - 5 && this.me.x > EXIT_X[0] && this.me.x < EXIT_X[1] && iy > .3) { this.doorLock = 2; G.from = 'cafe'; SFX.play('door'); fade(() => this.scene.switch('World')); }
    setUse(this.nearMenu() ? 'Mua / bán đồ uống (E)' : this.nearGuest() ? 'Nói chuyện (E)' : null);
    for (const d of this.seats) {
      d.happy = Math.max(0, d.happy - dt);
      if (d.pose === 'walk') {
        if (moveDog(d, dt, d.speed, MapData.cafe.solids, CB, MapData.cafeNav)) { d.pose = 'sit'; d.f = 0; d.timer = 1.5 + Math.random() * 4.5; }
      } else {
        d.timer -= dt; d.f = 0;
        if (d.timer <= 0) {
          if (Math.random() < .7) { [d.gx, d.gy] = this.pickCafeSpot(); d.speed = 12 + Math.random() * 12; d.pose = 'walk'; }
          else d.timer = 1.5 + Math.random() * 4.5;
        }
      }
    }
    this.drawMe();
    this.updateGuests(dt);
    this.checkAmbientComic(this.guests);
    this.seats.forEach((d, i) => {
      const side = d.dir === 'left' || d.dir === 'right' || (d.pose === 'sit' && d.dir === 'up');
      const face = side ? (d.dir === 'left' ? 'left' : 'right') : d.dir;
      const s = dogSprite(d.pose, face === 'left' ? 'right' : face, d.pose === 'sit' ? 0 : d.f, 1, d.hat, d.happy > 0, d.model);
      this.dogA[i].set(s.c, d.x, d.y, s.fx, s.fy, face === 'left', s.sw, DOG_SCALE);
    });
    this.nameTag(this.seats, 40, d => d.n);
    this.updateHearts(dt);
    this.cam(false);
    this.updateLighting();
    this.updateComic();
    this.tickHud(dt);
  }
}
