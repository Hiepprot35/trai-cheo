// Phần riêng của Bãi biển: câu cá và hiệu ứng nước đi kèm. Build thành file riêng (xem systems/mapFx.js),
// chỉ tải khi ra biển. Không import mã game (chỉ src/fx, src/features, src/vendor/pixelfx): cảnh đưa vào qua ctx.
import * as plip from '../../vendor/pixelfx/fx/water/plip.js';
import * as splash from '../../vendor/pixelfx/fx/water/splash.js';
import * as exclamation from '../../vendor/pixelfx/fx/ui/exclamation.js';
import { createFishing } from '../../features/fishing/fishing.js';

export default function beachFx(scene, ctx) {
  // splash vốn là cảnh hòn đá rơi: bỏ hòn đá, giữ tia nước và vòng gợn
  const fishing = createFishing(scene, ctx, {
    plip: (x, y, size) => ctx.playFx({ mod: plip, lift: 0 }, x, y, { depth: y + 2, size }),
    splash: (x, y) => ctx.playFx({ mod: splash, lift: 0 }, x, y, { depth: y + 3, stone: false, light: .5 }),
    // dấu "!" vốn nổi cao cho nhân vật 38 px, hạ xuống cho vừa nhân vật 26 px
    alert: (x, y) => ctx.playFx({ mod: exclamation, lift: 0 }, x, y + 16, { depth: 9.2e5, light: .5 }),
    shine: (x, y) => ctx.playFx('harvest', x, y, { depth: 9.14e5 }),
  });
  return fishing;
}

(window.MAPFX ||= {}).beach = beachFx;
