// map Phố London: ảnh và bố cục do assets/codixel_london/export.cjs sinh (không sửa tay JSON)
import layout from '../../../assets/codixel_london/export/ldn_map.json';
import { G } from '../../core/data.js';
import { imageEntries, weatherKeys } from '../../content/houseImages.js';
import { WeatherPresets } from '../../systems/weather/weather.js';
import { objectSolids, outdoorMood, paintLayers, TREE_KEYS } from './layoutMap.js';

export const LDN_LAYOUT = layout;
export const [LDNW, LDNH] = layout.size;
// ga tàu là cửa Underground trên vỉa hè phía bắc
export const LDNSTATION = { x: 850, y: 424 };
export const LDNRAIL = LDNSTATION.y + 24;
export const LDNBOUNDS = { x0: 8, x1: LDNW - 8, y0: 182, y1: LDNH - 6 };

const door = (id, name, x, y, line) => ({ id, name, x, y, line, label: `${name} (E)` });
export const LDNDOORS = [
  door('bigben', 'Tháp Big Ben', 68, 420, 'Boong... boong... Big Ben điểm giờ, cả phố ngẩng lên nhìn.'),
  door('parliament', 'Toà Quốc hội', 232, 418, 'Các nghị sĩ đang tranh luận bên trong, khách tham quan quay lại sau nhé.'),
  door('pub', 'Quán The Fox and Hound', 698, 420, 'Quán ấm sực mùi bánh nướng. Chủ quán hẹn tối nay mới mở.'),
  door('tea', 'Sạp trà', 196, 700, 'Một tách trà sữa nóng giữa trời mưa, đúng điệu London.'),
  door('chips', 'Fish and Chips', 740, 704, 'Cá chiên giòn với khoai tây, rắc thêm chút giấm nhé!'),
];

// người trong phố. Đứng lệch cửa để bấm E ở cửa không trúng người
const PEOPLE = [
  { name: 'Quý ông mũ đen', sprite: 'chairman', x: 60, y: 456, action: 'walk', speed: 18, path: [[60, 456], [620, 456]], lines: ['Thời tiết hôm nay thật đáng bàn, phải không?', 'Ra đường ở London thì đừng quên ô.'] },
  { name: 'Cô du khách', sprite: 'shopper_tourist', x: 150, y: 436, action: 'wave', lines: ['Chụp giúp tôi một tấm với Big Ben nhé!'] },
  { name: 'Anh đưa thư', sprite: 'postman', x: 860, y: 584, action: 'walk', speed: 20, path: [[860, 584], [280, 584]], lines: ['Thư bỏ hòm đỏ, chiều nay tôi gom.'] },
  { name: 'Cô bán hoa', sprite: 'florist', x: 334, y: 656, action: 'wave', lines: ['Hoa hồng Anh mới cắt sáng nay đây!'] },
  { name: 'Nghệ sĩ đường phố', sprite: 'musician', x: 574, y: 640, action: 'music', lines: ['Một bản nhạc cho ngày mưa nhé.'] },
  { name: 'Bé đi học', sprite: 'student', x: 90, y: 676, action: 'walk', speed: 22, path: [[90, 676], [430, 676]], lines: ['Em đi xe buýt hai tầng, ngồi tầng trên thích lắm!'] },
  { name: 'Bà cụ', sprite: 'shopper_grandma', x: 596, y: 440, action: 'sip', lines: ['Bồ câu ở đây dạn người lắm cháu ạ.'] },
  { name: 'Lính gác', sprite: 'lang_guard', x: 478, y: 656, action: 'chat', lines: ['...', 'Đang gác, xin đừng làm tôi cười.'] },
  { name: 'Lính gác', sprite: 'lang_guard', x: 674, y: 666, action: 'chat', lines: ['Cổng công viên mở cả ngày.'] },
  { name: 'Bác lái taxi', sprite: 'shopper_uncle', x: 640, y: 582, action: 'chat', lines: ['Nhìn bên phải trước khi qua đường nhé, ở đây xe chạy bên trái.'] },
];
const DOGS = [
  { x: 380, y: 690, model: 0, hat: true, n: 'Mực' },
  { x: 610, y: 442, model: 2, hat: false, n: 'Bơ' },
];

export const ldnPins = () => [
  ...LDNDOORS.map(d => ({ x: d.x, y: d.y, label: d.name, color: '#1d4ed8' })),
  { x: 1025, y: 515, label: 'Tower Bridge', color: '#991b1b' },
  { x: LDNSTATION.x, y: LDNSTATION.y, label: 'Ga Underground', color: '#15803d' },
];

export const londonImages = () => imageEntries([...Object.keys(layout.images), 'bench_wood', ...TREE_KEYS, ...weatherKeys()]);

// quầng đèn: đèn đường, cửa sổ quán, mặt đồng hồ, cửa ga, sạp
const GLOWS = [
  ...layout.objects.filter(o => o.key.startsWith('ldn_gas_lamp')).map(o => ({ x: o.x, y: o.y - 42, r: 30 })),
  ...[[668, 392, 30], [728, 392, 30], [68, 187, 30], [850, 395, 30], [196, 668, 22], [290, 628, 26], [740, 670, 30]]
    .map(([x, y, r]) => ({ x, y, r })),
].map(g => ({ ...g, c: 0 }));

// thời tiết chung của trại, mở đầu bằng cơn mưa của mùa đang chơi (mùa không có mưa thì theo mặc định)
function londonMood() {
  const mood = outdoorMood();
  const rain = Object.entries(WeatherPresets.FOUR_SEASONS).find(([id, p]) => id.startsWith(`${G.season}_`) && p.kind === 'rain');
  if (rain) mood.weather.initial = rain[0];
  return mood;
}

// imageOf(khóa) trả ảnh đã nạp; vật, đèn và người do cảnh tự đặt
export function buildLondonStreet(imageOf) {
  const water = layout.water.map(([x, y, w, h]) => ({ x, y, w, h }));
  return {
    bg: paintLayers(layout, LDNW, LDNH, imageOf), props: [], solids: [...water, ...objectSolids(layout.objects)],
    glows: GLOWS, seats: DOGS, npcs: PEOPLE, ...londonMood(),
  };
}
