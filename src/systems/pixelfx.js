// Phát hiệu ứng pixelfx (src/vendor/pixelfx) trong scene Phaser: mỗi lần phát vẽ vào một canvas texture riêng.
import { createFrame, clearFrame, createFx, composite } from '../vendor/pixelfx/core/index.js';
import { PAL } from '../vendor/pixelfx/core/color.js';
import * as collectBurst from '../vendor/pixelfx/fx/pickups/collect-burst.js';
import * as coinPop from '../vendor/pixelfx/fx/pickups/coin-pop.js';
import * as bluntHit from '../vendor/pixelfx/fx/impacts/blunt-hit.js';
import * as poof from '../vendor/pixelfx/fx/spawn/poof.js';
import * as pondRipples from '../vendor/pixelfx/fx/ambient/pond-ripples.js';
import * as fireflies from '../vendor/pixelfx/fx/ambient/fireflies.js';
import * as cropSparkle from '../vendor/pixelfx/fx/ambient/crop-sparkle.js';
import * as hearts from '../vendor/pixelfx/fx/ui/hearts.js';
import * as guideArrow from '../vendor/pixelfx/fx/ui/guide-arrow.js';
import * as bushRustle from '../vendor/pixelfx/fx/nature/bush-rustle.js';

// lift: tâm hiệu ứng nằm cao hơn gốc bao nhiêu px, để (x, y) truyền vào luôn là tâm nhìn thấy
const FX = {
  harvest: { mod: collectBurst, lift: 30, opts: { palette: PAL.gold } },
  coin: { mod: coinPop, lift: 0 },
  thud: { mod: bluntHit, lift: 0, opts: { height: 8 } },
  poof: { mod: poof, lift: 16 },
  pond: { mod: pondRipples, lift: 0, loop: true },
  fireflies: { mod: fireflies, lift: 0, loop: true },
  sparkle: { mod: cropSparkle, lift: 0, loop: true },
  hearts: { mod: hearts, lift: 0 },
  guide: { mod: guideArrow, lift: 0, loop: true },
  rustle: { mod: bushRustle, lift: 0 },
};

let seq = 0;

// name: tên trong FX, hoặc { mod, lift } cho hiệu ứng nằm trong file riêng của map
export function playFx(scene, name, x = 0, y = 0, extraOpts = null) {
  const def = typeof name === 'string' ? FX[name] : name;
  if (!def || !scene || !scene.textures || !scene.add) return null;
  const [w, h] = def.mod.meta.size;
  const [ox, oy] = def.mod.meta.origin;
  const isLoop = !!(extraOpts?.loop ?? def.loop ?? def.mod.meta.loop);
  const { depth, loop, ...fxOverrides } = extraOpts || {};
  const fx = createFx(def.mod, { ...def.opts, ...fxOverrides, x: ox, y: oy, seed: fxOverrides.seed ?? ++seq });
  const frame = createFrame(w, h);
  const key = `pixelfx_${++seq}`;
  const tex = scene.textures.createCanvas(key, w, h);
  const ctx = tex.getContext();
  const pixels = ctx.createImageData(w, h);
  const im = scene.add.image(x, y + def.lift, key).setOrigin(ox / w, oy / h).setDepth(depth !== undefined ? depth : (def.screen ? 9e5 : y + 40));

  let stopped = false;
  const follow = () => {
    const cam = scene.cameras.main;
    im.setPosition(Math.round(cam.midPoint.x), Math.round(cam.midPoint.y - cam.displayHeight * 0.22))
      .setScale(Math.min(1, cam.displayWidth / w));
  };
  const draw = () => {
    if (def.screen) follow();
    clearFrame(frame);
    fx.draw(frame);
    composite(frame, pixels.data);
    ctx.putImageData(pixels, 0, 0);
    tex.refresh();
  };
  const stop = () => {
    if (stopped) return;
    stopped = true;
    scene.events.off('update', tick);
    scene.events.off('sleep', stop);
    scene.events.off('shutdown', stop);
    if (im.active) im.destroy();
    if (scene.textures.exists(key)) scene.textures.remove(key);
  };
  // mỗi lần vẽ là một lần đẩy canvas lên GPU: hiệu ứng đang ẩn hoặc ngoài màn hình thì chỉ chạy thời gian
  const shown = () => {
    if (def.screen) return true;
    if (!im.visible || !im.alpha) return false;
    const v = scene.cameras.main.worldView, left = im.x - ox, top = im.y - oy, pad = 16;
    return left < v.right + pad && left + w > v.x - pad && top < v.bottom + pad && top + h > v.y - pad;
  };
  const tick = (_, ms) => {
    if (stopped) return;
    fx.update(Math.min(0.05, ms / 1000));
    if (!isLoop && fx.done()) return stop();
    if (shown()) draw();
  };
  draw();
  scene.events.on('update', tick);
  // cảnh ngủ (đi sang map khác): hiệu ứng một lần thì bỏ, hiệu ứng lặp giữ lại, tự đứng yên tới lúc thức
  if (!isLoop) scene.events.once('sleep', stop);
  scene.events.once('shutdown', stop);
  return { stop, image: im };
}
