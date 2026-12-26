import { W, H, G, input, tickClock, moodW } from '../core/data.js';
import { migrateSaves } from '../maps/farm/migrate.js';
import { isWalkTile } from '../maps/farm/outdoor.js';
import { Garden } from '../systems/farm/garden.js';
import { addPuddles } from '../maps/farm/puddles.js';
import { OutdoorDecor } from '../systems/placement/outdoorDecor.js';
import { MapData } from '../maps/cache.js';
import { PB } from '../maps/farm/bounds.js';
import { Actor } from '../engine/Actor.js';
import { BaseScene } from './base/BaseScene.js';
import { ClearedProps } from '../systems/farm/clearedProps.js';
import { Tool } from '../systems/tools.js';
import { dogsMethods } from './world/dogs.js';
import { decorMethods } from './world/decor.js';
import { ThingLayer } from '../things/ThingLayer.js';
import { livestockMethods } from './world/livestock.js';
import { ranchMethods } from './world/ranchCare.js';
import { peopleMethods } from './world/people.js';
import { farmMethods } from './world/farm.js';
import { ambientMethods } from './world/ambient.js';
import { visitorsMethods } from './world/visitors.js';
import { cafeMethods } from './world/cafe.js';
import { Wildlife } from './world/wildlife.js';
import { builderMethods } from './world/builder.js';
import { demolishMethods, glowId } from './world/demolish.js';
import { BuildingPlacement } from '../systems/placement/buildingPlacement.js';
import { mountMethods } from './world/mount.js';
import { travelMethods } from './world/travel.js';
import { interactMethods } from './world/interact.js';
import { guideMethods } from './world/guide.js';
import { propMethods } from './world/props.js';
import { controlMethods } from './world/controls.js';
import { actionHintMethods } from './world/actionHint.js';
import { storyMethods } from './world/story.js';

export class WorldScene extends BaseScene {
  constructor() { super('World'); }
  get placeName() { return 'Trại Chẻo'; }
  questNav() { return MapData.worldNav; }
  mapDetail() {
    const m = MapData.world;
    return {
      bg: m.ground, props: m.props.filter(p => !p.gone),
      pins: [
        ...(m.door.gone ? [] : [{ x: m.door.x, y: m.door.base, label: 'Nhà Chẻo (2 tầng)', color: '#d97706' }]),
        ...(m.cafeDoor.gone ? [] : [{ x: m.cafeDoor.x, y: m.cafeDoor.base, label: 'Quán cà phê', color: '#92400e' }]),
        ...m.shopDoors.filter(d => d.id === 'furniture').map(d => ({ x: d.x, y: d.base, label: 'Tiệm Nội Thất', color: '#b45309' })),
        ...(m.buildDoor.gone ? [] : [{ x: m.buildDoor.x, y: m.buildDoor.base, label: 'Xưởng Thợ Mộc', color: '#854d0e' }]),
        { x: this.mw - 30, y: 1026, label: 'Đường sang Chợ làng', color: '#c2410c' },
        { x: 488, y: 1088, label: 'Chuồng Chẻo (Nhận nuôi)', color: '#16a34a' },
        ...(m.livestockShop ? [{ x: m.livestockShop.x, y: m.livestockShop.y, label: 'Khu Mua Gia Súc & Capi', color: '#ea580c' }] : []),
        ...(m.board.gone ? [] : [{ x: m.board.x, y: m.board.y, label: 'Bảng note', color: '#ca8a04' }]),
        ...m.stations.map(s => ({ x: s.x, y: s.y, label: s.name, color: '#2563eb' })),
        ...(m.cave.gone ? [] : [{ x: m.cave.x, y: m.cave.y, label: 'Hang đào hầm', color: '#7c2d12' }]),
      ],
    };
  }
  create() {
    migrateSaves({ garden: Garden, decor: OutdoorDecor, canTill: MapData.world.canTill, canStand: isWalkTile });
    this.initBase(W, H);
    addPuddles(this, MapData.world.puddles || []);
    this.layer = new ThingLayer(this);
    this.initGround();
    this._clearedPropIds = ClearedProps.load();
    this._clearedSolids = new Set();
    this.demolishing = false;
    this._chopping = false;
    this.restoreBuildings();
    for (const p of MapData.world.props) this.renderProp(p);
    this.builder = new BuildingPlacement(this);
    MapData.world.glows = MapData.world.glows.filter(g => g.cafeOf !== undefined || !this._clearedPropIds.has(glowId(g)));
    this.initLighting(MapData.world);
    this.initWeather(MapData.world);
    this.createAmbient();
    this.createVisitors();
    this.wildlife = new Wildlife(this);
    this.createMount();
    this.initGuide();
    this.sitW = moodW(3); this.sleepW = moodW(6); this.nextMood = 0; this.ball = null;

    this.initFarm();
    this.initDecorState();
    this.bindPointer();
    this.sittingBench = null;
    this.beggarSeq = null;
    this._pendingChairmanReward = false;
    this._beggarWalkOut = false;
    this.grantStarterSeeds();
    this.ballA = new Actor(this); this.ballA.show(false);

    this.me.x = 1256; this.me.y = 1010;
    this.initCafeYard();

    this.events.on('wake', () => this.arrive());
    this.events.on('sleep', () => this.cancelDemolish());
    this.arrive(true);
    if (typeof window.__onWorldReady === 'function') window.__onWorldReady();
  }
  talkNpc(n) {
    if (n && n.isLivestockSeller) {
      n.hop = 0.35;
      n.flip = this.me.x < n.x;
      this.fx.love(n.x, n.y - 8, 2);
      return this.openLivestockShop();
    }
    if (n && n.sprite === 'farmer' && !n.isLivestockSeller && n.name === 'Bác Tư') {
      n.hop = 0.35;
      n.flip = this.me.x < n.x;
      this.fx.love(n.x, n.y - 8, 2);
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
    // cầm búa trên tay là vào chế độ tháo dỡ, đổi sang công cụ khác là thôi
    if (!G.modal) {
      if (Tool.current !== 'demolish') this.cancelDemolish();
      else if (!this.demolishing) this.startDemolish();
    }
    // đang đặt công trình thì không tự bước vào cửa
    const n = this.builder.active || this.demolishing ? null : this.near();
    this.walkIntoDoor(n, ix, iy);
    const ft = this.farmTarget();
    this.updateActionHint(n, ft, ix, iy);
    this.updatePendingTill(dt);
    this.repeatFarm(ft);
    this.updateTrain(dt);
    this.updateDogs(dt);
    this.updateDisplayDogs(dt);
    this.updateMount(dt);
    if (this.me) this.layer.update(dt, [this.me, ...(this.wildlife?.critters || []), ...this.dogs]);
    this.updateCrows(dt);
    if (this.beggarSeq) this.updateBeggarQuest(dt);
    this.checkTrollCall();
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
    this.updateFireflies();
    this.updateComic();
    this.updatePlayerArrow();
    this.updateGuide(dt);
    let awake = 0;
    for (const d of this.dogs) if (d.pose !== 'sleep') awake++;
    this.tickHud(dt, awake, this.dogs.length);
  }
}

Object.assign(WorldScene.prototype, travelMethods, interactMethods, guideMethods, propMethods, controlMethods, actionHintMethods, storyMethods, dogsMethods, decorMethods, livestockMethods, ranchMethods, peopleMethods, farmMethods, ambientMethods, visitorsMethods, cafeMethods, mountMethods, builderMethods, demolishMethods);
