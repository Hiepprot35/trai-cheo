// Kho đồ mua rồi đem đặt: số đã mua, món đang bày và thu về. Dùng cho nội thất trong nhà và đồ sân vườn.
import { Store } from '../../core/Store.js';

export class PlaceableStore extends Store {
  constructor(key, catalog) {
    super(key, { catalog }); // catalog: id -> { name, price, ... }
  }
  defaultData() {
    return { owned: {}, placed: [], seq: 1 };
  }
  parse(raw) {
    const placed = Array.isArray(raw.placed)
      ? raw.placed.filter(p => p && this.catalog[p.id] && Number.isFinite(p.x) && Number.isFinite(p.y))
      : [];
    return {
      owned: raw.owned && typeof raw.owned === 'object' ? { ...raw.owned } : {},
      placed,
      seq: Number.isFinite(raw.seq) ? Math.max(1, raw.seq) : placed.length + 1,
    };
  }
  ownedCount(id) { return Math.max(0, this.data.owned[id] || 0); }
  placedCount(id) { return this.data.placed.filter(p => p.id === id).length; }
  availableCount(id) { return Math.max(0, this.ownedCount(id) - this.placedCount(id)); }

  // trừ Xu và cất một món vào kho
  purchase(id, Economy) {
    const { price } = this.catalog[id];
    Economy.data.coins -= price;
    Economy.data.spent += price;
    Economy.save();
    this.data.owned[id] = this.ownedCount(id) + 1;
    this.save();
  }
  addPlaced(id, x, y, fields) {
    if (!this.catalog[id] || this.availableCount(id) <= 0) return null;
    const item = { uid: this.data.seq++, id, x: Math.round(x), y: Math.round(y), ...fields };
    this.data.placed.push(item);
    this.save();
    return item;
  }
  removePlaced(uid) {
    const idx = this.data.placed.findIndex(p => p.uid === uid);
    if (idx < 0) return false;
    this.data.placed.splice(idx, 1);
    this.save();
    return true;
  }
  // giữ lại các món thoả keep(); trả số món đã thu
  keepPlaced(keep) {
    const rest = this.data.placed.filter(keep);
    const n = this.data.placed.length - rest.length;
    if (!n) return 0;
    this.data.placed = rest;
    this.save();
    return n;
  }
}
