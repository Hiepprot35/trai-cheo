// Chế độ đặt nội thất trong nhà theo lưới 16px: đồ bám chuột hoặc trước mặt nhân vật,
// ô xanh đặt được, ô đỏ vướng tường hoặc đồ khác. mode 'inventory' lấy đồ trong túi,
// mode 'buy' xem chỗ trước, xác nhận đặt mới trừ Xu.
import { G, texKey } from '../../core/data.js';
import { Furniture, FURN_MAP, drawFurnitureSprite } from './furniture.js';
import { Economy } from '../progress/economy.js';
import { SFX } from '../audio/sfx.js';
import { say, setDecorBar } from '../../ui/ui.js';

const T = 16;
// các ô sàn nằm trong bốn bức tường của phòng 416x256
export const FLOOR = { tx0: 1, tx1: 24, ty0: 4, ty1: 14 };
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export class FurniturePlacement {
  constructor(scene) { this.s = scene; this.def = null; }
  get active() { return !!this.def; }
  get floorTiles() { return FLOOR; }

  start(id, mode = 'inventory') {
    this.stop();
    const def = FURN_MAP[id];
    if (!def) return false;
    if (def.gh) { say('Món này chỉ đặt được trong nhà kính.'); return false; }
    if (mode === 'inventory' && Furniture.availableCount(id) <= 0) { say('Bạn chưa có món này trong túi!'); return false; }
    this.def = def;
    this.mode = mode;
    this.flip = false;
    this.cw = Math.max(1, Math.ceil(def.w / T));
    this.ch = Math.max(1, Math.ceil(def.h / T));
    // lưới vẽ đè lên bóng mờ để ô xanh, đỏ không bị món đồ che mất
    this.grid = this.s.add.graphics().setDepth(9.3e4);
    this.ghost = this.s.add.image(0, 0, texKey(this.s, drawFurnitureSprite(id))).setOrigin(0.5, 1).setAlpha(0.78).setDepth(9.2e4);
    this.useMouse = false;
    this.cell = this.freeCellNearPlayer();
    this.draw();
    this.bar();
    return true;
  }

  stop() {
    if (!this.def) return false;
    this.ghost.destroy(); this.grid.destroy();
    this.def = null;
    setDecorBar('');
    return true;
  }

  bar() {
    const how = matchMedia('(pointer: coarse)').matches ? 'Chạm để xem chỗ, chạm lại để đặt' : 'Click/E đặt · R xoay · Esc/chuột phải huỷ';
    const left = this.mode === 'buy' ? `${this.def.price} Xu` : `còn ${Furniture.availableCount(this.def.id)}`;
    setDecorBar(`${this.mode === 'buy' ? 'Mua & đặt' : 'Đặt'} ${this.def.name} (${left}) · Tầng ${this.s.floor} · ${how}`,
      () => this.stop(), [{ label: 'Đặt (E)', onClick: () => this.confirm() }, { label: 'Xoay (R)', onClick: () => this.rotate() }]);
  }

  // ô trên-trái sao cho đáy giữa của món đồ nằm quanh điểm (x, y)
  cellAt(x, y) {
    const tx = Math.round(x / T - this.cw / 2), ty = Math.floor(y / T) - this.ch + 1;
    return {
      tx: Math.max(this.floorTiles.tx0, Math.min(this.floorTiles.tx1 - this.cw + 1, tx)),
      ty: Math.max(this.floorTiles.ty0, Math.min(this.floorTiles.ty1 - this.ch + 1, ty)),
    };
  }
  front() {
    const me = this.s.me, d = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[me.dir] || [0, -1];
    return this.cellAt(me.x + d[0] * (this.cw * T / 2 + 14), me.y + d[1] * (d[1] > 0 ? this.ch * T + 8 : 14));
  }
  freeCellNearPlayer() {
    const f = this.front(), list = [], F = this.floorTiles;
    for (let ty = F.ty0; ty <= F.ty1 - this.ch + 1; ty++) for (let tx = F.tx0; tx <= F.tx1 - this.cw + 1; tx++) list.push({ tx, ty });
    list.sort((a, b) => Math.hypot(a.tx - f.tx, a.ty - f.ty) - Math.hypot(b.tx - f.tx, b.ty - f.ty));
    return list.find(c => this.valid(c)) || f;
  }
  anchor({ tx, ty }) { return { x: tx * T + this.cw * T / 2, y: (ty + this.ch) * T }; }

  // vùng phải chừa trống: cửa ra, cầu thang, chỗ đứng ngủ, chỗ ngắm ảnh
  keepClear() {
    const r = this.s.curRoom, spot = (p, w, h) => ({ x: p.x - w / 2, y: p.y - h / 2, w, h });
    const out = [spot(r.bed, 24, 24)];
    if (r.stairs) out.push(spot(r.stairs, 44, 40));
    if (this.s.floor === 1) out.push({ x: 176, y: 208, w: 80, h: 48 }, { x: 150, y: 64, w: 16, h: 24 }, { x: 263, y: 64, w: 16, h: 24 });
    return out;
  }
  // những hộp món đang đặt không được đè lên
  blockers() {
    const rug = this.def.walkable, list = [...this.s.curRoom.solids];
    for (const it of Furniture.placedOn(this.s.floor)) {
      const d = FURN_MAP[it.id];
      if (d && !!d.walkable === !!rug) list.push({ x: it.x - d.w / 2, y: it.y - d.h, w: d.w, h: d.h });
    }
    if (!rug) {
      const me = this.s.me;
      list.push(...this.keepClear(), { x: me.x - 5, y: me.y - 6, w: 10, h: 8 });
    }
    return list;
  }
  cells(cell = this.cell, blockers = this.blockers()) {
    const out = [];
    for (let j = 0; j < this.ch; j++) for (let i = 0; i < this.cw; i++) {
      const tx = cell.tx + i, ty = cell.ty + j, r = { x: tx * T, y: ty * T, w: T, h: T };
      out.push({ tx, ty, ok: !blockers.some(b => overlap(r, b)) });
    }
    return out;
  }
  valid(cell = this.cell) { return this.cells(cell).every(c => c.ok); }

  draw() {
    const g = this.grid, cells = this.cells(), ok = cells.every(c => c.ok);
    g.clear();
    g.lineStyle(1, 0xfff6dc, 0.16);
    const F = this.floorTiles;
    for (let tx = F.tx0; tx <= F.tx1 + 1; tx++) g.lineBetween(tx * T + 0.5, F.ty0 * T, tx * T + 0.5, (F.ty1 + 1) * T);
    for (let ty = F.ty0; ty <= F.ty1 + 1; ty++) g.lineBetween(F.tx0 * T, ty * T + 0.5, (F.tx1 + 1) * T, ty * T + 0.5);
    for (const c of cells) {
      const col = c.ok ? 0x4ade80 : 0xf05252;
      g.fillStyle(col, 0.28).fillRect(c.tx * T, c.ty * T, T, T);
      g.lineStyle(1, col, 0.95).strokeRect(c.tx * T + 0.5, c.ty * T + 0.5, T - 1, T - 1);
    }
    const a = this.anchor(this.cell);
    this.ghost.setPosition(a.x, a.y).setFlipX(this.flip).setTint(ok ? 0xffffff : 0xff8888);
  }

  update(moving) {
    if (moving) this.useMouse = false;
    if (!this.useMouse && moving) this.cell = this.front();
    this.draw();
  }
  pointerMove(p) {
    this.useMouse = true;
    this.cell = this.cellAt(p.worldX, p.worldY);
    this.draw();
  }
  pointerDown(p) {
    if (p.rightButtonDown()) return this.stop();
    const c = this.cellAt(p.worldX, p.worldY), moved = c.tx !== this.cell.tx || c.ty !== this.cell.ty;
    this.useMouse = true;
    this.cell = c;
    this.draw();
    // chạm trên điện thoại: chạm lần đầu để xem chỗ, chạm lại đúng chỗ đó mới đặt
    if (!(moved && p.wasTouch)) this.confirm();
  }
  rotate() {
    if (!this.def) return false;
    this.flip = !this.flip;
    this.draw();
    SFX.play('click');
    return true;
  }

  confirm() {
    if (!this.def || G.modal) return;
    const def = this.def;
    if (!this.valid()) return say('Chỗ này vướng tường, cầu thang, cửa hoặc đồ khác.', 2400);
    if (this.mode === 'buy') {
      const res = Furniture.buy(def.id, Economy);
      if (!res.ok) return say(res.msg, 2600);
      SFX.play('coin');
    }
    const a = this.anchor(this.cell);
    if (!Furniture.place(def.id, a.x, a.y, this.s.floor, this.flip)) return this.stop();
    this.s.renderFurniture();
    this.s.fx.love(a.x, a.y - 8, 3);
    if (this.mode === 'buy') {
      this.stop();
      return say(`Đã mua và đặt ${def.name} (−${def.price} Xu)!`, 2600);
    }
    const rem = Furniture.availableCount(def.id);
    if (rem <= 0) { this.stop(); return say(`Đã đặt ${def.name} ở Tầng ${this.s.floor}!`, 2400); }
    say(`Đã đặt ${def.name}! Còn ${rem} món trong túi.`, 2000);
    this.bar();
    this.draw();
  }
}
