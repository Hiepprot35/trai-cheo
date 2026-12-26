// cảnh Rừng Thác và Núi Mây: cùng một lớp, khác nhau ở dữ liệu map. Thác, nước, chim bướm là hiệu ứng riêng (fx/maps/wilds.js)
import { FOREST, PEAK, buildWild, wildPins } from '../maps/streets/wilds.js';
import { attachMapFx } from '../systems/effects/mapFx.js';
import { addUnderwater } from '../systems/effects/underwater.js';
import { say } from '../ui/ui.js';
import { StreetScene } from './base/StreetScene.js';
import { Wildlife } from './world/wildlife.js';

class WildScene extends StreetScene {
  constructor(map, station) {
    const [w, h] = map.layout.size;
    super(map.key, {
      key: map.key, name: map.name, stationName: map.name, cover: true, groundY: map.groundY,
      w, h, bg: '#2f5a3e', station: map.station, rail: station ? map.station.y + 24 : -999,
      bounds: { x0: 8, x1: w - 8, y0: map.y0, y1: h - 4 },
      shops: map.doors, shopCatalogs: {}, exits: map.exits, welcome: map.welcome,
      build: imageOf => buildWild(map, imageOf), pins: wildPins(map),
    });
    this.wild = map;
  }
  create() {
    super.create();
    addUnderwater(this, this.built.bg, { w: this.mw, h: this.mh, regions: this.wild.water, keyPrefix: `${this.wild.key}_water` });
    attachMapFx(this, 'wilds', { map: this.wild.key });
    this.wildlife = new Wildlife(this, { homes: this.wild.homes, walkable: (x, y) => x > 8 && x < this.mw - 8 && y > this.wild.y0 && y < this.mh - 4 });
  }
  useShop(door) { say(door.line, 3600); return true; }
  // cây cổ thụ khổng lồ, cầu và rào không mờ đi khi đứng gần
  decorate() {
    this.placeObjects(this.wild.layout.objects, /^(prop_world_tree|prop_(wood|rope)_bridge|ff_at_picket|cx_cave)/);
    for (const o of this.wild.layout.objects) if (o.key === 'prop_world_tree') this.addMinimap(o.key, o.x, o.y);
  }
  animate(dt) {
    this.wildlife?.update(dt);
    this.checkExit();
  }
}

export class WildForestScene extends WildScene {
  constructor() { super(FOREST, true); }
}
export class CloudPeakScene extends WildScene {
  constructor() { super(PEAK, false); }
}
