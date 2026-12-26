// màn Phố cổ Nhật: ảnh và bố cục do assets/codixel_jp_street/export.cjs sinh ra (không sửa tay tệp JSON)
import layout from '../../../assets/codixel_jp_street/export/jps_map.json';
import { imageEntries, weatherKeys } from '../../content/houseImages.js';
import { layoutGlows, layoutImageKeys, layoutSheets, objectSolids, outdoorMood, paintLayers } from './layoutMap.js';

export const JP_LAYOUT = layout;
export const [JPW, JPH] = layout.size;
// phố nằm giữa thế giới rộng: toạ độ trong phố (người, chỗ đến) cộng thêm gốc này
const [OX, OY] = layout.origin;
const at = (x, y) => ({ x: x + OX, y: y + OY });
// đoạn đường đá phía nam phố: chỗ đến và chỗ gọi tàu đi
export const JPSTATION = at(250, 336);
export const JPRAIL = JPSTATION.y + 24;
export const JPBOUNDS = { x0: 8, x1: JPW - 8, y0: 44, y1: JPH - 6 };

// chỗ mua hàng nằm ngay trước cửa nhà
const front = (key, dy) => { const [x, y, w] = layout.objects.find(o => o.key === key).door; return { x: x + w / 2, y: y + dy }; };
export const JPSHOPS = [
  { id: 'soba', ...front('jps_house_soba', 8), label: 'Quán soba (E)' },
  { id: 'tea', ...front('jps_house_tea', 14), label: 'Quán trà (E)' },
  { id: 'goods', ...front('jps_house_shop', 8), label: 'Tiệm tạp hoá (E)' },
];

// người trong phố. Chủ quán đứng lệch cửa: đứng ở cửa bấm E là mua, đứng cạnh họ bấm E là nói chuyện
const FOLK = [
  { name: 'Chú Kenji', sprite: 'chef', x: 122, y: 262, action: 'brew', lines: ['Soba lạnh sáng nay mới cắt. Ra cửa bấm E gọi một khay nhé!', 'Ống tre bên kia cứ sáu giây lại gõ một tiếng, chú nghe là biết nước còn chảy.'] },
  { name: 'Cô Hana', sprite: 'lang_barista', x: 436, y: 244, action: 'sip', lines: ['Mời ngồi ghế đỏ dưới dù uống chén matcha cho ấm.', 'Lá phong rơi vào chén là điềm lành đấy.'] },
  { name: 'Bà Ume', sprite: 'elder', x: 418, y: 375, action: 'wave', lines: ['Gạo, sữa, mật ong, bà có đủ cả.', 'Máy bán nước đầu ngõ hay nuốt xu lắm, cứ vào tiệm của bà cho chắc.'] },
  { name: 'Miko Sakura', sprite: 'miko', x: 322, y: 101, action: 'wave', lines: ['Qua cổng torii thì nhớ đi nép sang một bên, lối giữa dành cho thần.', 'Miếu nhỏ thôi nhưng cầu bình an linh lắm.'] },
  { name: 'Hoạ sĩ Aoi', sprite: 'artist', x: 222, y: 166, action: 'chat', lines: ['Chiều xuống là cổng torii đỏ nhất, mình phải vẽ cho kịp.'] },
  { name: 'Nhạc công Ren', sprite: 'musician', x: 170, y: 368, action: 'music', lines: ['Đàn trước quán trọ, khách nghe xong ngủ ngon hơn hẳn.', 'Đêm xuống đèn lồng sáng lên, phố này đẹp nhất.'] },
  { name: 'Bé Mei', sprite: 'shopper_girl', x: 200, y: 190, action: 'walk', speed: 22, path: [[200, 190], [322, 190]], lines: ['Em đang đếm lá đỏ, được hai mươi ba cái rồi!'] },
  { name: 'Bác Sato', sprite: 'postman', x: 460, y: 254, action: 'walk', speed: 14, path: [[460, 254], [306, 254]], lines: ['Còn lá thư cho quán trà, bác đưa nốt rồi mới nghỉ.'] },
];
const PEOPLE = FOLK.map(n => ({ ...n, ...at(n.x, n.y), ...(n.path ? { path: n.path.map(([x, y]) => [x + OX, y + OY]) } : {}) }));

const HOUSE_NAMES = { jps_house_soba: 'Quán soba', jps_house_tea: 'Quán trà', jps_house_inn: 'Nhà trọ', jps_house_shop: 'Tiệm tạp hoá', jps_house_kura: 'Nhà kho trắng' };
export const jpPins = () => [
  { ...at(260, 100), label: 'Cổng torii & miếu nhỏ', color: '#991b1b' },
  ...layout.objects.filter(o => o.door).map(o => ({ x: o.door[0] + o.door[2] / 2, y: o.door[1], label: HOUSE_NAMES[o.key], color: '#b45309' })),
  { x: JPSTATION.x, y: JPSTATION.y, label: 'Lối đi tàu', color: '#1d4ed8' },
];

// gói ảnh của map: tái sử dụng bụi cây mùa thu của Trại Chẻo thay cho 19 ảnh jps_shrub_*
export const JP_REUSED_BUSHES = ['cx_bush_autumn_0', 'cx_bush_autumn_1'];
export const jpImages = () => imageEntries([
  ...layoutImageKeys(layout).filter(k => !/^jps_shrub_/.test(k)),
  ...JP_REUSED_BUSHES,
  ...weatherKeys(),
]);
export const jpSheets = () => layoutSheets(layout);

// imageOf(khóa) trả ảnh đã nạp; vật, đèn và hoạt ảnh do cảnh tự đặt
export function buildJapanStreet(imageOf) {
  // bụi và luống trà đi xuyên qua được, như bụi ngoài trại
  const solids = objectSolids(layout.objects.filter(o => !/^jps_(shrub_|tea$)/.test(o.key)));
  return {
    bg: paintLayers(layout, JPW, JPH, imageOf), props: [], solids,
    glows: layoutGlows(layout), seats: [], npcs: PEOPLE, ...outdoorMood(),
  };
}
