// cảnh Hy Lạp cổ: đặt vật theo bố cục; thời tiết và ánh sáng dùng chung
import { GRK_LAYOUT, GRKW, GRKH, GRKSTATION, GRKRAIL, GRKBOUNDS, GRKDOORS, grkPins, buildGreece } from '../maps/streets/greece.js';
import { say } from '../ui/ui.js';
import { StreetScene } from './base/StreetScene.js';

export class GreeceScene extends StreetScene {
  constructor() {
    super('Greece', {
      key: 'Greece', name: 'Hy Lạp cổ', stationName: 'Hy Lạp', cover: true, groundY: 232,
      w: GRKW, h: GRKH, bg: '#8ec4ea', rail: GRKRAIL, station: GRKSTATION, bounds: GRKBOUNDS,
      shops: GRKDOORS, shopCatalogs: {}, build: buildGreece, pins: grkPins,
      welcome: 'Hy Lạp cổ: lên đền Athena, ghé nhà hát đá và dạo bến thuyền.',
    });
  }
  useShop(door) { say(door.line, 3200); return true; }
  decorate() { this.placeObjects(GRK_LAYOUT.objects, /^(cp_rock|ff_pier)/); }
}
