// Đặt, dời đồ trong nhà kính: lưới sàn 16px như trong nhà, thêm chỗ kê trên kệ/bàn và chỗ treo ở vách sau.
import { Furniture, FURN_MAP } from './furniture.js';
import { FurniturePlacement } from './furniturePlacement.js';
import { ghPlaced, ghSpot, hostedOn, isPlanted, GH } from '../farm/greenhouse.js';
import { Economy } from '../progress/economy.js';
import { SFX } from '../audio/sfx.js';
import { G } from '../../core/data.js';
import { GREENHOUSE } from '../../maps/interiors/greenhouseData.js';
import { say, setDecorBar } from '../../ui/ui.js';

const T = 16, WALL_Y = 52;
const FLOOR = { tx0: 1, tx1: 24, ty0: 4, ty1: 14 };
const DOOR = { x: 176, y: 208, w: 64, h: 32 };            // chừa lối ra cửa
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
export const footOf = (def, x, y) => ({ x: x - def.w / 2, y: y - def.h, w: def.w, h: def.h });

export class GreenhousePlacement extends FurniturePlacement {
  get floorTiles() { return FLOOR; }

  // mode: 'inventory' lấy trong túi, 'buy' mua rồi đặt, 'move' dời món đang bày (item)
  start(id, mode = 'inventory', item = null) {
    this.stop();
    const def = FURN_MAP[id];
    if (!def) return false;
    if (mode === 'inventory' && Furniture.availableCount(id) <= 0) { say('Bạn chưa có món này trong túi!'); return false; }
    Object.assign(this, { def, mode, item, flip: !!item?.flip, useMouse: false });
    this.cw = Math.max(1, Math.ceil(def.w / T));
    this.ch = Math.max(1, Math.ceil(def.h / T));
    this.grid = this.s.add.graphics().setDepth(9.3e4);
    this.ghost = this.s.add.image(0, 0, this.s.itemTexture(def)).setOrigin(0.5, 1).setAlpha(0.78).setDepth(9.2e4);
    if (item) { this.s.hidden = item.uid; this.s.renderFurniture(); }
    this.cell = item ? this.cellOfItem(item) : this.freeCellNearPlayer();
    this.draw();
    this.bar();
    return true;
  }

  stop() {
    if (!super.stop()) return false;
    this.item = null;
    if (this.s.hidden) { this.s.hidden = null; this.s.renderFurniture(); }
    this.s.arrangeBar?.();
    return true;
  }

  bar() {
    const how = matchMedia('(pointer: coarse)').matches ? 'Chạm để xem chỗ, chạm lại để đặt' : 'Click/E đặt · R xoay · Esc huỷ';
    const what = this.mode === 'move' ? `Đang dời ${this.def.name}` : this.mode === 'buy' ? `Mua & đặt ${this.def.name} (${this.def.price} Xu)` : `Đặt ${this.def.name} (còn ${Furniture.availableCount(this.def.id)})`;
    const buttons = [{ label: 'Đặt (E)', onClick: () => this.confirm() }, { label: 'Xoay (R)', onClick: () => this.rotate() }];
    if (this.mode === 'move') buttons.push({ label: 'Cất vào túi', onClick: () => this.stow() });
    setDecorBar(`${what} · ${how}`, () => this.stop(), buttons);
  }

