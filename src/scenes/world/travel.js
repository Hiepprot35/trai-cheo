// WorldScene: ra vào cửa, rời map, đi tàu. Gộp vào prototype ở ../world.js.
import { W, G } from '../../core/data.js';
import { BEACH_ROAD } from '../../maps/farm/farmRail.js';
import { UI, say, setCapyStackBtn, fade, openMenu, rideTransition } from '../../ui/ui.js';
import { SFX } from '../../systems/audio/sfx.js';
import { MapData } from '../../maps/cache.js';
import { EAST_ROAD } from '../../maps/farm/bounds.js';
import { zoomFor } from '../base/BaseScene.js';
import { RAIL_DESTS } from '../../content/destinations.js';
import { DOOR_ACTIONS } from './doors.js';

export const travelMethods = {
  arrive(first) {
    UI.act = k => this.act(k);
    this.syncSceneUI('Trại Chẻo');
    UI.openDogShop = () => this.openAdopt();
    UI.toggleCapyStack = () => this.toggleCapyStack();
    UI.cancelDecor = () => this.builder.stop(true) || this.cancelDemolish() || this.cancelOutdoorDecor();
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
  },
  // đi hết đường phía đông là sang chợ làng; đang cưỡi thì cưỡi luôn sang
  goMarket() {
    this.leaveByRoad('Market', 'road');
  },
  // đi hết lối đất phía tây (trên đất bồi) là sang bãi biển
  goBeach() {
    this.leaveByRoad('Beach', 'farm');
  },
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
  },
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
  },
  goHome(door) { G.homeDoor = door || null; this.enterDoor('House'); },
  goGreenhouse() {
    // bản lưu cũ có thể có nhiều căn: nhớ đúng cửa vừa vào để ra lại chỗ đó
    const doors = MapData.world.buildingDoors.filter(d => d.use === 'greenhouse');
    G.greenhouseDoor = doors.sort((a, b) => Math.hypot(a.x - this.me.x, a.base - this.me.y) - Math.hypot(b.x - this.me.x, b.base - this.me.y))[0];
    this.enterDoor('Greenhouse');
  },
  goShop(id) { G.shop = id; this.enterDoor('Shop'); },
  goMine() { this.enterDoor('Mine'); },
  goCafe() { this.enterDoor('Cafe'); },
  // bước thẳng lên cửa hoặc đi hết đường là chuyển cảnh, không cần bấm E
  walkIntoDoor(n, ix, iy) {
    if (this.doorLock) return;
    if (n && iy < -.3) {
      if (n.startsWith('shop:')) return this.goShop(n.slice(5));
      if (DOOR_ACTIONS[n]?.walkIn) {
        if (n === 'build') this.doorLock = 1;
        return DOOR_ACTIONS[n].run(this);
      }
    }
    if (this.builder.active) return;
    if (ix > .3 && this.me.x > W - 22 && this.me.y > EAST_ROAD.y0 && this.me.y < EAST_ROAD.y1) this.goMarket();
    else if (ix < -.3 && this.me.x < BEACH_ROAD.x && this.me.y > BEACH_ROAD.y0 && this.me.y < BEACH_ROAD.y1) this.goBeach();
  },
  enterDoor(key) { this.doorLock = 2; SFX.play('door'); fade(() => { this.scene.switch(key); }); },
  leaveByRoad(key, from) {
    this.doorLock = 2;
    G.ride = this.me.mounted;
    fade(() => { G.from = from; this.scene.switch(key); });
  },
};
