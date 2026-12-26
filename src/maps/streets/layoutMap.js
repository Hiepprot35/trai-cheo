// Phần chung của các map dựng từ bố cục do assets/codixel_*/export.cjs sinh (phố Nhật, chợ, phố Golden Palace).
import { G } from '../../core/data.js';
import { WeatherPresets } from '../../systems/weather/weather.js';
import { houseKeys } from '../../content/houseImages.js';

const isSheet = info => info.frames > 1;
// khóa ảnh đơn và danh sách sheet hoạt ảnh khai trong bố cục
export const layoutImageKeys = layout => Object.entries(layout.images).filter(([, i]) => !isSheet(i)).map(([k]) => k);
export const layoutSheets = layout => {
  const has = new Set(houseKeys());
  return Object.entries(layout.images).filter(([, i]) => isSheet(i))
    .map(([key, i]) => ({ key, url: has.has(key) ? HOUSES[key] : null, frameWidth: i.w, frameHeight: i.h }));
};

// nền tĩnh: chồng các lớp của bố cục lên một canvas. imageOf(khóa) trả ảnh đã nạp
export function paintLayers(layout, w, h, imageOf) {
  const [bg, g] = mk(w, h);
  for (const layer of layout.layers) g.drawImage(imageOf(layer.key), 0, 0);
  return bg;
}
// cây vỉa hè trong bố cục là cây bốn mùa của trại
export const treeKey = (season, kind) => `s38_${season}_${kind}`;
export const TREE_KEYS = ['spring', 'summer', 'autumn', 'winter'].flatMap(s => [1, 2].map(k => treeKey(s, k)));
export const objectSolids = objects => objects.flatMap(o => o.solid.map(([x, y, w, h]) => ({ x, y, w, h })));
export const layoutGlows = layout => layout.fx.glows.map(l => ({ ...l, c: 0 }));

// ánh sáng và thời tiết theo đúng chuẩn của trại: bốn mùa, bắt đầu ở mùa đang chơi
export function outdoorMood() {
  const initial = Object.keys(WeatherPresets.FOUR_SEASONS).find(id => id.startsWith(`${G.season}_`));
  return {
    lighting: { mode: 'outdoor', glowMax: 0.95, glowOffset: 0.14 },
    weather: { type: 'four_seasons', initial, autoCycle: true },
  };
}
