// Hệ thống cửa hàng nội thất & trang trí Nhà Chẻo (lưu localStorage)
import { GH_ITEMS } from './greenhouseItems.js';

const FURN_KEY = 'trai-cheo-furniture-v1';
// đồ đang bày ở đâu: tầng 1, tầng 2 của nhà, hoặc 'gh' trong nhà kính
const areaOf = floor => (floor === 'gh' ? 'gh' : floor === 2 ? 2 : 1);

export const FURN_CATS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'seat', label: 'Ghế & Bàn' },
  { id: 'bedroom', label: 'Giường & Tủ' },
  { id: 'decor', label: 'Cây & Đèn' },
  { id: 'rug', label: 'Thảm & Cún' },
  { id: 'garden', label: 'Nhà kính' },
  { id: 'placed', label: 'Đang bày' },
];

export const FURNITURE = [
  { id: 'plant_pot', name: 'Chậu cây xanh', desc: 'Cây xanh gốm trắng cho góc nhà tươi mát', price: 45, w: 14, h: 8, small: true, walkable: false, cat: 'decor', catLabel: 'Cây & Đèn' },
  { id: 'mini_tree', name: 'Cây thông mini', desc: 'Cây thông Noel nhỏ xinh trang trí đèn vàng', price: 60, w: 16, h: 8, walkable: false, cat: 'decor', catLabel: 'Cây & Đèn' },
  { id: 'floor_lamp', name: 'Đèn cây ấm áp', desc: 'Đèn đứng chụp vàng tạo ánh sáng dịu nhẹ', price: 65, w: 12, h: 6, walkable: false, cat: 'decor', catLabel: 'Cây & Đèn' },
  { id: 'dog_bed', name: 'Đệm ngủ Chẻo', desc: 'Đệm êm tròn cho các bé nằm cuộn (đi qua được)', price: 70, w: 28, h: 16, walkable: true, cat: 'rug', catLabel: 'Thảm & Cún' },
  { id: 'rug_flower', name: 'Thảm hoa đỏ', desc: 'Thảm dệt hoa văn ấm cúng trải sàn (đi qua được)', price: 75, w: 46, h: 26, walkable: true, cat: 'rug', catLabel: 'Thảm & Cún' },
  { id: 'coffee_table', name: 'Bàn trà gỗ', desc: 'Bàn trà gỗ sồi thấp kèm tách trà nóng', price: 85, w: 32, h: 12, walkable: false, cat: 'seat', catLabel: 'Ghế & Bàn' },
  { id: 'bookshelf', name: 'Kệ sách nhỏ', desc: 'Kệ sách gỗ 3 tầng nhiều màu xinh xắn', price: 110, w: 32, h: 12, walkable: false, cat: 'seat', catLabel: 'Ghế & Bàn' },
  { id: 'sofa_cream', name: 'Ghế sofa kem', desc: 'Sofa êm ái màu kem kèm gối trái tim', price: 120, w: 42, h: 14, walkable: false, cat: 'seat', catLabel: 'Ghế & Bàn' },
  { id: 'wood_chair', name: 'Ghế gỗ', desc: 'Ghế tựa gỗ sồi có đệm ngồi đỏ', price: 35, w: 14, h: 10, walkable: false, cat: 'seat', catLabel: 'Ghế & Bàn' },
  { id: 'wardrobe', name: 'Tủ quần áo', desc: 'Tủ gỗ hai cánh có ngăn kéo', price: 140, w: 30, h: 14, walkable: false, cat: 'bedroom', catLabel: 'Giường & Tủ' },
  { id: 'wood_bed', name: 'Giường gỗ', desc: 'Giường đơn chăn đỏ, gối trắng phồng', price: 180, w: 32, h: 42, walkable: false, cat: 'bedroom', catLabel: 'Giường & Tủ' },
  ...GH_ITEMS,
];

export const FURN_MAP = Object.fromEntries(FURNITURE.map(f => [f.id, f]));

