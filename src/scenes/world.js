import { W, H, clamp, hit, G, input, tickClock, moodW, texKey, findNearest } from '../core/data.js';
import { addLogHouse } from '../maps/logHouses.js';
import { RAIL_Y } from '../maps/station.js';
import { BEACH_ROAD } from '../maps/farmRail.js';
import { migrateSaves } from '../maps/migrate.js';
import { isWalkTile } from '../maps/outdoor.js';
import { SHOPS } from '../maps/shops.js';
import { Garden } from '../systems/garden.js';
import { addPuddles } from '../maps/puddles.js';
import { OutdoorDecor } from '../systems/outdoorDecor.js';
import { Economy } from '../systems/economy.js';
import { OUTDOOR_MAP } from '../systems/outdoorDecor.js';
import { Quests } from '../systems/quest.js';
import { Story } from '../systems/story.js';
import { UI, say, flash, setUse, setCapyStackBtn, fade, hud, openNotes, openMenu, rideTransition, openDialogue } from '../ui/ui.js';
import { SFX, callAudio } from '../systems/sfx.js';
import { playFx } from '../systems/pixelfx.js';
import { findPath } from '../systems/path.js';
import { MapData } from '../maps/cache.js';
import { PB, EAST_ROAD } from '../maps/bounds.js';
import { Actor } from '../engine/Actor.js';
import { BaseScene, zoomFor } from './base/BaseScene.js';
import { ClearedProps } from '../systems/clearedProps.js';
import { RAIL_DESTS } from '../content/destinations.js';
import { Tool } from '../systems/tools.js';
import { FARM_TOOL } from './world/farm.js';
import { dogsMethods } from './world/dogs.js';
import { decorMethods } from './world/decor.js';
import { livestockMethods } from './world/livestock.js';
import { ranchMethods } from './world/ranchCare.js';
import { peopleMethods } from './world/people.js';
import { farmMethods } from './world/farm.js';
import { ambientMethods } from './world/ambient.js';
import { visitorsMethods } from './world/visitors.js';
import { cafeMethods } from './world/cafe.js';
import { Wildlife } from './world/wildlife.js';
import { builderMethods } from './world/builder.js';
import { BuildingPlacement } from '../systems/buildingPlacement.js';
import { mountMethods, MOUNT_NAME } from './world/mount.js';

const DOOR_ACTIONS = {
  door: { label: 'Vào nhà tầng (E)', run: s => s.goHome() },
  cafe: { label: 'Vào quán cà phê (E)', run: s => s.goCafe() },
  build: { label: 'Xưởng Thợ Mộc: mua công trình (E)', run: s => s.openBuilder() },
  'own:home': { label: 'Vào nhà chính (E)', run: s => s.goHome(MapData.world.buildingDoors.find(d => d.use === 'home')) },
  'own:silo': { label: 'Mở nhà kho (E)', run: s => s.openSilo() },
  'own:greenhouse': { label: 'Vào nhà kính (E)', run: s => s.goGreenhouse() },
  board: { label: 'Xem bảng note (E)', run: () => openNotes() },
  kennel: { label: 'Nhận nuôi Chẻo (E)', run: s => s.openAdopt() },
  mine: { label: 'Vào hang đào hầm (E)', run: s => s.goMine() },
};

