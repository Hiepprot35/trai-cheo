import { IW, IH, SKYK, G, tickClock, dateLabel, texKey } from '../core/data.js';
import { MapData } from '../maps/cache.js';
import { IB } from '../maps/bounds.js';
import { Furniture, FURN_MAP, drawFurnitureSprite } from '../systems/furniture.js';
import { FurniturePlacement } from '../systems/furniturePlacement.js';
import { moveDog } from '../systems/pathFollow.js';
import { SFX } from '../systems/sfx.js';
import { Tool } from '../systems/tools.js';
import { UI, say, flash, setUse, fade, openView, setDecorBar } from '../ui/ui.js';
import { Actor, DOG_SCALE } from '../engine/Actor.js';
import { BaseScene, zoomFor } from './base/BaseScene.js';
import { Ranch } from '../systems/ranchStore.js';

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
  ctx.drawImage(MapData.world.ground, 560, 440, 120, 45, 0, gy, w, h - gy);
  const dim = (1 - (sky[0] + sky[1] + sky[2]) / 765) * .5;
  ctx.fillStyle = `rgba(20,30,60,${dim.toFixed(3)})`; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 70; i++) { const fx = (i * 131 + t * (12 + (i % 5) * 4)) % w, fy = (i * 71 + t * (16 + (i % 4) * 5)) % h; ctx.fillRect(Math.round(fx), Math.round(fy), 1, 1); }
  ctx.fillStyle = '#5f3b22'; ctx.strokeStyle = '#5f3b22'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, w - 6, h - 6);
  ctx.fillRect(w / 2 - 2, 0, 4, h); ctx.fillRect(0, h / 2 - 2, w, 4);
};
export class HouseScene extends BaseScene {
  constructor() { super('House'); }
  get placeName() { return 'Nhà Chẻo'; }
  questNav() { return this.floor === 2 ? MapData.room2Nav : MapData.roomNav; }
  mapDetail() {
    const room = this.curRoom;
    return {
      bg: room.bg, props: room.props,
      pins: [
        { x: room.bed.x, y: room.bed.y, label: 'Giường ngủ', color: '#7c3aed' },
        ...(room.stairs ? [{ x: room.stairs.x, y: room.stairs.y, label: this.floor === 1 ? 'Lên Tầng 2' : 'Xuống Tầng 1', color: '#2563eb' }] : []),
        ...(this.floor === 1 ? [{ x: IW / 2, y: IH - 10, label: 'Cửa ra Trại Chẻo', color: '#16a34a' }] : []),
      ],
    };
  }
  get curRoom() { return this.floor === 2 ? MapData.room2 : MapData.room; }
  get curNav() { return this.floor === 2 ? MapData.room2Nav : MapData.roomNav; }
  create() {
    this.initBase(IW, IH);
    this.cameras.main.setBackgroundColor('#2a1a12');
    this.floor = 1;
    this.bgImg = this.add.image(0, 0, texKey(this, MapData.room.bg)).setOrigin(0).setDepth(-1e4);
    this.propImgs = [];
    this.initLighting(MapData.room);
    this.gfx = this.add.graphics().setDepth(-9e3);
    this.furnSprites = [];
    this.furnSolids = [];
    this.placer = new FurniturePlacement(this);
    this.removingFurn = false;
    this.input.mouse?.disableContextMenu();
    this.indoor = [
      { x: 166, y: 214, pose: 'sleep', hat: true, n: 3 }, { x: 262, y: 214, pose: 'sleep', hat: false, n: 17 }, { x: 342, y: 216, pose: 'sleep', hat: true, n: 41 },
      { x: 188, y: 108, pose: 'sit', hat: true, n: 8 }, { x: 238, y: 112, pose: 'sit', hat: false, n: 25 },
      { x: 196, y: 154, pose: 'walk', hat: true, n: 52, wander: true }, { x: 86, y: 198, pose: 'walk', hat: false, n: 66, wander: true },
    ].map(d => ({ dir: 'down', f: 0, ft: 0, happy: 0, timer: 1, gx: d.x, gy: d.y, speed: 12, model: 0, sm: 1, ...d }));
    this.dogA = this.indoor.map(() => new Actor(this));
    this.applyFloorVisuals();
    this.input.on('pointermove', p => {
      if (this.placer.active && !G.modal) this.placer.pointerMove(p);
    });
    this.input.on('pointerdown', p => {
      if (G.modal) return;
      if (this.placer.active) return this.placer.pointerDown(p);
      if (p.rightButtonDown()) return this.cancelDecor();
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
            if (!Furniture.placedOn(1).length && !Furniture.placedOn(2).length) {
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
    // vài cảnh sau không tự đặt lại nút, nên ra khỏi nhà là giấu nút nội thất ngay
    this.events.on('sleep', () => {
      for (const id of ['furnBtn', 'hubFurn']) { const b = document.getElementById(id); if (b) b.style.display = 'none'; }
      UI.openFurnitureShop = () => {};
      UI.placeFurniture = null;
    });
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
      this.bindUI();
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
  startPlacing(id, mode = 'inventory') {
    this.cancelDecor();
    this.placer.start(id, mode);
  }
  rotateDecor() { return this.placer.rotate(); }
  startRemoveDecor() {
    this.cancelDecor();
    if (!Furniture.placedOn(1).length && !Furniture.placedOn(2).length) return say('Trong nhà chưa có nội thất nào để thu hồi!');
    this.removingFurn = true;
    setDecorBar(`Chạm vào đồ nội thất ở Tầng ${this.floor} để thu hồi về kho`, () => this.cancelDecor());
  }
  cancelDecor() {
    const active = !!(this.placer.active || this.removingFurn);
    this.placer.stop();
    this.removingFurn = false;
    setDecorBar('');
    return active;
  }
  // syncSceneUI trả Esc và R về mặc định, nên đổi tầng cũng phải gắn lại
  bindUI() {
    this.syncSceneUI(`Nhà Chẻo (Tầng ${this.floor})`);
    UI.cancelDecor = () => this.cancelDecor();
    UI.rotateDecor = () => this.rotateDecor();
  }
  arrive() {
    UI.act = k => this.act(k);
    this.floor = 1;
    this.applyFloorVisuals();
    this.bindUI();
    for (const d of this.indoor) { d.sm = [1, 2, 3, 4, 5][Math.floor(Math.random() * 5)]; d.model = Math.floor(Math.random() * 3); }
    this.me.x = IW / 2; this.me.y = IH - 14; this.me.dir = 'up'; this.doorLock = .8;
    this.cameras.main.setZoom(zoomFor()); this.fitTint(); this.cam(true);
    say('Nhà Chẻo 2 tầng! Cầu thang góc phải (E) lên Tầng 2. Bấm G để mua & đặt nội thất, I để đặt đồ trong túi.', 4200);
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
      if (this.placer.active) return this.placer.confirm();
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
      const d = this.nearestTo(this.indoor, 30); if (!d) return say('Lại gần một bé rồi vuốt ve nhé');
      this.petDog(d, ['Ngoan quá! (+3 Xu)', 'Chẻo thích lắm! (+3 Xu)', 'Hự hự, vẫy đuôi kìa! (+3 Xu)', 'Bé cười toe toét! (+3 Xu)']);
    } else if (kind === 'ball') say('Ra sân chơi bóng nhé, trong nhà chật lắm');
    else if (kind === 'call') this.callDogs(this.floor === 1 ? this.indoor : []);
  }
  sleep() {
    if (G.h > 6 && G.h < 18) return say('Trời còn sáng, chưa buồn ngủ. Kéo thanh giờ hoặc đợi tối nhé', 3200);
    this.doorLock = 4;
    fade(() => {
      G.day++; G.h = 6.5; G.real = false;
      const produced = Ranch.newDay();
      say('Ngủ ngon rồi! Sáng ' + dateLabel() + (produced ? ', chuồng trại có sản phẩm chờ thu hoạch!' : ', các bé đang thức dậy…'), 3500);
    }, 700);
  }
  update(_, ms) {
    const dt = Math.min(.05, ms / 1000); G.t += dt; tickClock(dt);
    const [ix, iy] = this.movePlayer(dt, this.getRoomSolids(), IB);
    if (this.floor === 1 && !this.doorLock && this.me.y > IH - 5 && this.me.x > 190 && this.me.x < 238 && iy > .3) { this.cancelDecor(); this.doorLock = 2; SFX.play('door'); fade(() => this.scene.switch('World')); }
    if (this.placer.active && !G.modal) this.placer.update(Math.abs(ix) > .1 || Math.abs(iy) > .1);
    const v = this.nearView();
    setUse(this.placer.active ? `Đặt ${this.placer.def.name} (E)` : this.nearStairs() ? (this.floor === 1 ? 'Lên Tầng 2 (E)' : 'Xuống Tầng 1 (E)') : this.nearBed() ? 'Đi ngủ (E)' : v ? v.label : null);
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
        const s = dogSprite(d.pose, face === 'left' ? 'right' : face, d.pose === 'sit' ? 0 : d.f, 1, d.hat, d.happy > 0, d.pose === 'sleep' ? d.sm : d.model, d.n);
        this.dogA[i].set(s.c, d.x, d.y, s.fx, s.fy, face === 'left', s.sw, s.scale || DOG_SCALE);
      });
      this.nameTag(this.indoor, 40, d => d.n);
    }
    this.drawMe();
    this.updateHearts(dt);
    this.drawRoomDynamic();
    this.cam(false);
    this.updateLighting();
    this.tickHud(dt);
  }
  drawRoomDynamic() {
    const g = this.gfx; g.clear();
    if (this.floor !== 1) return;
    const rect = (c, x, y, w, h) => { g.fillStyle(typeof c === 'number' ? c : parseInt(c.slice(1), 16), 1); g.fillRect(x, y, w, h); };
    for (let i = 0; i < 6; i++) { const h = 8 + Math.sin(G.t * 8 + i * 1.7) * 3 + (i % 3) * 3, fx = 194 + i * 8; rect('#e8541e', fx, 60 - h, 7, h); rect('#ff9a2e', fx + 1, 60 - h * .7, 5, h * .7); rect('#ffe27a', fx + 2, 60 - h * .4, 3, h * .4); }
    rect('#6b4630', 192, 58, 44, 4); rect('#8a5a30', 198, 56, 30, 3);
  }
}
