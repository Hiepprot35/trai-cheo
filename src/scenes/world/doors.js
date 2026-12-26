// Cửa và điểm tương tác cố định của sân. walkIn: bước thẳng vào là chạy, khỏi bấm E.
import { openNotes } from '../../ui/ui.js';
import { MapData } from '../../maps/cache.js';

export const DOOR_ACTIONS = {
  door: { label: 'Vào nhà tầng (E)', run: s => s.goHome(), walkIn: true },
  cafe: { label: 'Vào quán cà phê (E)', run: s => s.goCafe(), walkIn: true },
  build: { label: 'Xưởng Thợ Mộc: mua công trình (E)', run: s => s.openBuilder(), walkIn: true },
  'own:home': { label: 'Vào nhà chính (E)', run: s => s.goHome(MapData.world.buildingDoors.find(d => d.use === 'home')), walkIn: true },
  'own:silo': { label: 'Mở nhà kho (E)', run: s => s.openSilo() },
  'own:greenhouse': { label: 'Vào nhà kính (E)', run: s => s.goGreenhouse(), walkIn: true },
  board: { label: 'Xem bảng note (E)', run: () => openNotes() },
  kennel: { label: 'Nhận nuôi Chẻo (E)', run: s => s.openAdopt() },
  mine: { label: 'Vào hang đào hầm (E)', run: s => s.goMine(), walkIn: true },
};
