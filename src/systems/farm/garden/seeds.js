// Nông trại: bảng giống cây và thời gian lớn.
import { gameNow } from '../../../core/data.js';

export const SEEDS = [
  {
    kind: 'wheat', name: 'Lúa mì vàng', desc: 'Thu hoạch cho +3 Thóc vào kho • Chín sau 1 ngày', grain: 3, price: 6, grow: [0.5, 1],
    plantRects: [[0, 352, 32, 30], [32, 352, 32, 30], [64, 352, 32, 30]],
  },
  {
    kind: 'radish', name: 'Củ cải đỏ', desc: 'Củ nhỏ giòn chín nhanh • Chín sau 1 ngày', price: 8, grow: [0.5, 1],
    plantRects: [[144, 400, 16, 32], [160, 400, 16, 32], [176, 400, 16, 32]],
    iconRect: [272, 192, 16, 16],
  },
  {
    kind: 'onion', name: 'Hành tây', desc: 'Củ vàng thơm nức • Chín sau 1 ngày', price: 9, grow: [0.5, 1],
    plantRects: [[144, 368, 16, 32], [160, 368, 16, 32], [176, 368, 16, 32]],
    iconRect: [48, 208, 16, 16],
  },
  {
    kind: 'mushroom', name: 'Nấm nâu', desc: 'Nấm rừng thơm béo • Chín sau 1 ngày', price: 10, grow: [0.5, 1],
    plantRects: [[224, 368, 16, 32], [240, 368, 16, 32], [256, 368, 16, 32]],
    iconRect: [144, 208, 16, 16],
  },
  {
    kind: 'white_mushroom', name: 'Nấm trắng', desc: 'Nấm nút trắng giòn ngọt • Chín sau 1 ngày', price: 11, grow: [0.5, 1],
    plantRects: [[224, 400, 16, 32], [240, 400, 16, 32], [256, 400, 16, 32]],
    iconRect: [192, 192, 16, 16],
  },
  {
    kind: 'cauliflower', name: 'Súp lơ trắng', desc: 'Bông trắng xốp bổ dưỡng • Chín sau 2 ngày', price: 12, grow: [1, 2],
    plantRects: [[0, 128, 32, 32], [32, 128, 32, 32], [64, 128, 32, 32]],
    iconRect: [0, 192, 16, 16],
  },
  {
    kind: 'broccoli', name: 'Bông cải xanh', desc: 'Xanh mướt mát mắt • Chín sau 2 ngày', price: 13, grow: [1, 2],
    plantRects: [[0, 208, 32, 32], [32, 208, 32, 32], [64, 208, 32, 32]],
    iconRect: [48, 192, 16, 16],
  },
  {
    kind: 'pea', name: 'Đậu hà lan', desc: 'Quả đậu xanh non ngọt • Chín sau 2 ngày', price: 13, grow: [1, 2],
    plantRects: [[0, 164, 32, 44], [32, 164, 32, 44], [64, 164, 32, 44]],
    iconRect: [0, 208, 16, 16],
  },
  {
    kind: 'chili', name: 'Ớt đỏ', desc: 'Trái đỏ cay nồng sai quả • Chín sau 2 ngày', price: 14, grow: [1, 2],
    plantRects: [[0, 96, 32, 32], [32, 96, 32, 32], [64, 96, 32, 32]],
    iconRect: [192, 158, 16, 16],
  },
  {
    kind: 'cucumber_vine', name: 'Dưa leo giàn', desc: 'Giàn leo xanh mát nhiều trái • Chín sau 2 ngày', price: 15, grow: [1, 2],
    plantRects: [[0, 48, 32, 48], [32, 48, 32, 48], [64, 48, 32, 48]],
    iconRect: [240, 144, 16, 16],
  },
  {
    kind: 'zucchini', name: 'Bí xanh', desc: 'Trái dài giòn ngọt • Chín sau 3 ngày', price: 16, grow: [1.5, 3],
    plantRects: [[0, 236, 32, 36], [32, 236, 32, 36], [64, 236, 32, 36]],
    iconRect: [96, 208, 16, 16],
  },
  {
    kind: 'grape', name: 'Nho tím', desc: 'Chùm nho tím mọng bán được giá • Chín sau 3 ngày', price: 18, grow: [1.5, 3],
    plantRects: [[0, 0, 32, 48], [32, 0, 32, 48], [64, 0, 32, 48]],
    iconRect: [240, 204, 16, 20],
  },
  {
    kind: 'melon', name: 'Dưa vàng', desc: 'Trái vàng thơm lịm mùa hè • Chín sau 3 ngày', price: 20, grow: [1.5, 3],
    plantRects: [[0, 280, 32, 40], [32, 280, 32, 40], [64, 280, 32, 40]],
    iconRect: [64, 164, 20, 20],
  },
  {
    kind: 'pineapple', name: 'Dứa (Thơm)', desc: 'Trái nhiệt đới quý giá cao • Chín sau 3 ngày', price: 22, grow: [1.5, 3],
    plantRects: [[0, 320, 32, 32], [32, 320, 32, 32], [64, 320, 32, 32]],
    iconRect: [240, 160, 16, 28],
  },
  {
    kind: 'sunflower', name: 'Hoa hướng dương', desc: 'Hoa cao vàng rực như mặt trời • Chín sau 2 ngày', price: 14, grow: [1, 2],
    plantRects: [[0, 392, 32, 40], [32, 392, 32, 40], [64, 392, 32, 40]],
  },
  // 5 cây ăn quả thân gỗ to (đủ 3 giai đoạn lớn trong Plants.png + quả rời trong Supplies.png)
  {
    kind: 'plum_tree', name: 'Cây mận tím', desc: 'Cây gỗ sai quả mận tím • Chín sau 4 ngày', price: 35, grow: [2, 4], isTree: true,
    plantRects: [[134, 54, 17, 20], [202, 29, 38, 51], [325, 14, 52, 66]],
    iconRect: [192, 208, 16, 16],
  },
  {
    kind: 'lemon_tree', name: 'Cây chanh vàng', desc: 'Cây chanh vàng thơm mát • Chín sau 4 ngày', price: 38, grow: [2, 4], isTree: true,
    plantRects: [[135, 119, 14, 20], [204, 96, 35, 47], [328, 82, 48, 62]],
    iconRect: [240, 128, 16, 16],
  },
  {
    kind: 'apple_tree', name: 'Cây táo đỏ', desc: 'Cây táo đỏ giòn ngọt • Chín sau 4 ngày', price: 42, grow: [2, 4], isTree: true,
    plantRects: [[135, 180, 14, 22], [204, 162, 38, 44], [327, 149, 48, 59]],
    iconRect: [192, 142, 16, 16],
  },
  {
    kind: 'banana_tree', name: 'Cây chuối', desc: 'Buồng chuối vàng trĩu quả • Chín sau 5 ngày', price: 45, grow: [2.5, 5], isTree: true,
    plantRects: [[135, 263, 16, 20], [207, 236, 31, 49], [327, 219, 50, 69]],
    iconRect: [0, 172, 16, 20],
  },
  {
    kind: 'coconut_tree', name: 'Cây dừa', desc: 'Cây dừa nhiệt đới quý • Chín sau 5 ngày', price: 50, grow: [2.5, 5], isTree: true,
    plantRects: [[135, 341, 15, 21], [207, 319, 33, 48], [324, 298, 53, 70]],
    iconRect: [192, 174, 16, 16],
  },
];

