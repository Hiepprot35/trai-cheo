// WorldScene: chế độ tháo dỡ (nhà đã mua, hàng rào có sẵn) và hoạt ảnh xây, phá. Gộp vào prototype ở ../world.js.
import { W, H } from '../../core/data.js';
import { MapData } from '../../maps/cache.js';
import { RANCH } from '../../maps/farm/ranch.js';
import { OB } from '../../maps/farm/bounds.js';
import { BUILDINGS, BUILDING_MAP, BuildingStore } from '../../systems/placement/buildings.js';
import { doorDx } from '../../maps/farm/logHouses.js';
import { OutdoorDecor, OUTDOOR_MAP } from '../../systems/placement/outdoorDecor.js';
import { Economy } from '../../systems/progress/economy.js';
import { Ranch, BUILDING_TYPES } from '../../systems/farm/ranchStore.js';
import { ClearedProps } from '../../systems/farm/clearedProps.js';
import { buildNavGrid } from '../../systems/nav/path.js';
import { SFX } from '../../systems/audio/sfx.js';
import { Tool } from '../../systems/tools.js';
import { say, setDecorBar, syncCoinsUI } from '../../ui/ui.js';
import { CRACK, FALL } from '../../vendor/pixelfx/fx/spawn/house-demolish.js';

export const glowId = g => `gl_${Math.round(g.x)}_${Math.round(g.y)}`;
// vật sống đặt làm cảnh thì không đập
const ALIVE = /^(animal_|cafe_cat)/;

// sân rào của một chuồng, tính cả hàng rào bao quanh
const yardBox = q => ({ x: q.tx0 * 16, y: q.ty0 * 16, width: (q.tx1 - q.tx0 + 1) * 16, height: (q.ty1 - q.ty0 + 1) * 16 });
const inBox = (x, y, b) => x >= b.x && x <= b.x + b.width && y >= b.y && y <= b.y + b.height;