export class WorldScene extends BaseScene {
  constructor() { super('World'); }
  get placeName() { return 'Trại Chẻo'; }
  questNav() { return MapData.worldNav; }
  mapDetail() {
    const m = MapData.world;
    return {
      bg: m.ground, props: m.props,
      pins: [
        { x: m.door.x, y: m.door.base, label: 'Nhà Chẻo (2 tầng)', color: '#d97706' },
        { x: m.cafeDoor.x, y: m.cafeDoor.base, label: 'Quán cà phê', color: '#92400e' },
        ...m.shopDoors.filter(d => d.id === 'furniture').map(d => ({ x: d.x, y: d.base, label: 'Tiệm Nội Thất', color: '#b45309' })),
        { x: m.buildDoor.x, y: m.buildDoor.base, label: 'Xưởng Thợ Mộc', color: '#854d0e' },
        { x: this.mw - 30, y: 1026, label: 'Đường sang Chợ làng', color: '#c2410c' },
        { x: 488, y: 1088, label: 'Chuồng Chẻo (Nhận nuôi)', color: '#16a34a' },
        ...(m.livestockShop ? [{ x: m.livestockShop.x, y: m.livestockShop.y, label: 'Khu Mua Gia Súc & Capi', color: '#ea580c' }] : []),
        { x: m.board.x, y: m.board.y, label: 'Bảng note', color: '#ca8a04' },
        ...m.stations.map(s => ({ x: s.x, y: s.y, label: s.name, color: '#2563eb' })),
        { x: m.cave.x, y: m.cave.y, label: 'Hang đào hầm', color: '#7c2d12' },
      ],
    };
  }
  create() {
    migrateSaves({ garden: Garden, decor: OutdoorDecor, canTill: MapData.world.canTill, canStand: isWalkTile });
    this.initBase(W, H);
    this.groundImg = this.add.image(0, 0, texKey(this, (MapData.world.grounds && MapData.world.grounds[G.season]) || MapData.world.ground)).setOrigin(0).setDepth(-1e4);
    addPuddles(this, MapData.world.puddles || []);
    this.seasonTrees = [];
    this.applySeasonGround = sk => {
      // nền mùa này chưa tải (hè, thu): tải rồi vẽ lại, trong lúc chờ giữ nền xuân
      if (!HILL_GROUNDS[sk]) loadGround(sk).then(() => { if (this.groundImg.active && G.season === sk) this.applySeasonGround(sk); });
      if (MapData.world.grounds && MapData.world.grounds[sk] && this.groundImg) {
        this.groundImg.setTexture(texKey(this, MapData.world.grounds[sk]));
      }
      if (this.seasonTrees) {
        for (const t of this.seasonTrees) {
          const key = `${t.prefix}_${sk}_${t.idx}`;
          if (t.sprite && t.sprite.active && this.textures.exists(key)) t.sprite.setTexture(key);
        }
      }
    };
    if (G.season !== 'spring') this.applySeasonGround(G.season);
    this._clearedPropIds = ClearedProps.load();
    this._clearedSolids = new Set();
    this.clearableProps = [];
    this._chopping = false;
    this.occluders = [];
    this.gates = [];
    this.restoreBuildings();
    for (const p of MapData.world.props) this.renderProp(p);
    this.builder = new BuildingPlacement(this);
    this.input.mouse?.disableContextMenu();
    this.initLighting(MapData.world);
    this.initWeather(MapData.world);
    this.createAmbient();
    this.createVisitors();
    this.wildlife = new Wildlife(this);
    this.createMount();
    // Hiệu ứng chỉ đường: đường kẻ nét đứt phát sáng dưới đất + mũi tên vàng trên mục tiêu + mũi tên trên đầu nv9
    this.guideFx = null;
    this.guideTarget = null;
    this.guidePath = [];
    this._guidePathT = 0;
    this._guideLastFrom = null;
    this.guidePathG = this.add.graphics().setDepth(-400);
    this.guideDirG = this.add.graphics().setDepth(8.9e4);
    this.playerArrowFx = playFx(this, 'guide', 1256, 1000, { depth: 8.95e4 });
    this.sitW = moodW(3); this.sleepW = moodW(6); this.nextMood = 0; this.ball = null;

    this.farmA = new Map();
    this.farmCursor = this.add.rectangle(0, 0, 16, 16, 0xffffff, .16).setStrokeStyle(1, 0xfff6dc, .95).setOrigin(0).setDepth(9e4).setVisible(false);
    this.gardenerNpc = this.visitors.find(v => v.sprite === 'farmer') || null;
    this.gardenerHome = { x: 2072, y: 1084 };
    Garden.ensureBeds(MapData.world.beds);
    this.refreshFarm();
    this.gardenerTask = null;
    this.gardenerWait = 0;
    this.gardenerToastAt = 0;
    this.outdoorSprites = [];
    this.outdoorGlows = [];
    this.outdoorSolids = [];
    this._worldSolids = MapData.world.solids;
    this.placingOutId = null;
    this.placingOutFlip = false;
    this.removingOut = false;
    this.ghostOut = null;
    this._decorUseMouse = false;
    this._decorMouseTile = null;
    this.decorCursor = this.add.rectangle(0, 0, 16, 16, 0x4ade80, 0.25)
      .setOrigin(0, 0)
      .setStrokeStyle(1, 0x4ade80, 0.95)
      .setDepth(9.5e4)
      .setVisible(false);
    this.input.on('pointermove', p => {
      if (this.builder.active) return G.modal ? undefined : this.builder.pointerMove(p);
      if ((!this.placingOutId && !this.removingOut) || G.modal) return;
      const tx = clamp(Math.floor(p.worldX / 16), Math.ceil(PB.x0 / 16), Math.floor((PB.x1 - 8) / 16));
      const ty = clamp(Math.floor(p.worldY / 16), Math.ceil(PB.y0 / 16), Math.floor((PB.y1 - 8) / 16));
      this._decorUseMouse = true;
      this._decorMouseTile = { tx, ty };
    });
    this.input.on('pointerdown', p => {
      if (G.modal || G.free) return;
      if (this.builder.active) return this.builder.pointerDown(p);
      if (p.rightButtonDown()) {
        if (this.findOutdoorAt(p.worldX, p.worldY, 34)) {
          return this.removeOutdoorNear(p.worldX, p.worldY, 34);
        }
        const tx = Math.floor(p.worldX / 16), ty = Math.floor(p.worldY / 16);
        if (Garden.stageAt(tx, ty) < 0 && Garden.untill(tx, ty)) {
          SFX.play('plant');
          this.playHoeAnim(tx * 16 + 8, ty * 16 + 12);
          this.refreshFarm();
          return say('Đã vun đất lại về nền cỏ!', 1800);
        }
        return;
      }
      if (this.placingOutId) {
        const tx = clamp(Math.floor(p.worldX / 16), Math.ceil(PB.x0 / 16), Math.floor((PB.x1 - 8) / 16));
        const ty = clamp(Math.floor(p.worldY / 16), Math.ceil(PB.y0 / 16), Math.floor((PB.y1 - 8) / 16));
        return this.placeOutdoorAt(tx, ty);
      }
      if (this.removingOut) {
        return this.removeOutdoorNear(p.worldX, p.worldY, 34);
      }
      this.ranchClick(p.worldX, p.worldY);
    });
    this.sittingBench = null;
    this.beggarSeq = null;
    this._pendingChairmanReward = false;
    this._beggarWalkOut = false;
    this.grantStarterSeeds();
    this.ballA = new Actor(this); this.ballA.show(false);

    this.me.x = 1256; this.me.y = 1010;
    this.initCafeYard();

    this.events.on('wake', () => this.arrive());
    this.arrive(true);
    if (typeof window.__onWorldReady === 'function') window.__onWorldReady();
  }
  // dựng một đạo cụ của bản đồ (cả công trình người chơi vừa đặt)
  renderProp(p) {
    const signCache = this._signCache || (this._signCache = {});
    const plaqueCanvas = text => signCache[text] || (signCache[text] = (() => {
      const t = pixText(text, '#fff6dc', 6, true);
      const w = t.width + 8, h = 11, [c, g] = mk(w, h);
      R(g, '#2b1d14', 0, 0, w, h);
      R(g, '#7c4c29', 1, 1, w - 2, h - 2);
      R(g, '#a8703f', 1, 1, w - 2, 1);
      g.drawImage(t, 4, 2);
      return c;
    })());
    const isBuildingProp = p => !!(p.isBuildingSign || (p.tex && (p.tex.startsWith('house_'))));
    const inferClearKind = p => {
      if (p.fixed) return null;
      if (p.clearable) return p.clearable;
      if (isBuildingProp(p) || p.isGround) return null;
      const t = p.tex || '';
      if (t.startsWith('ff_at_fence') || t === 'ff_fence_gate') return 'fence';
      if (t === 'lamp_post' || t === 'prop_stone_lantern') return 'lamp';
      if (t === 'fr_bench') return 'bench';
      return 'prop';
    };
    const hasTex = p.tex && this.textures.exists(p.tex);
    const cx = hasTex ? (p.cx ?? Math.round(p.x + p.img.width / 2)) : Math.round(p.x + (p.img ? p.img.width / 2 : 0));
    const clearKind = inferClearKind(p);
    const pid = clearKind ? `wp_${p.tex || clearKind}_${Math.round(cx)}_${Math.round(p.sy)}` : null;
    if (pid && this._clearedPropIds.has(pid)) {
      if (p.solid) this._clearedSolids.add(p.solid);
      return;
    }
    let im, bodyH = 0;
    const house = p.isBuildingSign ? addLogHouse(this, p.cx ?? cx, p.sy, p.tex) : null;
    if (house) {
      ({ im, bodyH } = house);
      if (p.label) this.add.image(cx, p.sy + 4, texKey(this, plaqueCanvas(p.label))).setOrigin(0.5, 0.5).setDepth(p.sy + 2);
    } else if (p.animTree !== undefined && this.textures.exists('cp_trees')) {
      const ak = `cp_tree_${p.animTree}`;
      if (!this.anims.exists(ak)) {
        const frames = [];
        for (let fr = 0; fr < 13; fr++) frames.push({ key: 'cp_trees', frame: fr * 9 + p.animTree });
        this.anims.create({ key: ak, frames, frameRate: 5.5, repeat: -1 });
      }
      im = this.add.sprite(cx, p.sy, 'cp_trees', p.animTree).setOrigin(0.5, 1).setScale(p.scale || 1.08).setDepth(p.sy);
      im.play({ key: ak, startFrame: Math.floor(Math.random() * 13) });
    } else if (hasTex) {
      const initTex = (p.seasonTreeIdx !== undefined && this.textures.exists(`${p.seasonPrefix || 's38'}_${G.season}_${p.seasonTreeIdx}`))
        ? `${p.seasonPrefix || 's38'}_${G.season}_${p.seasonTreeIdx}`
        : p.tex;
      im = this.add.image(cx, p.sy, initTex).setOrigin(0.5, 1).setScale(p.scale || 1).setDepth(p.depth !== undefined ? p.depth : p.sy);
      if (p.seasonTreeIdx !== undefined) this.seasonTrees.push({ sprite: im, idx: p.seasonTreeIdx, prefix: p.seasonPrefix || 's38' });
      if (p.label) {
        if (p.isBuildingSign) {
          this.add.image(cx, p.sy + 4, texKey(this, plaqueCanvas(p.label))).setOrigin(0.5, 0.5).setDepth(p.sy + 2);
        } else {
          this.add.text(cx, p.sy - (p.labelDy || 52), p.label, {
            fontFamily: 'ui-monospace, Menlo, monospace',
            fontSize: '7px',
            fontStyle: 'bold',
            color: '#fff6dc',
            stroke: '#3a2318',
            strokeThickness: 2,
          }).setOrigin(0.5, 0.5).setDepth(p.sy + 1);
        }
      }
    } else {
      im = this.add.image(p.x, p.y, texKey(this, p.img)).setOrigin(0).setDepth(p.sy);
      if (p.sign) this.add.text(cx, p.sy - 20, p.sign, { fontFamily: 'ui-monospace, Menlo, monospace', fontSize: '8px', fontStyle: 'bold', color: '#fff6dc', stroke: '#231a14', strokeThickness: 2 }).setOrigin(.5).setDepth(p.sy + 1);
    }
    if (p.gate) this.gates.push({ x: cx, y: p.sy, im });
    if (im && !p.isGround && im.displayHeight >= 30 && (!p.tex || (!p.tex.startsWith('ff_at_fence') && !p.tex.startsWith('ranch_') && p.tex !== 'ff_fence_gate'))) {
      const isTree = p.seasonTreeIdx !== undefined || p.animTree !== undefined;
      this.occluders.push({
        im,
        cx: (p.animTree !== undefined || hasTex) ? cx : (p.x + im.displayWidth * 0.5),
        sy: p.sy,
        hw: (house ? house.bodyW : im.displayWidth) * (isTree ? 0.36 : 0.46),
        h: bodyH || im.displayHeight,
      });
    }
    if (clearKind && pid) {
      this.clearableProps.push({ id: pid, kind: clearKind, sprite: im, x: cx, y: p.sy, solid: p.solid || null });
    }
  }
  arrive(first) {
    UI.act = k => this.act(k);
    this.syncSceneUI('Trại Chẻo');
    UI.openDogShop = () => this.openAdopt();
    UI.toggleCapyStack = () => this.toggleCapyStack();
    UI.cancelDecor = () => this.builder.stop(true) || this.cancelOutdoorDecor();
    UI.rotateDecor = () => this.rotateOutdoorDecor();
    setCapyStackBtn(this.hasFiveCapys(), !!this.capyStackOn);
    this.syncDogs();
    this.renderOutdoorDecor();
    const c = this.cameras.main; c.setZoom(zoomFor()); this.fitTint();
    if (!first && G.from === 'rail' && G.railTo) { const t = G.railTo; G.from = null; this.me.x = t.x; this.me.y = t.y; this.me.dir = 'down'; this.doorLock = .8; say(`Tàu đã đến ${t.name}. Hẹn gặp lại!`, 3200); }
    else if (!first && G.from === 'mine') { G.from = null; this.me.x = MapData.world.cave.x; this.me.y = MapData.world.cave.y + 14; this.me.dir = 'down'; this.doorLock = .8; }
    else if (!first && G.from === 'market') {
      G.from = null; this.me.x = W - 36; this.me.y = EAST_ROAD.y; this.me.dir = 'left'; this.doorLock = .8;
      if (G.ride) this.hopOn();
      say('Về tới trại Chẻo rồi!', 2200);
    }
    else if (!first && G.from === 'beach') {
      G.from = null; this.me.x = BEACH_ROAD.x + 14; this.me.y = BEACH_ROAD.y; this.me.dir = 'right'; this.doorLock = .8;
      if (G.ride) this.hopOn();
      say('Về tới trại Chẻo rồi!', 2200);
    }
    else if (!first) { const d = G.from === 'cafe' ? MapData.world.cafeDoor : G.from === 'greenhouse' ? (G.greenhouseDoor || MapData.world.door) : G.from === 'shop' ? (MapData.world.shopDoors.find(x => x.id === G.shop) || MapData.world.door) : G.homeDoor || MapData.world.door; G.from = null; this.me.x = d.x; this.me.y = d.base + 16; this.me.dir = 'down'; this.doorLock = .8; }
    this.cam(true);
    if (first) say('Chào mừng đến trại Chẻo! Bạn có 1 bé Chẻo, kiếm 400 Xu để nhận nuôi thêm nhé', 4600);
  }
  // đi hết đường phía đông là sang chợ làng; đang cưỡi thì cưỡi luôn sang
  goMarket() {
    this.doorLock = 2;
    G.ride = this.me.mounted;
    fade(() => { G.from = 'road'; this.scene.switch('Market'); });
  }
  // đi hết lối đất phía tây (trên đất bồi) là sang bãi biển
  goBeach() {
    this.doorLock = 2;
    G.ride = this.me.mounted;
    fade(() => { G.from = 'farm'; this.scene.switch('Beach'); });
  }
  nearWell() { return MapData.world.well && Math.hypot(this.me.x - MapData.world.well.x, this.me.y - MapData.world.well.y) < 30; }
  nearSilo() { return MapData.world.silo && Math.hypot(this.me.x - MapData.world.silo.x, this.me.y - MapData.world.silo.y) < 36; }
  nearLivestockShop() { return MapData.world.livestockShop && Math.hypot(this.me.x - MapData.world.livestockShop.x, this.me.y - MapData.world.livestockShop.y) < 48; }
  nearStation() { for (const st of MapData.world.stations) if (Math.abs(this.me.x - st.x) < 62 && this.me.y > RAIL_Y - 28 && this.me.y < RAIL_Y - 6) return st; return null; }
  ride(st) {
    this.dismount(true);
    openMenu([...MapData.world.stations.filter(o => o !== st).map(o => ({ ...o, reply: '' })), ...RAIL_DESTS], it => {
      this.doorLock = 2;
      if (it.scene) return rideTransition(st.name, it.label, () => this.scene.switch(it.scene));
      rideTransition(st.name, it.name, () => {
        this.me.x = it.x; this.me.y = it.y; this.me.dir = 'down'; this.cam(true);
        say(`Tàu đã đến ${it.name}. Hẹn gặp lại!`, 3200);
      });
    }, 'Đi tàu từ ' + st.name, 'Lên tàu');
  }
  updateTrain(dt) {
    const t = this.train, stops = t.stops;
    if (t.wait > 0) t.wait -= dt;
    else {
      const goal = t.next < stops.length ? stops[t.next] : W + t.w + 40;
      const d = goal - t.x, v = Math.min(130, d * 1.4 + 10);
      t.x += Math.min(d, v * dt);
      if (d < 1) { if (t.next < stops.length) { t.wait = 6; t.next++; } else { t.x = -t.w; t.next = 0; t.wait = 14; } }
    }
    t.im.setX(Math.round(t.x));
  }
  nearest(maxd) { return findNearest(this.dogs, this.me.x, this.me.y, maxd); }
  // cổng chuồng tự mở khi người chơi tới gần, đi khỏi thì khép lại
  updateGates() {
    for (const g of this.gates) {
      const open = Math.abs(this.me.x - g.x) < 34 && Math.abs(this.me.y - g.y + 4) < 34;
      const key = open ? 'ranch_gate_open' : 'ranch_gate_closed';
      if (g.im.texture.key !== key) g.im.setTexture(key);
    }
  }
  resolveDoor(n) {
    if (!n) return null;
    if (n.startsWith('shop:')) {
      const id = n.slice(5);
      const name = SHOPS[id]?.name || 'cửa hàng';
      return { kind: 'use', label: `Vào ${name} (E)`, run: () => this.goShop(id) };
    }
    const d = DOOR_ACTIONS[n];
    return d ? { kind: 'use', label: d.label, run: () => d.run(this) } : null;
  }
  resolveInteract(n = this.near(), ft = this.farmTarget(), tool = Tool.current) {
    const list = [
      () => this.sittingBench && { kind: 'use', label: 'Đứng dậy (E)', run: () => this.standUpBench() },
      () => this.nearLivestockShop() && {
        kind: 'use',
        label: `Bác Sáu: Tiệm Gia Súc & Capi (E) [${(this.livestock || []).filter(a => a.kind === 'capy').length}/5]`,
        run: () => this.openLivestockShop(),
      },
      () => this.nearWell() && {
        kind: 'farm', tool: 'can',
        label: `Múc nước tưới cây (E) [${Garden.waterLeft()}/${Garden.data.maxWater}]`,
        run: () => {
          Garden.refillWater();
          this.playWaterSplash(MapData.world.well.x, MapData.world.well.y);
          SFX.play('plant');
          say(`Đã múc đầy bình tưới (${Garden.data.maxWater}/${Garden.data.maxWater} nước)!`, 2600);
        },
      },
      () => this.nearSilo() && {
        kind: 'farm', tool: 'hand',
        label: `Kho thóc (E) [${Garden.grainCount()} Thóc]`,
        run: () => this.openSilo(),
      },
      ...this.ranchInteractions(),
      () => {
        const tr = this.nearTrough();
        return tr && { kind: 'farm', tool: 'hand', label: `Đổ thóc ${tr.name} (E) [${Garden.grainCount()} Thóc]`, run: () => this.feedLivestock(null, tr) };
      },
      () => this.nearCapyPen() && this.hasFiveCapys() && {
        kind: 'farm', tool: 'call',
        label: this.capyParadeOn !== false ? 'Cho 5 bé Capi về chuồng (E)' : 'Gọi 5 bé Capi đi theo (E)',
        run: () => this.toggleCapyParade(),
      },
      () => {
        const an = this.nearAnimal();
        return an && !an.rid && { kind: 'farm', tool: 'hand', label: `Cho ${an.name} ăn (E) [1 Thóc]`, run: () => this.feedLivestock(an) };
      },
      () => this.resolveDoor(n),
      () => this.cafeInteract(),
      () => {
        const vis = this.nearVisitor();
        if (!vis) return null;
        const lbl = vis.name === 'Bác Tư' && vis.sprite === 'farmer' ? 'Thuê Bác Tư làm vườn (E)' : `Nói chuyện ${vis.name} (E)`;
        return { kind: 'use', label: lbl, run: () => this.talkNpc(vis) };
      },
      () => this.nearMount() && { kind: 'use', label: `Cưỡi ${MOUNT_NAME} (E)`, run: () => this.mount() },
      () => {
        const bn = this.nearBench();
        return bn && { kind: 'use', label: 'Ngồi ghế (E)', run: () => this.sitBench(bn) };
      },
      () => {
        const st = this.nearStation();
        return st && { kind: 'use', label: `Đi tàu tại ${st.name} (E)`, run: () => this.ride(st) };
      },
      () => {
        const pond = this.nearPond();
        return pond && {
          kind: 'farm', tool: 'can',
          label: `Múc nước từ ao (E) [${Garden.waterLeft()}/${Garden.data.maxWater}]`,
          run: () => {
            Garden.refillWater();
            this.playWaterSplash(pond.x, pond.y);
            SFX.play('plant');
            say(`Đã múc đầy bình tưới từ ao (${Garden.data.maxWater}/${Garden.data.maxWater} nước)!`, 2600);
          },
        };
      },
      () => ft && { kind: 'farm', tool: FARM_TOOL[ft.state], label: ft.label, run: () => this.farmAct(ft) },
      () => {
        if (this.placingOutId || this.removingOut) return null;
        const cp = this.nearClearableProp();
        return cp && { kind: 'farm', tool: ['tree', 'stump', 'log'].includes(cp.kind) ? 'axe' : 'hoe', label: cp.label, run: () => this.chopProp(cp) };
      },
      () => {
        if (this.placingOutId || this.removingOut) return null;
        const od = this.findOutdoorAt(this.me.x, this.me.y, 28);
        return od && {
          kind: 'farm', tool: 'hand',
          label: `Thu hồi ${OUTDOOR_MAP[od.id]?.name || 'vật trang trí'} (E)`,
          run: () => this.removeOutdoorNear(this.me.x, this.me.y, 28),
        };
      },
    ];
    // đang cưỡi: chỉ nói chuyện, vào cửa, đi tàu; không có gì gần thì E là xuống
    if (this.me.mounted) {
      for (const get of list) { const res = get(); if (res?.kind === 'use') return res; }
      return { kind: 'use', label: `Xuống ${MOUNT_NAME} (E)`, run: () => this.dismount() };
    }
    // người, cửa, ga, quầy luôn được trước; không có gì thì mới dùng công cụ đang cầm
    let other = null;
    for (const get of list) {
      const res = get();
      if (res?.kind === 'use') return res;
      if (res && !other && res.tool !== tool) other = res;
    }
    for (const get of list) {
      const res = get();
      if (res?.tool === tool) return res;
    }
    // không khớp: trả việc đang cần công cụ khác để nhắc đổi ô (tool === null)
    return tool === null ? other : null;
  }
  act(kind) {
    if (G.modal) return;
    if (kind === 'use') {
      if (this.builder.active) return this.builder.confirm();
      if (this.placingOutId) {
        const { tx, ty } = this.decorTargetTile();
        return this.placeOutdoorAt(tx, ty);
      }
      if (this.removingOut) {
        const { tx, ty } = this.decorTargetTile();
        return this.removeOutdoorNear(tx * 16 + 8, ty * 16 + 12, 28);
      }
      flash();
      const it = this.resolveInteract();
      if (it) return it.run();
      const free = Tool.anywhereAct();
      if (free) return this.act(free);
      const need = this.resolveInteract(this.near(), this.farmTarget(), null);
      if (need) return say(`Chỗ này cần ${Tool.name(need.tool)}`, 2000);
      return say(`Không có gì để dùng ${Tool.name()} ở đây`, 2000);
    }
    flash(kind);
    if (kind === 'pet') {
      const d = this.nearest(30);
      if (!d) {
        let disp = null, bd = 30;
        for (const x of this.displayDogs) { const dd = Math.hypot(x.x - this.me.x, x.y - this.me.y); if (dd < bd) { bd = dd; disp = x; } }
        if (disp) { disp.happy = 3; this.burst(disp.x, disp.y, 3); playFx(this, 'hearts', disp.x, disp.y - 12); return say('Bé Chẻo mẫu béo tròn dễ thương quá! Muốn nuôi riêng thì mua ở cổng chuồng (400 Xu) nhé', 3200); }
        return say('Lại gần một bé rồi vuốt ve nhé');
      }
      d.happy = 3; G.pets++; Economy.earn(3); SFX.play('pet'); this.burst(d.x, d.y, 4); playFx(this, 'hearts', d.x, d.y - 12);
      Quests.progress('pet', 1);
      if (d.pose === 'sleep') say('Chẻo #' + (d.i + 1) + ' đang ngủ, mơ thấy được vuốt ve… (+3 Xu)');
      else say(['Ngoan quá! (+3 Xu)', 'Chẻo thích lắm! (+3 Xu)', 'Hự hự, vẫy đuôi kìa! (+3 Xu)', 'Bé cười toe toét! (+3 Xu)'][G.pets % 4]);
      if (d.pose === 'sleep') d.rank = 0; d.timer = 3; if (d.pose === 'walk') d.pose = 'sit';
    } else if (kind === 'ball') {
      if (this.ball && this.ball.state !== 'rest') return;
      const v = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[this.me.dir];
      let bx = this.me.x, by = this.me.y;
      for (let s = 0; s < 80; s += 4) { if (hit(MapData.world.solids, bx + v[0] * 4, by + v[1] * 4, 2, 2)) break; bx += v[0] * 4; by += v[1] * 4; }
      this.ball = { x: bx, y: by, from: [this.me.x, this.me.y], tt: 0, state: 'fly', dog: null }; this.ballA.show(true);
      say('Bóng bay!');
    } else if (kind === 'call') {
      callAudio.currentTime = 0; callAudio.play().catch(() => { });
      say('Chẻo ơi!', 1800); G.callUntil = G.t + 16;
      let n = 0; for (const d of this.dogs) if (d.pose !== 'sleep' && Math.hypot(d.x - this.me.x, d.y - this.me.y) < 560) { d.follow = true; n++; }
      if (!n) say('Đêm rồi, các bé đang ngủ hết…'); else setTimeout(() => say(n + ' bé đang chạy đến!', 2200), 1600);
    }
  }
  goHome(door) { G.homeDoor = door || null; this.doorLock = 2; SFX.play('door'); fade(() => { this.scene.switch('House'); }); }
  goGreenhouse() {
    // bản lưu cũ có thể có nhiều căn: nhớ đúng cửa vừa vào để ra lại chỗ đó
    const doors = MapData.world.buildingDoors.filter(d => d.use === 'greenhouse');
    G.greenhouseDoor = doors.sort((a, b) => Math.hypot(a.x - this.me.x, a.base - this.me.y) - Math.hypot(b.x - this.me.x, b.base - this.me.y))[0];
    this.doorLock = 2; SFX.play('door'); fade(() => { this.scene.switch('Greenhouse'); });
  }
  goShop(id) { G.shop = id; this.doorLock = 2; SFX.play('door'); fade(() => { this.scene.switch('Shop'); }); }
  goMine() { this.doorLock = 2; SFX.play('door'); fade(() => { this.scene.switch('Mine'); }); }
  goCafe() { this.doorLock = 2; SFX.play('door'); fade(() => { this.scene.switch('Cafe'); }); }
  talkNpc(n) {
    if (n && n.isLivestockSeller) {
      n.hop = 0.35;
      n.flip = this.me.x < n.x;
      this.burst(n.x, n.y - 8, 2);
      return this.openLivestockShop();
    }
    if (n && n.sprite === 'farmer' && !n.isLivestockSeller && n.name === 'Bác Tư') {
      n.hop = 0.35;
      n.flip = this.me.x < n.x;
      this.burst(n.x, n.y - 8, 2);
      return this.openGardenerMenu();
    }
    super.talkNpc(n);
  }
  update(_, ms) {
    const dt = Math.min(.05, ms / 1000); G.t += dt; tickClock(dt);
    let ix = 0, iy = 0;
    if (this.sittingBench) {
      const [mx, my] = input();
      if (!G.modal && !this.beggarSeq?.talking && (Math.abs(mx) > 0.3 || Math.abs(my) > 0.3)) {
        this.standUpBench();
      }
    } else {
      [ix, iy] = this.movePlayer(dt, this.getWorldSolids(), PB);
    }
    // đang đặt công trình thì không tự bước vào cửa
    const n = this.builder.active ? null : this.near();
    if (!this.doorLock && n === 'build' && iy < -.3) { this.doorLock = 1; this.openBuilder(); }
    if (!this.doorLock && n === 'own:home' && iy < -.3) this.goHome(MapData.world.buildingDoors.find(d => d.use === 'home'));
    if (!this.doorLock && n === 'door' && iy < -.3) this.goHome();
    if (!this.doorLock && n === 'own:greenhouse' && iy < -.3) this.goGreenhouse();
    if (!this.doorLock && n === 'cafe' && iy < -.3) this.goCafe();
    if (!this.doorLock && n === 'mine' && iy < -.3) this.goMine();
    if (!this.doorLock && !this.builder.active && ix > .3 && this.me.x > W - 22 && this.me.y > EAST_ROAD.y0 && this.me.y < EAST_ROAD.y1) this.goMarket();
    if (!this.doorLock && !this.builder.active && ix < -.3 && this.me.x < BEACH_ROAD.x && this.me.y > BEACH_ROAD.y0 && this.me.y < BEACH_ROAD.y1) this.goBeach();
    if (!this.doorLock && n && n.startsWith('shop:') && iy < -.3) this.goShop(n.slice(5));
    const ft = this.farmTarget();
    if (this.builder.active) {
      if (!G.modal) this.builder.update(Math.abs(ix) > .1 || Math.abs(iy) > .1);
      setUse(this.builder.active && this.builder.valid() ? `Dựng ${this.builder.def.name} (E)` : 'Chỗ này bị vướng (không đặt được)');
      this.farmCursor.setVisible(false);
    } else if (this.placingOutId && !G.modal) {
      const def = OUTDOOR_MAP[this.placingOutId];
      const { tx, ty } = this.decorTargetTile();
      const gx = tx * 16 + 8, gy = ty * 16 + 16;
      const ok = this.canPlaceOutdoorAt(def, tx, ty);
      if (this.decorCursor) {
        const fp = this.outdoorFootprint(def, gx, gy);
        this.decorCursor.setPosition(fp.x, fp.y)
          .setSize(fp.w, fp.h)
          .setFillStyle(ok ? 0x4ade80 : 0xf87171, 0.28)
          .setStrokeStyle(1, ok ? 0x4ade80 : 0xf87171, 0.95)
          .setVisible(true);
      }
      if (this.ghostOut) {
        if (def && def.autoFence) {
          const fm = this.buildFenceMap();
          const mask = this.fenceMaskAt(fm, tx, ty);
          const autoTex = `ff_at_${def.autoFence}_${mask}`;
          if (this.textures.exists(autoTex) && this.ghostOut.texture.key !== autoTex) {
            this.ghostOut.setTexture(autoTex);
          }
          this.ghostOut.setScale(1).setFlipX(false);
        }
        this.ghostOut.setPosition(gx, gy).setTint(ok ? 0xffffff : 0xff8888);
      }
      setUse(ok ? `Đặt ${def ? def.name : 'đồ'} (E)` : 'Ô bị chặn (không đặt được)');
      this.farmCursor.setVisible(false);
    } else if (this.removingOut && !G.modal) {
      const { tx, ty } = this.decorTargetTile();
      const hitItem = this.findOutdoorAt(tx * 16 + 8, ty * 16 + 12, 26);
      if (this.decorCursor) {
        if (hitItem && OUTDOOR_MAP[hitItem.id]) {
          const hfp = this.outdoorFootprint(OUTDOOR_MAP[hitItem.id], hitItem.x, hitItem.y);
          this.decorCursor.setPosition(hfp.x, hfp.y).setSize(hfp.w, hfp.h);
        } else {
          this.decorCursor.setPosition(tx * 16, ty * 16).setSize(16, 16);
        }
        this.decorCursor
          .setFillStyle(hitItem ? 0xf87171 : 0xfacc15, 0.25)
          .setStrokeStyle(1, hitItem ? 0xf87171 : 0xfacc15, 0.9)
          .setVisible(true);
      }
      setUse(hitItem ? `Thu hồi ${OUTDOOR_MAP[hitItem.id]?.name || 'vật trang trí'} (E)` : 'Lại gần đồ đã đặt (E)');
      this.farmCursor.setVisible(false);
    } else {
      if (this.decorCursor) this.decorCursor.setVisible(false);
      const it = this.resolveInteract(n, ft);
      setUse(it ? it.label : null);
      if (ft && !G.modal && !this.me.mounted && !['axe', 'ball', 'call'].includes(Tool.current)) this.farmCursor.setPosition(ft.tx * 16, ft.ty * 16).setVisible(true); else this.farmCursor.setVisible(false);
    }
    if (this._pendingTill) {
      this._pendingTill.t -= dt;
      if (this._pendingTill.t <= 0) {
        const pt = this._pendingTill;
        this._pendingTill = null;
        Garden.till(pt.tx, pt.ty);
        SFX.play('plant');
        this.playHoeAnim(pt.tx * 16 + 8, pt.ty * 16 + 12);
        this.refreshFarm();
        say(`Đã cuốc đất xong! Đổi sang ${Tool.name('seed')} rồi bấm E để gieo nhé.`, 2600);
      }
    }
    this.updateTrain(dt);
    this.updateGates();
    this.updateDogs(dt);
    this.updateDisplayDogs(dt);
    this.updateMount(dt);
    // Chỉ làm mờ nhà, cây, đạo cụ cao khi nhân vật chính bị che khuất hoàn toàn (không nhìn thấy nv9)
    if (this.occluders && this.me) {
      const px = this.me.x, py = this.me.y;
      const lerp = Math.min(1, dt * 11);
      // 5 điểm kiểm tra trên thân & đầu nv9 (mũ/đầu, ngực, vai trái, vai phải, thân dưới)
      const pts = [
        [px, py - 22],
        [px, py - 14],
        [px - 4, py - 15],
        [px + 4, py - 15],
        [px, py - 8],
      ];
      const texMgr = this.textures;
      const isOpaqueAt = (im, wx, wy) => {
        const dw = im.displayWidth, dh = im.displayHeight;
        if (!dw || !dh || !im.frame) return false;
        const left = im.x - dw * im.originX;
        const top = im.y - dh * im.originY;
        let u = (wx - left) / dw;
        const v = (wy - top) / dh;
        if (u < 0 || u >= 1 || v < 0 || v >= 1) return false;
        if (im.flipX) u = 1 - u;
        const fx = Math.floor(u * im.frame.width);
        const fy = Math.floor(v * im.frame.height);
        const a = texMgr.getPixelAlpha(fx, fy, im.texture.key, im.frame.name);
        return typeof a === 'number' && a > 128;
      };
      for (const o of this.occluders) {
        const im = o.im;
        if (!im.active || !im.visible) continue;
        let behind = false;
        if (o.sy > py + 1 && py - 22 < o.sy && py > o.sy - o.h && Math.abs(px - o.cx) < o.hw + 5) {
          let covered = 0;
          let headCovered = false;
          for (let i = 0; i < pts.length; i++) {
            if (isOpaqueAt(im, pts[i][0], pts[i][1])) {
              covered++;
              if (i === 0) headCovered = true;
            }
          }
          // Chỉ tàng hình khi bị che kín (cả đầu + gần như toàn bộ thân nằm sau pixel đặc)
          behind = headCovered && covered >= 4;
        }
        const target = behind ? 0.4 : 1;
        const cur = im.alpha;
        const next = Math.abs(cur - target) > 0.015 ? cur + (target - cur) * lerp : target;
        if (next !== cur) {
          im.setAlpha(next);
        }
      }
    }
    if (this.flyingCrows && this.flyingCrows.length) {
      const tNow = this.time.now * 0.0022;
      for (const c of this.flyingCrows) {
        c.x += c.vx * c.dir * dt;
        if (c.dir > 0 && c.x > W + 40) { c.x = -40; c.baseY = 90 + Math.random() * 620; }
        if (c.dir < 0 && c.x < -40) { c.x = W + 40; c.baseY = 90 + Math.random() * 620; }
        const cy = c.baseY + Math.sin(tNow + c.phase) * 9;
        c.sp.setPosition(c.x, cy);
        c.sh.setPosition(c.x, cy + c.alt);
      }
    }
    if (this.beggarSeq) this.updateBeggarQuest(dt);
    const _nearKennelZone = Math.hypot(this.me.x - 488, this.me.y - 1036) < 140 || (this.me.x >= 432 && this.me.x <= 560 && this.me.y >= 956 && this.me.y <= 1114);
    if (!this._trollCallDone && !Story.hasSeen('beer_friends_done') && !G.modal && !this.beggarSeq && _nearKennelZone) {
      this._trollCallDone = true;
      G.modal = true;
      this.me.moving = false;
      this.me.f = 0;
      SFX.play('ring');
      say('📱 Reng reng… Troll đang gọi điện cho bạn!', 2800);
      this.time.delayedCall(600, () => {
        G.modal = false;
        openDialogue([
          { speaker: '📞 Troll (đang gọi)', sprite: 'lang_troll', text: 'Alo alo!! Bạn đang ở gần chuồng Chẻo hả? Qua QUÁN BIA gấp đi!!' },
          { speaker: '📞 Troll (đang gọi)', sprite: 'lang_troll', text: 'Tao với ông Người dân làng gốm Bát Tràng đang ngồi bàn nhậu giữa quán rồi, làm mấy cốc rồi mà thiếu bạn buồn quá!' },
          {
            speaker: '📞 Troll (đang gọi)', sprite: 'lang_troll',
            text: 'Quán ở dãy ba nhà liền nhau trên đồi, ngay phía trên quán cà phê ấy! Leo thang gỗ lên là thấy biển “QUÁN BIA”. Qua uống giải sầu ngay nhé?',
            choices: [
              {
                label: 'Chốt! Mình qua Quán Bia ngay!',
                reply: [
                  { speaker: 'Bạn', sprite: 'player', text: 'Ok luôn! Đợi mình 1 phút, mình phi qua Quán Bia ngay!' },
                  { speaker: '📞 Troll (đang gọi)', sprite: 'lang_troll', text: 'Ngon lành! Tụi tao giữ chỗ sẵn ở bàn nhậu giữa quán rồi nha! *Tút… tút…*' },
                ],
              },
              {
                label: 'Đang ngắm Chẻo xíu rồi qua',
                reply: [
                  { speaker: 'Bạn', sprite: 'player', text: 'Đợi mình ngắm mấy bé Chẻo một tí rồi qua liền!' },
                  { speaker: '📞 Troll (đang gọi)', sprite: 'lang_troll', text: 'Nhanh nha, đến muộn là phạt uống bù đấy! Lên đồi phía trên quán cà phê là thấy nha! *Tút… tút…*' },
                ],
              },
            ],
          },
        ], () => {
          say('🍺 Nhiệm vụ: Ghé Quán Bia (trên đồi, phía trên quán cà phê) gặp Troll & Bát Tràng!', 5200);
        });
      });
    }
    this.updateGardener(dt);
    this.updateVisitors(dt);
    this.updateLivestock(dt);
    this.updateRanch();
    this.wildlife.update(dt);
    this.updateCafeYard(dt);
    this.checkAmbientComic(this.visitors);
    this.drawMe();
    for (let i = 0; i < this.dogs.length; i++) this.drawDog(this.dogs[i], this.dogA[i]);
    for (let i = 0; i < this.displayDogs.length; i++) this.drawDog(this.displayDogs[i], this.displayDogA[i]);
    this.drawMount();
    this.drawBall();
    this._decayT = (this._decayT || 0) + dt;
    if (this._decayT >= 1) { this._decayT = 0; Garden.decayEmpty(); }
    this.refreshFarm();
    this.nameTag(this.dogs, 44, d => d.i + 1);
    this.updateHearts(dt);
    this.cam(false);
    this.updateWeather(dt);
    this.updateLighting();
    if (this.fireflyFx && this.fireflyFx.length) {
      const h = G.h;
      const fa = h >= 19 || h < 5.5 ? 0.92 : h >= 17 ? (h - 17) / 2 * 0.92 : h < 7.5 ? (7.5 - h) / 2 * 0.92 : 0;
      for (const fx of this.fireflyFx) {
        if (fx && fx.image && fx.image.active) fx.image.setAlpha(fa).setVisible(fa > 0.02);
      }
    }
    this.updateComic();
    if (this.playerArrowFx && this.playerArrowFx.image && this.playerArrowFx.image.active && this.me) {
      this.playerArrowFx.image
        .setPosition(Math.round(this.me.x), Math.round(this.me.y - (this.me.mounted ? 54 : 26)))
        .setVisible(!G.modal);
    }
    this.updateGuide(dt);
    this.hudT += dt; if (this.hudT > .25) { this.hudT = 0; let awake = 0; for (let i = 0; i < this.dogs.length; i++) if (this.dogs[i].pose !== 'sleep') awake++; hud(awake, this.dogs.length); }
  }
  setGuideTarget(x, y) {
    if (x == null || y == null) {
      this.guideTarget = null;
      this.guidePath = [];
      this._guideLastFrom = null;
      this._guidePathT = 0;
      if (this.guideFx) { this.guideFx.stop(); this.guideFx = null; }
      if (this.guidePathG) this.guidePathG.clear();
      if (this.guideDirG) this.guideDirG.clear();
      return;
    }
    this.guideTarget = { x, y };
    if (!this.guideFx) this.guideFx = playFx(this, 'guide', x, y - 16, { depth: 8.5e4 });
    else if (this.guideFx.image?.active) this.guideFx.image.setPosition(Math.round(x), Math.round(y - 16));
  }
  updateGuide(dt = 0) {
    let tx = null, ty = null;
    if (this._trollCallDone && !Story.hasSeen('beer_friends_done')) {
      const bar = MapData.world.shopDoors.find(d => d.id === 'beer');
      tx = bar.x; ty = bar.base + 10; // cửa Quán Bia
    }
    if (tx == null || ty == null) {
      if (this.guideTarget) this.setGuideTarget(null, null);
      return;
    }
    const targetChanged = !this.guideTarget || Math.hypot(this.guideTarget.x - tx, this.guideTarget.y - ty) > 6;
    this.setGuideTarget(tx, ty);
    const pg = this.guidePathG;
    const g = this.guideDirG;
    if (!this.me || G.modal) {
      if (pg) pg.clear();
      if (g) g.clear();
      return;
    }
    // Tính đường đi trên lưới MapData.worldNav mỗi 0.35s hoặc khi nv9 đi xa > 18px
    this._guidePathT -= dt;
    const moved = !this._guideLastFrom || Math.hypot(this.me.x - this._guideLastFrom.x, this.me.y - this._guideLastFrom.y) > 18;
    if (targetChanged || moved || this._guidePathT <= 0) {
      this._guidePathT = 0.35;
      this._guideLastFrom = { x: this.me.x, y: this.me.y };
      const pts = MapData.worldNav ? findPath(MapData.worldNav, this.me.x, this.me.y, tx, ty, 1200) : null;
      this.guidePath = pts && pts.length ? pts : [{ x: tx, y: ty }];
    }
    // Vẽ đường kẻ chấm vàng chạy dọc mặt đường từ nv9 tới mục tiêu
    if (pg) {
      pg.clear();
      const dToTarget = Math.hypot(tx - this.me.x, ty - this.me.y);
      if (dToTarget >= 28 && this.guidePath && this.guidePath.length) {
        const nodes = [{ x: this.me.x, y: this.me.y - 2 }, ...this.guidePath];
        const step = 12;
        let carry = step - ((G.t * 28) % step);
        for (let i = 0; i < nodes.length - 1; i++) {
          const a = nodes[i], b = nodes[i + 1];
          const sx = b.x - a.x, sy = b.y - a.y;
          const len = Math.hypot(sx, sy);
          if (len < 0.001) continue;
          let dist = carry;
          while (dist <= len) {
            const u = dist / len;
            const px = Math.round(a.x + sx * u);
            const py = Math.round(a.y + sy * u);
            if (Math.hypot(px - this.me.x, py - this.me.y) > 14 && Math.hypot(px - tx, py - ty) > 14) {
              pg.fillStyle(0x7a4308, 0.85);
              pg.fillRect(px - 2, py - 2, 4, 4);
              pg.fillStyle(0xffd23c, 0.95);
              pg.fillRect(px - 1, py - 1, 2, 2);
            }
            dist += step;
          }
          carry = dist - len;
        }
      }
    }
    if (!g) return;
    g.clear();
    const dx = tx - this.me.x, dy = ty - this.me.y;
    const d = Math.hypot(dx, dy);
    if (d < 48) return;
    const ang = Math.atan2(dy, dx);
    const r = 24 + Math.sin(G.t * 5.5) * 2.5;
    const px = this.me.x + Math.cos(ang) * r;
    const py = this.me.y - 10 + Math.sin(ang) * r;
    const tipX = px + Math.cos(ang) * 7;
    const tipY = py + Math.sin(ang) * 7;
    const lx = px + Math.cos(ang + 2.4) * 5;
    const ly = py + Math.sin(ang + 2.4) * 5;
    const rx = px + Math.cos(ang - 2.4) * 5;
    const ry = py + Math.sin(ang - 2.4) * 5;
    g.fillStyle(0x7a4308, 0.9);
    g.fillTriangle(tipX + Math.cos(ang), tipY + Math.sin(ang), lx, ly, rx, ry);
    g.fillStyle(0xffd23c, 1);
    g.fillTriangle(tipX, tipY, lx + Math.cos(ang) * 1.2, ly + Math.sin(ang) * 1.2, rx + Math.cos(ang) * 1.2, ry + Math.sin(ang) * 1.2);
  }
}

Object.assign(WorldScene.prototype, dogsMethods, decorMethods, livestockMethods, ranchMethods, peopleMethods, farmMethods, ambientMethods, visitorsMethods, cafeMethods, mountMethods, builderMethods);