const imageCache = {};
export function furnImage(def) {
  if (!imageCache[def.tex]) { const im = new Image(); im.src = HOUSES[def.tex]; imageCache[def.tex] = im; }
  return imageCache[def.tex];
}

const spriteCache = {};
export function drawFurnitureSprite(id) {
  if (spriteCache[id]) return spriteCache[id];
  let c, g;
  if (id === 'plant_pot') {
    [c, g] = mk(20, 28);
    R(g, '#e6e0d4', 5, 16, 10, 10);
    R(g, '#ffffff', 5, 16, 5, 9);
    R(g, '#cbc3b4', 4, 15, 12, 2);
    R(g, '#593b24', 6, 16, 8, 2);
    E_(g, 6, 12, 4, 4, '#2f7048');
    E_(g, 14, 11, 4, 4, '#367d52');
    E_(g, 10, 8, 5, 5, '#4da16a');
    E_(g, 9, 6, 3, 2, '#75c48f');
    spriteCache[id] = outline(c, '#223326');
  } else if (id === 'mini_tree') {
    [c, g] = mk(24, 34);
    R(g, '#6b4228', 10, 26, 4, 6);
    R(g, '#a64d38', 7, 29, 10, 4);
    R(g, '#285e3f', 4, 21, 16, 6);
    R(g, '#337a52', 6, 14, 12, 8);
    R(g, '#3f9664', 8, 7, 8, 8);
    R(g, '#ffe066', 11, 3, 2, 4);
    R(g, '#ff5e73', 8, 22, 2, 2);
    R(g, '#ffd966', 14, 18, 2, 2);
    R(g, '#73d4ff', 10, 12, 2, 2);
    R(g, '#ff85b3', 13, 23, 2, 2);
    spriteCache[id] = outline(c, '#1c3626');
  } else if (id === 'floor_lamp') {
    [c, g] = mk(18, 34);
    R(g, '#4f3a29', 5, 29, 8, 3);
    R(g, '#6b5039', 8, 12, 2, 18);
    R(g, '#e6b85a', 4, 5, 10, 8);
    R(g, '#f7d883', 5, 4, 8, 6);
    R(g, '#fff5cc', 5, 12, 8, 2);
    spriteCache[id] = outline(c, '#33251a');
  } else if (id === 'dog_bed') {
    [c, g] = mk(32, 18);
    E_(g, 16, 10, 14, 7, '#a85042');
    E_(g, 16, 9, 12, 6, '#e39686');
    E_(g, 16, 9, 9, 4, '#f7d4c8');
    R(g, '#fff2eb', 12, 7, 4, 2);
    spriteCache[id] = outline(c, '#4a241e');
  } else if (id === 'rug_flower') {
    [c, g] = mk(50, 28);
    R(g, '#782632', 2, 2, 46, 24);
    R(g, '#d9c193', 4, 4, 42, 20);
    R(g, '#a83646', 6, 6, 38, 16);
    R(g, '#c44b5b', 10, 9, 30, 10);
    for (let x = 14; x <= 34; x += 10) {
      R(g, '#f5d993', x, 12, 4, 4);
      R(g, '#782632', x + 1, 13, 2, 2);
    }
    spriteCache[id] = outline(c, '#3d151b');
  } else if (id === 'coffee_table') {
    [c, g] = mk(36, 22);
    R(g, '#7a4d2c', 4, 12, 28, 7);
    R(g, '#b88352', 2, 7, 32, 6);
    R(g, '#d4a373', 2, 7, 32, 2);
    R(g, '#5e3a20', 5, 16, 3, 5);
    R(g, '#5e3a20', 28, 16, 3, 5);
    R(g, '#ffffff', 12, 4, 5, 4);
    R(g, '#6b4228', 13, 4, 3, 1);
    R(g, '#ffd98a', 21, 5, 6, 3);
    spriteCache[id] = outline(c, '#3a2214');
  } else if (id === 'bookshelf') {
    [c, g] = mk(36, 36);
    R(g, '#694025', 2, 2, 32, 32);
    const cols = ['#d64d57', '#4b86c2', '#4f9e6b', '#e6b84c', '#8e63ad', '#f0e9dc'];
    for (let row = 0; row < 3; row++) {
      const y = 5 + row * 9;
      R(g, '#3d2414', 4, y, 28, 7);
      for (let x = 5; x < 30; x += 4) {
        R(g, cols[(x + row) % cols.length], x, y + 1, 3, 6);
      }
    }
    spriteCache[id] = outline(c, '#301d11');
  } else if (id === 'wood_chair') {
    [c, g] = mk(16, 26);
    R(g, '#8a4a2c', 2, 1, 2, 16); R(g, '#8a4a2c', 12, 1, 2, 16);
    R(g, '#d69a54', 2, 1, 12, 3); R(g, '#f0c478', 2, 1, 12, 1); R(g, '#b8743c', 4, 6, 8, 2);
    R(g, '#d69a54', 1, 13, 14, 2); R(g, '#f0c478', 1, 13, 14, 1);
    R(g, '#c4475a', 3, 14, 10, 4); R(g, '#e2707c', 3, 14, 10, 1); R(g, '#8f2a48', 3, 17, 10, 1);
    R(g, '#b8743c', 1, 18, 14, 2);
    R(g, '#8a4a2c', 2, 20, 2, 5); R(g, '#5e2e30', 12, 20, 2, 5); R(g, '#8a4a2c', 5, 20, 1, 3); R(g, '#5e2e30', 10, 20, 1, 3);
    spriteCache[id] = outline(c, '#3c1c28');
  } else if (id === 'wardrobe') {
    [c, g] = mk(32, 44);
    R(g, '#e8b468', 1, 1, 30, 3); R(g, '#f8d690', 1, 1, 30, 1);
    R(g, '#a8643a', 2, 4, 28, 36); R(g, '#8a4a2c', 16, 4, 14, 36);
    for (const [x, lit] of [[4, 1], [17, 0]]) {
      R(g, lit ? '#c88448' : '#a8643a', x, 6, 11, 24);
      R(g, lit ? '#e8b468' : '#c88448', x, 6, 11, 1); R(g, '#6e342c', x, 29, 11, 1);
      R(g, lit ? '#b8743c' : '#965434', x + 2, 9, 7, 17);
    }
    R(g, '#ffe08a', 13, 18, 2, 3); R(g, '#e0b050', 17, 18, 2, 3);
    R(g, '#5e2e30', 3, 31, 26, 1); R(g, '#c88448', 4, 32, 24, 6); R(g, '#e8b468', 4, 32, 24, 1); R(g, '#ffe08a', 14, 34, 4, 2);
    R(g, '#6e342c', 3, 40, 4, 3); R(g, '#6e342c', 25, 40, 4, 3);
    spriteCache[id] = outline(c, '#3c1c28');
  } else if (id === 'wood_bed') {
    [c, g] = mk(34, 50);
    R(g, '#a8643a', 1, 1, 32, 10); R(g, '#e8b468', 1, 1, 32, 2); R(g, '#f8d690', 1, 1, 32, 1); R(g, '#8a4a2c', 3, 5, 28, 4);
    R(g, '#8a4a2c', 2, 11, 30, 34);
    R(g, '#f4eee0', 4, 10, 26, 33);
    R(g, '#ffffff', 8, 12, 18, 8); R(g, '#d8d2e0', 8, 18, 18, 2); R(g, '#d8d2e0', 25, 13, 1, 6);
    R(g, '#c4475a', 3, 24, 28, 20); R(g, '#f4eee0', 3, 24, 28, 3); R(g, '#d8d2e0', 3, 26, 28, 1);
    R(g, '#e2707c', 4, 28, 12, 15); R(g, '#8f2a48', 27, 28, 4, 16); R(g, '#8f2a48', 3, 42, 28, 2);
    for (let y = 31; y < 41; y += 6) for (let x = 8; x < 27; x += 8) { R(g, '#f8d690', x, y, 2, 2); }
    R(g, '#a8643a', 1, 44, 32, 5); R(g, '#e8b468', 1, 44, 32, 1); R(g, '#6e342c', 1, 48, 32, 1);
    spriteCache[id] = outline(c, '#3c1c28');
  } else {
    // sofa_cream
    [c, g] = mk(46, 26);
    R(g, '#c9b89f', 2, 4, 42, 18);
    R(g, '#ebe0cf', 2, 4, 42, 5);
    R(g, '#d6c6ae', 0, 8, 6, 15);
    R(g, '#d6c6ae', 40, 8, 6, 15);
    R(g, '#f5ede0', 7, 11, 15, 8);
    R(g, '#f5ede0', 24, 11, 15, 8);
    R(g, '#a8967c', 7, 18, 32, 3);
    R(g, '#d8566a', 9, 9, 7, 7);
    R(g, '#ffd98a', 11, 11, 3, 3);
    spriteCache[id] = outline(c, '#4a3d2e');
  }
  return spriteCache[id];
}

