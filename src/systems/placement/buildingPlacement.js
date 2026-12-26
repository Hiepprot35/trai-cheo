// Chế độ đặt công trình ngoài trời: bóng mờ bám lưới 16px theo chuột hoặc trước mặt nhân vật,
// ô xanh đặt được, ô đỏ bị vướng. Xác nhận mới trừ tiền.
import { G } from '../../core/data.js';
import { MapData } from '../../maps/cache.js';
import { isGroundTile, isOpenTile, isTrailTile } from '../../maps/farm/outdoor.js';
import { houseFrame, doorDx } from '../../maps/farm/logHouses.js';
import { buildCafeYard } from '../../maps/farm/cafeYard.js';
import { BuildingStore, footCols, buildingRect, houseData, FOOT_ROWS } from './buildings.js';
import { Economy } from '../progress/economy.js';
import { Garden } from '../farm/garden.js';
import { OutdoorDecor } from './outdoorDecor.js';
import { SFX } from '../audio/sfx.js';
import { say, setDecorBar } from '../../ui/ui.js';

const T = 16;
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
// hình một công trình (chừa mép mái và chóp nóc) và mặt tiền có cửa ở dưới chân; base là đáy ảnh
const shape = (x, y, w, h) => {
  const face = Math.min(40, h * 0.35);
  return {
    base: y + h,
    body: { x: x + 6, y: y + 16, w: w - 12, h: h - 16 },
    face: { x: x + w * 0.2, y: y + h - face, w: w * 0.6, h: face },
  };
};

export class BuildingPlacement {
  constructor(scene) { this.s = scene; this.def = null; }
  get active() { return !!this.def; }

  start(def) {
    this.stop();
    this.s.cancelDemolish();
    this.def = def;
    this.cols = footCols(def.tex);
    const f = houseFrame(this.s, def.tex);
    this.ghost = this.s.add.image(0, 0, f.key, f.frame).setOrigin(0.5, 1).setAlpha(0.66).setDepth(8.9e4);
    this.grid = this.s.add.graphics().setDepth(8.8e4);
    // quán cà phê đặt kèm sân hiên: hiện cả sàn mờ để thấy chỗ nó chiếm
    this.deck = def.use === 'cafe' ? this.s.add.image(0, 0, 'cafe_deck').setOrigin(0.5, 1).setAlpha(0.55).setDepth(8.85e4) : null;
    this.useMouse = false;
    this.bodies = MapData.world.props.filter(p => !p.gone && (p.isBuildingSign || p.tex?.startsWith('house_')) && p.img)
      .map(p => shape(p.x, p.y, p.img.width, p.img.height));
    this.cell = this.cellByPlayer();
    this.draw();
    const how = matchMedia('(pointer: coarse)').matches ? 'Chạm để xem chỗ, chạm lại để đặt' : 'Click/E để đặt · Esc hoặc chuột phải để huỷ';
    setDecorBar(`Đặt ${def.name} (${def.price} Xu) · ${how}`,
      () => this.stop(true), [{ label: 'Đặt (E)', onClick: () => this.confirm() }]);
  }

  stop(announce = false) {
    if (!this.def) return false;
    this.ghost.destroy(); this.grid.destroy(); this.deck?.destroy();
    this.def = null;
    setDecorBar('');
    if (announce) say('Đã huỷ đặt công trình, chưa trừ Xu.', 2000);
    return true;
  }

  // móng nằm ngay trước mặt nhân vật, theo hướng đang quay
  cellByPlayer() {
    const me = this.s.me, c = this.cols, px = Math.floor(me.x / T), py = Math.floor(me.y / T);
    if (me.dir === 'left') return { tx: px - c - 1, ty: py - 1 };
    if (me.dir === 'right') return { tx: px + 2, ty: py - 1 };
    if (me.dir === 'down') return { tx: Math.round(me.x / T - c / 2), ty: py + 2 };
    return { tx: Math.round(me.x / T - c / 2), ty: py - FOOT_ROWS - 1 };
  }
  // con trỏ nằm giữa hàng móng phía trước
  cellAt(x, y) { return { tx: Math.round(x / T - this.cols / 2), ty: Math.floor(y / T) - 1 }; }

