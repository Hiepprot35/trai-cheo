import { hit, G, tickClock, texKey } from '../core/data.js';
import { SW, SH, SHOP_SPOT, SHOP_EXIT, buildShop } from '../maps/interiors/shops.js';
import { Garden } from '../systems/farm/garden.js';
import { Economy, SHOP_CATALOGS } from '../systems/progress/economy.js';
import { SFX, callAudio } from '../systems/audio/sfx.js';
import { Tool } from '../systems/tools.js';
import { UI, say, flash, setUse, fade, openShop } from '../ui/ui.js';
import { Actor, CHAR_SCALE } from '../engine/Actor.js';
import { BaseScene, zoomFor } from './base/BaseScene.js';
import { idleBob, hopOffset, showActIcon } from './base/npcMotion.js';
import { BeerEvent } from './shop/beerEvent.js';

/* ======================= CỬA HÀNG TRONG KHU PHỐ ======================= */
// mua xong có món đổi ngay thành hiệu ứng (đổ đầy bình tưới, nhập thóc vào kho) thay vì nằm trong túi
const applyPurchase = it => {
  if (it.id === 'can_water') { Economy.useItem('can_water'); Garden.refillWater(); say('Đã đổ đầy bình tưới nước!', 2400); }
  else if (it.id === 'grain_bag') { Economy.useItem('grain_bag'); say(`+5 Thóc vào kho (tổng ${Garden.addGrain(5)} Thóc)`, 2600); }
};
const shopCache = {};
const shopEventBadge = () => {
  const t = pixText('EVENT', '#3a2318', 6, true);
  const w = t.width + 6, h = 10, [c, g] = mk(w, h);
  R(g, '#3a2318', 0, 0, w, h);
  R(g, '#ffd24c', 1, 1, w - 2, h - 2);
  R(g, '#fff2a6', 1, 1, w - 2, 1);
  g.drawImage(t, 3, 2);
  return c;
};
let _eventBadgeCanvas = null;

const IDLE = { on: [2.6, 2.2], off: [1.6, 2.2], waveDist: 48, iconDist: 46, amp: 1.1, freq: 7 };

