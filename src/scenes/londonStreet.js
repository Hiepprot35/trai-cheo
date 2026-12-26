// cảnh Phố London: đặt vật theo bố cục; ánh sáng, thời tiết và quầng đèn dùng chung hệ của game
import { LDN_LAYOUT, LDNW, LDNH, LDNSTATION, LDNRAIL, LDNBOUNDS, LDNDOORS, ldnPins, buildLondonStreet } from '../maps/streets/londonStreet.js';
import { say } from '../ui/ui.js';
import { StreetScene } from './base/StreetScene.js';

export class LondonStreetScene extends StreetScene {
  constructor() {
    super('LondonStreet', {
      key: 'LondonStreet', name: 'London', stationName: 'London', cover: true, groundY: 0,
      w: LDNW, h: LDNH, bg: '#6f7a90', rail: LDNRAIL, station: LDNSTATION, bounds: LDNBOUNDS,
      shops: LDNDOORS, shopCatalogs: {}, build: buildLondonStreet, pins: ldnPins,
      welcome: 'London: dạo bờ sông Thames, ngắm Big Ben và đi qua Tower Bridge.',
    });
  }
  useShop(door) { say(door.line, 3200); return true; }
  decorate() { this.placeObjects(LDN_LAYOUT.objects, /^ldn_(pigeon|boat|pier)/); }
}
