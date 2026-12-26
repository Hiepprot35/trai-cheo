// màn Chợ làng: quầy và bố cục do assets/codixel_market/wide/export.cjs sinh ra (không sửa tay tệp JSON).
// Cỏ, đường, ao vẽ bằng đúng bộ vẽ đất của trại Chẻo, đổi theo mùa.
import layout from '../../../assets/codixel_market/wide/export/mktw_map.json';
import { G } from '../../core/data.js';
import { makeTerrain, SEASON_PAL } from '../farm/terrain.js';
import { imageEntries, weatherKeys } from '../../content/houseImages.js';
import { layoutImageKeys, layoutSheets, outdoorMood } from './layoutMap.js';

export const MARKET_LAYOUT = layout;
export const [MKW, MKH] = layout.size;
export const MKSTATION = { x: 576, y: 660 };
export const MKRAIL = MKSTATION.y + 24;
export const MKBOUNDS = { x0: 8, x1: MKW - 8, y0: 44, y1: MKH - 6 };

// quầy: [x giữa, đáy quầy, người bán, tên, câu nói]
const STALLS = [
  [392, 292, 'farmer', 'Cô Rau', 'Rau củ mới hái sáng nay, bí đỏ còn nguyên cuống đây.', 'Bao hạt giống đầu sạp gieo lên đều lắm.'],
  [576, 278, 'lang_baker', 'Chị Bánh', 'Bánh vừa ra lò, ấm cà phê cũng đang sôi.', 'Mùi bánh bay tới tận suối đấy.'],
  [760, 296, 'shopper_uncle', 'Bác Chài', 'Cá ướp đá từ tờ mờ sáng, còn tươi nguyên.', 'Cua trong chậu kẹp đau lắm, đừng thò tay.'],
  [372, 480, 'florist', 'Cô Hoa', 'Hoa cắt sáng nay, cắm được cả tuần.', 'Thảo dược treo trên mái là để pha trà đó.'],
  [780, 472, 'elder', 'Bà Vải', 'Vải nhuộm tay, mỗi cuộn một màu.', 'Đèn lồng bà tự dán, tối thắp lên đẹp lắm.'],
];

const person = (name, sprite, x, y, lines, extra = {}) => ({ name, sprite, x, y, action: 'wave', lines, ...extra });
const walk = (name, sprite, path, speed, line) => person(name, sprite, path[0][0], path[0][1], [line], { action: 'walk', speed, path });
const people = () => [
  ...STALLS.map(([x, base, sprite, name, ...lines]) => person(name, sprite, x, base - 15, lines)),
  person('Ông Đi Chợ', 'lang_elder', 414, 322, ['Ông đi chợ từ hồi quảng trường còn là bãi cỏ.'], { action: 'chat' }),
  person('Chị Y Tá', 'hrm', 738, 326, ['Mua cá về nấu canh, tẩm bổ cho cả nhà.']),
  person('Bé Na', 'shopper_girl', 546, 462, ['Nước đài phun mát quá trời!']),
  person('Hoạ sĩ', 'artist', 398, 512, ['Sạp hoa lên tranh là đẹp nhất.'], { action: 'chat' }),
  person('Anh Chăn Nuôi', 'npc_livestock_seller', 298, 420, ['Thức ăn gia súc hôm nay về đủ rồi.']),
  walk('Bác Đưa Thư', 'postman', [[430, 342], [722, 342]], 20, 'Thư cho chị Bánh đây, mà mùi bánh làm bác quên đường.'),
  walk('Bé Bin', 'hoodie', [[478, 360], [674, 360], [674, 468], [478, 468]], 26, 'Em chạy được một vòng đài phun rồi!'),
  walk('Lữ Khách', 'lead', [[40, 410], [462, 410], [462, 350], [462, 410]], 22, 'Qua cầu gỗ là thấy mùi chợ ngay.'),
  walk('Cô Thủ Thư', 'frenchLady', [[576, 640], [576, 512]], 16, 'Cô ghé xem bảng tin có gì mới.'),
  walk('Cậu Sinh Viên', 'girlBlue', [[1100, 410], [884, 410]], 20, 'Đi đường đông vào chợ là gần nhất.'),
  walk('Trưởng Làng', 'chairman', [[448, 530], [704, 530]], 14, 'Chợ đông thì làng vui.'),
];

