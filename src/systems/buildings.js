// Công trình mua ở xưởng thợ mộc: danh mục, phần đất chiếm và sổ lưu chỗ đã đặt (localStorage).
// Thêm công trình mới: thêm một dòng vào BUILDINGS, tex là tên sheet nhà gỗ (house_*_sheet).
import { FARM_HOUSES } from '../maps/farmHousesData.js';
import { LOG_HOUSES } from '../maps/logHousesData.js';

const KEY = 'trai-cheo-buildings-v1';

// use: việc làm được ở cửa ('home' vào nhà, 'silo' mở kho thóc, 'greenhouse' vào nhà kính); limit: số căn tối đa
export const BUILDINGS = [
  { id: 'mainplus', tex: 'house_mainplus', name: 'Nhà chính nâng cấp', price: 2000, limit: 1, use: 'home', desc: 'Nhà hai tầng có ban công và hai chái. Bước vào cửa là về Nhà Chẻo.' },
  { id: 'barn', tex: 'house_barn', name: 'Chuồng bò', price: 700, desc: 'Nuôi thêm tối đa 5 bò hoặc cừu, có máng cỏ trước cửa.' },
  { id: 'coop', tex: 'house_coop', name: 'Chuồng gà', price: 400, desc: 'Nuôi thêm tối đa 5 gà, có máng thóc và ổ đẻ trước cửa.' },
  { id: 'storage', tex: 'house_storage', name: 'Nhà kho', price: 500, use: 'silo', desc: 'Kho thóc thứ hai: đứng trước cửa bấm E để xem và mua thóc.' },
  { id: 'greenhouse', tex: 'house_greenhouse', name: 'Nhà kính', price: 900, limit: 1, use: 'greenhouse', desc: 'Khung gỗ sáng, vách và mái kính. Bước vào cửa là vào vườn trong nhà.' },
];
export const BUILDING_MAP = Object.fromEntries(BUILDINGS.map(b => [b.id, b]));

const T = 16;
export const FOOT_ROWS = 2;
export const houseData = tex => FARM_HOUSES[tex] || LOG_HOUSES[tex];
export const footCols = tex => Math.ceil(houseData(tex).bodyW / T);

// (tx, ty) là ô trên-trái của móng; trả về chân ảnh, hộp chặn và đáy cửa
export function buildingRect(tex, tx, ty) {
  const cols = footCols(tex), bottom = (ty + FOOT_ROWS) * T;
  return {
    cols, cx: tx * T + cols * T / 2, sy: bottom + 1, base: bottom - 2,
    solid: { x: tx * T + 2, y: ty * T + 4, w: cols * T - 4, h: FOOT_ROWS * T - 6 },
  };
}

const read = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    const placed = (raw?.placed || []).filter(p => p && BUILDING_MAP[p.id] && Number.isInteger(p.tx) && Number.isInteger(p.ty));
    return { placed, seq: Math.max(1, raw?.seq || 1, ...placed.map(p => p.uid + 1)) };
  } catch { return { placed: [], seq: 1 }; }
};

export const BuildingStore = {
  data: read(),
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch { /* bỏ qua */ } },
  list() { return this.data.placed; },
  count(id) { return this.data.placed.filter(p => p.id === id).length; },
  atLimit(id) { const d = BUILDING_MAP[id]; return !!d.limit && this.count(id) >= d.limit; },
  add(id, tx, ty) {
    const item = { uid: this.data.seq++, id, tx, ty };
    this.data.placed.push(item);
    this.save();
    return item;
  },
};
