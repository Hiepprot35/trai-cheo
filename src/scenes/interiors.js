import { W, H, IW, IH, clamp, hit, AWAKE, TINT, SKYK, G, saveOutfit, input, tickClock, dateLabel, moodW, pickW, texKey, buildWorld, buildRoom, buildRoomFloor2 } from '../core/data.js';
import { CW, CH, buildCafe } from '../maps/cafe.js';
import { RAIL_Y, trainImg } from '../maps/station.js';
import { OW, OH, OSTATION, ORAIL, OSHOPS, buildOffice, WorkLog, WORK_TASKS, SALE_PROMPTS } from '../maps/office.js';
import { YW, YH, YSTATION, YRAIL, YSHOPS, buildYep, YepLog, YEP_FORTUNES, buildPageantContest, queenCrownSprite } from '../maps/yep.js';
import { SHOPS, SW, SH, SHOP_SPOT, SHOP_EXIT, buildShop } from '../maps/shops.js';
import { SEEDS, Garden, plantCanvas, soilTile, dropIcon } from '../systems/garden.js';
import { Economy, SHOP_CATALOGS, LIVESTOCK_TYPES } from '../systems/economy.js';
import { Furniture, FURN_MAP, drawFurnitureSprite } from '../systems/furniture.js';
import { OutdoorDecor, OUTDOOR_MAP } from '../systems/outdoorDecor.js';
import { Quests } from '../systems/quest.js';
import { Story, buildSpiritedIntroScript } from '../systems/story.js';
import { buildNavGrid, findPath, lineClear } from '../systems/path.js';
import { UI, say, flash, setUse, setCapyStackBtn, fade, hud, openNotes, openView, openDeskView, openMenu, openSeedMenu, openShop, openFashionShop, openDogShop, openLivestockShop as openLivestockShopUI, openFurnitureShop, setDecorBar, rideTransition, setWeatherLabel, showComic, updateComic, hideComic, openDialogue } from '../ui/ui.js';
import { WeatherSystem } from '../systems/weather.js';
import { SFX } from '../systems/sfx.js';
import {
  Assets, BOUNDS, OB, PB, IB, CB, CHAR_SCALE, DOG_SCALE,
  Actor, Base, ClearedProps, CLEAR_META, moveDog,
  ambientFromWeather, RAIL_DESTS, findNearest, SPEAKER, speakerOf,
  glowCanvas, shadowCanvas, labelCanvas, zoomFor, rgbHex,
} from './sceneBase.js';
import { Tool } from '../systems/tools.js';

