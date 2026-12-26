import { MapData } from '../../maps/cache.js';
import { RAIL_DESTS } from '../../content/destinations.js';
import { G, tickClock, texKey, saveOutfit } from '../../core/data.js';
import { addLogHouse } from '../../maps/farm/logHouses.js';
import { Quests } from '../../systems/progress/quest.js';
import { Tool } from '../../systems/tools.js';
import { UI, say, flash, setUse, openMenu, openShop, openFashionShop, rideTransition } from '../../ui/ui.js';
import { Actor, DOG_SCALE } from '../../engine/Actor.js';
import { idleBob, hopOffset, showActIcon } from './npcMotion.js';
import { BaseScene, zoomFor } from './BaseScene.js';

const IDLE = { on: [2.5, 2], off: [1.6, 2.5], waveDist: 44, amp: 1.3, freq: 8 };

/* ---------- map đi tàu tới: có ga, cửa hàng, người qua lại (Nhật Bản, Văn phòng, YEP) ---------- */
export class StationScene extends BaseScene {
  constructor(key, cfg) {
    super(key);
    this.cfg = cfg;
  }
  get map() { return this.cfg.getMap(); }
  create() {
    const c = this.cfg, m = this.map;
    this.initBase(c.w, c.h);
    this.cameras.main.setBackgroundColor(c.bg);
    this.add.image(0, 0, texKey(this, m.bg)).setOrigin(0).setDepth(-1e4);
    for (const p of m.props) {
      if (p.tex && this.textures.exists(p.tex)) {
        const cx = Math.round(p.x + p.img.width / 2);
        if (!addLogHouse(this, cx, p.sy, p.tex)) this.add.image(cx, p.sy, p.tex).setOrigin(0.5, 1).setDepth(p.sy);
        if (p.label) {
          this.add.text(cx, p.sy - (p.labelDy || 43), p.label, {
            fontFamily: 'ui-monospace, Menlo, monospace',
            fontSize: '7px',
            fontStyle: 'bold',
            color: '#fff6dc',
            stroke: '#3a2318',
            strokeThickness: 2,
          }).setOrigin(0.5, 0.5).setDepth(p.sy + 1);
        }
      } else {
        this.add.image(p.x, p.y, texKey(this, p.img)).setOrigin(0).setDepth(p.sy);
      }
    }
    this.seasonGround = this.add.rectangle(0, c.groundY ?? 150, c.w, c.h - (c.groundY ?? 150), 0xffffff, 0).setOrigin(0).setDepth(-9990);
    this.applySeasonGround = sk => {
      if (!this.seasonGround) return;
      const cfg = {
        spring: [0xffd8ea, 0.08],
        summer: [0x68c448, 0.10],
        autumn: [0xd68c32, 0.14],
        winter: [0xe6f2ff, 0.24],
      }[sk];
      if (cfg) this.seasonGround.setFillStyle(cfg[0], cfg[1]);
    };
    this.initLighting(m);
    this.initWeather(m);
    this.applySeasonGround(G.season);
    this.seats = m.seats.map(s => ({ ...s, happy: 0 }));
    this.dogA = this.seats.map(() => new Actor(this));
    this.npcs = (m.npcs || []).map((n, i) => {
      const a = new Actor(this); if (n.tint != null) a.im.setTint(n.tint);
      const ic = this.add.image(0, 0, 'shadow').setOrigin(.5, 1).setDepth(7e5).setVisible(false);
      return { ...n, a, ic, flip: false, wp: 1, f: 0, ft: 0, timer: 1 + i * .6, actOn: n.action === 'brew', pauseT: 0, hop: 0, phase: i * 1.1, saidAt: -20 };
    });
    this.events.on('wake', () => this.arrive());
    this.arrive(true);
  }
  arrive() {
    const c = this.cfg;
    UI.act = k => this.act(k);
    this.syncSceneUI(c.name);
    Quests.progress('visit', 1);
    this.me.x = c.station.x; this.me.y = c.station.y; this.me.dir = 'up'; this.doorLock = .8;
    this.cameras.main.setZoom(zoomFor()); this.fitTint(); this.cam(true);
    this.updateLighting();
    say(c.welcome, 4200);
  }
  nearStation() { const c = this.cfg; return Math.abs(this.me.x - c.station.x) < 62 && this.me.y > c.rail - 28 && this.me.y < c.rail - 4; }
  nearShop() { return this.cfg.shops.find(s => Math.abs(this.me.x - s.x) < 28 && Math.abs(this.me.y - s.y) < 18) || null; }
  nearNpc() { let best = null, bd = 26; for (const n of this.npcs) { const d = Math.hypot(n.x - this.me.x, n.y - this.me.y); if (d < bd) { bd = d; best = n; } } return best; }
  // cửa có xử lý riêng của map thì cảnh con trả true
  useShop() { return false; }
  get placeName() { return this.cfg.stationName; }
  openFashion() {
    openFashionShop(this.cfg.fashionTitle, o => {
      saveOutfit(o.id);
      this.fx.love(this.me.x, this.me.y - 10, 4);
    });
  }
  act(kind) {
    if (G.modal) return;
    if (kind === 'use') {
      const sh = this.nearShop();
      if (sh) {
        if (this.useShop(sh)) return;
        if (sh.id === 'fashion') return this.openFashion();
        const cat = this.cfg.shopCatalogs[sh.id];
        if (cat) return openShop(cat.title, cat.items);
      }
      const npc = this.nearNpc();
      if (npc) return this.talkNpc(npc);
      if (this.nearStation()) {
        const dests = [
          ...MapData.world.stations.map(o => ({ ...o, reply: '' })),
          ...RAIL_DESTS,
        ].filter(d => d.scene !== this.cfg.key);
        return openMenu(dests, it => {
          if (it.scene) return rideTransition(this.cfg.stationName, it.label, () => this.scene.switch(it.scene));
          rideTransition(this.cfg.stationName, it.name, () => { G.from = 'rail'; G.railTo = it; this.scene.switch('World'); });
        }, `Đi tàu từ ${this.cfg.stationName}`, 'Lên tàu');
      }
      const free = Tool.anywhereAct();
      if (!free) return say(`Khu này không dùng được ${Tool.name()}`, 2000);
      kind = free;
    }
    flash(kind);
    if (kind === 'pet') {
      const d = this.nearestTo(this.seats, 30); if (!d) return say('Lại gần một bé rồi vuốt ve nhé');
      this.petDog(d, ['Ngoan quá! (+3 Xu)', 'Bé thích đi du lịch lắm! (+3 Xu)', 'Hự hự, vẫy đuôi kìa! (+3 Xu)', 'Bé cười toe toét! (+3 Xu)']);
    } else if (kind === 'ball') say('Ra sân chơi bóng ở trại nhé');
    else if (kind === 'call') this.callDogs(this.seats);
  }
  updateNpcs(dt) {
    for (const n of this.npcs) {
      n.hop = Math.max(0, n.hop - dt);
      n.timer -= dt;
      const dist = Math.hypot(n.x - this.me.x, n.y - this.me.y);
      let dy = 0, showIcon = false, iconKind = n.action;
      if (n.action === 'walk' && n.path) {
        if (n.pauseT > 0) {
          n.pauseT -= dt; n.f = 0;
          if (n.timer <= 0) { iconKind = ['chat', 'music', 'wave'][Math.floor(n.phase) % 3]; showIcon = true; }
        } else {
          const [gx, gy] = n.path[n.wp];
          const dx = gx - n.x, dy0 = gy - n.y, l = Math.hypot(dx, dy0);
          if (l < 2) { n.wp = (n.wp + 1) % n.path.length; n.pauseT = 1.5 + Math.random() * 2.5; n.timer = .4; }
          else { const sp = Math.min(l, (n.speed || 14) * dt); n.x += dx / l * sp; n.y += dy0 / l * sp; n.flip = dx < 0; n.ft += dt * 6; n.f = Math.floor(n.ft) % 4; dy = -Math.abs(Math.sin(G.t * 7 + n.phase)); }
        }
      } else {
        ({ dy, show: showIcon } = idleBob(n, this.me, dist, IDLE));
      }
      dy += hopOffset(n);
      const nMoving = n.action === 'walk' && n.pauseT <= 0;
      const nFrame = nMoving ? n.f : (Math.floor(G.t * 1.6 + n.phase) % 2);
      const spr = n.outfit ? girl(nMoving ? 'side' : 'down', n.f, n.outfit) : guestSprite(n.sprite, nFrame, nMoving);
      n.a.set(spr, n.x, n.y + dy, spr.width / 2, spr.height - 2, n.flip, 12);
      showActIcon(this, n, showIcon, iconKind, dy);
    }
  }
  update(_, ms) {
    const dt = Math.min(.05, ms / 1000); G.t += dt; tickClock(dt);
    this.movePlayer(dt, this.map.solids, this.cfg.bounds);
    const sh = this.nearShop(), npc = this.nearNpc();
    setUse(sh ? (sh.getLabel ? sh.getLabel() : sh.label) : npc ? 'Nói chuyện (E)' : this.nearStation() ? 'Đi tàu (E)' : null);
    for (const d of this.seats) d.happy = Math.max(0, d.happy - dt);
    this.drawMe();
    this.updateNpcs(dt);
    this.checkAmbientComic(this.npcs);
    this.seats.forEach((d, i) => { const s = dogSprite('sit', 'down', 0, 1, d.hat, d.happy > 0, d.model); this.dogA[i].set(s.c, d.x, d.y, s.fx, s.fy, false, s.sw, DOG_SCALE); });
    this.nameTag(this.seats, 40, d => d.n);
    this.updateHearts(dt);
    this.cam(false);
    this.updateWeather(dt);
    this.updateLighting();
    this.updateComic();
    this.tickHud(dt);
  }
}
