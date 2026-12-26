// Danh sách cảnh của game, mỗi cảnh kèm gói ảnh của nó. Thêm map mới: viết cảnh trong ../scenes/,
// khai gói trong packs.js rồi thêm một dòng ở đây. Cảnh đầu tiên là cảnh mở game.
import { PACKS } from './packs.js';
import { WorldScene } from '../scenes/world.js';
import { HouseScene } from '../scenes/house.js';
import { CafeScene } from '../scenes/cafe.js';
import { OfficeScene } from '../scenes/office.js';
import { YepScene } from '../scenes/yep.js';
import { ShopScene } from '../scenes/shop.js';
import { MineScene } from '../scenes/mine.js';
import { JapanStreetScene } from '../scenes/japanStreet.js';
import { BeachScene } from '../scenes/beach.js';
import { MarketScene } from '../scenes/market.js';
import { HanoiStreetScene } from '../scenes/hanoiStreet.js';
import { KyotoScene } from '../scenes/kyoto.js';
import { GreeceScene } from '../scenes/greece.js';
import { LondonStreetScene } from '../scenes/londonStreet.js';
import { GreenhouseScene } from '../scenes/greenhouse.js';
import { WildForestScene, CloudPeakScene } from '../scenes/wilds.js';
import { GraveyardScene, CryptScene, AshRuinsScene } from '../scenes/adventure.js';

const scene = (Scene, pack) => Object.assign(Scene, { pack });

export const SCENES = [
  scene(WorldScene, PACKS.World),
  scene(HouseScene, PACKS.House),
  scene(CafeScene, PACKS.Cafe),
  scene(OfficeScene, PACKS.Office),
  scene(YepScene, PACKS.Yep),
  scene(ShopScene, PACKS.Shop),
  scene(MineScene, PACKS.Mine),
  scene(BeachScene, PACKS.Beach),
  scene(MarketScene, PACKS.Market),
  scene(JapanStreetScene, PACKS.JapanStreet),
  scene(HanoiStreetScene, PACKS.HanoiStreet),
  scene(KyotoScene, PACKS.Kyoto),
  scene(GreeceScene, PACKS.Greece),
  scene(LondonStreetScene, PACKS.LondonStreet),
  scene(GreenhouseScene, PACKS.Greenhouse),
  scene(WildForestScene, PACKS.WildForest),
  scene(CloudPeakScene, PACKS.CloudPeak),
  scene(GraveyardScene, PACKS.Graveyard),
  scene(CryptScene, PACKS.Crypt),
  scene(AshRuinsScene, PACKS.AshRuins),
];