/* ======================= TRONG NHÀ ======================= */
const VIEW = [
  { x: 271, y: 76, label: 'Xem ảnh (E)', title: 'Ảnh treo tường', caption: 'Ảnh chụp hồi mới về trại, Chẻo vẫn ngồi đúng chỗ này.', photo: 0 },
  { x: 158, y: 76, label: 'Nhìn ra ngoài (E)', title: 'Cửa sổ phòng khách', window: true },
];
const drawPhoto = (ctx, model) => {
  const w = ctx.canvas.width, h = ctx.canvas.height, s = dogSprite('sit', 'down', 0, 1, false, false, model);
  ctx.fillStyle = '#f4ead3'; ctx.fillRect(0, 0, w, h);
  const k = Math.max(1, Math.floor(Math.min(w / s.c.width, h / s.c.height) * .8));
  ctx.drawImage(s.c, Math.round((w - s.c.width * k) / 2), Math.round((h - s.c.height * k) / 2), s.c.width * k, s.c.height * k);
};
const drawWindow = (ctx, t) => {
  const w = ctx.canvas.width, h = ctx.canvas.height, sky = track(SKYK, G.h).map(Math.round), gy = 92;
  ctx.fillStyle = `rgb(${sky})`; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#2e4f63';
  for (let i = 0; i < 14; i++) { const x = i * 19 - 4 + (i * 7) % 5, ph = 26 + (i * 17) % 20; ctx.beginPath(); ctx.moveTo(x - 9, gy); ctx.lineTo(x, gy - ph); ctx.lineTo(x + 9, gy); ctx.fill(); }
  ctx.drawImage(Assets.world.ground, 560, 440, 120, 45, 0, gy, w, h - gy);
  const dim = (1 - (sky[0] + sky[1] + sky[2]) / 765) * .5;
  ctx.fillStyle = `rgba(20,30,60,${dim.toFixed(3)})`; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 70; i++) { const fx = (i * 131 + t * (12 + (i % 5) * 4)) % w, fy = (i * 71 + t * (16 + (i % 4) * 5)) % h; ctx.fillRect(Math.round(fx), Math.round(fy), 1, 1); }
  ctx.fillStyle = '#5f3b22'; ctx.strokeStyle = '#5f3b22'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, w - 6, h - 6);
  ctx.fillRect(w / 2 - 2, 0, 4, h); ctx.fillRect(0, h / 2 - 2, w, 4);
};
export class HouseScene extends Base {
  constructor() { super('House'); }
  get curRoom() { return this.floor === 2 ? Assets.room2 : Assets.room; }
  get curNav() { return this.floor === 2 ? Assets.room2Nav : Assets.roomNav; }
  create() {
    this.initBase(IW, IH);
    this.cameras.main.setBackgroundColor('#2a1a12');
    this.floor = 1;
    this.bgImg = this.add.image(0, 0, texKey(this, Assets.room.bg)).setOrigin(0).setDepth(-1e4);
    this.propImgs = [];
    this.initLighting(Assets.room);
    this.gfx = this.add.graphics().setDepth(-9e3);
    this.furnSprites = [];
    this.furnSolids = [];
    this.placingId = null;
    this.placingFlip = false;
    this.removingFurn = false;
    this.ghostFurn = null;
    this.indoor = [
      { x: 166, y: 214, pose: 'sleep', hat: true, n: 3 }, { x: 262, y: 214, pose: 'sleep', hat: false, n: 17 }, { x: 342, y: 216, pose: 'sleep', hat: true, n: 41 },
      { x: 188, y: 108, pose: 'sit', hat: true, n: 8 }, { x: 238, y: 112, pose: 'sit', hat: false, n: 25 },
      { x: 196, y: 154, pose: 'walk', hat: true, n: 52, wander: true }, { x: 86, y: 198, pose: 'walk', hat: false, n: 66, wander: true },
    ].map(d => ({ dir: 'down', f: 0, ft: 0, happy: 0, timer: 1, gx: d.x, gy: d.y, speed: 12, model: 0, sm: 1, ...d }));
    this.dogA = this.indoor.map(() => new Actor(this));
    this.applyFloorVisuals();
    this.input.on('pointermove', p => {
      if (!this.placingId || !this.ghostFurn || G.modal) return;
      const gx = clamp(Math.round(p.worldX), 22, IW - 22);
      const gy = clamp(Math.round(p.worldY), 78, IH - 14);
      this.ghostFurn.setPosition(gx, gy);
    });
    this.input.on('pointerdown', p => {
      if (G.modal || p.rightButtonDown()) return;
      if (this.placingId) {
        const gx = clamp(Math.round(p.worldX), 22, IW - 22);
        const gy = clamp(Math.round(p.worldY), 78, IH - 14);
        const def = FURN_MAP[this.placingId];
        if (!def) return this.cancelDecor();
        const placed = Furniture.place(this.placingId, gx, gy, this.floor, this.placingFlip);
        if (!placed) {
          say('Hết món này trong kho rồi!');
          return this.cancelDecor();
        }
        this.renderFurniture();
        this.burst(gx, gy - 8, 3);
        const rem = Furniture.availableCount(this.placingId);
        if (rem <= 0) {
          say(`Đã đặt ${def.name} ở Tầng ${this.floor}!`, 2400);
          this.cancelDecor();
        } else {
          say(`Đã đặt ${def.name} ở Tầng ${this.floor}! Còn ${rem} món`, 2000);
          setDecorBar(`Đang đặt Tầng ${this.floor}: ${def.name} (còn ${rem}) • Hướng: ${this.placingFlip ? 'Trái' : 'Phải'} • R xoay • Chuột phải thu hồi`, () => this.cancelDecor(), [{ label: 'Xoay (R)', onClick: () => this.rotateDecor() }, { label: 'Thu hồi', onClick: () => this.startRemoveDecor() }]);
        }
        return;
      }
      if (this.removingFurn) {
        const wx = p.worldX, wy = p.worldY;
        let hitItem = null;
        const list = Furniture.placedOn(this.floor);
        for (let i = list.length - 1; i >= 0; i--) {
          const it = list[i], def = FURN_MAP[it.id];
          if (!def) continue;
          const hw = Math.max(14, (def.w || 20) / 2 + 4);
          const hh = Math.max(20, (def.h || 16) + 12);
          if (Math.abs(wx - it.x) <= hw && wy <= it.y + 4 && wy >= it.y - hh) {
            hitItem = it; break;
          }
        }
        if (hitItem) {
          if (!this._removingFurnUids) this._removingFurnUids = new Set();
          if (this._removingFurnUids.has(hitItem.uid)) return;
          this._removingFurnUids.add(hitItem.uid);
          const dx = hitItem.x - this.me.x, dy = hitItem.y - this.me.y;
          if (Math.abs(dx) > Math.abs(dy)) this.me.dir = dx < 0 ? 'left' : 'right';
          else this.me.dir = dy < 0 ? 'up' : 'down';
          this.me.hoeT = this.me.hoeDur;
          SFX.play('hoe');
          const def = FURN_MAP[hitItem.id];
          this.time.delayedCall(220, () => {
            this._removingFurnUids.delete(hitItem.uid);
            Furniture.removePlaced(hitItem.uid);
            this.renderFurniture();
            this.burst(hitItem.x, hitItem.y - 6, 2);
            if (!Furniture.data.placed.length) {
              say(`Đã thu hồi ${def ? def.name : 'nội thất'}! Trong nhà đã trống.`, 2600);
              this.cancelDecor();
            } else {
              say(`Đã thu hồi ${def ? def.name : 'nội thất'} về kho!`, 2000);
            }
          });
        }
      }
    });
    this.events.on('wake', () => this.arrive());
    this.arrive(true);
  }
  applyFloorVisuals() {
    const r = this.curRoom;
    this.bgImg.setTexture(texKey(this, r.bg));
    for (const im of this.propImgs) im.destroy();
    this.propImgs = r.props.map(p => {
      const key = (p.tex && this.textures.exists(p.tex)) ? p.tex : texKey(this, p.img);
      const im = this.add.image(p.x, p.y, key).setOrigin(0).setDepth(p.sy);
      if (p.scale && p.scale !== 1) im.setScale(p.scale);
      if (p.flipX) im.setFlipX(true);
      return im;
    });
    this.lightCfg = { mode: 'indoor', tint: 0xffecd6, glowMax: 0.42, flicker: false, ...r.lighting };
    const showDogs = this.floor === 1;
    for (const a of this.dogA) a.show(showDogs);
    if (!showDogs) this.lbl.setVisible(false);
    this.renderFurniture();
  }
  goFloor(n) {
    if (this.floor === n) return;
    this.cancelDecor();
    this.doorLock = 0.8;
    SFX.play('door');
    fade(() => {
      this.floor = n;
      this.applyFloorVisuals();
      this.syncSceneUI(n === 2 ? 'Nhà Chẻo (Tầng 2)' : 'Nhà Chẻo (Tầng 1)');
      this.me.x = 378;
      this.me.y = 96;
      this.me.dir = 'down';
      this.cam(true);
      say(n === 2 ? 'Lên Tầng 2 — phòng ngủ & ban công ngắm phố!' : 'Xuống Tầng 1 — phòng khách ấm cúng.', 2600);
    }, 220);
  }
  getRoomSolids() {
    const base = this.curRoom.solids;
    return this.furnSolids && this.furnSolids.length ? [...base, ...this.furnSolids] : base;
  }
  renderFurniture() {
    if (this.furnSprites) {
      for (const s of this.furnSprites) s.destroy();
    }
    this.furnSprites = [];
    this.furnSolids = [];
    for (const it of Furniture.placedOn(this.floor)) {
      const def = FURN_MAP[it.id];
      if (!def) continue;
      const cv = drawFurnitureSprite(it.id);
      if (!cv) continue;
      const im = this.add.image(Math.round(it.x), Math.round(it.y), texKey(this, cv))
        .setOrigin(0.5, 1)
        .setFlipX(!!it.flip)
        .setDepth(def.walkable ? -50 : it.y);
      this.furnSprites.push(im);
      if (!def.walkable) {
        this.furnSolids.push({ x: it.x - def.w / 2, y: it.y - def.h, w: def.w, h: def.h });
      }
    }
  }
  startPlacing(id) {
    this.cancelDecor();
    const def = FURN_MAP[id];
    const rem = Furniture.availableCount(id);
    if (!def || rem <= 0) return say('Bạn chưa có món này trong kho!');
    const cv = drawFurnitureSprite(id);
    if (!cv) return;
    this.placingId = id;
    this.placingFlip = false;
    this.removingFurn = false;
    this.ghostFurn = this.add.image(clamp(Math.round(this.me.x), 22, IW - 22), clamp(Math.round(this.me.y - 16), 78, IH - 14), texKey(this, cv))
      .setOrigin(0.5, 1)
      .setFlipX(this.placingFlip)
      .setAlpha(0.72)
      .setDepth(1e5);
    setDecorBar(`Đang đặt Tầng ${this.floor}: ${def.name} (còn ${rem}) • Hướng: Phải • R xoay • Chuột phải thu hồi`, () => this.cancelDecor(), [{ label: 'Xoay (R)', onClick: () => this.rotateDecor() }, { label: 'Thu hồi', onClick: () => this.startRemoveDecor() }]);
  }
  rotateDecor() {
    if (!this.placingId) return false;
    this.placingFlip = !this.placingFlip;
    if (this.ghostFurn) this.ghostFurn.setFlipX(this.placingFlip);
    const def = FURN_MAP[this.placingId];
    const rem = Furniture.availableCount(this.placingId);
    if (def) {
      setDecorBar(
        `Đang đặt Tầng ${this.floor}: ${def.name} (còn ${rem}) • Hướng: ${this.placingFlip ? 'Trái' : 'Phải'} • R xoay • Chuột phải thu hồi`,
        () => this.cancelDecor(),
        [{ label: 'Xoay (R)', onClick: () => this.rotateDecor() }, { label: 'Thu hồi', onClick: () => this.startRemoveDecor() }]
      );
    }
    SFX.play('click');
    return true;
  }
  startRemoveDecor() {
    this.cancelDecor();
    if (!Furniture.data.placed.length) return say('Trong nhà chưa có nội thất nào để thu hồi!');
    this.removingFurn = true;
    this.placingId = null;
    setDecorBar(`Chạm vào đồ nội thất ở Tầng ${this.floor} để thu hồi về kho`, () => this.cancelDecor());
  }
  cancelDecor() {
    const active = !!(this.placingId || this.removingFurn);
    if (this.ghostFurn) { this.ghostFurn.destroy(); this.ghostFurn = null; }
    this.placingId = null;
    this.placingFlip = false;
    this.removingFurn = false;
    setDecorBar('');
    return active;
  }
  arrive() {
    UI.act = k => this.act(k);
    this.floor = 1;
    this.applyFloorVisuals();
    this.syncSceneUI('Nhà Chẻo (Tầng 1)');
    UI.cancelDecor = () => this.cancelDecor();
    UI.rotateDecor = () => this.rotateDecor();
    for (const d of this.indoor) { d.sm = [1, 2, 3, 4, 5][Math.floor(Math.random() * 5)]; d.model = Math.floor(Math.random() * 3); }
    this.me.x = IW / 2; this.me.y = IH - 14; this.me.dir = 'up'; this.doorLock = .8;
    this.cameras.main.setZoom(zoomFor()); this.fitTint(); this.cam(true);
    if (G.placeFurnId) {
      const pid = G.placeFurnId; G.placeFurnId = null;
      this.startPlacing(pid);
    } else if (G.removeFurnMode) {
      G.removeFurnMode = false;
      this.startRemoveDecor();
    } else {
      say('Nhà Chẻo 2 tầng! Ra cầu thang góc phải (E) để lên Tầng 2 hoặc bấm G mở Showroom nội thất');
    }
  }
  nearBed() { return Math.hypot(this.me.x - this.curRoom.bed.x, this.me.y - this.curRoom.bed.y) < 22; }
  nearStairs() { const s = this.curRoom.stairs; return s && Math.hypot(this.me.x - s.x, this.me.y - s.y) < 20; }
  nearView() { return this.floor === 1 ? (VIEW.find(v => Math.hypot(this.me.x - v.x, this.me.y - v.y) < 10) || null) : null; }
  look(v) {
    if (v.window) {
      const night = G.h < 6 || G.h > 19;
      openView(v.title, night ? 'Đêm yên tĩnh, đèn ngoài sân còn sáng, tuyết vẫn rơi.' : 'Sân trại trắng xoá, các bé đang chạy quanh đống tuyết.', (ctx, t) => drawWindow(ctx, t));
    } else openView(v.title, v.caption, ctx => drawPhoto(ctx, v.photo));
  }
  act(kind) {
    if (G.modal) return;
    if (kind === 'use') {
      if (this.nearStairs()) return this.goFloor(this.floor === 1 ? 2 : 1);
      if (this.nearBed()) return this.sleep();
      const v = this.nearView();
      if (v) return this.look(v);
      const free = Tool.anywhereAct();
      if (!free) return say(`Khu này không dùng được ${Tool.name()}`, 2000);
      kind = free;
    }
    flash(kind);
    if (kind === 'pet') {
      if (this.floor !== 1) return say('Xuống Tầng 1 hoặc ra sân chơi với các bé nhé!');
      const d = this.nearTo(30); if (!d) return say('Lại gần một bé rồi vuốt ve nhé');
      d.happy = 3; G.pets++; Economy.earn(3); SFX.play('pet'); this.burst(d.x, d.y, 4);
      Quests.progress('pet', 1);
      say(['Ngoan quá! (+3 Xu)', 'Chẻo thích lắm! (+3 Xu)', 'Hự hự, vẫy đuôi kìa! (+3 Xu)', 'Bé cười toe toét! (+3 Xu)'][G.pets % 4]);
    } else if (kind === 'ball') say('Ra sân chơi bóng nhé, trong nhà chật lắm');
    else if (kind === 'call') { callAudio.currentTime = 0; callAudio.play().catch(() => { }); say('Chẻo ơi!', 1800); if (this.floor === 1) for (const d of this.indoor) { d.happy = 2; this.burst(d.x, d.y, 2); } }
  }
  nearTo(maxd) { let best = null, bd = maxd; for (const d of this.indoor) { const dd = Math.hypot(d.x - this.me.x, d.y - this.me.y); if (dd < bd) { bd = dd; best = d; } } return best; }
  sleep() {
    if (G.h > 6 && G.h < 18) return say('Trời còn sáng, chưa buồn ngủ. Kéo thanh giờ hoặc đợi tối nhé', 3200);
    this.doorLock = 4;
    fade(() => { G.day++; G.h = 6.5; G.real = false; say('Ngủ ngon rồi! Sáng ' + dateLabel() + ', các bé đang thức dậy…', 3500); }, 700);
  }
  update(_, ms) {
    const dt = Math.min(.05, ms / 1000); G.t += dt; tickClock(dt);
    const [ix, iy] = this.movePlayer(dt, this.getRoomSolids(), IB);
    if (this.floor === 1 && !this.doorLock && this.me.y > IH - 5 && this.me.x > 190 && this.me.x < 238 && iy > .3) { this.cancelDecor(); this.doorLock = 2; SFX.play('door'); fade(() => this.scene.switch('World')); }
    const v = this.nearView();
    setUse(this.nearStairs() ? (this.floor === 1 ? 'Lên Tầng 2 (E)' : 'Xuống Tầng 1 (E)') : this.nearBed() ? 'Đi ngủ (E)' : v ? v.label : null);
    if (this.floor === 1) {
      for (const d of this.indoor) {
        d.happy = Math.max(0, d.happy - dt);
        if (d.pose === 'sleep') { d.ft += dt * .6; d.f = Math.floor(d.ft * 1.3) % 2; }
        else if (d.wander) {
          if (d.pose === 'walk') { if (moveDog(d, dt, 12, this.getRoomSolids(), { x0: 14, x1: IW - 14, y0: 76, y1: IH - 12 }, this.curNav)) { d.pose = 'sit'; d.timer = 2 + Math.random() * 4; } }
          else { d.timer -= dt; if (d.timer <= 0) { d.gx = 30 + Math.random() * 350; d.gy = 86 + Math.random() * 140; d.pose = 'walk'; } }
        }
      }
      this.indoor.forEach((d, i) => {
        const side = d.pose === 'sleep' || d.dir === 'left' || d.dir === 'right' || (d.pose === 'sit' && d.dir === 'up');
        const face = side ? (d.dir === 'left' ? 'left' : 'right') : d.dir;
        const s = dogSprite(d.pose, face === 'left' ? 'right' : face, d.pose === 'sit' ? 0 : d.f, 1, d.hat, d.happy > 0, d.pose === 'sleep' ? d.sm : d.model);
        this.dogA[i].set(s.c, d.x, d.y, s.fx, s.fy, face === 'left', s.sw, DOG_SCALE);
      });
      this.nameTag(this.indoor, 40, d => d.n);
    }
    this.drawMe();
    this.updateHearts(dt);
    this.drawRoomDynamic();
    this.cam(false);
    this.updateLighting();
    this.hudT += dt; if (this.hudT > .25) { this.hudT = 0; hud(); }
  }
  drawRoomDynamic() {
    const g = this.gfx; g.clear();
    if (this.floor !== 1) return;
    const rect = (c, x, y, w, h) => { g.fillStyle(typeof c === 'number' ? c : parseInt(c.slice(1), 16), 1); g.fillRect(x, y, w, h); };
    for (let i = 0; i < 6; i++) { const h = 8 + Math.sin(G.t * 8 + i * 1.7) * 3 + (i % 3) * 3, fx = 194 + i * 8; rect('#e8541e', fx, 60 - h, 7, h); rect('#ff9a2e', fx + 1, 60 - h * .7, 5, h * .7); rect('#ffe27a', fx + 2, 60 - h * .4, 3, h * .4); }
    rect('#6b4630', 192, 58, 44, 4); rect('#8a5a30', 198, 56, 30, 3);
  }
}

