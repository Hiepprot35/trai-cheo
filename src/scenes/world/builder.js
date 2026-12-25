// WorldScene: xưởng thợ mộc và công trình người chơi đã đặt. Gộp vào prototype ở ../world.js.
import { W, H } from '../../core/data.js';
import { MapData } from '../../maps/cache.js';
import { OB } from '../../maps/bounds.js';
import { doorDx } from '../../maps/logHouses.js';
import { addBuilding } from '../../maps/ranch.js';
import { BUILDING_MAP, BuildingStore, buildingRect } from '../../systems/buildings.js';
import { buildNavGrid } from '../../systems/path.js';

export const builderMethods = {
  // ghi công trình vào bản đồ (ảnh, hộp chặn, cửa); gọi lại cho cùng uid thì bỏ qua
  registerBuilding(item) {
    const world = MapData.world, def = BUILDING_MAP[item.id];
    if (!def || world.props.some(p => p.placed === item.uid)) return [];
    const r = buildingRect(def.tex, item.tx, item.ty);
    const house = addBuilding(world.props, def.tex, r.cx, r.sy);
    house.placed = item.uid;
    world.solids.push(r.solid);
    const shadow = { img: { width: 1, height: 1 }, tex: `ranch_shadow_${def.tex.slice(6)}`, x: r.cx + 4, y: r.sy + 3, cx: r.cx + 4, sy: r.sy + 3, isGround: true, fixed: true, depth: -1400, placed: item.uid };
    world.props.push(shadow);
    if (def.use) world.buildingDoors.push({ uid: item.uid, use: def.use, x: r.cx + doorDx(def.tex), base: r.base });
    return [shadow, house];
  },
  restoreBuildings() { for (const item of BuildingStore.list()) this.registerBuilding(item); },
  addPlacedBuilding(item) {
    const added = this.registerBuilding(item);
    for (const p of added) this.renderProp(p);
    this.addRanchBuilding(item);
    this.rebuildWorldSolids();
    MapData.worldNav = buildNavGrid(W, H, MapData.world.solids, OB, 16, 4);
    // người và chó đang đứng trong móng thì dời ra trước cửa
    const r = buildingRect(BUILDING_MAP[item.id].tex, item.tx, item.ty), s = r.solid;
    for (const a of [...this.dogs, ...this.visitors]) {
      if (a.x < s.x - 4 || a.x > s.x + s.w + 4 || a.y < s.y - 4 || a.y > s.y + s.h + 4) continue;
      a.y = s.y + s.h + 14; a.gx = a.x; a.gy = a.y;
      if (a.homeY !== undefined) { a.homeX = a.x; a.homeY = a.y; }
    }
    const h = added[1];
    if (h) this.burst(h.cx, h.sy - 24, 8);
  },
  openBuilder() { this.openFurniture('builder'); },
};
