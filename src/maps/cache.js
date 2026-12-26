// Bản vẽ của từng map (canvas nền, vật cản, lưới tìm đường): chỉ dựng khi map được dùng tới, dựng một lần rồi giữ.
import { W, H, IW, IH } from '../core/data.js';
import { buildNavGrid } from '../systems/nav/path.js';
import { OB, CB } from './farm/bounds.js';
import { buildOutdoor } from './farm/outdoor.js';
import { buildRoom, buildRoomFloor2 } from './interiors/house.js';
import { CW, CH, buildCafe } from './interiors/cafe.js';
import { buildOffice } from './interiors/office.js';
import { buildYep } from './interiors/yep.js';

const HOUSE_NAV = { x0: 14, x1: IW - 14, y0: 76, y1: IH - 12 };
const built = {};
const once = (key, make) => built[key] || (built[key] = make());

export const MapData = {
  world: null,
  worldNav: null,
  get room() { return once('room', buildRoom); },
  get room2() { return once('room2', buildRoomFloor2); },
  get cafe() { return once('cafe', buildCafe); },
  get office() { return once('office', buildOffice); },
  get yep() { return once('yep', buildYep); },
  get roomNav() { return once('roomNav', () => buildNavGrid(IW, IH, this.room.solids, HOUSE_NAV, 12, 4)); },
  get room2Nav() { return once('room2Nav', () => buildNavGrid(IW, IH, this.room2.solids, HOUSE_NAV, 12, 4)); },
  // lưới mịn cho khách dạo trong quán: lưới 16px của cafeNav quá thô so với khe giữa bàn ghế
  get cafeWalkNav() { return once('cafeWalkNav', () => buildNavGrid(CW, CH, this.cafe.solids, CB, 8, 4)); },
  get cafeNav() { return once('cafeNav', () => buildNavGrid(CW, CH, this.cafe.solids, CB, 16, 4)); },
  // sân trại dựng ngay lúc khởi động: các map khác cũng cần danh sách ga và cửa ở đây
  ensure() {
    if (this.world) return this;
    this.world = buildOutdoor();
    this.worldNav = buildNavGrid(W, H, this.world.solids, OB, 16, 4);
    return this;
  },
};
export function ensureWorldMap() { return MapData.ensure(); }
