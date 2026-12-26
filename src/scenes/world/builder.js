// WorldScene: xưởng thợ mộc và công trình người chơi đã đặt. Gộp vào prototype ở ../world.js.
import { W, H } from '../../core/data.js';
import { MapData } from '../../maps/cache.js';
import { OB } from '../../maps/farm/bounds.js';
import { doorDx } from '../../maps/farm/logHouses.js';
import { addBuilding } from '../../maps/farm/ranch.js';
import { buildCafeYard } from '../../maps/farm/cafeYard.js';
import { BUILDING_MAP, BuildingStore, buildingRect } from '../../systems/placement/buildings.js';
import { buildNavGrid } from '../../systems/nav/path.js';

export const builderMethods = {
  // ghi công trình vào bản đồ (ảnh, hộp chặn, cửa); gọi lại cho cùng uid thì bỏ qua
  registerBuilding(item) {
    const world = MapData.world, def = BUILDING_MAP[item.id];
    if (!def || world.props.some(p => p.placed === item.uid)) return [];
    const r = buildingRect(def.tex, item.tx, item.ty);
    const house = addBuilding(world.props, def.tex, r.cx, r.sy);
    house.placed = item.uid;
    house.solid = r.solid;
    world.solids.push(r.solid);
    const shadow = { img: { width: 1, height: 1 }, tex: `ranch_shadow_${def.tex.slice(6)}`, x: r.cx + 4, y: r.sy + 3, cx: r.cx + 4, sy: r.sy + 3, isGround: true, fixed: true, depth: -1400, placed: item.uid };
    if (this.textures.exists(shadow.tex)) world.props.push(shadow);
    const door = { uid: item.uid, x: r.cx + doorDx(def.tex), base: r.base };
    if (def.use === 'cafe') { world.cafeDoor0 ||= world.cafeDoor; world.cafeDoor = door; }
    else if (def.use === 'build') { world.buildDoor0 ||= world.buildDoor; world.buildDoor = door; }
    else if (def.use?.startsWith('shop:')) world.shopDoors.push({ ...door, id: def.use.slice(5) });
    else if (def.use) world.buildingDoors.push({ ...door, use: def.use });
    if (def.use === 'cafe') {
      const c = buildCafeYard(r.cx, r.sy, item.uid);
      world.cafeYard = c.yard;
      world.noBuild.push(c.yard.lot);
      world.props.push(...c.props); world.solids.push(...c.solids); world.glows.push(...c.glows);
    }
    return [world.props.includes(shadow) ? shadow : null, house];
  },
  restoreBuildings() { for (const item of BuildingStore.list()) this.registerBuilding(item); },
  addPlacedBuilding(item) {
    const added = this.registerBuilding(item);
    const [shadow, house] = added.map(p => p && this.renderProp(p));
    const world = MapData.world;
    for (const p of world.props) if (p.cafeOf === item.uid) this.renderProp(p);
    for (const g of world.glows) if (g.cafeOf === item.uid) this.glows.push(this.addGlow(g));
    if (world.cafeYard?.owner === item.uid) this.initCafeYard();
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
    house?.build(shadow);
  },
  openBuilder() { this.openFurniture('builder'); },
};
