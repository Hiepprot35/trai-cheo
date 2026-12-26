// map Hy Lạp cổ: ảnh và bố cục do assets/codixel_greece/export.cjs sinh (không sửa tay JSON)
import layout from '../../../assets/codixel_greece/export/grk_map.json';
import { imageEntries, weatherKeys } from '../../content/houseImages.js';
import { layoutImageKeys, objectSolids, outdoorMood, paintLayers } from './layoutMap.js';

export const GRK_LAYOUT = layout;
export const [GRKW, GRKH] = layout.size;
// ga tàu: biển gỗ ở đầu đường bờ tây
export const GRKSTATION = { x: 124, y: 606 };
export const GRKRAIL = GRKSTATION.y + 24;
export const GRKBOUNDS = { x0: 8, x1: GRKW - 8, y0: 232, y1: GRKH - 6 };

const door = (id, name, x, y, line) => ({ id, name, x, y, line, label: `${name} (E)` });
export const GRKDOORS = [
  door('temple', 'Đền Athena', 576, 344, 'Hương trầm thoảng ra từ gian thờ. Bạn đặt một cành ô liu lên bậc đá.'),
  door('theatre', 'Nhà hát', 190, 470, 'Đứng giữa sân diễn, nói khẽ thôi mà bậc ghế cao nhất vẫn nghe rõ.'),
  door('fountain', 'Đài phun nước', 576, 548, 'Bạn thả một đồng xu xuống làn nước mát và thầm ước một điều.'),
];

const PEOPLE = [
  { name: 'Cụ Sophos', sprite: 'lang_philosopher', x: 512, y: 562, action: 'chat', lines: ['Ta chỉ biết một điều: ta chẳng biết gì cả.', 'Con thử hỏi xem, thế nào là một khu vườn tốt?'] },
  { name: 'Cô Daphne', sprite: 'lang_athena', x: 668, y: 540, action: 'walk', speed: 12, path: [[668, 540], [668, 456]], lines: ['Nước đài phun chảy từ suối trên núi xuống đấy.'] },
  { name: 'Anh Nikos', sprite: 'lang_athlete', x: 214, y: 488, action: 'wave', lines: ['Tối nay có kịch, nhớ tới giành chỗ ngồi đầu nhé!'] },
  { name: 'Cô Iris', sprite: 'lang_priestess', x: 660, y: 350, action: 'chat', lines: ['Lên đền thì bước nhẹ chân, nữ thần đang lắng nghe.'] },
  { name: 'Người bán gốm', sprite: 'lang_athena', x: 922, y: 600, action: 'walk', speed: 14, path: [[922, 600], [1040, 596]], lines: ['Bình gốm mới ra lò, đựng dầu ô liu là nhất.'] },
  { name: 'Người đưa tin', sprite: 'lang_athlete', x: 260, y: 608, action: 'walk', speed: 26, path: [[260, 608], [740, 604]], lines: ['Tôi chạy một mạch từ cảng về, tin thắng trận đây!'] },
];
const DOGS = [
  { x: 470, y: 582, model: 0, hat: false, n: 'Argos' },
  { x: 800, y: 606, model: 2, hat: false, n: 'Olive' },
];

export const grkPins = () => [
  ...GRKDOORS.map(d => ({ x: d.x, y: d.y, label: d.name, color: '#b45309' })),
  { x: 576, y: 700, label: 'Bến thuyền', color: '#1d4ed8' },
  { x: GRKSTATION.x, y: GRKSTATION.y, label: 'Lối đi tàu', color: '#15803d' },
];

// đồ của kho chung trong bố cục giữ nguyên khoá
export const grkImages = () => imageEntries([...new Set([...layoutImageKeys(layout), ...layout.objects.map(o => o.key), ...weatherKeys()])]);

const GLOWS = [[508, 292, 30], [644, 292, 30], [896, 360, 34], [1066, 422, 34]].map(([x, y, r]) => ({ x, y, r, c: 1 }));

export function buildGreece(imageOf) {
  const ground = layout.solids.map(([x, y, w, h]) => ({ x, y, w, h }));
  return {
    bg: paintLayers(layout, GRKW, GRKH, imageOf), props: [], solids: [...ground, ...objectSolids(layout.objects)],
    glows: GLOWS, seats: DOGS, npcs: PEOPLE, ...outdoorMood(),
  };
}