/* ======================= QUÁN CÀ PHÊ ======================= */
const MENU_SPOT = { x: 260, y: 148 }, EXIT_X = [224, 256];
export class CafeScene extends Base {
  constructor() { super('Cafe'); }
  create() {
    this.initBase(CW, CH);
    this.cameras.main.setBackgroundColor('#2a1a12');
    this.add.image(0, 0, texKey(this, Assets.cafe.bg)).setOrigin(0).setDepth(-1e4);
    this.initLighting(Assets.cafe);
    this.seats = Assets.cafe.seats.map((s, i) => ({ ...s, dir: 'down', pose: 'sit', f: 0, ft: 0, gx: s.x, gy: s.y, timer: 1 + i * .8, speed: 14 + Math.random() * 8, happy: 0 }));
    this.dogA = this.seats.map(() => new Actor(this));
    this.guests = Assets.cafe.guests.map((g, i) => {
      const a = new Actor(this); if (g.tint != null) a.im.setTint(g.tint);
      const ic = this.add.image(0, 0, 'shadow').setOrigin(.5, 1).setDepth(7e5).setVisible(false);
      return { ...g, a, ic, homeX: g.x, homeY: g.y, gx: g.x, gy: g.y, flip: false, timer: 1 + i * .7, actOn: g.action === 'brew', hop: 0, phase: i * 1.3, saidAt: -20 };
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
  nearTo(maxd) { let best = null, bd = maxd; for (const d of this.seats) { const dd = Math.hypot(d.x - this.me.x, d.y - this.me.y); if (dd < bd) { bd = dd; best = d; } } return best; }
  act(kind) {
    if (G.modal) return;
    if (kind === 'use') {
      if (this.nearMenu()) {
        return openShop('Quán cà phê Trại Chẻo', SHOP_CATALOGS.cafe, () => {
          const d = this.seats[Math.floor(Math.random() * this.seats.length)];
          if (d) { d.happy = 3; this.burst(d.x, d.y, 3); }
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
      const d = this.nearTo(30); if (!d) return say('Lại gần một bé rồi vuốt ve nhé');
      d.happy = 3; G.pets++; Economy.earn(3); SFX.play('pet'); this.burst(d.x, d.y, 4);
      Quests.progress('pet', 1);
      say(['Ngoan quá! (+3 Xu)', 'Chẻo thích lắm! (+3 Xu)', 'Hự hự, vẫy đuôi kìa! (+3 Xu)', 'Bé cười toe toét! (+3 Xu)'][G.pets % 4]);
    } else if (kind === 'ball') say('Ra sân chơi bóng nhé, trong quán chật lắm');
    else if (kind === 'call') { callAudio.currentTime = 0; callAudio.play().catch(() => { }); say('Chẻo ơi!', 1800); for (const d of this.seats) { d.happy = 2; this.burst(d.x, d.y, 2); } }
  }
  pickCafeSpot() {
    for (let i = 0; i < 20; i++) {
      const x = 26 + Math.random() * (CW - 52);
      const y = 144 + Math.random() * (CH - 158);
      if (!hit(Assets.cafe.solids, x, y, 6, 6)) return [x, y];
    }
    return [256, 186];
  }
  updateGuests(dt) {
    const frame = Math.floor(G.t * 2.2) % 2;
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
            g.speed = 10 + Math.random() * 14;
            g.timer = 4 + Math.random() * 5;
            g.actKind = null;
          } else {
            g.gx = g.x; g.gy = g.y;
            const pool = ['sip', 'music', 'chat', 'wave', null];
            g.actKind = pool[Math.floor(Math.random() * pool.length)];
            g.timer = .8 + Math.random() * 5.2;
          }
        }
        const dx = g.gx - g.x, dy0 = g.gy - g.y, l = Math.hypot(dx, dy0);
        if (l > 2) {
          const sp = Math.min(l, (g.speed || 14) * dt);
          const nx = g.x + dx / l * sp, ny = g.y + dy0 / l * sp;
          let moved = false;
          if (!hit(Assets.cafe.solids, nx, g.y, 4, 5)) { g.x = nx; moved = true; }
          if (!hit(Assets.cafe.solids, g.x, ny, 4, 5)) { g.y = ny; moved = true; }
          g.flip = dx < 0;
          if (moved) { moving = true; dy = -Math.abs(Math.sin(G.t * 8 + g.phase)) * 1.2; }
          else g.timer = 0;
        } else if (g.actKind) { iconKind = g.actKind; showIcon = true; }
      } else {
        if (g.timer <= 0) { g.actOn = !g.actOn; g.timer = g.actOn ? 2.6 + Math.random() * 2 : 1.8 + Math.random() * 2.6; }
        showIcon = g.actOn || (g.action === 'wave' && dist < 42);
        if (g.action === 'wave' && dist < 42) { g.flip = this.me.x < g.x; dy = -Math.abs(Math.sin(G.t * 8 + g.phase)) * 1.4; }
        else if (g.action === 'music' && g.actOn) dy = Math.sin(G.t * 4 + g.phase) < 0 ? -1 : 0;
        else if (g.action === 'sip' && g.actOn) dy = Math.sin(G.t * 3 + g.phase) > .5 ? -1 : 0;
      }
      if (g.hop > 0) dy -= Math.sin((g.hop / .35) * Math.PI) * 3;
      const gFrame = moving ? (Math.floor(G.t * 7 + g.phase) % 4) : (Math.floor(G.t * 1.6 + g.phase) % 2);
      const spr = guestSprite(g.sprite, gFrame, moving);
      g.a.set(spr, g.x, g.y + dy, spr.width / 2, spr.height - 2, g.flip, 12);
      if (showIcon && ['sip', 'brew', 'chat', 'music', 'wave'].includes(iconKind)) {
        const ic = cafeActIcon(iconKind, frame);
        g.ic.setTexture(texKey(this, ic)).setPosition(Math.round(g.x), Math.round(g.y - 36 + dy - Math.sin(G.t * 3 + g.phase) * 1.2)).setVisible(true);
      } else g.ic.setVisible(false);
    }
  }
  update(_, ms) {
    const dt = Math.min(.05, ms / 1000); G.t += dt; tickClock(dt);
    const [ix, iy] = this.movePlayer(dt, Assets.cafe.solids, CB);
    if (!this.doorLock && this.me.y > CH - 5 && this.me.x > EXIT_X[0] && this.me.x < EXIT_X[1] && iy > .3) { this.doorLock = 2; G.from = 'cafe'; SFX.play('door'); fade(() => this.scene.switch('World')); }
    setUse(this.nearMenu() ? 'Mua / bán đồ uống (E)' : this.nearGuest() ? 'Nói chuyện (E)' : null);
    for (const d of this.seats) {
      d.happy = Math.max(0, d.happy - dt);
      if (d.pose === 'walk') {
        if (moveDog(d, dt, d.speed, Assets.cafe.solids, CB, Assets.cafeNav)) { d.pose = 'sit'; d.f = 0; d.timer = 1.5 + Math.random() * 4.5; }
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
    this.hudT += dt; if (this.hudT > .25) { this.hudT = 0; hud(); }
  }
}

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

export class ShopScene extends Base {
  constructor() { super('Shop'); }
  create() {
    this.initBase(SW, SH);
    this.cameras.main.setBackgroundColor('#2a1a12');
    this.initLighting(buildShop('grocery'));
    this.bgImg = null; this.cur = null; this.keeperA = new Actor(this);
    this.npcs = [];
    this.events.on('wake', () => this.arrive());
    this.arrive(true);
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
    this.photoMode = false;
    if (this.billSeq) { this.billSeq.a.im.destroy(); this.billSeq.a.sh.destroy(); this.billSeq = null; }
    this.photoFlashT = 0;
    this.photoWaitT = 0;
    this.beerOrderStage = this.beerBillPaid ? 'done' : (this.beerPhotoDone ? 'order' : '');
    if (!this.camG) this.camG = this.add.graphics().setDepth(9.6e5);
    if (!this.flashRect) this.flashRect = this.add.rectangle(0, 0, 1, 1, 0xffffff, 0).setScrollFactor(0).setDepth(9.8e5);
    this.camG.clear();
    this.flashRect.setAlpha(0);
    this.cameras.main.setZoom(zoomFor()); this.fitTint(); this.cam(true);
    say(this.shop.th.hello, 4200);
  }
  startBeerPhoto() {
    this.photoMode = true;
    this.photoWaitT = 0;
    const ev = (this.npcs || []).filter(n => n.beerEvent);
    for (const n of ev) { n.flip = false; n.hop = 0.28; }
    say('📸 Căn khung rồi bấm E để chụp ảnh cho 2 người họ!', 4200);
  }
  takeBeerPhoto() {
    this.photoMode = false;
    this.photoFlashT = 0.42;
    this.photoWaitT = 0.58;
    if (this.camG) this.camG.clear();
    SFX.play('shutter');
    const ev = (this.npcs || []).filter(n => n.beerEvent);
    for (const n of ev) { n.hop = 0.4; this.burst(n.x, n.y - 10, 4); }
    setUse(null);
  }
  openBeerAfterPhoto() {
    this.beerPhotoDone = true;
    this.beerOrderStage = 'order';
    const bt = { speaker: 'Người dân làng gốm Bát Tràng', sprite: 'npc_bat_trang' };
    const tr = { speaker: 'Troll', sprite: 'npc_troll' };
    const me = { speaker: 'Bạn', sprite: 'player' };
    openDialogue([
      { ...bt, text: 'Tách! Ôi cho xem nào… ĐẸP XUẤT SẮC!! Nhìn chẳng ai còn nét áp lực KPI luôn!' },
      { ...tr, text: 'Ê trông ổn áp phết ha! Quá đỉnh!' },
      { ...bt, text: 'Ôi vui quá đi mất… nay chúng ta chụp ảnh như một family nữa!' },
      { ...me, text: 'Chụp xong rồi đó, để mình ngồi thở xíu…' },
      { ...bt, text: 'Ơ kìa, anh phục vụ đang đi tới kìa!' },
    ], () => {
      this.startWaiterBill();
    });
  }
  startWaiterBill() {
    if (this.billSeq) {
      this.billSeq.a.im.destroy();
      this.billSeq.a.sh.destroy();
    }
    const sx = 272, sy = 142;
    const inPath = [
      { x: 272, y: 166 },
      { x: 324, y: 166 },
      { x: 324, y: 222 },
      { x: 272, y: 222 },
    ];
    const outPath = [
      { x: 324, y: 222 },
      { x: 324, y: 166 },
      { x: 272, y: 166 },
      { x: sx, y: sy },
    ];
    const a = new Actor(this);
    this.billSeq = { a, x: sx, y: sy, sx, sy, path: inPath, outPath, wi: 0, state: 'in', hop: 0, phase: 0 };
    say('🧾 Nhân viên quán đang mang hóa đơn lại bàn…', 2600);
  }
  updateWaiterBill(dt) {
    const bq = this.billSeq;
    if (!bq) return;
    bq.hop = Math.max(0, bq.hop - dt);
    const sp = 56 * dt;
    let dy = 0, flip = false, moving = false;
    if (bq.state === 'in' || bq.state === 'out') {
      const target = bq.path[bq.wi];
      if (target) {
        const dx = target.x - bq.x, ddy = target.y - bq.y, d = Math.hypot(dx, ddy);
        if (d > 2) {
          bq.x += (dx / d) * Math.min(d, sp);
          bq.y += (ddy / d) * Math.min(d, sp);
          if (Math.abs(dx) > 0.2) flip = dx < 0;
          moving = true;
          dy = -Math.abs(Math.sin(G.t * 9)) * 1.3;
        } else {
          bq.x = target.x;
          bq.y = target.y;
          bq.wi++;
        }
      } else if (bq.state === 'in') {
        bq.state = 'talk';
        bq.hop = 0.35;
        SFX.play('coin');
        this.burst(bq.x, bq.y - 8, 2);
        const w = { speaker: 'Nhân viên quán bia', sprite: 'beer_waiter_i0' };
        const bt = { speaker: 'Người dân làng gốm Bát Tràng', sprite: 'npc_bat_trang' };
        const tr = { speaker: 'Troll', sprite: 'npc_troll' };
        openDialogue([
          { ...w, text: 'Em gửi hóa đơn của bàn mình ạ! Tổng 36 cốc bia hơi với đĩa mồi là 585 Xu nha.' },
          { ...bt, text: 'Ôi nhanh thế! Thôi anh em chia 3 cho gọn nha!' },
          { ...tr, text: 'Chuẩn bài, mỗi người 195 Xu nhé!' },
        ], () => {
          this.openBeerBill(false);
        });
      } else {
        bq.a.im.destroy();
        bq.a.sh.destroy();
        this.billSeq = null;
        return;
      }
    }
    if (bq.hop > 0) dy -= Math.sin((bq.hop / 0.35) * Math.PI) * 3;
    const wKey = moving ? `beer_waiter_w${Math.floor(G.t * 8) % 4}` : `beer_waiter_i${Math.floor(G.t * 2) % 2}`;
    if (this.textures.exists(wKey)) {
      if (bq.a.key !== wKey) { bq.a.key = wKey; bq.a.im.setTexture(wKey).setOrigin(0.5, 1); }
      bq.a.im.setFlipX(flip).setScale(CHAR_SCALE).setPosition(Math.round(bq.x), Math.round(bq.y + dy)).setDepth(bq.y);
      bq.a.sh.setPosition(Math.round(bq.x), Math.round(bq.y) - 1).setDisplaySize(14 * CHAR_SCALE, 5 * CHAR_SCALE).setDepth(bq.y - .5);
    } else {
      const frame = moving ? (Math.floor(G.t * 8) % 4) : (Math.floor(G.t * 1.6) % 2);
      const spr = guestSprite(this.shop.keeper?.sprite || 'guy', frame, moving);
      bq.a.set(spr, bq.x, bq.y + dy, spr.width / 2, spr.height - 2, flip, 12);
    }
  }
  openBeerBill(viewOnly = false) {
    const billItems = [
      { name: 'Bát Tràng: 16 cốc bia hơi', desc: '15 Xu × 16 cốc (uống như thuồng luồng!)', price: 240 },
      { name: 'Troll: 19 cốc bia hơi', desc: '15 Xu × 19 cốc (hơn cả Bát Tràng luôn!)', price: 285 },
      { name: 'Bạn: 1 cốc bia hơi', desc: '15 Xu × 1 cốc (mới nhấp môi đúng 1 ly...)', price: 15 },
      { name: 'Nem chua rán & lạc rang', desc: 'Mồi gọi chung cả bàn', price: 45 },
      { name: 'TỔNG BILL: 585 Xu (36 cốc!) → Chia 3', desc: viewOnly ? 'Đã thanh toán phần của bạn: 195 Xu' : 'Mỗi người trả đều 195 Xu (bấm để trả phần mình)', price: 195, pay: true },
    ];
    openMenu(billItems, () => {
      if (viewOnly || this.beerBillPaid) {
        say('🧾 Tổng bill 585 Xu (36 cốc) — đã chia 3, mỗi người 195 Xu!', 4000);
        return;
      }
      const paid = Math.min(195, Economy.coins);
      if (paid > 0) {
        Economy.data.coins -= paid;
        Economy.data.spent = (Economy.data.spent || 0) + paid;
        Economy.save();
      }
      this.beerBillPaid = true;
      this.beerOrderStage = 'done';
      if (this.billSeq) {
        this.billSeq.path = this.billSeq.outPath;
        this.billSeq.wi = 0;
        this.billSeq.state = 'out';
      }
      Story.mark('beer_friends_done');
      SFX.play('coin');
      Quests.progress('beer_friends', 1);
      const bt = { speaker: 'Người dân làng gốm Bát Tràng', sprite: 'npc_bat_trang' };
      const tr = { speaker: 'Troll', sprite: 'npc_troll' };
      const me = { speaker: 'Bạn', sprite: 'player' };
      openDialogue([
        { ...me, text: 'Ơ khoan… bill 585 Xu, tận 36 cốc! Mình uống có đúng 1 cốc mà sao lại chia 3 mỗi người 195 Xu?!' },
        { ...bt, text: 'Bạn thân thì ai lại tính toán từng cốc hả bạn! Tình anh em chia đều mới đẹp!' },
        { ...tr, text: 'Chuẩn bài! Lần sau bạn uống 20 cốc đi rồi tụi này… cũng chia 3 tiếp!' },
        { ...me, text: 'Thôi được rồi… coi như đóng học phí tình bạn vậy (-' + paid + ' Xu).' },
      ], () => {
        say(`✅ Hoàn thành nhiệm vụ “Uống bia cùng 2 bạn thân”! Đã trả ${paid} Xu chia 3.`, 5200);
      });
    }, '🧾 HÓA ĐƠN QUÁN BIA — CHIA 3', viewOnly ? 'Xem xong' : 'Chia 3 & trả');
  }
  talkNpc(n) {
    if (this.shop.id === 'beer' && n.beerEvent) {
      n.hop = .35;
      n.flip = this.me.x < n.x;
      n.saidAt = G.t;
      const bt = { speaker: 'Người dân làng gốm Bát Tràng', sprite: 'npc_bat_trang' };
      const tr = { speaker: 'Troll', sprite: 'npc_troll' };
      if (this.beerOrderStage === 'order') {
        openDialogue([
          { ...bt, text: 'Ơ chưa ra quầy gọi bia à? Cậu ra trước quầy bar bấm E gọi bia đi!' },
          { ...tr, text: 'Nhanh lên không nguội hết bọt giờ, tụi này khát khô cổ rồi!' },
        ]);
        return;
      }
      if (this.beerPhotoDone) {
        let replay = false;
        let showBill = false;
        openDialogue([
          { ...tr, text: 'Lại ghé à? Lần này đừng tin lời ông làng gốm hứa thưởng nữa nha!' },
          {
            ...bt,
            text: 'Ơ hay, nãy là thưởng bằng tinh thần! Bạn muốn làm gì nào?',
            choices: [
              {
                label: 'Xem lại hóa đơn chia 3 (585 Xu)',
                onPick: () => { showBill = true; },
                reply: [{ ...tr, text: 'Cầm chắc tay nhé, đừng sốc trước số cốc nha!' }],
              },
              {
                label: 'Chụp lại cho vui (biết thừa +0 Xu)',
                onPick: () => { replay = true; },
                reply: [{ ...bt, text: 'Tốt lắm! Đứng ra kia giơ máy lên nào!' }],
              },
              {
                label: 'Thôi nghỉ, hết pin rồi!',
                reply: [{ ...tr, text: 'Chuẩn, tỉnh táo rồi đấy! Chúc vui vẻ nha!' }],
              },
            ],
          },
        ], () => {
          if (showBill) this.openBeerBill(true);
          else if (replay) this.startBeerPhoto();
        });
        return;
      }
      this.burst(n.x, n.y - 6, 3);
      openDialogue(n.script, () => {
        this.startBeerPhoto();
      });
      return;
    }
    super.talkNpc(n);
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
      if (kind === 'use' || kind === 'pet') return this.takeBeerPhoto();
      return;
    }
    if (kind === 'use') {
      const npc = this.nearNpc();
      if (npc && Math.hypot(npc.x - this.me.x, npc.y - this.me.y) < 26) return this.talkNpc(npc);
      if (this.nearCounter()) {
        if (this.shop.id === 'beer' && this.beerOrderStage === 'order') return this.openBeerBill(false);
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
    const frame = Math.floor(G.t * 2.2) % 2;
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
        if (n.timer <= 0) { n.actOn = !n.actOn; n.timer = n.actOn ? 2.6 + Math.random() * 2.2 : 1.6 + Math.random() * 2.2; }
        showIcon = !n.isEvent && (n.actOn || (n.action === 'wave' && dist < 46));
        if (n.action === 'wave' && dist < 48) { n.flip = this.me.x < n.x; dy = -Math.abs(Math.sin(G.t * 7 + n.phase)) * 1.1; }
        else if (n.action === 'music' && n.actOn) dy = Math.sin(G.t * 4 + n.phase) < 0 ? -1 : 0;
        else if (n.action === 'sip' && n.actOn) dy = Math.sin(G.t * 3 + n.phase) > 0.5 ? -1 : 0;
        if (n.isEvent && dist < 52 && !this.photoMode) n.flip = this.me.x < n.x;
      }
      if (n.hop > 0) dy -= Math.sin((n.hop / .35) * Math.PI) * 3;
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
      if (showIcon && ['sip', 'brew', 'chat', 'music', 'wave'].includes(iconKind)) {
        const ic = cafeActIcon(iconKind, frame);
        n.ic.setTexture(texKey(this, ic)).setPosition(Math.round(n.x), Math.round(n.y - 36 + dy - Math.sin(G.t * 3 + n.phase) * 1.2)).setVisible(true);
      } else n.ic.setVisible(false);
    }
  }
  drawPhotoOverlay(dt) {
    if (this.flashRect) {
      const c = this.cameras.main, z = c.zoom || 1;
      this.flashRect.setPosition(c.width / 2, c.height / 2).setSize(c.width / z + 8, c.height / z + 8);
      if (this.photoFlashT > 0) {
        this.photoFlashT = Math.max(0, this.photoFlashT - dt);
        this.flashRect.setAlpha(Math.min(1, (this.photoFlashT / 0.42) * 1.1));
      } else {
        this.flashRect.setAlpha(0);
      }
    }
    if (this.photoWaitT > 0) {
      this.photoWaitT = Math.max(0, this.photoWaitT - dt);
      if (this.photoWaitT === 0) this.openBeerAfterPhoto();
    }
    if (!this.camG) return;
    this.camG.clear();
    if (!this.photoMode) return;
    const x0 = 208, y0 = 152, x1 = 336, y1 = 216, len = 14;
    this.camG.lineStyle(2, 0xfff6dc, 0.95);
    this.camG.beginPath(); this.camG.moveTo(x0, y0 + len); this.camG.lineTo(x0, y0); this.camG.lineTo(x0 + len, y0); this.camG.strokePath();
    this.camG.beginPath(); this.camG.moveTo(x1 - len, y0); this.camG.lineTo(x1, y0); this.camG.lineTo(x1, y0 + len); this.camG.strokePath();
    this.camG.beginPath(); this.camG.moveTo(x0, y1 - len); this.camG.lineTo(x0, y1); this.camG.lineTo(x0 + len, y1); this.camG.strokePath();
    this.camG.beginPath(); this.camG.moveTo(x1 - len, y1); this.camG.lineTo(x1, y1); this.camG.lineTo(x1, y1 - len); this.camG.strokePath();
    this.camG.lineStyle(1, 0x5ce6a0, 0.85);
    this.camG.strokeRect(264, 178, 16, 16);
    if (Math.floor(G.t * 3) % 2 === 0) {
      this.camG.fillStyle(0xe84a5f, 1);
      this.camG.fillCircle(x0 + 8, y0 + 8, 3);
    }
  }
  update(_, ms) {
    const dt = Math.min(.05, ms / 1000); G.t += dt; tickClock(dt);
    const ex = this.shop.exit || SHOP_EXIT;
    const sh = this.shop.h || SH;
    const [, iy] = this.photoMode ? [0, 0] : this.movePlayer(dt, this.shop.solids, this.shop.bounds);
    if (!this.photoMode && !this.doorLock && this.me.y > sh - 5 && this.me.x > ex[0] && this.me.x < ex[1] && iy > .3) { this.doorLock = 2; G.from = 'shop'; SFX.play('door'); fade(() => this.scene.switch('World')); }
    const npc = this.nearNpc();
    const counterLabel = (this.shop.id === 'beer' && this.beerOrderStage === 'order') ? '🍺 Gọi bia & xem bill (E)' : 'Mua / bán đồ (E)';
    setUse(this.photoMode ? '📸 Chụp ảnh (E)' : npc && Math.hypot(npc.x - this.me.x, npc.y - this.me.y) < 26 ? `${npc.name} (E)` : this.nearCounter() ? counterLabel : npc ? `${npc.name} (E)` : null);
    this.drawMe();
    const k = this.shop.keeper, ks = guestSprite(k.sprite, Math.floor(G.t * 1.6) % 2, false); this.keeperA.set(ks, k.x, k.y, ks.width / 2, ks.height - 2, false, 12);
    this.updateNpcs(dt);
    this.updateWaiterBill(dt);
    this.drawPhotoOverlay(dt);
    if (!this.photoMode && !this.photoWaitT) this.checkAmbientComic(this.npcs);
    this.updateHearts(dt);
    this.cam(false);
    this.updateLighting();
    this.updateComic();
    this.hudT += dt; if (this.hudT > .25) { this.hudT = 0; hud(); }
  }
}