  // móng cần đất trống; hàng trước cửa chỉ cần đi được (đường đi cũng được)
  cellOk(tx, ty, front) {
    if (!isGroundTile(tx, ty) || !isOpenTile(tx, ty)) return false;
    if (!front && isTrailTile(tx, ty)) return false;
    const r = { x: tx * T, y: ty * T, w: T, h: T }, hit = o => overlap(r, o);
    if (this.s.getWorldSolids().some(hit)) return false;
    if (front) return true;
    const w = MapData.world;
    if (w.noBuild.some(hit) || w.bushSpots.some(hit) || Garden.get(tx, ty)) return false;
    if (OutdoorDecor.placed().some(it => hit({ x: it.x - 8, y: it.y - 12, w: 16, h: 12 }))) return false;
    const me = this.s.me;
    return !hit({ x: me.x - 6, y: me.y - 8, w: 12, h: 10 });
  }
  // nhà đứng trước được đè lên mái, hông nhà sau nhưng không được che cửa, mặt tiền (cả hai chiều)
  covers(tx, ty) {
    const d = houseData(this.def.tex), r = buildingRect(this.def.tex, tx, ty);
    const me = shape(r.cx - d.bodyW / 2, r.sy - d.bodyH, d.bodyW, d.bodyH);
    return this.bodies.some(o => (me.base >= o.base ? overlap(me.body, o.face) : overlap(o.body, me.face)));
  }
  cells({ tx, ty } = this.cell) {
    const out = [], free = !this.covers(tx, ty);
    for (let j = 0; j <= FOOT_ROWS; j++) for (let i = 0; i < this.cols; i++) {
      out.push({ tx: tx + i, ty: ty + j, front: j === FOOT_ROWS, ok: free && this.cellOk(tx + i, ty + j, j === FOOT_ROWS) });
    }
    if (this.def.use === 'cafe') {
      const b = this.yardAt(tx, ty).box;
      // chừa mép sàn nửa ô, để chỗ cũ sát đầu cầu vẫn đặt lại được
      for (let y = Math.floor(b.y / T); y * T < b.y + b.height; y++) for (let x = Math.floor((b.x + 8) / T); x * T < b.x + b.width - 8; x++) {
        if (!out.some(c => c.tx === x && c.ty === y)) out.push({ tx: x, ty: y, front: true, ok: this.yardCellOk(x, y) });
      }
    }
    return out;
  }
  yardAt(tx, ty) { const r = buildingRect(this.def.tex, tx, ty); return buildCafeYard(r.cx, r.sy, 'ghost').yard; }
  // sàn hiên được lát qua đường đi, nhưng không đè vật cản, đất đã dành chỗ, luống rau hay đồ trang trí
  yardCellOk(tx, ty) {
    if (!isGroundTile(tx, ty) || !isOpenTile(tx, ty) || Garden.get(tx, ty)) return false;
    const r = { x: tx * T, y: ty * T, w: T, h: T }, hit = o => overlap(r, o);
    return !this.s.getWorldSolids().some(hit) && !MapData.world.noBuild.some(hit)
      && !OutdoorDecor.placed().some(it => hit({ x: it.x - 8, y: it.y - 12, w: 16, h: 12 }));
  }
  valid(cell = this.cell) { return this.cells(cell).every(c => c.ok); }

  draw() {
    const g = this.grid, cells = this.cells(), ok = cells.every(c => c.ok);
    g.clear();
    for (const c of cells) {
      const col = c.ok ? 0x4ade80 : 0xf05252;
      g.fillStyle(col, c.front ? 0.18 : 0.42).fillRect(c.tx * T, c.ty * T, T, T);
      g.lineStyle(1, col, c.front ? 0.45 : 0.9).strokeRect(c.tx * T + 0.5, c.ty * T + 0.5, T - 1, T - 1);
    }
    const r = buildingRect(this.def.tex, this.cell.tx, this.cell.ty);
    this.ghost.setPosition(r.cx, r.sy).setTint(ok ? 0xbdf5c8 : 0xff9a9a);
    this.deck?.setPosition(r.cx + doorDx(this.def.tex) + 42, r.sy + 108).setTint(ok ? 0xbdf5c8 : 0xff9a9a);
  }

  update(moving) {
    if (moving) this.useMouse = false;
    if (!this.useMouse) this.cell = this.cellByPlayer();
    this.draw();
  }
  pointerMove(p) {
    this.useMouse = true;
    this.cell = this.cellAt(p.worldX, p.worldY);
    this.draw();
  }
  pointerDown(p) {
    if (p.rightButtonDown()) return this.stop(true);
    const c = this.cellAt(p.worldX, p.worldY), moved = c.tx !== this.cell.tx || c.ty !== this.cell.ty;
    this.useMouse = true;
    this.cell = c;
    this.draw();
    // chạm trên điện thoại: chạm lần đầu để xem chỗ, chạm lại đúng chỗ đó mới đặt
    if (!(moved && p.wasTouch)) this.confirm();
  }

  confirm() {
    if (!this.def || G.modal) return;
    const def = this.def, { tx, ty } = this.cell;
    if (!this.valid()) return say('Chỗ này không đặt được: cần đất trống, không vướng nước, đường hay công trình khác.', 2800);
    if (BuildingStore.atLimit(def.id)) { this.stop(); return say(`Bạn đã có ${def.name} rồi.`, 2400); }
    if (!Economy.spend(def.price)) return say(`Chưa đủ Xu! ${def.name} giá ${def.price} Xu.`, 2600);
    const item = BuildingStore.add(def.id, tx, ty);
    this.stop();
    this.s.addPlacedBuilding(item);
    say(`Đã dựng ${def.name} (−${def.price} Xu)!`, 3000);
  }
}