// Ánh xạ các loại hạt cũ đã lưu trong localStorage sang bộ cây mới
const LEGACY_KIND = {
  rice: 'wheat', corn: 'wheat',
  carrot: 'radish', potato: 'onion', beet: 'radish',
  cabbage: 'broccoli', pepper: 'chili', eggplant: 'grape', tomato: 'chili',
  strawberry: 'grape', watermelon: 'melon', pumpkin: 'melon', coffee: 'grape',
  daisy: 'sunflower', cosmos: 'sunflower', daffodil: 'sunflower', pansy: 'sunflower',
  poppy: 'sunflower', tulip: 'sunflower', lavender: 'sunflower', lotv: 'sunflower',
  lily: 'sunflower', rose: 'sunflower', orchid: 'sunflower', sun: 'sunflower',
};

const SEED_MAP = Object.fromEntries(SEEDS.map(s => [s.kind, s]));

export const resolveSeed = kind => SEED_MAP[kind] || SEED_MAP[LEGACY_KIND[kind]] || null;

// mốc thời gian (ms) mặc định kể từ lúc được tưới nước: thành cây non rồi chín
export const GROW = [.5, 1];      // [ngày lên cây non, ngày chín]

export const growFor = kind => {
  const s = resolveSeed(kind);
  return (s && s.grow) ? s.grow : GROW;
};

// tuổi cây tính bằng ngày game. Mốc 0 (cây bày sẵn) và mốc mili giây của bản lưu cũ: coi như đã lâu
export const cropAge = at => (at > 0 && at < 1e6 ? gameNow() - at : 99);
export const leftText = days => (days > 1 ? `${Math.ceil(days)} ngày` : `${Math.max(1, Math.ceil(days * 24))} giờ`);