export const demolishMethods = {
  removeGlows(match) {
    const list = MapData.world.glows;
    for (let i = list.length - 1; i >= 0; i--) {
      if (!match(list[i])) continue;
      list.splice(i, 1);
      this.glows?.splice(i, 1)[0]?.destroy();
    }
  },

  /* ---------- chế độ tháo dỡ ---------- */
  startDemolish() {
    this.builder.stop();
    this.cancelOutdoorDecor();
    this.cancelDemolish();
    this.demolishing = true;
    this.demoUseMouse = false;
    this.demoArmed = null;
    this.demoMarker = this.add.graphics().setDepth(9.5e4);
    this.syncDemolishBar();
  },
  syncDemolishBar() {
    const how = matchMedia('(pointer: coarse)').matches ? 'Chạm để gỡ' : 'Click/E để gỡ, kéo chuột để gỡ cả dãy rào · Esc xong';
    setDecorBar(`Tháo dỡ · ${how}`, () => this.cancelDemolish());
  },
  cancelDemolish() {
    if (!this.demolishing) return false;
    this.demolishing = false;
    this.demoArmed = null;
    this.demoMarker.destroy();
    setDecorBar('');
    this.refreshNav();
    // thoát bằng Esc, chuột phải hay mở chế độ khác thì cất búa
    if (Tool.current === 'demolish') Tool.select('hand');
    return true;
  },
  refreshNav() {
    const solids = MapData.world.solids.filter(s => !this._clearedSolids.has(s));
    MapData.worldNav = buildNavGrid(W, H, solids, OB, 16, 4);
  },
  // thứ gỡ được nằm dưới điểm (x, y); vật đứng trước được chọn trước
  demolishTarget(x, y) {
    let best = null;
    const offer = t => {
      const b = t.box;
      if (x < b.x - 3 || x > b.x + b.width + 3 || y < b.y - 2 || y > b.y + b.height + 4) return;
      t.d = Math.hypot(x - b.x - b.width / 2, y - b.y - b.height / 2);
      if (!best || t.sy > best.sy || (t.sy === best.sy && t.d < best.d)) best = t;
    };
    for (const t of this.layer.list) {
      const tex = t.p.tex || '';
      // cây mua ở cửa hàng cất theo đường đồ trang trí; sân quán đi theo căn quán
      if (!t.sprite.active || t.outdoor || t.p.cafeOf !== undefined || ALIVE.test(tex)) continue;
      if (t.id || t.p.isBuildingSign) offer(this.targetOf(t));
    }
    const od = this.findOutdoorAt(x, y, 14);
    if (od) offer({ outdoor: od, sy: od.y, box: { x: od.x - 10, y: od.y - 24, width: 20, height: 24 } });
    // sân hiên là một phần của quán cà phê
    const cafe = MapData.world.cafeYard;
    if (cafe && (!best || best.sy < cafe.base) && inBox(x, y, cafe.box)) {
      const house = this.layer.find(t => t.p.tex === 'house_cafe' && (t.p.placed ?? 'map') === cafe.owner);
      if (house) best = this.targetOf(house);
    }
    // bấm vào khoảng đất trống trong sân rào là phá cả chuồng
    if (!best) {
      const q = RANCH.yards.find(q => !this._clearedPropIds.has(`yard_${q.kind}`) && inBox(x, y, yardBox(q)));
      if (q) best = { yard: q, box: yardBox(q) };
    }
    return best;
  },
  targetOf(t) {
    const p = t.p, box = t.kind === 'house' ? { x: p.x, y: p.sy - p.img.height, width: p.img.width, height: p.img.height } : t.sprite.getBounds();
    return p.placed === undefined ? { prop: t, sy: t.y, box } : { placed: p, sy: t.y, box };
  },
  demolishAim() {
    if (this.demoUseMouse && this.demoMouse) return this.demolishTarget(this.demoMouse.x, this.demoMouse.y);
    const { x, y, dir } = this.me;
    for (const reach of [10, 22, 36]) {
      const t = this.demolishTarget(x + (dir === 'left' ? -reach : dir === 'right' ? reach : 0), y - 4 + (dir === 'up' ? -reach : dir === 'down' ? reach : 0));
      if (t) return t;
    }
    return null;
  },
  // vẽ khung đỏ quanh thứ đang ngắm, trả về chữ cho nút dùng
  updateDemolish(moving) {
    if (moving) this.demoUseMouse = false;
    const t = this.demolishAim(), g = this.demoMarker;
    g.clear();
    if (!t) return 'Chỉ vào thứ muốn gỡ';
    const cafe = MapData.world.cafeYard;
    const isCafe = t.prop ? t.prop.p.tex === 'house_cafe' && cafe?.owner === 'map' : t.placed && cafe?.owner === t.placed.placed;
    for (const { x, y, width, height } of isCafe ? [t.box, cafe.box] : [t.box]) {
      g.fillStyle(0xf05252, 0.22).fillRect(x, y, width, height);
      g.lineStyle(1, 0xf05252, 0.95).strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);
    }
    if (t.yard) return this.demoArmed === `yard_${t.yard.kind}` ? 'Bấm lần nữa để phá chuồng (E)' : `Phá cả chuồng ${t.yard.label} (E)`;
    if (t.outdoor) return `Cất ${OUTDOOR_MAP[t.outdoor.id]?.name || 'đồ'} vào kho (E)`;
    if (t.prop) {
      if (t.prop.kind === 'fence') return 'Dỡ hàng rào (E)';
      if (t.prop.kind !== 'house') return 'Gỡ vật này (E)';
      return this.demoArmed === t.prop.id ? 'Bấm lần nữa để phá (E)' : `Phá ${BUILDINGS.find(d => d.tex === t.prop.p.tex)?.name || 'công trình'} (E)`;
    }
    const item = BuildingStore.list().find(p => p.uid === t.placed.placed), def = BUILDING_MAP[item.id];
    return this.demoArmed === item.uid ? `Bấm lần nữa để phá ${def.name} (E)` : `Phá ${def.name}, hoàn ${def.price} Xu (E)`;
  },
  demolishAct(t = this.demolishAim()) {
    if (!t) return say('Chỉ vào thứ bạn muốn gỡ.', 2000);
    if (t.outdoor) return this.removeDecor(t.outdoor);
    if (t.prop && t.prop.kind !== 'house') return this.removeProp(t.prop);
    // phá nhà và phá chuồng phải bấm hai lần
    const key = t.yard ? `yard_${t.yard.kind}` : t.prop ? t.prop.id : t.placed.placed;
    if (this.demoArmed !== key) {
      this.demoArmed = key;
      return say(t.yard ? 'Phá cả chuồng này? Vật nuôi vẫn ở lại. Bấm lần nữa để xác nhận.' : t.prop ? 'Phá căn có sẵn này? Cửa của nó cũng mất. Bấm lần nữa để xác nhận.' : 'Phá căn này? Bấm lần nữa để xác nhận.', 2800);
    }
    this.demoArmed = null;
    if (t.yard) this.removeYard(t.yard);
    else if (t.prop) this.removeProp(t.prop);
    else this.demolishBuilding(key);
  },
  demolishPointerDown(p) {
    if (p.rightButtonDown()) return this.cancelDemolish();
    this.demoUseMouse = true;
    this.demoMouse = { x: p.worldX, y: p.worldY };
    this.demolishAct();
  },
  demolishPointerMove(p) {
    this.demoUseMouse = true;
    this.demoMouse = { x: p.worldX, y: p.worldY };
    if (!p.isDown || p.rightButtonDown()) return;
    const t = this.demolishAim();
    if (t?.prop?.kind === 'fence') this.removeProp(t.prop);
  },

  dropSolid(s) {
    const list = MapData.world.solids, i = list.indexOf(s);
    if (i >= 0) list.splice(i, 1);
  },
  // tắt mọi thứ đi kèm một vật đã gỡ: hộp chặn, cửa, chỗ dùng được
  disableProp(p) {
    const w = MapData.world, tex = p.tex || '';
    p.gone = true;
    for (const s of p.solids || [p.solid]) this.dropSolid(s);
    const cx = p.cx ?? p.x + (p.img?.width || 0) / 2;
    if (p.isBuildingSign) {
      if (tex === 'house_cafe') this.removeCafeYard(p.placed ?? 'map');
      const x = cx + doorDx(tex), at = d => d && Math.abs(d.x - x) < 2 && Math.abs(d.base - p.sy) < 6;
      for (const d of [w.door, w.cafeDoor0 || w.cafeDoor, w.buildDoor0 || w.buildDoor]) if (at(d)) d.gone = true;
      w.shopDoors = w.shopDoors.filter(d => d.uid !== undefined || !at(d));
      w.noBuild = w.noBuild.filter(r => !(r.house && Math.abs(r.house.x - cx) < 2 && Math.abs(r.house.y - p.sy) < 2));
      // bóng đổ vẽ riêng trên nền
      for (const o of w.props) if (o !== p && o.tex === `ranch_shadow_${tex.slice(6)}` && o.placed === undefined && Math.abs((o.cx ?? o.x) - cx) < 8) { o.gone = true; o.thing?.destroy(); }
    }
    const near = o => o && Math.abs(o.x - cx) < 6 && Math.abs((o.y ?? o.base) - p.sy) < 6;
    w.benches = (w.benches || []).filter(b => !near(b));
    if (tex === 'cp_well') w.well = null;
    if (tex === 'prop_grain_silo') w.silo = null;
    if (tex === 'prop_notice_board') w.board.gone = true;
    if (tex === 'cx_cave') w.cave.gone = true;
  },
  // dỡ cả sân hiên: sàn, rào, đèn, chậu cây, mèo chó, bàn ghế và khách
  removeCafeYard(owner) {
    const w = MapData.world, yard = w.cafeYard?.owner === owner ? w.cafeYard : null;
    const parts = w.props.filter(p => p.cafeOf === owner && !p.gone);
    // đang phá trong game thì cho tan dần; lúc tải bản lưu thì sân chưa vẽ
    for (const p of parts) { p.gone = true; p.thing?.fadeOut(CRACK * 1000, FALL * 1000); }
    // gỡ theo chủ: quán mua đè lên chỗ cũ thì cafeYard không còn là của quán gốc nữa
    w.solids.filter(s => s.cafeOf === owner).forEach(s => this.dropSolid(s));
    const gone = new Set(parts);
    this.layer?.remove(t => gone.has(t.p));
    this.removeGlows(g => g.cafeOf === owner);
    w.noBuild = w.noBuild.filter(r => r.cafeOf !== owner);
    if (!yard) return;
    if (this.cafeShop) for (const x of [yard.box.x + 40, yard.box.x + 190, yard.box.x + 340]) this.fx.fenceBreak(x, yard.base + 100, { depth: yard.base + 140 });
    this.closeCafeYard();
    w.cafeYard = null;
  },
  removeProp(f, quiet = false) {
    const p = f.p, im = f.sprite, house = f.kind === 'house';
    this._clearedPropIds.add(f.id);
    // đèn đi theo vật thì tắt luôn
    const reach = house || p.fixed ? Math.max(4, im.displayWidth / 2) : 4;
    this.removeGlows(g => {
      const mine = g.cafeOf === undefined && Math.abs(g.x - f.x) <= reach && g.y <= f.y + 4 && g.y >= f.y - Math.max(70, im.displayHeight);
      if (mine) this._clearedPropIds.add(glowId(g));
      return mine;
    });
    ClearedProps.save(this._clearedPropIds);
    this.disableProp(p);
    this.layer.remove(t => t === f);
    this.rebuildWorldSolids();
    // gỡ cả dãy thì chỉ vài mảnh phát hiệu ứng, còn lại biến mất lặng lẽ
    if (quiet && !house) f.destroy();
    else f.smash();
  },
  // gỡ cả một chuồng: rào, cổng, nhà, máng, ổ, nền đất, biển tên. Vật nuôi ở lại chỗ cũ.
  removeYard(q) {
    const w = MapData.world, box = yardBox(q);
    this._clearedPropIds.add(`yard_${q.kind}`);
    const standing = RANCH.yards.filter(o => !this._clearedPropIds.has(`yard_${o.kind}`));
    // cột rào chung với chuồng còn đứng thì giữ lại
    const mine = (x, y) => inBox(x, y - 1, box) && !standing.some(o => (x > o.tx0 * 16 && x < (o.tx0 + 1) * 16) || (x > o.tx1 * 16 && x < (o.tx1 + 1) * 16));
    for (const f of this.layer.list) {
      if (f.id && !f.outdoor && mine(f.x, f.y) && !ALIVE.test(f.p.tex || '')) this.removeProp(f, f.kind !== 'house' && f.x % 48 > 16);
    }
    for (const p of w.props) {
      const x = p.cx ?? p.x + (p.img?.width || 0) / 2;
      if (p.isGround && !p.gone && p.placed === undefined && x > box.x && x < box.x + box.width && p.sy > box.y && p.sy < box.y + box.height + 20) { p.gone = true; p.thing?.destroy(); this.layer.remove(t => t === p.thing); }
    }
    for (const t of w.troughs) if (t.kind === q.kind) this.dropSolid(t.solid);
    w.troughs = w.troughs.filter(t => t.kind !== q.kind);
    this.stripRanchSite({ chicken: 'ranch_coop', cow: 'ranch_barn' }[q.kind]);
    // đất trống rồi thì dựng công trình khác được
    const lot = w.noBuild.indexOf(RANCH.lot);
    if (lot >= 0) w.noBuild.splice(lot, 1, ...standing.map(o => { const b = yardBox(o); return { x: b.x, y: b.y, w: b.width, h: b.height, yard: o.kind }; }));
    w.noBuild = w.noBuild.filter(r => r.yard !== q.kind);
    this.rebuildWorldSolids();
    ClearedProps.save(this._clearedPropIds);
  },
  removeDecor(it) {
    OutdoorDecor.removePlaced(it.uid);
    this.renderOutdoorDecor();
    this.fx.fenceBreak(it.x, it.y, { depth: it.y + 20 });
    SFX.play('hoe');
    say(`Đã cất ${OUTDOOR_MAP[it.id]?.name || 'đồ'} vào kho.`, 1800);
  },

  demolishBuilding(uid) {
    const item = BuildingStore.list().find(p => p.uid === uid), def = item && BUILDING_MAP[item.id];
    if (!def) return;
    if (BUILDING_TYPES[item.id]) {
      const res = Ranch.removeBuilding(`b${uid}`);
      if (!res.ok) return say(res.msg, 3600);
    }
    const world = MapData.world;
    const mine = world.props.filter(p => p.placed === uid), house = mine.find(p => p.isBuildingSign), shadow = mine.find(p => p !== house);
    BuildingStore.remove(uid);
    this.removeCafeYard(uid);
    world.props = world.props.filter(p => p.placed !== uid);
    if (house.solid) world.solids.splice(world.solids.indexOf(house.solid), 1);
    world.buildingDoors = world.buildingDoors.filter(d => d.uid !== uid);
    world.shopDoors = world.shopDoors.filter(d => d.uid !== uid);
    if (world.cafeDoor.uid === uid) world.cafeDoor = world.cafeDoor0;
    if (world.buildDoor.uid === uid) world.buildDoor = world.buildDoor0;
    this.layer.remove(t => mine.includes(t.p));
    this.removeRanchSite(`b${uid}`);
    this.rebuildWorldSolids();
    this.refreshNav();
    house.thing.smash(shadow?.thing);
    Economy.refund(def.price);
    syncCoinsUI();
    this.time.delayedCall((CRACK + FALL) * 1000, () => this.fx.coin(house.cx, house.sy - 20, { depth: 9e4 }));
    say(`Đã phá ${def.name}, hoàn lại ${def.price} Xu.`, 3000);
  },
};
