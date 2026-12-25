// map Phố Golden Palace (Hà Nội): ảnh và bố cục do assets/codixel_hn_street/export.cjs sinh (không sửa tay JSON)
import layout from '../../assets/codixel_hn_street/export/hns_map.json';
import { imageEntries, weatherKeys } from '../content/houseImages.js';
import { layoutGlows, objectSolids, outdoorMood, paintLayers } from './layoutMap.js';

export const HN_LAYOUT = layout;
export const [HNW, HNH] = layout.size;
// chỗ đến và chỗ gọi tàu đi: cạnh trạm xe trên vỉa hè phía nam (lệch sang phải để mái trạm không che người)
export const HNSTATION = { x: 334, y: 668 };
export const HNRAIL = HNSTATION.y + 24;
export const HNBOUNDS = { x0: 8, x1: HNW - 8, y0: 136, y1: HNH - 6 };

// cửa tầng trệt: sảnh giữa lên Văn phòng; các cửa hàng mở sau, hiện bấm E chỉ nghe một câu
export const HNDOORS = layout.doors.map(d => ({ id: d.id, name: d.label, line: d.line, x: d.x + d.w / 2, y: d.y + 8, label: `${d.label} (E)` }));

// người trong phố. Đứng lệch cửa để bấm E ở cửa không trúng người
const PEOPLE = [
  { name: 'Bác bảo vệ', sprite: 'shopper_office', x: 544, y: 464, action: 'wave', lines: ['Xe máy để bên trái, ô tô bên phải cháu nhé.', 'Đi làm thì vào sảnh giữa, thang máy lên văn phòng nhé.'] },
  { name: 'Cô bán bánh mì', sprite: 'lang_baker', x: 897, y: 506, action: 'brew', lines: ['Bánh mì pa tê trứng nóng giòn đây!', 'Bên công trường ăn của cô mỗi sáng đấy.'] },
  { name: 'Bà trà đá', sprite: 'elder', x: 580, y: 683, action: 'sip', lines: ['Ngồi xuống uống cốc trà đá cho mát đã cháu.', 'Đường này trước toàn ruộng, giờ cao tầng hết rồi.'] },
  { name: 'Chú thợ xây', sprite: 'lang_carpenter', x: 1064, y: 492, action: 'chat', lines: ['Đang đổ sàn tầng sáu, đứng xa cần cẩu ra nhé!', 'Qua rào là phải đội mũ, chú không cho vào đâu.'] },
  { name: 'Cô hàng hoa', sprite: 'florist', x: 730, y: 462, action: 'wave', lines: ['Hoa cúc mới về, mua một bó cắm cho thơm nhà.'] },
  { name: 'Anh đưa thư', sprite: 'postman', x: 250, y: 498, action: 'walk', speed: 18, path: [[250, 498], [760, 498]], lines: ['Bưu phẩm cho cư dân tầng hai mươi, thang máy lại đông.'] },
  { name: 'Bạn học sinh', sprite: 'student', x: 90, y: 668, action: 'walk', speed: 22, path: [[90, 668], [470, 668]], lines: ['Tan học là em ra trạm chờ xe buýt.'] },
];
// hai bé Chẻo ngồi chơi ở quán trà đá và sân trước
const DOGS = [
  { x: 514, y: 690, model: 0, hat: true, n: 'Mực' },
  { x: 638, y: 450, model: 2, hat: false, n: 'Bơ' },
];

export const hnPins = () => [
  { x: 576, y: 380, label: 'Golden Palace: Văn phòng', color: '#b45309' },
  ...HNDOORS.filter(d => d.id !== 'lobby').map(d => ({ x: d.x, y: d.y, label: d.name, color: '#1d4ed8' })),
  { x: 1020, y: 470, label: 'Công trường', color: '#991b1b' },
  { x: HNSTATION.x, y: HNSTATION.y, label: 'Lối đi tàu', color: '#15803d' },
];

// cây vỉa hè là cây bốn mùa của trại; đèn, ghế, bụi cũng dùng lại ảnh có sẵn
export const hnTreeKey = (season, kind) => `s38_${season}_${kind}`;
const TREE_KEYS = ['spring', 'summer', 'autumn', 'winter'].flatMap(s => [1, 2].map(k => hnTreeKey(s, k)));
const REUSED = ['kr_lamp', 'bench_wood', 'cp_bush_1', ...TREE_KEYS];
export const hnImages = () => imageEntries([...Object.keys(layout.images), ...REUSED, ...weatherKeys()]);

// imageOf(khóa) trả ảnh đã nạp; vật, đèn và người do cảnh tự đặt
export function buildHanoiStreet(imageOf) {
  return {
    bg: paintLayers(layout, HNW, HNH, imageOf), props: [], solids: objectSolids(layout.objects),
    glows: layoutGlows(layout), seats: DOGS, npcs: PEOPLE, ...outdoorMood(),
  };
}
