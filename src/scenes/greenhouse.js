// Bên trong nhà kính (công trình mua ở xưởng mộc). Khung phòng sinh từ assets/codixel_greenhouse;
// đồ đạc người chơi tự bày (greenhouse/decor.js), trồng cây ở greenhouse/planting.js.
import { G, tickClock, hit } from '../core/data.js';
import { GREENHOUSE as GH } from '../maps/interiors/greenhouseData.js';
import { seedGreenhouse, ghFloor } from '../systems/farm/greenhouse.js';
import { Garden } from '../systems/farm/garden.js';
import { GreenhousePlacement } from '../systems/placement/greenhousePlacement.js';
import { moveDog } from '../systems/nav/pathFollow.js';
import { SFX } from '../systems/audio/sfx.js';
import { Tool } from '../systems/tools.js';
import { UI, say, flash, fade, setUse } from '../ui/ui.js';
import { Actor, DOG_SCALE } from '../engine/Actor.js';
import { BaseScene, zoomFor } from './base/BaseScene.js';
import { ghDecorMethods, BOUNDS } from './greenhouse/decor.js';
import { plantingMethods } from './greenhouse/planting.js';

const FRONT = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };

export class GreenhouseScene extends BaseScene {
  constructor() { super('Greenhouse'); }
  create() {
    this.initBase(GH.w, GH.h);
    this.cameras.main.setBackgroundColor('#2a1a12');
    this.floorImg = this.add.image(0, 0, ghFloor().tex).setOrigin(0).setDepth(-1e4);
    this.initLighting(GH);
    seedGreenhouse();
    this.placer = new GreenhousePlacement(this);
    this.arranging = false;
    this.hidden = null;
    this.decor = [];
    this.renderFurniture();
    this.pups = [{ x: 56, y: 162, model: 2, n: 8 }, { x: 368, y: 96, model: 5, n: 25 }]
      .map(d => ({ pose: 'sit', dir: 'down', f: 0, ft: 0, happy: 0, hat: false, timer: 1 + Math.random() * 3, gx: d.x, gy: d.y, ...d }));
    this.dogA = this.pups.map(() => new Actor(this));
    this.input.mouse?.disableContextMenu();
    this.input.on('pointermove', p => { if (this.placer.active && !G.modal) this.placer.pointerMove(p); });
    this.input.on('pointerdown', p => this.tap(p));
    this.events.on('wake', () => this.arrive());
    // ra khỏi nhà kính là giấu nút nội thất và bỏ chế độ đang đặt dở
    this.events.on('sleep', () => {
      this.cancelDecor();
      for (const id of ['furnBtn', 'hubFurn']) { const b = document.getElementById(id); if (b) b.style.display = 'none'; }
      UI.openFurnitureShop = () => {};
      UI.placeFurniture = null;
    });
    this.arrive(true);
  }
  arrive(first) {
    UI.act = k => this.act(k);
    this.syncSceneUI('Nhà kính');
    UI.cancelDecor = () => this.cancelDecor();
    UI.rotateDecor = () => this.rotateDecor();
    this.applyFloor();
    this.renderFurniture();
    this.me.x = (GH.door.x0 + GH.door.x1) / 2; this.me.y = GH.h - 20; this.me.dir = 'up'; this.doorLock = .8;
    this.cameras.main.setZoom(zoomFor()); this.fitTint(); this.cam(true);
    say(first ? 'Nhà kính của bạn: bấm G để mua & sắp đồ, I để lấy đồ trong túi. Gieo, tưới, hái ngay trên luống.' : 'Bấm G để mua & sắp đồ trong nhà kính.', 4200);
  }
  applyFloor() { this.floorImg.setTexture(ghFloor().tex); }
  mapDetail() {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = GH.w; c.height = GH.h;
    g.drawImage(this.textures.get(ghFloor().tex).getSourceImage(), 0, 0);
    for (const o of this.decor.filter(o => o.texture && o.depth < 5e4).sort((a, b) => a.depth - b.depth))
      if (o.texture.key !== 'shadow') g.drawImage(o.texture.getSourceImage(), Math.round(o.x - o.width * o.originX), Math.round(o.y - o.height * o.originY));
    return { bg: c, pins: [{ x: (GH.door.x0 + GH.door.x1) / 2, y: GH.h - 10, label: 'Cửa ra Trại Chẻo', color: '#16a34a' }] };
  }
  tap(p) {
    if (G.modal) return;
    if (this.placer.active) return this.placer.pointerDown(p);
    if (p.rightButtonDown()) return this.cancelDecor();
    if (this.arranging) { const it = this.itemAt(p.worldX, p.worldY); if (it) this.pickUp(it); return; }
    // chạm thẳng vào ô trồng ở gần: làm luôn việc hợp với công cụ đang cầm
    const t = this.cellNear(p.worldX, p.worldY, 12);
    if (t && this.canWork(t) && Math.hypot(t.x - this.me.x, t.y - this.me.y) < 70) this.workCell(t);
  }
  act(kind) {
    if (G.modal) return;
    if (kind === 'use') {
      if (this.placer.active) return this.placer.confirm();
      const v = FRONT[this.me.dir];
      if (this.arranging) return this.pickUp(this.itemNear(this.me.x + v[0] * 16, this.me.y - 6 + v[1] * 16));
      const t = this.cellTarget(), tank = Tool.current === 'can' && this.nearTank();
      if (t && this.canWork(t)) return this.workCell(t);
      if (tank) return this.refill();
      if (t && Tool.current !== 'call' && Tool.current !== 'ball') return this.workCell(t);
      const free = Tool.anywhereAct();
      if (!free) return say(`Khu này không dùng được ${Tool.name()}`, 2000);
      kind = free;
    }
    flash(kind);
    if (kind === 'pet') {
      const d = this.nearestTo(this.pups, 30); if (!d) return say('Lại gần một bé rồi vuốt ve nhé');
      this.petDog(d, ['Ngoan quá! (+3 Xu)', 'Chẻo thích lắm! (+3 Xu)', 'Hự hự, vẫy đuôi kìa! (+3 Xu)', 'Bé cười toe toét! (+3 Xu)']);
    } else if (kind === 'ball') say('Ra sân chơi bóng nhé, trong này sợ đổ chậu');
    else if (kind === 'call') this.callDogs(this.pups);
  }
  usePrompt() {
    if (this.placer.active) return `Đặt ${this.placer.def.name} (E)`;
    if (this.arranging) return 'Nhấc món trước mặt (E)';
    const t = this.cellTarget();
    if (Tool.current === 'can' && this.nearTank() && !(t && this.canWork(t))) return `Múc nước (E) [${Garden.waterLeft()}/${Garden.data.maxWater}]`;
    return t ? this.cellPrompt(t) : null;
  }
  pickSpot() {
    for (let i = 0; i < 30; i++) {
      const x = 30 + Math.random() * (GH.w - 60), y = 90 + Math.random() * (GH.h - 110);
      if (!hit(this.solids, x, y, 6, 6)) return [x, y];
    }
    return [208, 160];
  }
  updatePups(dt) {
    this.pups.forEach((d, i) => {
      d.happy = Math.max(0, d.happy - dt);
      if (d.pose === 'walk') {
        if (moveDog(d, dt, 14, this.solids, BOUNDS, this.nav)) { d.pose = 'sit'; d.f = 0; d.timer = 2 + Math.random() * 4; }
      } else if ((d.timer -= dt) <= 0) { [d.gx, d.gy] = this.pickSpot(); d.pose = 'walk'; }
      const side = d.dir === 'left' || d.dir === 'right' || (d.pose === 'sit' && d.dir === 'up');
      const face = side ? (d.dir === 'left' ? 'left' : 'right') : d.dir;
      const s = dogSprite(d.pose, face === 'left' ? 'right' : face, d.pose === 'sit' ? 0 : d.f, 1, d.hat, d.happy > 0, d.model, d.n);
      this.dogA[i].set(s.c, d.x, d.y, s.fx, s.fy, face === 'left', s.sw, s.scale || DOG_SCALE);
    });
    this.nameTag(this.pups, 40, d => d.n);
  }
  update(_, ms) {
    const dt = Math.min(.05, ms / 1000); G.t += dt; tickClock(dt);
    const [ix, iy] = this.movePlayer(dt, this.solids, BOUNDS);
    if (!this.doorLock && this.me.y > GH.h - 6 && this.me.x > GH.door.x0 && this.me.x < GH.door.x1 && iy > .3) {
      this.doorLock = 2; G.from = 'greenhouse'; SFX.play('door'); fade(() => this.scene.switch('World'));
    }
    if (this.placer.active && !G.modal) this.placer.update(Math.abs(ix) > .1 || Math.abs(iy) > .1);
    this.updateCrops(dt);
    this.repeatPlanting();
    setUse(this.usePrompt());
    this.drawMe();
    this.updatePups(dt);
    this.updateHearts(dt);
    this.cam(false);
    this.updateLighting();
    this.updateComic();
    this.tickHud(dt);
  }
}

Object.assign(GreenhouseScene.prototype, ghDecorMethods, plantingMethods);