export const mkPins = () => [
  ...STALLS.map(([x, base, , name]) => ({ x, y: base - 20, label: name, color: '#b45309' })),
  { x: 322, y: 380, label: 'Tiệm gia súc', color: '#7a4a2a' },
  { x: 576, y: 404, label: 'Đài phun nước', color: '#2563eb' },
  { x: MKSTATION.x, y: MKSTATION.y, label: 'Lối đi tàu', color: '#1d4ed8' },
  { x: 24, y: 408, label: 'Đường về trại Chẻo', color: '#15803d' },
];

// ảnh của game đổi theo mùa: tên trong bố cục -> khoá trong HOUSES
export const gameKey = (name, season) => name.replace(/^cx_(tree|bush|flower)_(\d)$/, `cx_$1_${season}_$2`);

// ---------- va chạm ----------
const box = (x, y, w, h) => ({ x, y, w, h });
function footprint({ name, x, y, w }) {
  if (/^(tree_|cx_tree)/.test(name)) return box(x - 6, y - 8, 12, 8);
  if (name.startsWith('house_')) return box(x - w / 2 + 4, y - 44, w - 8, 44);
  if (/^(cp_rock|prop_stump)/.test(name)) return box(x - w / 2 + 3, y - 9, w - 6, 9);   // đá, gốc cây: vướng như ở trại
  if (name.startsWith('cx_lamp')) return box(x - 3, y - 5, 6, 5);
  if (name === 'prop_livestock_stall') return box(x - w / 2, y - 34, w, 34);
  if (/^(bench|ff_crate|ff_sacks|ff_firewood|ff_fence|cp_well|cp_scarecrow|prop_flower_cart|prop_trough|prop_signpost|prop_mailbox)/.test(name)) return box(x - w / 2, y - 8, w, 8);
  return null;
}
const FIXED = [
  ...STALLS.map(([x, base]) => box(x - 40, base - 40, 80, 40)),
  box(546, 394, 60, 28),                                   // đài phun
  box(494, 550, 32, 12), box(532, 558, 8, 8), box(608, 558, 8, 8),   // bảng tin, hai cột cổng
  ...[[476, 272], [668, 274], [292, 476], [296, 540], [313, 548], [668, 556], [868, 380]].map(([x, y]) => box(x - 8, y - 10, 16, 10)),
  box(808, 536, 56, 12),                                   // xe đẩy
];

let terrain = null;
function land() {
  if (terrain) return terrain;
  const path = layout.path.map(r => Uint8Array.from(r, Number));
  return (terrain = makeTerrain({ W: MKW, H: MKH, MW: MKW / 16, MH: MKH / 16, path, ponds: layout.ponds }));
}

// nước chặn đi: gộp các ô liền nhau trên một hàng
function waterSolids() {
  const out = [];
  land().pondCover.forEach((row, ty) => {
    for (let tx = 0, from = -1; tx <= row.length; tx++) {
      if (tx < row.length && row[tx] > 0.35) { if (from < 0) from = tx; }
      else if (from >= 0) { out.push(box(from * 16, ty * 16, (tx - from) * 16, 16)); from = -1; }
    }
  });
  return out;
}

// vẽ lại nền theo mùa vào canvas đã có
export function paintMarket(canvas, season, imageOf) {
  const g = canvas.getContext('2d');
  g.drawImage(land().paint(SEASON_PAL[season] || SEASON_PAL.summer, season), 0, 0);
  g.drawImage(imageOf('mktw_shadows'), 0, 0);
}

export function buildMarket(imageOf) {
  const [bg] = mk(MKW, MKH);
  paintMarket(bg, G.season, imageOf);
  const solids = [...layout.props.map(footprint).filter(Boolean), ...FIXED, ...waterSolids()];
  const glows = layout.props.filter(p => p.name.startsWith('cx_lamp')).map(p => ({ x: p.x, y: p.y - p.h + 10, r: 34, c: 0 }));
  return { bg, props: [], solids, glows, seats: [], npcs: people(), ...outdoorMood() };
}

// ---------- gói ảnh ----------
const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
const gameKeys = () => {
  const names = new Set(layout.props.map(p => p.name));
  return [...new Set([...names].flatMap(n => [...SEASONS.map(s => gameKey(n, s)), ...(n.startsWith('house_') ? [`${n}_sheet`] : [])]))];
};
export const marketImages = () => imageEntries([...layoutImageKeys(layout), ...gameKeys(), ...weatherKeys()]);
export const marketSheets = () => layoutSheets(layout);
