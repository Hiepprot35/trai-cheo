// cảnh Phố Golden Palace: đặt vật theo bố cục, cây đổi theo mùa, toà cao mờ đi khi che nhân vật.
// Ánh sáng, thời tiết và quầng đèn dùng chung hệ của game.
import { HN_LAYOUT, HNW, HNH, HNSTATION, HNRAIL, HNBOUNDS, HNDOORS, hnPins, buildHanoiStreet } from '../maps/streets/hnStreet.js';
import { say, fade } from '../ui/ui.js';
import { SFX } from '../systems/audio/sfx.js';
import { StreetScene } from './base/StreetScene.js';

export class HanoiStreetScene extends StreetScene {
  constructor() {
    super('HanoiStreet', {
      key: 'HanoiStreet', name: 'Phố Golden Palace', stationName: 'Golden Palace', cover: true, groundY: 0,
      w: HNW, h: HNH, bg: '#2c3a2a', rail: HNRAIL, station: HNSTATION, bounds: HNBOUNDS,
      shops: HNDOORS, shopCatalogs: {}, build: buildHanoiStreet, pins: hnPins,
      welcome: 'Phố Golden Palace: dạo vỉa hè, ngắm ba toà tháp và công trường bên cạnh.',
    });
  }
  useShop(door) {
    if (door.id === 'lobby') {                       // văn phòng nằm trong toà giữa
      SFX.play('door');
      fade(() => this.scene.switch('Office'));
    } else say(door.line, 3200);
    return true;
  }
  // từ văn phòng xuống thì đứng ở cửa sảnh, không phải ở trạm xe
  arrive() {
    super.arrive();
    if (!this.cameFrom('office')) return;
    const lobby = HNDOORS.find(d => d.id === 'lobby');
    this.placeMe(lobby.x, lobby.y + 6, 'down');
  }
  decorate() { this.placeObjects(HN_LAYOUT.objects, /^hns_wires$/); }
}
