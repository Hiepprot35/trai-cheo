// Mỗi map cần ảnh gì. Ảnh mới trong assets/images/ mặc định vào gói sân (World). Muốn sân không tải
// thì tên ảnh phải khớp một tiền tố trong NOT_IN_WORLD (worldImages.js); map khác nhận ảnh qua tiền tố
// đó hoặc props[].tex.
import { MapData } from '../maps/cache.js';
import { setCafeBg } from '../maps/interiors/cafe.js';
import { setShopBg } from '../maps/interiors/shops.js';
import { jpImages, jpSheets } from '../maps/streets/jpStreet.js';
import { hnImages } from '../maps/streets/hnStreet.js';
import { kyoImages, kyoSheets } from '../maps/streets/kyoto.js';
import { grkImages } from '../maps/streets/greece.js';
import { londonImages } from '../maps/streets/londonStreet.js';
import { FOREST, PEAK } from '../maps/streets/wilds.js';
import { adventureImages, adventureSheets } from '../maps/streets/adventure.js';
import { GH_ITEMS, GH_FLOORS } from '../systems/placement/greenhouseItems.js';
import { marketImages, marketSheets } from '../maps/streets/market.js';
import { inWorld, SHOP_IMAGES } from './worldImages.js';
import { houseKeysWhere, imageEntries } from './houseImages.js';

const pick = test => imageEntries(houseKeysWhere(test));
const match = (...patterns) => k => patterns.some(re => re.test(k));

const WEATHER = /^wx_/;
// ảnh mà bản vẽ của map nhắc tới (kèm sheet nhà gỗ cùng tên nếu có)
const propImages = (...maps) => {
  const keys = new Set(maps.flatMap(m => m.props).flatMap(p => (p.tex ? [p.tex, `${p.tex}_sheet`] : [])));
  return pick(k => keys.has(k) || WEATHER.test(k));
};
const sheet = (key, url, size) => ({ key, url, frameWidth: size, frameHeight: size });

export const PACKS = {
  World: {
    title: 'Trại Chẻo',
    images: () => pick(inWorld),
    sheets: () => [
      sheet('cp_trees', typeof CP_TREES !== 'undefined' && CP_TREES, 80),
      sheet('cp_bird_jump', typeof CP_BIRD_JUMP !== 'undefined' && CP_BIRD_JUMP, 32),
      sheet('cp_crow_fly', typeof CP_CROW_FLY !== 'undefined' && CP_CROW_FLY, 36),
    ],
  },
  House: { title: 'Nhà Chẻo', images: () => propImages(MapData.room, MapData.room2) },
  Cafe: { title: 'Quán cà phê', backgrounds: { bg_cafe: 'cafe' }, painted: { bg_cafe: setCafeBg } },
  // một cảnh dùng cho mọi cửa hàng nên tải chung
  Shop: {
    title: 'cửa hàng',
    images: () => pick(match(...SHOP_IMAGES)),
    backgrounds: { bg_shop_grocery: 'shop_grocery' },
    painted: { bg_shop_grocery: img => setShopBg('grocery', img) },
  },
  Mine: { title: 'hang đào hầm' },
  Beach: {
    title: 'Bãi biển',
    images: () => [...Object.entries(BEACH.map.assets).filter(([, a]) => !a.frames).map(([k]) => [k, BEACH.urls[k]]), ...pick(k => WEATHER.test(k))],
    sheets: () => Object.entries(BEACH.map.assets).filter(([, a]) => a.frames).map(([key, a]) => ({ key, url: BEACH.urls[key], frameWidth: a.frameWidth, frameHeight: a.frameHeight })),
  },
  Market: { title: 'Chợ làng', images: marketImages, sheets: marketSheets },
  JapanStreet: { title: 'Phố cổ Nhật Bản', images: jpImages, sheets: jpSheets },
  HanoiStreet: { title: 'Phố Golden Palace', images: hnImages },
  Kyoto: { title: 'Kyoto', images: kyoImages, sheets: kyoSheets },
  Greece: { title: 'Hy Lạp cổ', images: grkImages },
  LondonStreet: { title: 'London', images: londonImages },
  Graveyard: { title: 'Nghĩa địa hoang', images: adventureImages, sheets: adventureSheets },
  Crypt: { title: 'Hầm mộ', images: adventureImages, sheets: adventureSheets },
  AshRuins: { title: 'Phế tích đất tro', images: adventureImages, sheets: adventureSheets },
  WildForest: { title: FOREST.name, images: FOREST.images },
  CloudPeak: { title: PEAK.name, images: PEAK.images },
  Greenhouse: { title: 'Nhà kính', images: () => propImages({ props: [...GH_ITEMS, ...GH_FLOORS, { tex: 'gh_heap_s' }, { tex: 'gh_heap_m' }] }) },
  Office: { title: 'Văn phòng', images: () => propImages(MapData.office) },
  Yep: { title: 'Tiệc Tết YEP', images: () => propImages(MapData.yep) },
};
