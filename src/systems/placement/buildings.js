// Công trình mua ở xưởng thợ mộc: danh mục, phần đất chiếm và sổ lưu chỗ đã đặt (localStorage).
// Thêm công trình mới: thêm một dòng vào BUILDINGS, tex là tên sheet nhà gỗ (house_*_sheet).
import { readJSON, writeJSON } from '../../core/storage.js';
import { FARM_HOUSES } from '../../maps/farm/farmHousesData.js';
import { LOG_HOUSES } from '../../maps/farm/logHousesData.js';

const KEY = 'trai-cheo-buildings-v1';

// use: việc làm được ở cửa ('home' vào nhà, 'silo' mở kho thóc, 'greenhouse' vào nhà kính); limit: số căn tối đa
export const BUILDINGS = [
  { id: 'mainplus', tex: 'house_mainplus', name: 'Nhà chính nâng cấp', price: 2000, limit: 1, use: 'home', desc: 'Nhà hai tầng có ban công và hai chái. Bước vào cửa là về Nhà Chẻo.' },
  { id: 'barn', tex: 'house_barn', name: 'Chuồng bò', price: 700, desc: 'Nuôi thêm tối đa 5 bò hoặc cừu, có máng cỏ trước cửa.' },
  { id: 'coop', tex: 'house_coop', name: 'Chuồng gà', price: 400, desc: 'Nuôi thêm tối đa 5 gà, có máng thóc và ổ đẻ trước cửa.' },
  { id: 'storage', tex: 'house_storage', name: 'Nhà kho', price: 500, use: 'silo', desc: 'Kho thóc thứ hai: đứng trước cửa bấm E để xem và mua thóc.' },
  { id: 'greenhouse', tex: 'house_greenhouse', name: 'Nhà kính', price: 900, limit: 1, use: 'greenhouse', desc: 'Khung gỗ sáng, vách và mái kính. Bước vào cửa là vào vườn trong nhà.' },
  // nhà có sẵn trên map: gỡ rồi thì mua lại ở đây (unique: còn căn gốc thì chưa bán)
  ...[
    ['home', 'house_home', 'Nhà Chẻo', 1500, 'home', 'Bước vào cửa là về Nhà Chẻo.'],
    ['cafe', 'house_cafe', 'Quán cà phê', 2500, 'cafe', 'Kèm sân hiên, bàn ghế. Bước vào cửa là vào quán.'],
    ['flower', 'house_flower', 'Tiệm Hoa Tươi', 800, 'shop:flower', 'Bán hạt giống hoa.'],
    ['boba', 'house_boba', 'Quán Trà Sữa', 800, 'shop:boba', 'Trà sữa trân châu.'],
    ['bakery', 'house_bakery', 'Tiệm Bánh', 800, 'shop:bakery_shop', 'Bánh mới ra lò.'],
    ['grocery', 'house_grocery', 'Tạp Hoá', 900, 'shop:grocery', 'Hạt lúa, ngô, thóc.'],
    ['market', 'house_market', 'Siêu Thị', 1200, 'shop:market', 'Bán đủ thứ.'],
    ['pharmacy', 'house_pharmacy', 'Nhà Thuốc', 900, 'shop:pharmacy', 'Vitamin cho ngày lạnh.'],
    ['furniture', 'house_furniture', 'Tiệm Nội Thất', 1000, 'shop:furniture', 'Mua nội thất mang về nhà.'],
    ['beer', 'house_row', 'Quán Bia', 1800, 'shop:beer', 'Bia hơi và đồ nhắm.'],
    ['carpenter', 'house_carpenter', 'Xưởng Thợ Mộc', 600, 'build', 'Bước vào cửa là mở cửa hàng nhà.'],
    ['villa_a', 'house_villa_a', 'Biệt thự A', 1200, null, 'Nhà để ngắm.'],
    ['villa_b', 'house_villa_b', 'Biệt thự B', 1200, null, 'Nhà để ngắm.'],
    ['apartment', 'house_apartment', 'Căn hộ', 1500, null, 'Nhà để ngắm.'],
  ].map(([id, tex, name, price, use, desc]) => ({ id, tex, name, price, use, desc, limit: 1, unique: true })),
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
    const raw = readJSON(KEY);
    const placed = (raw?.placed || []).filter(p => p && BUILDING_MAP[p.id] && Number.isInteger(p.tx) && Number.isInteger(p.ty));
    return { placed, seq: Math.max(1, raw?.seq || 1, ...placed.map(p => p.uid + 1)) };
  } catch { return { placed: [], seq: 1 }; }
};

export const BuildingStore = {
  data: read(),
  save() { writeJSON(KEY, this.data); },
  list() { return this.data.placed; },
  count(id) { return this.data.placed.filter(p => p.id === id).length; },
  atLimit(id) { const d = BUILDING_MAP[id]; return !!d.limit && this.count(id) >= d.limit; },
  remove(uid) {
    this.data.placed = this.data.placed.filter(p => p.uid !== uid);
    this.save();
  },
  add(id, tx, ty) {
    const item = { uid: this.data.seq++, id, tx, ty };
    this.data.placed.push(item);
    this.save();
    return item;
  },
};