  // các chỗ kê còn trống trên kệ, bàn
  freeSlots() {
    const list = ghPlaced(), out = [];
    for (const host of list) {
      const def = FURN_MAP[host.id];
      if (!def.slots || host.uid === this.item?.uid) continue;
      def.slots.forEach((_, i) => {
        if (list.some(p => p.on === host.uid && p.slot === i && p.uid !== this.item?.uid)) return;
        out.push({ host: host.uid, i, ...ghSpot({ on: host.uid, slot: i }, list) });
      });
    }
    return out;
  }
  cellAt(x, y) {
    if (this.def.wall) { const wx = Math.max(32, Math.min(384, Math.round(x / 8) * 8)); return { tx: wx / T, ty: 0, wall: wx }; }
    if (this.def.small) {
      const reach = this.useMouse ? 12 : 30, d = s => Math.hypot(s.x - x, s.y - 6 - y);
      const slot = this.freeSlots().sort((a, b) => d(a) - d(b))[0];
      if (slot && d(slot) <= reach) return { tx: slot.x / T, ty: slot.y / T, slot };
    }
    return super.cellAt(x, y);
  }
  cellOfItem(item) {
    const spot = ghSpot(item);
    if (this.def.wall) return { tx: spot.x / T, ty: 0, wall: spot.x };
    if (item.on) return { tx: spot.x / T, ty: spot.y / T, slot: { host: item.on, i: item.slot, ...spot } };
    return { tx: (spot.x - this.cw * T / 2) / T, ty: spot.y / T - this.ch, exact: spot };
  }
  freeCellNearPlayer() {
    if (!this.def.wall) return super.freeCellNearPlayer();
    const xs = Array.from({ length: 45 }, (_, i) => 32 + i * 8).sort((a, b) => Math.abs(a - this.s.me.x) - Math.abs(b - this.s.me.x));
    return xs.map(x => this.cellAt(x, 0)).find(c => this.valid(c)) || this.cellAt(this.s.me.x, 0);
  }
  anchor(cell) {
    if (cell.wall) return { x: cell.wall, y: WALL_Y };
    if (cell.slot) return { x: cell.slot.x, y: cell.slot.y };
    if (cell.exact) return cell.exact;
    return super.anchor(cell);
  }
  blockers() {
    const rug = this.def.walkable, list = [...GREENHOUSE.solids];
    for (const it of ghPlaced()) {
      const d = FURN_MAP[it.id];
      if (it.uid === this.item?.uid || it.on || d.wall || !!d.walkable !== !!rug) continue;
      list.push(footOf(d, it.x, it.y));
    }
    if (!rug) list.push(DOOR, { x: this.s.me.x - 5, y: this.s.me.y - 6, w: 10, h: 8 });
    return list;
  }
  cells(cell = this.cell, blockers = this.blockers()) {
    const a = this.anchor(cell);
    if (cell.wall) {
      const ok = !ghPlaced().some(it => FURN_MAP[it.id].wall && it.uid !== this.item?.uid && Math.abs(it.x - a.x) < 24);
      return [{ tx: (a.x - 8) / T, ty: 2.25, ok }];
    }
    if (cell.slot) {
      const ok = !ghPlaced().some(p => p.on === cell.slot.host && p.slot === cell.slot.i && p.uid !== this.item?.uid);
      return [{ tx: (a.x - 8) / T, ty: (a.y - 14) / T, ok }];
    }
    // xét đúng chân đế (không phải cả ô), rồi tô các ô mà nó chạm
    const foot = footOf(this.def, a.x, a.y), ok = !blockers.some(b => overlap(foot, b));
    const out = [];
    for (let ty = Math.floor(foot.y / T); ty * T < foot.y + foot.h; ty++)
      for (let tx = Math.floor(foot.x / T); tx * T < foot.x + foot.w; tx++) out.push({ tx, ty, ok });
    return out;
  }

  confirm() {
    if (!this.def || G.modal) return;
    const def = this.def, cell = this.cell;
    if (!this.valid()) return say(def.wall ? 'Chỗ này đã treo giỏ khác.' : 'Chỗ này vướng tường, lối cửa hoặc đồ khác.', 2400);
    const a = this.anchor(cell), at = { x: Math.round(a.x), y: Math.round(a.y) };
    const slot = cell.slot ? { on: cell.slot.host, slot: cell.slot.i } : {};
    if (this.mode === 'move') {
      delete this.item.on; delete this.item.slot;
      Object.assign(this.item, at, slot, { flip: this.flip });
      Furniture.save();
      SFX.play('click');
      return this.stop();
    }
    if (this.mode === 'buy') {
      const res = Furniture.buy(def.id, Economy);
      if (!res.ok) return say(res.msg, 2600);
      SFX.play('coin');
    }
    if (!Furniture.place(def.id, at.x, at.y, GH, this.flip, slot)) return this.stop();
    this.s.renderFurniture();
    this.s.fx.love(at.x, at.y - 8, 3);
    if (this.mode === 'buy' || Furniture.availableCount(def.id) <= 0) {
      say(this.mode === 'buy' ? `Đã mua và đặt ${def.name} (−${def.price} Xu)!` : `Đã đặt ${def.name}!`, 2400);
      return this.stop();
    }
    say(`Đã đặt ${def.name}! Còn ${Furniture.availableCount(def.id)} món trong túi.`, 2000);
    this.cell = this.freeCellNearPlayer();
    this.bar();
    this.draw();
  }
  // cất món đang dời vào túi, chậu kê trên nó cũng theo về
  stow() {
    const item = this.item;
    if (!item) return;
    const all = [item, ...hostedOn(item.uid)];
    if (all.some(isPlanted)) return say('Còn cây đang trồng. Thu hoạch, hoặc cầm Cuốc nhổ đi rồi mới cất.', 3000);
    for (const it of all) Furniture.removePlaced(it.uid);
    say(`Đã cất ${this.def.name} vào túi.`, 2000);
    this.stop();
  }
}
