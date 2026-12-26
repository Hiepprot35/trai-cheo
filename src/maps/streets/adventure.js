// 3 tầng phiêu lưu (nghĩa địa, hầm mộ, phế tích tro): ảnh và bố cục do assets/codixel_monsters/map_export.cjs
// sinh, sprite quái do export.cjs cùng thư mục sinh (không sửa tay các tệp JSON)
import layout from '../../../assets/codixel_monsters/game/mnl_map.json';
import monsters from '../../../assets/codixel_monsters/export/manifest.json';
import { imageEntries, houseKeysWhere, weatherKeys } from '../../content/houseImages.js';
import { outdoorMood, paintLayers } from './layoutMap.js';

export const ADVENTURE = layout;
export const MONSTERS = monsters.monsters;
export const [ADW, ADH] = layout.size;

// gói ảnh chung cho cả 3 tầng: vật lặp lại giữa các tầng nên tải một lượt
const SHEET = /^mon_.*_sheet$/;
export const adventureImages = () => imageEntries([
  ...houseKeysWhere(k => (/^mnl_/.test(k) && k !== layout.flame.key) || (/^mon_/.test(k) && !SHEET.test(k))),
  ...weatherKeys(),
]);
export const adventureSheets = () => [
  { key: layout.flame.key, url: HOUSES[layout.flame.key], frameWidth: layout.flame.cell, frameHeight: layout.flame.cell },
  ...Object.values(MONSTERS).map(m => {
    const key = m.sheet.replace('.png', '');
    return { key, url: HOUSES[key], frameWidth: m.cell[0], frameHeight: m.cell[1] };
  }),
];

export function buildFloor(floor, imageOf) {
  const outdoor = outdoorMood();
  const mood = floor.indoor
    ? { lighting: { mode: 'indoor', tint: 0xf2eeff, glowMax: 0.4 }, weather: { type: 'none' } }
    : { ...outdoor, lighting: { ...outdoor.lighting, minTint: [146, 156, 205] } };
  return {
    bg: paintLayers({ layers: [{ key: floor.ground }] }, ADW, ADH, imageOf),
    props: [], seats: [], npcs: [],
    glows: floor.torches.map(([x, y]) => ({ x, y: y + 4, r: 44, c: 3 })),
    solids: floor.solids.map(([x, y, w, h]) => ({ x, y, w, h })),
    ...mood,
  };
}