class FurnitureStore {
  constructor() {
    this.data = this.load();
    this.listeners = new Set();
  }
  defaultData() {
    return { owned: {}, placed: [], seq: 1 };
  }
  load() {
    try {
      const raw = JSON.parse(localStorage.getItem(FURN_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return this.defaultData();
      const placed = Array.isArray(raw.placed)
        ? raw.placed
            .filter(p => p && FURN_MAP[p.id] && Number.isFinite(p.x) && Number.isFinite(p.y))
            .map(p => ({ ...p, floor: areaOf(p.floor) }))
        : [];
      return {
        ...raw,
        owned: raw.owned && typeof raw.owned === 'object' ? { ...raw.owned } : {},
        placed,
        seq: Number.isFinite(raw.seq) ? Math.max(1, raw.seq) : placed.length + 1,
      };
    } catch {
      return this.defaultData();
    }
  }
  save() {
    try { localStorage.setItem(FURN_KEY, JSON.stringify(this.data)); } catch { /* bỏ qua */ }
    for (const fn of this.listeners) fn(this.data);
  }
  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  ownedCount(id) { return Math.max(0, this.data.owned[id] || 0); }
  placedCount(id) { return this.data.placed.filter(p => p.id === id).length; }
  placedOn(floor = 1) { return this.data.placed.filter(p => areaOf(p.floor) === floor); }
  availableCount(id) { return Math.max(0, this.ownedCount(id) - this.placedCount(id)); }

  buy(id, Economy) {
    const f = FURN_MAP[id];
    if (!f) return { ok: false, msg: 'Không tìm thấy món nội thất này.' };
    if (Economy.coins < f.price) return { ok: false, msg: `Chưa đủ Xu! Cần ${f.price} Xu để mua ${f.name}.` };
    Economy.data.coins -= f.price;
    Economy.data.spent += f.price;
    Economy.save();
    this.data.owned[id] = this.ownedCount(id) + 1;
    this.save();
    return { ok: true, msg: `Đã mua ${f.name} (−${f.price} Xu)! Đồ đã vào túi, về nhà mở túi (I) để đặt.` };
  }
  place(id, x, y, floor = 1, flip = false, extra = {}) {
    if (!FURN_MAP[id]) return null;
    if (this.availableCount(id) <= 0) return null;
    const item = { uid: this.data.seq++, id, x: Math.round(x), y: Math.round(y), floor: areaOf(floor), flip: !!flip, ...extra };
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
  // thu dọn các khu đã nêu; món đang trồng cây (và kệ đỡ nó) ở lại
  clearAllPlaced(areas = [1, 2]) {
    const planted = new Set(this.data.placed.filter(p => p.crops?.some(Boolean)).flatMap(p => [p.uid, p.on]));
    const keep = this.data.placed.filter(p => !areas.includes(areaOf(p.floor)) || planted.has(p.uid));
    const n = this.data.placed.length - keep.length;
    if (!n) return 0;
    this.data.placed = keep;
    this.save();
    return n;
  }
}

export const Furniture = new FurnitureStore();