export class ShopScene extends BaseScene {
  constructor() { super('Shop'); }
  create() {
    this.initBase(SW, SH);
    this.cameras.main.setBackgroundColor('#2a1a12');
    this.initLighting(buildShop('grocery'));
    this.bgImg = null; this.cur = null; this.keeperA = new Actor(this);
    this.npcs = [];
    this.beer = new BeerEvent(this);
    this.events.on('wake', () => this.arrive());
    this.arrive(true);
  }
  // đang căn khung chụp ảnh thì đứng yên, chưa gọi Chẻo được
  get photoMode() { return !!this.beer?.photoMode; }
  mapDetail() {
    const w = this.shop.w || SW, h = this.shop.h || SH, spot = this.shop.spot || SHOP_SPOT;
    return {
      w, h, bg: this.shop.bg,
      pins: [
        { x: spot.x, y: spot.y, label: 'Quầy mua / bán', color: '#b45309' },
        { x: w / 2, y: h - 12, label: 'Cửa ra Trại Chẻo', color: '#16a34a' },
      ],
    };
  }
  clearNpcs() {
    for (const n of this.npcs || []) {
      n.a.im.destroy(); n.a.sh.destroy();
      if (n.ic) n.ic.destroy();
      if (n.badge) n.badge.destroy();
    }
    this.npcs = [];
  }
  clearGlows() {
    for (const im of this.glows || []) im.destroy();
    this.glows = [];
  }
  arrive() {
    UI.act = k => this.act(k);
    const id = G.shop || 'grocery';
    if (id !== this.cur) {
      this.cur = id; this.shop = shopCache[id] || (shopCache[id] = buildShop(id));
      if (this.bgImg) this.bgImg.destroy();
      this.bgImg = this.add.image(0, 0, texKey(this, this.shop.bg)).setOrigin(0).setDepth(-1e4);
      this.clearGlows();
      this.initLighting(this.shop);
    }
    const sw = this.shop.w || SW, sh = this.shop.h || SH;
    this.mw = sw; this.mh = sh;
    this.clearNpcs();
    const list = this.shop.npcs || [];
    if (!_eventBadgeCanvas) _eventBadgeCanvas = shopEventBadge();
    this.npcs = list.map((n, i) => {
      const a = new Actor(this);
      const ic = this.add.image(0, 0, 'shadow').setOrigin(.5, 1).setDepth(7e5).setVisible(false);
      const badge = n.isEvent
        ? this.add.image(n.x, n.y - 46, texKey(this, _eventBadgeCanvas)).setOrigin(0.5, 1).setDepth(7.5e5)
        : null;
      return {
        ...n, a, ic, badge,
        homeX: n.x, homeY: n.y, gx: n.x, gy: n.y,
        dir: 'down', f: 0, ft: 0, flip: false,
        timer: 1 + i * .6, actOn: n.action === 'brew' || !!n.isEvent,
        hop: 0, phase: i * 1.15, saidAt: -18 + i * 2,
        ambientCd: n.ambientCd || 18, ambientDist: n.ambientDist || 48, _lastLine: -1,
      };
    });
    this.syncSceneUI(this.shop.th.name);
    this.me.x = sw / 2; this.me.y = sh - 16; this.me.dir = 'up'; this.doorLock = .8;
    this.beer.reset();
    this.cameras.main.setZoom(zoomFor()); this.fitTint(); this.cam(true);
    say(this.shop.th.hello, 4200);
  }
  talkNpc(n) {
    if (!this.beer.talk(n)) super.talkNpc(n);
  }
  nearCounter() {
    const sp = this.shop.spot || SHOP_SPOT;
    return Math.hypot(this.me.x - sp.x, this.me.y - sp.y) < 24;
  }
  nearNpc() {
    let best = null, bd = 28;
    for (const n of this.npcs || []) {
      const d = Math.hypot(n.x - this.me.x, n.y - this.me.y);
      if (d < bd) { bd = d; best = n; }
    }
    return best;
  }
  act(kind) {
    if (G.modal) return;
    if (this.photoMode) {
      if (kind === 'use' || kind === 'pet') return this.beer.takePhoto();
      return;
    }
    if (kind === 'use') {
      const npc = this.nearNpc();
      if (npc && Math.hypot(npc.x - this.me.x, npc.y - this.me.y) < 26) return this.talkNpc(npc);
      if (this.nearCounter()) {
        if (this.beer.ordering) return this.beer.openBill(false);
        if (this.shop.th.catalog === 'furniture') return this.openFurniture('shop');
        return openShop(this.shop.th.name, SHOP_CATALOGS[this.shop.th.catalog], applyPurchase);
      }
      if (npc) return this.talkNpc(npc);
      if (Tool.current === 'call') return this.act('call');
      return say('Ra quầy phía trước người bán rồi bấm E để mua đồ, hoặc lại gần khách để nói chuyện.');
    }
    flash(kind);
    if (kind === 'call') { callAudio.currentTime = 0; callAudio.play().catch(() => { }); say('Chẻo ơi!', 1800); }
    else say('Trong cửa hàng chật lắm, ra sân chơi nhé.');
  }
  updateNpcs(dt) {
    const sw = this.shop.w || SW, sh = this.shop.h || SH;
    for (const n of this.npcs || []) {
      n.hop = Math.max(0, n.hop - dt);
      n.timer -= dt;
      const dist = Math.hypot(n.x - this.me.x, n.y - this.me.y);
      let showIcon = false, dy = 0, iconKind = n.action;
      if (n.roamBar) {
        if (n.timer <= 0) {
          n.gx = (n.minX || 60) + Math.random() * ((n.maxX || 200) - (n.minX || 60));
          n.timer = 2.2 + Math.random() * 3.5;
          n.actOn = Math.random() < 0.7;
        }
        const dx = n.gx - n.x;
        if (Math.abs(dx) > 1.5) { n.x += Math.sign(dx) * Math.min(Math.abs(dx), 14 * dt); n.flip = dx < 0; dy = -Math.abs(Math.sin(G.t * 7 + n.phase)); }
        showIcon = n.actOn || dist < 44;
      } else if (n.roam) {
        if (n.timer <= 0) {
          if (Math.random() < 0.72) {
            for (let k = 0; k < 14; k++) {
              const tx = 44 + Math.random() * (sw - 88);
              const minRy = sh > 240 ? 152 : 134;
              const ty = minRy + Math.random() * Math.max(18, sh - minRy - 22);
              if (!hit(this.shop.solids, tx, ty, 6, 6)) { n.gx = tx; n.gy = ty; break; }
            }
            n.timer = 3 + Math.random() * 4;
            n.actOn = false;
          } else {
            n.gx = n.x; n.gy = n.y;
            n.actOn = true;
            n.timer = 1.6 + Math.random() * 2.8;
          }
        }
        const dx = n.gx - n.x, dy0 = n.gy - n.y, l = Math.hypot(dx, dy0);
        if (l > 2) {
          const sp = Math.min(l, (n.speed || 17) * dt);
          const nx = n.x + dx / l * sp, ny = n.y + dy0 / l * sp;
          if (!hit(this.shop.solids, nx, n.y, 5, 5)) n.x = nx;
          if (!hit(this.shop.solids, n.x, ny, 5, 5)) n.y = ny;
          n.flip = dx < 0;
          n.ft += dt * 6; n.f = Math.floor(n.ft) % 4;
          dy = -Math.abs(Math.sin(G.t * 7 + n.phase));
        } else { n.f = 0; showIcon = n.actOn || dist < 44; }
      } else {
        const bob = idleBob(n, this.me, dist, IDLE);
        dy = bob.dy;
        showIcon = !n.isEvent && bob.show;
        if (n.isEvent && dist < 52 && !this.photoMode) n.flip = this.me.x < n.x;
      }
      dy += hopOffset(n);
      if (n.dancePrefix) {
        const df = Math.floor(G.t * 6.5) % 45;
        const dKey = n.dancePrefix;
        const dBounce = -Math.abs(Math.sin(G.t * 6.5 * Math.PI / 2)) * 1.2;
        if (this.textures.exists(dKey)) {
          const tex = this.textures.get(dKey);
          if (!tex.has('f0')) {
            const fw = 48, fh = 38;
            for (let i = 0; i < 45; i++) tex.add('f' + i, 0, i * fw, 0, fw, fh);
          }
          const fn = 'f' + df;
          if (n.a.key !== dKey) {
            n.a.key = dKey;
            n.a.im.setTexture(dKey, fn).setOrigin(0.5, 1);
          } else {
            n.a.im.setFrame(fn);
          }
          n.a.im.setFlipX(false).setScale(CHAR_SCALE).setPosition(Math.round(n.x), Math.round(n.y + dy + dBounce)).setDepth(n.y + 40);
          n.a.sh.setPosition(Math.round(n.x), Math.round(n.y) - 1).setDisplaySize(14 * CHAR_SCALE, 5 * CHAR_SCALE).setDepth(n.y + 39.5);
        }
      } else if (n.tex && this.textures.exists(n.tex)) {
        const key = n.tex;
        if (n.a.key !== key) {
          n.a.key = key;
          n.a.im.setTexture(key).setOrigin(0.5, 1);
        }
        n.a.im.setFlipX(n.flip).setScale(CHAR_SCALE).setPosition(Math.round(n.x), Math.round(n.y + dy)).setDepth(n.y);
        n.a.sh.setPosition(Math.round(n.x), Math.round(n.y) - 1).setDisplaySize(14 * CHAR_SCALE, 5 * CHAR_SCALE).setDepth(n.y - .5);
      } else {
        const sMoving = n.roam && Math.hypot(n.gx - n.x, n.gy - n.y) > 2;
        const sFrame = sMoving ? n.f : (Math.floor(G.t * 1.6 + n.phase) % 2);
        const spr = n.outfit ? girl(sMoving ? 'side' : 'down', n.f, n.outfit) : guestSprite(n.sprite, sFrame, sMoving);
        n.a.set(spr, n.x, n.y + dy, spr.width / 2, spr.height - 2, n.flip, 12);
      }
      if (n.badge) {
        n.badge.setVisible(!this.photoMode).setPosition(Math.round(n.x), Math.round(n.y - 40 + dy + Math.sin(G.t * 3.5 + n.phase) * 1.5));
      }
      showActIcon(this, n, showIcon, iconKind, dy);
    }
  }
  update(_, ms) {
    const dt = Math.min(.05, ms / 1000); G.t += dt; tickClock(dt);
    const ex = this.shop.exit || SHOP_EXIT;
    const sh = this.shop.h || SH;
    const [, iy] = this.photoMode ? [0, 0] : this.movePlayer(dt, this.shop.solids, this.shop.bounds);
    if (!this.photoMode && !this.doorLock && this.me.y > sh - 5 && this.me.x > ex[0] && this.me.x < ex[1] && iy > .3) { this.doorLock = 2; G.from = 'shop'; SFX.play('door'); fade(() => this.scene.switch('World')); }
    const npc = this.nearNpc();
    const counterLabel = this.beer.ordering ? '🍺 Gọi bia & xem bill (E)' : this.shop.th.catalog === 'furniture' ? 'Xem & mua nội thất (E)' : 'Mua / bán đồ (E)';
    setUse(this.photoMode ? '📸 Chụp ảnh (E)' : npc && Math.hypot(npc.x - this.me.x, npc.y - this.me.y) < 26 ? `${npc.name} (E)` : this.nearCounter() ? counterLabel : npc ? `${npc.name} (E)` : null);
    this.drawMe();
    const k = this.shop.keeper, ks = guestSprite(k.sprite, Math.floor(G.t * 1.6) % 2, false); this.keeperA.set(ks, k.x, k.y, ks.width / 2, ks.height - 2, false, 12);
    this.updateNpcs(dt);
    this.beer.update(dt);
    if (!this.photoMode && !this.beer.photoWaitT) this.checkAmbientComic(this.npcs);
    this.updateHearts(dt);
    this.cam(false);
    this.updateLighting();
    this.updateComic();
    this.tickHud(dt);
  }
}
