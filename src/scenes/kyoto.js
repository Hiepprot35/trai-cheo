// cảnh Kyoto: đặt vật theo bố cục, thuyền trôi là hiệu ứng riêng của map; thời tiết và ánh sáng dùng chung
import { KYO_LAYOUT, KYOW, KYOH, KYOSTATION, KYORAIL, KYOBOUNDS, KYODOORS, kyoPins, buildKyoto } from '../maps/streets/kyoto.js';
import { attachMapFx } from '../systems/effects/mapFx.js';
import { say } from '../ui/ui.js';
import { StreetScene } from './base/StreetScene.js';

export class KyotoScene extends StreetScene {
  constructor() {
    super('Kyoto', {
      key: 'Kyoto', name: 'Kyoto', stationName: 'Kyoto', cover: true, groundY: 240,
      w: KYOW, h: KYOH, bg: '#96acc4', rail: KYORAIL, station: KYOSTATION, bounds: KYOBOUNDS,
      shops: KYODOORS, shopCatalogs: {}, build: buildKyoto, pins: kyoPins,
      welcome: 'Kyoto: qua cầu đỏ viếng đền, dạo hồ Gác Vàng và lối cổng torii lên núi.',
    });
  }
  create() {
    super.create();
    attachMapFx(this, 'kyoto', { person: name => this.personTexture(name) });
  }
  // khung đứng nhìn xuống của một nhân vật trong bộ chung, cùng cỡ với NPC trên bờ
  personTexture(name) {
    const key = `kyo_rider_${name}`;
    if (!this.textures.exists(key)) {
      const src = guestSprite(name, 0, false), s = src._s || 1;
      const [c, g] = mk(Math.round(src.width * s), Math.round(src.height * s));
      g.imageSmoothingEnabled = false;
      g.drawImage(src, 0, 0, c.width, c.height);
      this.textures.addCanvas(key, c);
    }
    return key;
  }
  useShop(door) { say(door.line, 3200); return true; }
  decorate() { this.placeObjects(KYO_LAYOUT.objects, /^(prop_red_bridge|cp_rock)/); }
}
