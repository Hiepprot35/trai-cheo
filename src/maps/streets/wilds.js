// 2 map rừng núi (Rừng Thác, Núi Mây): ảnh và bố cục do assets/codixel_wilds/export.cjs sinh (không sửa tay JSON)
import forest from '../../../assets/codixel_wilds/export/wld_forest.json';
import peak from '../../../assets/codixel_wilds/export/wld_peak.json';
import { imageEntries, weatherKeys } from '../../content/houseImages.js';
import { objectSolids, outdoorMood, TREE_KEYS } from './layoutMap.js';

const WILD_KEYS = ['deer', 'fox', 'rabbit', 'squirrel'].flatMap(k => [0, 1, 2, 3, 4].map(f => `wild_${k}_f${f}`));
const images = layout => () => imageEntries([...new Set([
  layout.ground, ...layout.objects.map(o => o.key), ...layout.baked.map(b => b[0]), ...TREE_KEYS, ...WILD_KEYS, ...weatherKeys(),
])]);

const door = (name, x, y, line) => ({ id: name, name, x, y, line, label: `${name} (E)` });
const rect = (x, y, w, h) => [x, y, w, h];

export const FOREST = {
  key: 'WildForest', name: 'Rừng Thác', layout: forest, images: images(forest), groundY: 150, y0: 150,
  welcome: 'Rừng Thác: theo đường mòn tìm thác lớn, bậc đá phía đông bắc dẫn lên Núi Mây.',
  station: { x: 140, y: 862 },
  water: [
    { x0: 550, y0: 360, x1: 904, y1: 500, opts: { fish: 7, school: 8, lily: 6, weed: 12, stones: 16, jumps: true } },
    { x0: 860, y0: 500, x1: 1000, y1: 960, opts: { fish: 2, school: 4, lily: 0, weed: 6, stones: 12, jumps: false } },
  ],
  doors: [
    door('Hang đá', 556, 388, 'Gió lạnh thổi ra từ hang, nghe như có tiếng nước chảy sâu bên trong.'),
    door('Cổ thụ rỗng', 232, 578, 'Thân cây rỗng đủ cho một người đứng. Ai đó đã khắc hình mũi tên chỉ lên núi.'),
    door('Lửa trại', 500, 650, 'Bạn hơ tay bên lửa một lúc. Ấm thật.'),
    door('Phế tích rêu', 1270, 838, 'Cột đá phủ rêu, chắc từng là một ngôi đền rất lớn.'),
  ],
  exits: [{ rect: rect(1304, 150, 64, 22), to: 'CloudPeak', at: { x: 172, y: 926, dir: 'up' }, label: 'Lên Núi Mây' }],
  people: [
    { name: 'Bác tiều phu', sprite: 'lang_boatman', x: 490, y: 664, action: 'chat', lines: ['Đêm ngủ lều nghe tiếng thác là ngon nhất.', 'Qua cầu gỗ rồi đi lên hướng bậc đá nhé.'] },
    { name: 'Cô Sương', sprite: 'lang_miko', x: 640, y: 522, action: 'wave', lines: ['Nhìn kìa, cầu vồng ở chân thác!'] },
    { name: 'Anh Lữ', sprite: 'lang_athlete', x: 1090, y: 660, action: 'walk', speed: 16, path: [[1090, 660], [1270, 596]], lines: ['Tôi đang tìm đường lên đỉnh, nghe nói trên đó có cây cổ thụ khổng lồ.'] },
  ],
  homes: [['deer', 1140, 490], ['deer', 1220, 450], ['rabbit', 600, 590], ['rabbit', 700, 560], ['rabbit', 1080, 540], ['fox', 420, 750], ['squirrel', 320, 600], ['squirrel', 1100, 610]],
  glows: [[500, 622, 40], [556, 350, 26], [232, 540, 24]],
};

export const PEAK = {
  key: 'CloudPeak', name: 'Núi Mây', layout: peak, images: images(peak), groundY: 196, y0: 232,
  welcome: 'Núi Mây: leo ba tầng đá, qua cầu treo, tới gốc cổ thụ trên đỉnh.',
  station: { x: 172, y: 926 },
  water: [
    { x0: 1128, y0: 606, x1: 1386, y1: 696, opts: { fish: 5, school: 6, lily: 4, weed: 8, stones: 10, jumps: true } },
    { x0: 1222, y0: 396, x1: 1302, y1: 534, opts: { fish: 1, school: 0, lily: 0, weed: 3, stones: 6, jumps: false } },
  ],
  doors: [
    door('Miếu núi', 240, 486, 'Bạn chắp tay trước miếu, xin cho đường núi bình an.'),
    door('Hốc cổ thụ', 646, 338, 'Trong thân cây ấm và thơm mùi gỗ. Cây này đã đứng đây hàng nghìn năm.'),
    door('Đài ngắm mây', 304, 270, 'Biển mây trải tới tận chân trời, xa xa là những đỉnh tuyết.'),
  ],
  exits: [{ rect: rect(130, 942, 90, 18), to: 'WildForest', at: { x: 1336, y: 188, dir: 'down' }, label: 'Xuống Rừng Thác' }],
  people: [
    { name: 'Sư cụ giữ núi', sprite: 'lang_monk', x: 320, y: 500, action: 'chat', lines: ['Lên tới đỉnh thì đi chậm thôi, cây thiêng đang ngủ.'] },
    { name: 'Cụ du khách', sprite: 'lang_philosopher', x: 800, y: 330, action: 'wave', lines: ['Ta đi cả đời mới thấy một thân cây to đến vậy.'] },
    { name: 'Người leo núi', sprite: 'lang_athlete', x: 560, y: 880, action: 'walk', speed: 14, path: [[560, 882], [760, 890]], lines: ['Bậc đá đầu tiên ở phía đông đấy.'] },
  ],
  homes: [['deer', 500, 712], ['rabbit', 450, 310], ['rabbit', 1120, 320], ['fox', 840, 878], ['squirrel', 360, 505]],
  glows: [[646, 280, 56], [420, 318, 22], [562, 322, 22], [734, 322, 22], [872, 300, 22], [240, 444, 36]],
};

export const wildPins = map => () => [
  ...map.doors.map(d => ({ x: d.x, y: d.y, label: d.name, color: '#b45309' })),
  ...map.exits.map(e => ({ x: e.rect[0] + e.rect[2] / 2, y: e.rect[1] + e.rect[3] / 2, label: e.label, color: '#0f766e' })),
];

export function buildWild(map, imageOf) {
  const { layout } = map, [w, h] = layout.size;
  // nền vẽ một lần: đất, rồi cây và bụi không ai đi ra sau được (đỡ vài chục ảnh động)
  const [bg, g] = mk(w, h);
  g.drawImage(imageOf(layout.ground), 0, 0);
  for (const [key, x, y] of layout.baked) {
    const im = imageOf(key);
    g.drawImage(im, x - (im.width >> 1), y - im.height);
  }
  return {
    bg, props: [], seats: [], npcs: map.people.map(p => ({ ...p })),
    glows: map.glows.map(([x, y, r]) => ({ x, y, r, c: 1 })),
    solids: [...layout.solids.map(([x, y, sw, sh]) => ({ x, y, w: sw, h: sh })), ...objectSolids(layout.objects)],
    ...outdoorMood(),
  };
}
