// map Kyoto: ảnh và bố cục do assets/codixel_kyoto/export.cjs sinh (không sửa tay JSON)
import layout from '../../../assets/codixel_kyoto/export/kyo_map.json';
import { imageEntries, weatherKeys } from '../../content/houseImages.js';
import { layoutImageKeys, layoutSheets, objectSolids, outdoorMood, paintLayers, TREE_KEYS } from './layoutMap.js';

export const KYO_LAYOUT = layout;
export const [KYOW, KYOH] = layout.size;
// ga tàu: biển gỗ ở đầu đường bờ nam
export const KYOSTATION = { x: 124, y: 666 };
export const KYORAIL = KYOSTATION.y + 24;
export const KYOBOUNDS = { x0: 8, x1: KYOW - 8, y0: 250, y1: KYOH - 6 };

const door = (id, name, x, y, line) => ({ id, name, x, y, line, label: `${name} (E)` });
export const KYODOORS = [
  door('shrine', 'Chính điện', 576, 384, 'Lắc chuông, vỗ tay hai cái rồi cúi đầu. Điều ước đã được gửi đi.'),
  door('kinkaku', 'Gác Vàng', 220, 536, 'Gác vàng soi bóng xuống hồ, lặng như một bức tranh.'),
  door('pagoda', 'Tháp năm tầng', 1046, 356, 'Chuông gió trên mái tháp leng keng theo cơn gió núi.'),
  door('tea', 'Quán trà', 812, 484, 'Một chén matcha và đĩa bánh mochi, mời bạn ngồi nghỉ chân.'),
  door('stage', 'Sân khấu gỗ', 140, 278, 'Đứng dưới hàng cột gỗ, nhìn lên thấy cả sườn núi phủ sương.'),
];

const PEOPLE = [
  { name: 'Maiko Sakura', sprite: 'lang_maiko', x: 626, y: 456, action: 'wave', lines: ['Okoshiyasu, chào mừng đến Kyoto.', 'Hoa anh đào năm nay nở đẹp lắm.'] },
  { name: 'Thầy giữ đền', sprite: 'lang_kannushi', x: 512, y: 396, action: 'chat', lines: ['Qua cổng torii nhớ đi lệch sang bên, giữa là lối của thần.'] },
  { name: 'Vu nữ Yuki', sprite: 'lang_miko', x: 660, y: 396, action: 'walk', speed: 14, path: [[660, 396], [690, 470]], lines: ['Bạn muốn rút một quẻ omikuji không?'] },
  { name: 'Sư thầy', sprite: 'lang_monk', x: 884, y: 494, action: 'chat', lines: ['Đi hết dãy cổng đỏ là tới chân tháp.'] },
  { name: 'Cô Hana', sprite: 'lang_maiko', x: 260, y: 538, action: 'walk', speed: 12, path: [[260, 538], [500, 538]], lines: ['Tôi đi dạo quanh hồ trước giờ luyện múa.'] },
  { name: 'Chú tiểu', sprite: 'lang_monk', x: 320, y: 674, action: 'walk', speed: 18, path: [[320, 674], [760, 674]], lines: ['Sáng nào con cũng quét con đường này.'] },
];
const DOGS = [
  { x: 470, y: 478, model: 0, hat: true, n: 'Mực' },
  { x: 930, y: 690, model: 2, hat: false, n: 'Bơ' },
];

export const kyoPins = () => [
  ...KYODOORS.map(d => ({ x: d.x, y: d.y, label: d.name, color: '#b91c1c' })),
  { x: 576, y: 574, label: 'Cầu đỏ', color: '#9a3412' },
  { x: KYOSTATION.x, y: KYOSTATION.y, label: 'Lối đi tàu', color: '#15803d' },
];

// đồ của kho chung trong bố cục giữ nguyên khoá; cây s38_* đổi theo mùa
export const kyoImages = () => imageEntries([...layoutImageKeys(layout), ...layout.objects.map(o => o.key), ...TREE_KEYS, ...weatherKeys()]
  .filter((k, i, all) => all.indexOf(k) === i));
export const kyoSheets = () => layoutSheets(layout);

const GLOWS = [
  ...layout.objects.filter(o => o.key === 'jps_toro').map(o => ({ x: o.x, y: o.y - 22, r: 22 })),
  ...[[576, 340, 40], [220, 450, 44], [812, 444, 36], [140, 138, 32], [1046, 322, 30]].map(([x, y, r]) => ({ x, y, r })),
].map(g => ({ ...g, c: 1 }));

export function buildKyoto(imageOf) {
  const water = layout.water.map(([x, y, w, h]) => ({ x, y, w, h }));
  return {
    bg: paintLayers(layout, KYOW, KYOH, imageOf), props: [], solids: [...water, ...objectSolids(layout.objects)],
    glows: GLOWS, seats: DOGS, npcs: PEOPLE, ...outdoorMood(),
  };
}
